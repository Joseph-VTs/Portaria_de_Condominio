<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

$usuario = exigirLoginApi();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

$perfil = (string) ($usuario['perfil'] ?? '');
$podeGerenciarEstrutura = in_array($perfil, ['desenvolvedor', 'sindico_adm'], true);

$ruaFiltro   = trim((string) ($_GET['id_rua'] ?? ''));
$blocoFiltro = strtoupper(trim((string) ($_GET['bloco'] ?? '')));
$buscaFiltro = trim((string) ($_GET['busca'] ?? ''));

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();
    $blocosRows = $pdo->query('SELECT DISTINCT bloco FROM lotes WHERE bloco <> "" ORDER BY bloco ASC')->fetchAll();

    $sql = "
        SELECT
            l.id AS id_lote,
            l.id_rua,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote,
            l.id_proprietario,
            p.nome_completo AS nome_proprietario,
            GROUP_CONCAT(DISTINCT c.numero ORDER BY c.numero SEPARATOR ', ') AS casas,
            COUNT(DISTINCT c.id) AS total_casas
        FROM lotes l
        INNER JOIN ruas r ON r.id = l.id_rua
        INNER JOIN pessoas p ON p.id = l.id_proprietario
        LEFT JOIN casas c ON c.id_lote = l.id
        WHERE 1 = 1
    ";

    $params = [];

    if ($ruaFiltro !== '' && ctype_digit($ruaFiltro)) {
        $sql .= ' AND l.id_rua = :id_rua';
        $params[':id_rua'] = (int) $ruaFiltro;
    }

    if ($blocoFiltro !== '') {
        $sql .= ' AND UPPER(l.bloco) = :bloco';
        $params[':bloco'] = $blocoFiltro;
    }

    if ($buscaFiltro !== '') {
        $buscaLimpa = preg_replace('/[^A-Za-z0-9À-ÿ\s-]/', '', $buscaFiltro);
        $sql .= ' AND (
            r.nome LIKE :busca_rua
            OR p.nome_completo LIKE :busca_prop
            OR CAST(l.numero_lote AS CHAR) LIKE :busca_lote
            OR EXISTS (
                SELECT 1
                FROM casas cx
                WHERE cx.id_lote = l.id
                  AND cx.numero LIKE :busca_casa
            )
        )';
        $like = '%' . $buscaLimpa . '%';
        $params[':busca_rua'] = $like;
        $params[':busca_prop'] = $like;
        $params[':busca_lote'] = $like;
        $params[':busca_casa'] = $like;
    }

    $sql .= '
        GROUP BY l.id, l.id_rua, r.nome, l.bloco, l.numero_lote, l.id_proprietario, p.nome_completo
        ORDER BY r.nome ASC, l.bloco ASC, l.numero_lote ASC
    ';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $unidades = $stmt->fetchAll();

    echo json_encode([
        'ok'                       => true,
        'pode_gerenciar_estrutura' => $podeGerenciarEstrutura,
        'ruas'                     => $ruas,
        'blocos'                   => array_column($blocosRows, 'bloco'),
        'unidades'                 => $unidades,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar estrutura: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao carregar estrutura do condomínio.']);
}