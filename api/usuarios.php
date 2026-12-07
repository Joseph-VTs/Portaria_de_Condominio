<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';
// $usuario = exigirLoginApi();

$metodo = $_SERVER['REQUEST_METHOD'];

function contatoJaExiste(PDO $pdo, string $coluna, string $valor, int $ignorarId = 0): bool
{
    if ($valor === '') {
        return false;
    }

    $colunasPermitidas = ['email', 'telefone'];
    if (!in_array($coluna, $colunasPermitidas, true)) {
        return false;
    }

    $sql = "SELECT id FROM usuarios WHERE {$coluna} = :valor";
    $params = [':valor' => $valor];

    if ($ignorarId > 0) {
        $sql .= ' AND id != :id';
        $params[':id'] = $ignorarId;
    }

    $sql .= ' LIMIT 1';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    return (bool) $stmt->fetch();
}

try {
    if ($metodo === 'GET') {
        $stmt = $pdo->query('
            SELECT id, nome, login, email, telefone, perfil, ativo, criado_em, ultimo_acesso
            FROM usuarios
            WHERE perfil IN ("funcionario_adm", "sindico_adm", "morador", "funcionario", "desenvolvedor")
            ORDER BY perfil DESC, nome ASC
        ');
        echo json_encode(['ok' => true, 'usuarios' => $stmt->fetchAll()]);
        exit;
    }

    if ($metodo === 'POST') {
        $dados = json_decode(file_get_contents('php://input'), true);
        if (!is_array($dados)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'mensagem' => 'JSON inválido.']);
            exit;
        }

        $acao = (string) ($dados['acao'] ?? 'criar');

        if ($acao === 'editar') {
            $id        = (int) ($dados['id'] ?? 0);
            $nome      = trim((string) ($dados['nome'] ?? ''));
            $email     = strtolower(trim((string) ($dados['email'] ?? '')));
            $telefone  = preg_replace('/\D/', '', (string) ($dados['telefone'] ?? ''));
            $ativo     = !empty($dados['ativo']) ? 1 : 0;
            $novaSenha = (string) ($dados['nova_senha'] ?? '');

            if ($id <= 0 || $nome === '') {
                http_response_code(422);
                echo json_encode(['ok' => false, 'mensagem' => 'Informe um usuário válido e o nome completo.']);
                exit;
            }

            if ($email === '' && $telefone === '') {
                http_response_code(422);
                echo json_encode(['ok' => false, 'mensagem' => 'Informe ao menos um e-mail ou telefone.']);
                exit;
            }

            if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                http_response_code(422);
                echo json_encode(['ok' => false, 'mensagem' => 'E-mail inválido.']);
                exit;
            }

            if ($id === (int) usuarioLogado()['id'] && $ativo === 0) {
                http_response_code(422);
                echo json_encode(['ok' => false, 'mensagem' => 'Você não pode desativar sua própria conta ativa.']);
                exit;
            }

            if (contatoJaExiste($pdo, 'email', $email, $id)) {
                http_response_code(409);
                echo json_encode(['ok' => false, 'mensagem' => 'Este e-mail já está cadastrado para outro usuário.']);
                exit;
            }

            if (contatoJaExiste($pdo, 'telefone', $telefone, $id)) {
                http_response_code(409);
                echo json_encode(['ok' => false, 'mensagem' => 'Este telefone já está cadastrado para outro usuário.']);
                exit;
            }

            if ($novaSenha !== '') {
                if (strlen($novaSenha) < 6) {
                    http_response_code(422);
                    echo json_encode(['ok' => false, 'mensagem' => 'A nova senha deve ter pelo menos 6 caracteres.']);
                    exit;
                }

                $hash = password_hash($novaSenha, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare('
                    UPDATE usuarios
                    SET nome = :nome,
                        email = :email,
                        telefone = :telefone,
                        ativo = :ativo,
                        senha_hash = :hash
                    WHERE id = :id
                ');
                $stmt->execute([
                    ':nome'     => $nome,
                    ':email'    => $email !== '' ? $email : null,
                    ':telefone' => $telefone !== '' ? $telefone : null,
                    ':ativo'    => $ativo,
                    ':hash'     => $hash,
                    ':id'       => $id,
                ]);
            } else {
                $stmt = $pdo->prepare('
                    UPDATE usuarios
                    SET nome = :nome,
                        email = :email,
                        telefone = :telefone,
                        ativo = :ativo
                    WHERE id = :id
                ');
                $stmt->execute([
                    ':nome'     => $nome,
                    ':email'    => $email !== '' ? $email : null,
                    ':telefone' => $telefone !== '' ? $telefone : null,
                    ':ativo'    => $ativo,
                    ':id'       => $id,
                ]);
            }

            echo json_encode(['ok' => true, 'mensagem' => 'Usuário atualizado com sucesso!']);
            exit;
        }

        if ($acao === 'excluir') {
            $id = (int) ($dados['id'] ?? 0);

            if ($id <= 0) {
                http_response_code(422);
                echo json_encode(['ok' => false, 'mensagem' => 'Usuário inválido.']);
                exit;
            }

            if ($id === (int) usuarioLogado()['id']) {
                http_response_code(422);
                echo json_encode(['ok' => false, 'mensagem' => 'Você não pode excluir a conta com a qual está logado.']);
                exit;
            }

            $stmt = $pdo->prepare('DELETE FROM usuarios WHERE id = :id');
            $stmt->execute([':id' => $id]);

            if ($stmt->rowCount() === 0) {
                http_response_code(404);
                echo json_encode(['ok' => false, 'mensagem' => 'Usuário não encontrado.']);
                exit;
            }

            echo json_encode(['ok' => true, 'mensagem' => 'Usuário excluído com sucesso!']);
            exit;
        }

        // Ação padrão: criar usuário
        $nome     = trim((string) ($dados['nome'] ?? ''));
        $login    = strtolower(trim((string) ($dados['login'] ?? '')));
        $email    = strtolower(trim((string) ($dados['email'] ?? '')));
        $telefone = preg_replace('/\D/', '', (string) ($dados['telefone'] ?? ''));
        $senha    = (string) ($dados['senha'] ?? '');
        $perfil   = (string) ($dados['perfil'] ?? 'funcionario_adm');

        if ($nome === '' || $login === '' || strlen($senha) < 6) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Preencha nome, login e senha (mínimo 6 caracteres).']);
            exit;
        }

        if ($email === '' && $telefone === '') {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Informe ao menos um e-mail ou telefone para recuperação de senha.']);
            exit;
        }

        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'E-mail inválido.']);
            exit;
        }

        if (!in_array($perfil, ['funcionario_adm', 'sindico_adm', 'morador', 'funcionario', 'desenvolvedor'], true)) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Perfil inválido para cadastro administrativo.']);
            exit;
        }

        $check = $pdo->prepare('SELECT id FROM usuarios WHERE login = :login LIMIT 1');
        $check->execute([':login' => $login]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(['ok' => false, 'mensagem' => 'Este login já está em uso.']);
            exit;
        }

        if (contatoJaExiste($pdo, 'email', $email)) {
            http_response_code(409);
            echo json_encode(['ok' => false, 'mensagem' => 'Este e-mail já está cadastrado para outro usuário.']);
            exit;
        }

        if (contatoJaExiste($pdo, 'telefone', $telefone)) {
            http_response_code(409);
            echo json_encode(['ok' => false, 'mensagem' => 'Este telefone já está cadastrado para outro usuário.']);
            exit;
        }

        $hash = password_hash($senha, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('
            INSERT INTO usuarios (nome, login, email, telefone, senha_hash, perfil, ativo)
            VALUES (:nome, :login, :email, :telefone, :senha_hash, :perfil, 1)
        ');
        $stmt->execute([
            ':nome'       => $nome,
            ':login'      => $login,
            ':email'      => $email !== '' ? $email : null,
            ':telefone'   => $telefone !== '' ? $telefone : null,
            ':senha_hash' => $hash,
            ':perfil'     => $perfil,
        ]);

        echo json_encode(['ok' => true, 'mensagem' => 'Usuário cadastrado com sucesso!']);
        exit;
    }

    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
} catch (PDOException $e) {
    error_log('Erro em api/usuarios.php: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao processar usuários.']);
}