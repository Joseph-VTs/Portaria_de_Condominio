<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
// $usuario = exigirLoginApi();

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();

    $destinos = $pdo->query('
        SELECT
            l.id AS id_lote,
            l.id_rua,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote,
            COALESCE(c.numero, "-") AS numero_casa,
            p.id AS id_pessoa,
            p.nome_completo AS nome_pessoa,
            p.tipo AS tipo_pessoa
        FROM lotes l
        INNER JOIN ruas r
            ON r.id = l.id_rua
        LEFT JOIN casas c
            ON c.id_lote = l.id
        LEFT JOIN pessoas p
            ON p.id = COALESCE(c.id_pessoa, l.id_proprietario)
        ORDER BY p.nome_completo ASC, r.nome ASC, l.bloco ASC, l.numero_lote ASC
    ')->fetchAll();

    echo json_encode([
        'ok'       => true,
        'ruas'     => $ruas,
        'destinos' => $destinos,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar destinos: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao carregar destinos.']);
}