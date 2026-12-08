<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

$usuario = exigirLoginApi();

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();

    $lotes = $pdo->query('
        SELECT
            l.id,
            l.id_rua,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote,
            l.id_proprietario,
            p.nome_completo AS nome_proprietario,
            (
                SELECT c2.numero
                FROM casas c2
                WHERE c2.id_lote = l.id
                ORDER BY c2.id DESC
                LIMIT 1
            ) AS numero_casa,
            CONCAT(
                IF(LOWER(r.nome) LIKE "rua %", r.nome, CONCAT("Rua ", r.nome)),
                " - Bloco ", l.bloco,
                " - Lote ", l.numero_lote
            ) AS descricao_lote
        FROM lotes l
        INNER JOIN ruas r ON r.id = l.id_rua
        INNER JOIN pessoas p ON p.id = l.id_proprietario
        ORDER BY r.nome ASC, l.bloco ASC, l.numero_lote ASC
    ')->fetchAll();

    $casas = $pdo->query('
        SELECT
            c.id,
            c.numero,
            c.id_pessoa,
            c.id_lote,
            l.id_rua,
            l.bloco,
            l.numero_lote,
            l.id_proprietario
        FROM casas c
        INNER JOIN lotes l ON l.id = c.id_lote
        ORDER BY c.numero ASC, c.id ASC
    ')->fetchAll();

    echo json_encode([
        'ok'    => true,
        'ruas'  => $ruas,
        'lotes' => $lotes,
        'casas' => $casas,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar opções: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao carregar opções.']);
}