<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

$usuario = exigirLoginApi();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

$perfil = (string) ($usuario['perfil'] ?? '');
if (!in_array($perfil, ['desenvolvedor', 'sindico_adm'], true)) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'mensagem' => 'Apenas desenvolvedor ou síndico podem cadastrar ruas.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);
if (!is_array($dados)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensagem' => 'JSON inválido.']);
    exit;
}

$nomeRua = trim((string) ($dados['nome'] ?? ''));
if ($nomeRua === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'Informe o nome da rua.']);
    exit;
}

if (mb_strlen($nomeRua) > 20) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'O nome da rua deve ter no máximo 20 caracteres.']);
    exit;
}

try {
    $stmt = $pdo->prepare('INSERT INTO ruas (nome) VALUES (:nome)');
    $stmt->execute([':nome' => $nomeRua]);

    http_response_code(201);
    echo json_encode([
        'ok'       => true,
        'mensagem' => 'Rua cadastrada com sucesso!',
        'id'       => (int) $pdo->lastInsertId(),
        'nome'     => $nomeRua,
    ]);
} catch (PDOException $e) {
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        http_response_code(409);
        echo json_encode(['ok' => false, 'mensagem' => 'Essa rua já está cadastrada.']);
        exit;
    }
    error_log('Erro ao criar rua: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro interno ao salvar rua.']);
}