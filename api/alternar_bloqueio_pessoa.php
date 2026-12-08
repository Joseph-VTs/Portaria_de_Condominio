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
    echo json_encode(['ok' => false, 'mensagem' => 'Apenas desenvolvedor ou síndico podem alterar o status de bloqueio.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);
if (!is_array($dados)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensagem' => 'JSON inválido.']);
    exit;
}

$idPessoa  = (int) ($dados['id_pessoa'] ?? 0);
$bloqueado = isset($dados['bloqueado']) ? ((int) $dados['bloqueado'] === 1 ? 1 : 0) : null;

if ($idPessoa <= 0 || $bloqueado === null) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'Informe id_pessoa e bloqueado (0 ou 1).']);
    exit;
}

try {
    $stmtCheck = $pdo->prepare('SELECT id, nome_completo FROM pessoas WHERE id = :id LIMIT 1');
    $stmtCheck->execute([':id' => $idPessoa]);
    $pessoa = $stmtCheck->fetch();

    if (!$pessoa) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'mensagem' => 'Pessoa não encontrada.']);
        exit;
    }

    $stmtUpdate = $pdo->prepare('UPDATE pessoas SET bloqueado = :bloqueado WHERE id = :id');
    $stmtUpdate->execute([
        ':bloqueado' => $bloqueado,
        ':id'        => $idPessoa,
    ]);

    $statusTexto = $bloqueado === 1 ? 'bloqueada' : 'desbloqueada';
    echo json_encode([
        'ok'        => true,
        'mensagem'  => "Pessoa {$statusTexto} com sucesso.",
        'id_pessoa' => $idPessoa,
        'bloqueado' => $bloqueado,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao alternar bloqueio de pessoa: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro interno ao atualizar bloqueio.']);
}