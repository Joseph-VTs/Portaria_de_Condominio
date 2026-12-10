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
$dataSaida   = trim((string) ($_GET['data_saida'] ?? ''));
$buscaFiltro = trim((string) ($_GET['busca'] ?? ''));

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();
    $blocosRows = $pdo->query('SELECT DISTINCT bloco FROM lotes WHERE bloco <> "" ORDER BY bloco ASC')->fetchAll();
    $tiposRows = $pdo->query('SELECT DISTINCT tipo FROM visitantes WHERE tipo <> "" ORDER BY tipo ASC')->fetchAll();

    $sql = "
        SELECT
            mv.id AS id_movimentacao,
            mv.entrada_em,
            mv.saida_em,
            mv.obs,
            vv.id AS id_veiculo_visitante,
            vv.modelo AS veiculo_modelo,
            vv.cor AS veiculo_cor,
            vv.tipo_placa,
            vv.numero_placa,
            vis.id AS id_visitantes,
            vis.tipo AS tipo_visitante,
            vis.primeiro_nome,
            vis.tipo_documento,
            vis.numero_documento,
            vis.bloqueado,
            l.id AS id_lote,
            l.id_rua,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote
        FROM movimentacoes_visitantes mv
        LEFT JOIN veiculos_visitantes vv ON vv.id = mv.id_veiculo_visitante
        LEFT JOIN visitantes vis ON vis.id = vv.id_visitantes
        INNER JOIN lotes l ON l.id = mv.id_lote_destino
        INNER JOIN ruas r ON r.id = l.id_rua
        WHERE mv.saida_em IS NOT NULL
    ";

    $params = [];

    if ($tipoFiltro !== '') {
        $sql .= ' AND vis.tipo = :tipo';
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

    if ($dataSaida !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataSaida)) {
        $sql .= ' AND DATE(mv.saida_em) = :data_saida';
        $params[':data_saida'] = $dataSaida;
    }

    if ($buscaFiltro !== '') {
        $like = '%' . $buscaFiltro . '%';
        $likePlacaSemHifen = '%' . str_replace('-', '', strtoupper($buscaFiltro)) . '%';
        $sql .= ' AND (
            COALESCE(vis.primeiro_nome, "") LIKE :b1
            OR COALESCE(mv.obs, "") LIKE :b2
            OR r.nome LIKE :b3
            OR CAST(l.numero_lote AS CHAR) LIKE :b4
            OR COALESCE(vv.numero_placa, "") LIKE :b5
            OR REPLACE(COALESCE(vv.numero_placa, ""), "-", "") LIKE :b6
            OR COALESCE(vv.modelo, "") LIKE :b7
        )';
        $params[':b1'] = $like;
        $params[':b2'] = $like;
        $params[':b3'] = $like;
        $params[':b4'] = $like;
        $params[':b5'] = $like;
        $params[':b6'] = $likePlacaSemHifen;
        $params[':b7'] = $like;
    }

    $sql .= ' ORDER BY mv.saida_em DESC, mv.id DESC LIMIT 200';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $linhas = $stmt->fetchAll();

    $registros = [];
    foreach ($linhas as $linha) {
        $nomeExibido = trim((string) ($linha['primeiro_nome'] ?? ''));
        if ($nomeExibido === '') {
            $nomeExibido = (string) ($linha['obs'] ?? 'Registro de saída');
        }

        $item = [
            'id_movimentacao' => (int) $linha['id_movimentacao'],
            'id_visitantes'    => $linha['id_visitantes'] !== null ? (int) $linha['id_visitantes'] : null,
            'tipo_visitante'  => (string) ($linha['tipo_visitante'] ?? 'Visitante'),
            'nome'            => $nomeExibido,
            'entrada_em'      => (string) ($linha['entrada_em'] ?? ''),
            'saida_em'        => (string) ($linha['saida_em'] ?? ''),
            'obs'             => (string) ($linha['obs'] ?? ''),
            'nome_rua'        => (string) ($linha['nome_rua'] ?? ''),
            'bloco'           => (string) ($linha['bloco'] ?? ''),
            'numero_lote'     => (string) ($linha['numero_lote'] ?? ''),
            'veiculo_modelo'  => (string) ($linha['veiculo_modelo'] ?? ''),
            'veiculo_cor'     => (string) ($linha['veiculo_cor'] ?? ''),
            'tipo_placa'      => (string) ($linha['tipo_placa'] ?? ''),
            'numero_placa'    => (string) ($linha['numero_placa'] ?? ''),
            'status_saida'    => 'Saída registrada',
        ];

        if ($podeVerDadosSensiveis) {
            $item['tipo_documento']   = (string) ($linha['tipo_documento'] ?? '');
            $item['numero_documento'] = (string) ($linha['numero_documento'] ?? '');
            $item['bloqueado']        = (int) ($linha['bloqueado'] ?? 0);
        } else {
            $item['tipo_documento']   = null;
            $item['numero_documento'] = null;
            $item['bloqueado']        = null;
        }

        $registros[] = $item;
    }

    echo json_encode([
        'ok'                       => true,
        'pode_ver_dados_sensiveis' => $podeVerDadosSensiveis,
        'ruas'                     => $ruas,
        'blocos'                   => array_column($blocosRows, 'bloco'),
        'tipos'                    => array_column($tiposRows, 'tipo'),
        'registros'                => $registros,
    ]);
} catch (Throwable $e) {
    error_log('Erro ao listar histórico de visitantes: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'ok'       => false,
        'mensagem' => 'Erro ao consultar histórico de saídas: ' . $e->getMessage(),
    ]);
}