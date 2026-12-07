<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recuperar Senha — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <section>
        <form id="formSolicitarCodigo" autocomplete="off" novalidate>
            <fieldset>
                <legend>Recuperar Senha</legend>

                <div>
                    <div>
                        <label for="selectCanalRecuperacao">Receber código via</label>
                        <select id="selectCanalRecuperacao">
                            <option value="email" selected>E-mail</option>
                            <option value="sms">SMS (Celular)</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputContatoRecuperacao" id="labelContatoRecuperacao">E-mail cadastrado</label>
                        <input type="text" id="inputContatoRecuperacao" placeholder="seuemail@exemplo.com" required>
                    </div>
                </div>

                <div>
                    <a href="login.php" class="link-esqueci-senha">Voltar ao Login</a>
                </div>
            </fieldset>

            <button type="submit" id="btnEnviarCodigo">Enviar Código</button>
        </form>
    </section>

    <script type="module">
        import { mostrarAlerta, setBotaoCarregando } from '../js/ui.js';

        const selectCanal = document.getElementById('selectCanalRecuperacao');
        const labelContato = document.getElementById('labelContatoRecuperacao');
        const inputContato = document.getElementById('inputContatoRecuperacao');
        const btnEnviar = document.getElementById('btnEnviarCodigo');

        selectCanal.addEventListener('change', () => {
            if (selectCanal.value === 'sms') {
                labelContato.textContent = 'Celular cadastrado';
                inputContato.placeholder = '(51) 99999-9999';
            } else {
                labelContato.textContent = 'E-mail cadastrado';
                inputContato.placeholder = 'seuemail@exemplo.com';
            }
            inputContato.value = '';
        });

        document.getElementById('formSolicitarCodigo').addEventListener('submit', async (e) => {
            e.preventDefault();
            const canal = selectCanal.value;
            const contato = inputContato.value.trim();

            if (!contato) {
                mostrarAlerta('Informe seu e-mail ou celular.', 'atencao');
                return;
            }

            try {
                setBotaoCarregando(btnEnviar, true);
                const resp = await fetch('../../api/recuperar_senha.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ acao: 'solicitar', canal, contato }),
                });
                const dados = await resp.json();

                if (!resp.ok || !dados.ok) {
                    mostrarAlerta(dados.mensagem || 'Erro ao solicitar código.', 'erro');
                    return;
                }

                if (dados.codigo_teste) {
                    alert(`[Modo Teste Localhost] Seu código é: ${dados.codigo_teste}`);
                }

                window.location.href = 'validar_codigo.php';
            } catch {
                mostrarAlerta('Erro de comunicação com o servidor.', 'erro');
            } finally {
                setBotaoCarregando(btnEnviar, false);
            }
        });
    </script>
</body>
</html>