<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
// $usuario = exigirLoginApi();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

try {
    $sql = '
        SELECT
            mv.id AS id_movimentacao,
            mv.entrada_em,
            mv.saida_em,
            mv.obs,
            mv.id_lote_destino,
            mv.id_veiculo_visitante,
            vis.id AS id_visitante,
            vis.primeiro_nome AS nome_visitante,
            vis.tipo AS tipo_visitante,
            vis.tipo_documento,
            vis.numero_documento,
            vis.bloqueado,
            COALESCE(vv.modelo, "-") AS modelo_veiculo,
            COALESCE(vv.cor, "-") AS cor_veiculo,
            COALESCE(vv.tipo_placa, "-") AS tipo_placa,
            COALESCE(vv.numero_placa, "-") AS placa_veiculo,
            r.id AS id_rua,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote,
            COALESCE(MAX(NULLIF(c.numero, "")), "-") AS numero_casa,
            COALESCE(
                NULLIF(GROUP_CONCAT(DISTINCT p.nome_completo ORDER BY p.nome_completo SEPARATOR ", "), ""),
                "-"
            ) AS nome_responsavel
        FROM movimentacoes_visitantes mv
        INNER JOIN lotes l
            ON l.id = mv.id_lote_destino
        INNER JOIN ruas r
            ON r.id = l.id_rua
        LEFT JOIN casas c
            ON c.id_lote = l.id
        LEFT JOIN pessoas p
            ON p.id = COALESCE(c.id_pessoa, l.id_proprietario)
        LEFT JOIN veiculos_visitantes vv
            ON vv.id = mv.id_veiculo_visitante
        LEFT JOIN visitantes vis
            ON vis.id = vv.id_visitantes
        WHERE mv.saida_em IS NULL
        GROUP BY
            mv.id,
            mv.entrada_em,
            mv.saida_em,
            mv.obs,
            mv.id_lote_destino,
            mv.id_veiculo_visitante,
            vis.id,
            vis.primeiro_nome,
            vis.tipo,
            vis.tipo_documento,
            vis.numero_documento,
            vis.bloqueado,
            vv.modelo,
            vv.cor,
            vv.tipo_placa,
            vv.numero_placa,
            r.id,
            r.nome,
            l.bloco,
            l.numero_lote
        ORDER BY mv.entrada_em DESC, mv.id DESC
    ';

    $stmt = $pdo->query($sql);
    $registros = $stmt->fetchAll();

    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();

    echo json_encode([
        'ok'        => true,
        'ruas'      => $ruas,
        'registros' => $registros,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar pátio: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao carregar registros do pátio.']);
}