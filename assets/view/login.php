<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

$usuario = usuarioLogado();
if ($usuario) {
    header('Location: ' . ($usuario['perfil'] === 'morador' ? 'morador_visitas.php' : 'patio.php'));
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Acesso ao Sistema — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <section>
        <form id="formLogin" autocomplete="off" novalidate>
            <fieldset>
                <legend>Acesso ao Sistema</legend>

                <div>
                    <div>
                        <label for="inputLoginUsuario">Usuário</label>
                        <input type="text" id="inputLoginUsuario" name="login" placeholder="Digite seu usuário" required>
                    </div>

                    <div>
                        <label for="inputSenhaUsuario">Senha</label>
                        <div class="campo-senha-wrapper">
                            <input type="password" id="inputSenhaUsuario" name="senha" placeholder="Digite sua senha" required>
                            <button type="button" class="btn-toggle-senha" data-alvo="inputSenhaUsuario" aria-label="Mostrar ou ocultar senha">
                                👁️
                            </button>
                        </div>
                    </div>
                </div>

                <div class="login-opcoes-rodape">
                    <div>
                        <input type="checkbox" id="chkLembrarUsuario">
                        <label for="chkLembrarUsuario">Lembrar usuário neste dispositivo</label>
                    </div>

                    <a href="esqueci_senha.php" class="link-esqueci-senha">Esqueci minha senha</a>
                </div>
            </fieldset>

            <button type="submit" id="btnEntrarLogin">Entrar</button>
        </form>
    </section>

    <script type="module" src="../js/login.js"></script>
</body>
</html>