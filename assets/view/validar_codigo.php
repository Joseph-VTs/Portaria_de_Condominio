<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

if (empty($_SESSION['recuperacao']['id_usuario'])) {
    header('Location: esqueci_senha.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Validar Código — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <section>
        <form id="formValidarCodigo" autocomplete="off" novalidate>
            <fieldset>
                <legend>Verificação de Código</legend>

                <div>
                    <div>
                        <label for="inputCodigoVerificacao">Código de 6 dígitos</label>
                        <input type="text" id="inputCodigoVerificacao" maxlength="6" placeholder="000000" required>
                    </div>
                </div>

                <div>
                    <a href="esqueci_senha.php" class="link-esqueci-senha">Solicitar novo código</a>
                </div>
            </fieldset>

            <button type="submit" id="btnValidarCodigo">Confirmar Código</button>
        </form>
    </section>

    <script type="module">
        import { mostrarAlerta, setBotaoCarregando } from '../js/ui.js';

        const inputCodigo = document.getElementById('inputCodigoVerificacao');
        const btnValidar = document.getElementById('btnValidarCodigo');

        document.getElementById('formValidarCodigo').addEventListener('submit', async (e) => {
            e.preventDefault();
            const codigo = inputCodigo.value.trim();

            if (codigo.length !== 6) {
                mostrarAlerta('Digite o código de 6 dígitos.', 'atencao');
                return;
            }

            try {
                setBotaoCarregando(btnValidar, true);
                const resp = await fetch('../../api/recuperar_senha.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ acao: 'validar_codigo', codigo }),
                });
                const dados = await resp.json();

                if (!resp.ok || !dados.ok) {
                    mostrarAlerta(dados.mensagem || 'Código inválido.', 'erro');
                    return;
                }

                window.location.href = 'nova_senha.php';
            } catch {
                mostrarAlerta('Erro de comunicação com o servidor.', 'erro');
            } finally {
                setBotaoCarregando(btnValidar, false);
            }
        });
    </script>
</body>
</html>