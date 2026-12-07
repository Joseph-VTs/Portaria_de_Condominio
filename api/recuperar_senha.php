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
$acao  = trim((string) ($dados['acao'] ?? ''));

try {
    // ETAPA 1: Solicitar envio do código por E-mail ou SMS
    if ($acao === 'solicitar') {
        $canal   = trim((string) ($dados['canal'] ?? 'email')); // 'email' ou 'sms'
        $contato = trim((string) ($dados['contato'] ?? ''));

        if ($contato === '' || !in_array($canal, ['email', 'sms'], true)) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Informe o canal e o contato cadastrado.']);
            exit;
        }

        if ($canal === 'email') {
            $stmt = $pdo->prepare('SELECT id, nome, email FROM usuarios WHERE email = :contato AND ativo = 1 LIMIT 1');
            $stmt->execute([':contato' => $contato]);
        } else {
            $telefoneLimpo = preg_replace('/\D/', '', $contato);
            $stmt = $pdo->prepare('SELECT id, nome, telefone FROM usuarios WHERE REPLACE(REPLACE(REPLACE(REPLACE(telefone, "(", ""), ")", ""), "-", ""), " ", "") = :contato AND ativo = 1 LIMIT 1');
            $stmt->execute([':contato' => $telefoneLimpo]);
        }

        $usuario = $stmt->fetch();

        if (!$usuario) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'mensagem' => 'Nenhum usuário ativo encontrado com este contato.']);
            exit;
        }

        $codigo = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $expira = date('Y-m-d H:i:s', strtotime('+15 minutes'));

        $upd = $pdo->prepare('
            UPDATE usuarios
            SET codigo_recuperacao = :codigo, codigo_expira_em = :expira
            WHERE id = :id
        ');
        $upd->execute([
            ':codigo' => $codigo,
            ':expira' => $expira,
            ':id'     => (int) $usuario['id'],
        ]);

        $_SESSION['recuperacao'] = [
            'id_usuario' => (int) $usuario['id'],
            'canal'      => $canal,
            'validado'   => false,
        ];

        // Envio real via E-mail (requer SMTP configurado no php.ini / PHPMailer em produção)
        if ($canal === 'email') {
            @mail(
                $usuario['email'],
                'Código de Recuperação — Portaria',
                "Olá {$usuario['nome']},\n\nSeu código de verificação é: {$codigo}\nVálido por 15 minutos."
            );
        }
        // Para SMS em produção: integrar API (ex.: Twilio, Zenvia, Vonage) aqui.

        $isLocalhost = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);

        echo json_encode([
            'ok'           => true,
            'mensagem'     => 'Código enviado! Verifique seu ' . ($canal === 'email' ? 'e-mail' : 'SMS') . '.',
            'codigo_teste' => $isLocalhost ? $codigo : null, // Facilita testes em localhost sem SMTP/SMS
        ]);
        exit;
    }

    // ETAPA 2: Validar código digitado
    if ($acao === 'validar_codigo') {
        $rec = $_SESSION['recuperacao'] ?? null;
        $codigoDigitado = trim((string) ($dados['codigo'] ?? ''));

        if (!$rec || empty($rec['id_usuario'])) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'mensagem' => 'Solicite um novo código primeiro.']);
            exit;
        }

        if ($codigoDigitado === '') {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Digite o código de 6 dígitos.']);
            exit;
        }

        $stmt = $pdo->prepare('
            SELECT codigo_recuperacao, codigo_expira_em
            FROM usuarios
            WHERE id = :id AND ativo = 1
            LIMIT 1
        ');
        $stmt->execute([':id' => (int) $rec['id_usuario']]);
        $u = $stmt->fetch();

        if (!$u || $u['codigo_recuperacao'] !== $codigoDigitado) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'mensagem' => 'Código incorreto.']);
            exit;
        }

        if (strtotime((string) $u['codigo_expira_em']) < time()) {
            http_response_code(410);
            echo json_encode(['ok' => false, 'mensagem' => 'Código expirado. Solicite um novo.']);
            exit;
        }

        $_SESSION['recuperacao']['validado'] = true;

        echo json_encode([
            'ok'       => true,
            'mensagem' => 'Código confirmado! Defina sua nova senha.',
        ]);
        exit;
    }

    // ETAPA 3: Gravar nova senha
    if ($acao === 'redefinir') {
        $rec = $_SESSION['recuperacao'] ?? null;
        $novaSenha = (string) ($dados['nova_senha'] ?? '');
        $confirmarSenha = (string) ($dados['confirmar_senha'] ?? '');

        if (!$rec || empty($rec['id_usuario']) || empty($rec['validado'])) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'mensagem' => 'Validação de código pendente.']);
            exit;
        }

        if (strlen($novaSenha) < 6) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'A nova senha deve ter pelo menos 6 caracteres.']);
            exit;
        }

        if ($novaSenha !== $confirmarSenha) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'As senhas não coincidem.']);
            exit;
        }

        $hash = password_hash($novaSenha, PASSWORD_DEFAULT);

        $upd = $pdo->prepare('
            UPDATE usuarios
            SET senha_hash = :hash, codigo_recuperacao = NULL, codigo_expira_em = NULL
            WHERE id = :id
        ');
        $upd->execute([
            ':hash' => $hash,
            ':id'   => (int) $rec['id_usuario'],
        ]);

        unset($_SESSION['recuperacao']);

        echo json_encode([
            'ok'       => true,
            'mensagem' => 'Senha alterada com sucesso! Faça login.',
        ]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['ok' => false, 'mensagem' => 'Ação inválida.']);
} catch (PDOException $e) {
    error_log('Erro recuperação senha: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro interno no servidor.']);
}