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
$podeVerDadosSensiveis = in_array($perfil, ['desenvolvedor', 'sindico_adm'], true);

$tipoFiltro  = trim((string) ($_GET['tipo'] ?? ''));
$ruaFiltro   = trim((string) ($_GET['id_rua'] ?? ''));
$blocoFiltro = strtoupper(trim((string) ($_GET['bloco'] ?? '')));
$loteFiltro  = trim((string) ($_GET['numero_lote'] ?? ''));
$buscaFiltro = trim((string) ($_GET['busca'] ?? ''));

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();

    $sql = "
        SELECT
            p.id,
            p.tipo,
            p.nome_completo,
            p.tipo_documento,
            p.numero_documento,
            p.bloqueado,
            p.criado_em,
            GROUP_CONCAT(DISTINCT r.nome ORDER BY r.nome SEPARATOR ' | ') AS ruas,
            GROUP_CONCAT(DISTINCT l.bloco ORDER BY l.bloco SEPARATOR ', ') AS blocos,
            GROUP_CONCAT(DISTINCT l.numero_lote ORDER BY l.numero_lote SEPARATOR ', ') AS lotes,
            GROUP_CONCAT(DISTINCT c.numero ORDER BY c.numero SEPARATOR ', ') AS casas,
            GROUP_CONCAT(
                DISTINCT CONCAT(
                    v.modelo, ' (', v.cor, ') - ', v.numero_placa
                )
                ORDER BY v.numero_placa SEPARATOR ' | '
            ) AS veiculos_resumo,
            GROUP_CONCAT(DISTINCT v.numero_placa ORDER BY v.numero_placa SEPARATOR ', ') AS placas
        FROM pessoas p
        LEFT JOIN lotes l ON l.id_proprietario = p.id
            OR l.id IN (
                SELECT c2.id_lote
                FROM casas c2
                WHERE c2.id_pessoa = p.id
            )
        LEFT JOIN ruas r ON r.id = l.id_rua
        LEFT JOIN casas c ON c.id_lote = l.id AND (c.id_pessoa = p.id OR l.id_proprietario = p.id)
        LEFT JOIN veiculos v ON v.id_proprietario = p.id
        WHERE 1 = 1
    ";

    $params = [];

    if ($tipoFiltro !== '') {
        $sql .= ' AND p.tipo = :tipo';
        $params[':tipo'] = $tipoFiltro;
    }

    if ($ruaFiltro !== '' && ctype_digit($ruaFiltro)) {
        $sql .= ' AND l.id_rua = :id_rua';
        $params[':id_rua'] = (int) $ruaFiltro;
    }

    if ($blocoFiltro !== '') {
        $sql .= ' AND UPPER(l.bloco) = :bloco';
        $params[':bloco'] = $blocoFiltro;
    }

    if ($loteFiltro !== '' && ctype_digit($loteFiltro)) {
        $sql .= ' AND l.numero_lote = :numero_lote';
        $params[':numero_lote'] = (int) $loteFiltro;
    }

    if ($buscaFiltro !== '') {
        $buscaLimpa = preg_replace('/[^A-Za-z0-9À-ÿ\s-]/', '', $buscaFiltro);
        $sql .= ' AND (
            p.nome_completo LIKE :busca_nome
            OR EXISTS (
                SELECT 1
                FROM veiculos vx
                WHERE vx.id_proprietario = p.id
                  AND (
                      vx.numero_placa LIKE :busca_placa
                      OR REPLACE(vx.numero_placa, "-", "") LIKE :busca_placa_sem_hifen
                  )
            )
        )';
        $likeTexto = '%' . $buscaLimpa . '%';
        $likePlaca = '%' . strtoupper($buscaLimpa) . '%';
        $likePlacaSemHifen = '%' . str_replace('-', '', strtoupper($buscaLimpa)) . '%';

        $params[':busca_nome'] = $likeTexto;
        $params[':busca_placa'] = $likePlaca;
        $params[':busca_placa_sem_hifen'] = $likePlacaSemHifen;
    }

    $sql .= '
        GROUP BY p.id, p.tipo, p.nome_completo, p.tipo_documento, p.numero_documento, p.bloqueado, p.criado_em
        ORDER BY p.nome_completo ASC
    ';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $linhas = $stmt->fetchAll();

    // Consulta detalhada de veículos por pessoa
    $veiculosPorPessoa = [];
    $stmtVeiculos = $pdo->query('
        SELECT id, id_proprietario, modelo, cor, tipo_placa, numero_placa
        FROM veiculos
        ORDER BY numero_placa ASC
    ');
    foreach ($stmtVeiculos->fetchAll() as $v) {
        $pid = (int) $v['id_proprietario'];
        $veiculosPorPessoa[$pid][] = [
            'id'           => (int) $v['id'],
            'modelo'       => (string) $v['modelo'],
            'cor'          => (string) $v['cor'],
            'tipo_placa'   => (string) $v['tipo_placa'],
            'numero_placa' => (string) $v['numero_placa'],
        ];
    }

    // Consulta detalhada de lotes/casas por pessoa
    $imoveisPorPessoa = [];
    $stmtImoveis = $pdo->query('
        SELECT DISTINCT
            p.id AS id_pessoa,
            l.id AS id_lote,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote,
            c.numero AS numero_casa
        FROM pessoas p
        LEFT JOIN lotes l ON l.id_proprietario = p.id
            OR l.id IN (SELECT c2.id_lote FROM casas c2 WHERE c2.id_pessoa = p.id)
        LEFT JOIN ruas r ON r.id = l.id_rua
        LEFT JOIN casas c ON c.id_lote = l.id AND (c.id_pessoa = p.id OR l.id_proprietario = p.id)
        WHERE l.id IS NOT NULL
        ORDER BY r.nome ASC, l.bloco ASC, l.numero_lote ASC, c.numero ASC
    ');
    foreach ($stmtImoveis->fetchAll() as $im) {
        $pid = (int) $im['id_pessoa'];
        $imoveisPorPessoa[$pid][] = [
            'id_lote'     => (int) $im['id_lote'],
            'nome_rua'    => (string) ($im['nome_rua'] ?? ''),
            'bloco'       => (string) ($im['bloco'] ?? ''),
            'numero_lote' => (string) ($im['numero_lote'] ?? ''),
            'numero_casa' => (string) ($im['numero_casa'] ?? ''),
        ];
    }

    $pessoas = [];
    foreach ($linhas as $linha) {
        $pid = (int) $linha['id'];
        $item = [
            'id'              => $pid,
            'tipo'            => (string) $linha['tipo'],
            'nome_completo'   => (string) $linha['nome_completo'],
            'ruas'            => (string) ($linha['ruas'] ?? ''),
            'blocos'          => (string) ($linha['blocos'] ?? ''),
            'lotes'           => (string) ($linha['lotes'] ?? ''),
            'casas'           => (string) ($linha['casas'] ?? ''),
            'veiculos_resumo' => (string) ($linha['veiculos_resumo'] ?? ''),
            'placas'          => (string) ($linha['placas'] ?? ''),
            'imoveis'         => $imoveisPorPessoa[$pid] ?? [],
            'veiculos'        => $veiculosPorPessoa[$pid] ?? [],
        ];

        if ($podeVerDadosSensiveis) {
            $item['tipo_documento']   = (string) $linha['tipo_documento'];
            $item['numero_documento'] = (string) $linha['numero_documento'];
            $item['bloqueado']        = (int) $linha['bloqueado'];
            $item['criado_em']        = (string) $linha['criado_em'];
        } else {
            $item['tipo_documento']   = null;
            $item['numero_documento'] = null;
            $item['bloqueado']        = null;
            $item['criado_em']        = null;
        }

        $pessoas[] = $item;
    }

    $blocosRows = $pdo->query('SELECT DISTINCT bloco FROM lotes WHERE bloco <> "" ORDER BY bloco ASC')->fetchAll();
    $lotesRows  = $pdo->query('SELECT DISTINCT numero_lote FROM lotes ORDER BY numero_lote ASC')->fetchAll();

    echo json_encode([
        'ok'                       => true,
        'pode_ver_dados_sensiveis' => $podeVerDadosSensiveis,
        'ruas'                     => $ruas,
        'blocos'                   => array_column($blocosRows, 'bloco'),
        'lotes'                    => array_column($lotesRows, 'numero_lote'),
        'pessoas'                  => $pessoas,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar pessoas: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao consultar pessoas.']);
}