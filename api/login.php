<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);
$login = trim((string) ($dados['login'] ?? ''));
$senha = (string) ($dados['senha'] ?? '');

if ($login === '' || $senha === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'Preencha usuário e senha.']);
    exit;
}

try {
    $stmt = $pdo->prepare('
        SELECT id, nome, login, senha_hash, perfil, id_pessoa, ativo
        FROM usuarios
        WHERE login = :login
        LIMIT 1
    ');
    $stmt->execute([':login' => $login]);
    $usuario = $stmt->fetch();

    if (!$usuario || !password_verify($senha, $usuario['senha_hash'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'mensagem' => 'Usuário ou senha inválidos.']);
        exit;
    }

    if ((int) $usuario['ativo'] !== 1) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'mensagem' => 'Este usuário está desativado.']);
        exit;
    }

    session_regenerate_id(true);

    $_SESSION['usuario'] = [
        'id'        => (int) $usuario['id'],
        'nome'      => $usuario['nome'],
        'login'     => $usuario['login'],
        'perfil'    => $usuario['perfil'],
        'id_pessoa' => $usuario['id_pessoa'] !== null ? (int) $usuario['id_pessoa'] : null,
    ];

    $upd = $pdo->prepare('UPDATE usuarios SET ultimo_acesso = NOW() WHERE id = :id');
    $upd->execute([':id' => (int) $usuario['id']]);

    $destino = match ($usuario['perfil']) {
        'morador' => 'morador_visitas.php',
        default    => 'inicio.php',
    };

    echo json_encode([
        'ok'       => true,
        'mensagem' => 'Login realizado com sucesso!',
        'destino'  => $destino,
        'usuario'  => $_SESSION['usuario'],
    ]);
} catch (PDOException $e) {
    error_log('Erro no login: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro interno ao autenticar.']);
}