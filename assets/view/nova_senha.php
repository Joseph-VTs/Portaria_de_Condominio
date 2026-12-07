<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

if (empty($_SESSION['recuperacao']['validado'])) {
    header('Location: esqueci_senha.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nova Senha — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <section>
        <form id="formNovaSenha" autocomplete="off" novalidate>
            <fieldset>
                <legend>Definir Nova Senha</legend>

                <div>
                    <div>
                        <label for="inputNovaSenha">Nova Senha</label>
                        <div class="campo-senha-wrapper">
                            <input type="password" id="inputNovaSenha" placeholder="Mínimo 6 caracteres" required>
                            <button type="button" class="btn-toggle-senha" data-alvo="inputNovaSenha" aria-label="Mostrar ou ocultar senha">👁️</button>
                        </div>
                    </div>

                    <div>
                        <label for="inputConfirmarNovaSenha">Confirmar Senha</label>
                        <div class="campo-senha-wrapper">
                            <input type="password" id="inputConfirmarNovaSenha" placeholder="Repita a nova senha" required>
                            <button type="button" class="btn-toggle-senha" data-alvo="inputConfirmarNovaSenha" aria-label="Mostrar ou ocultar senha">👁️</button>
                        </div>
                    </div>
                </div>
            </fieldset>

            <button type="submit" id="btnSalvarNovaSenha">Salvar Nova Senha</button>
        </form>
    </section>

    <script type="module">
        import { mostrarAlerta, setBotaoCarregando } from '../js/ui.js';

        document.querySelectorAll('.btn-toggle-senha').forEach((btn) => {
            btn.addEventListener('click', () => {
                const input = document.getElementById(btn.dataset.alvo);
                if (!input) return;
                const visivel = input.type === 'text';
                input.type = visivel ? 'password' : 'text';
                btn.textContent = visivel ? '👁️' : '🙈';
            });
        });

        const btnSalvar = document.getElementById('btnSalvarNovaSenha');

        document.getElementById('formNovaSenha').addEventListener('submit', async (e) => {
            e.preventDefault();
            const nova_senha = document.getElementById('inputNovaSenha').value;
            const confirmar_senha = document.getElementById('inputConfirmarNovaSenha').value;

            if (nova_senha.length < 6 || nova_senha !== confirmar_senha) {
                mostrarAlerta('As senhas devem coincidir e ter no mínimo 6 caracteres.', 'atencao');
                return;
            }

            try {
                setBotaoCarregando(btnSalvar, true);
                const resp = await fetch('../../api/recuperar_senha.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ acao: 'redefinir', nova_senha, confirmar_senha }),
                });
                const dados = await resp.json();

                if (!resp.ok || !dados.ok) {
                    mostrarAlerta(dados.mensagem || 'Erro ao redefinir senha.', 'erro');
                    return;
                }

                mostrarAlerta(dados.mensagem, 'sucesso');
                setTimeout(() => {
                    window.location.href = 'login.php';
                }, 1500);
            } catch {
                mostrarAlerta('Erro de comunicação com o servidor.', 'erro');
            } finally {
                setBotaoCarregando(btnSalvar, false);
            }
        });
    </script>
</body>
</html>