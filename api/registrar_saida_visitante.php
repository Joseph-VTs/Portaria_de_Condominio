<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
// $usuario = exigirLoginApi();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);
$idMovimentacao = isset($dados['id_movimentacao']) ? (int) $dados['id_movimentacao'] : 0;

if ($idMovimentacao <= 0) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'Movimentação inválida.']);
    exit;
}

try {
    $stmt = $pdo->prepare('
        UPDATE movimentacoes_visitantes
        SET saida_em = NOW()
        WHERE id = :id AND saida_em IS NULL
    ');
    $stmt->execute([':id' => $idMovimentacao]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'mensagem' => 'Registro não encontrado ou saída já registrada.']);
        exit;
    }

    echo json_encode([
        'ok'       => true,
        'mensagem' => 'Saída registrada com sucesso!',
    ]);
} catch (PDOException $e) {
    error_log('Erro ao registrar saída: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao registrar saída no banco.']);
}