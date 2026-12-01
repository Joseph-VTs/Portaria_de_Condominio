<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();

    $lotes = $pdo->query('
        SELECT
            l.id,
            CONCAT("Rua ", r.nome, " - Bloco ", l.bloco, " - Lote ", l.numero_lote) AS descricao
        FROM lotes l
        INNER JOIN ruas r ON r.id = l.id_rua
        ORDER BY r.nome ASC, l.bloco ASC, l.numero_lote ASC
    ')->fetchAll();

    echo json_encode([
        'ok'    => true,
        'ruas'  => $ruas,
        'lotes' => $lotes,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar opções: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao carregar opções.']);
}