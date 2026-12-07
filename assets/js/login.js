import { mostrarAlerta, setBotaoCarregando } from './ui.js';

const CHAVE_LOGIN_SALVO = 'portaria_usuario_salvo';

const formLogin = document.getElementById('formLogin');
const inputLoginUsuario = document.getElementById('inputLoginUsuario');
const inputSenhaUsuario = document.getElementById('inputSenhaUsuario');
const chkLembrarUsuario = document.getElementById('chkLembrarUsuario');
const btnEntrarLogin = document.getElementById('btnEntrarLogin');

// Alternar visualização de senha (olho)
document.querySelectorAll('.btn-toggle-senha').forEach((btn) => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.alvo);
        if (!input) return;
        const visivel = input.type === 'text';
        input.type = visivel ? 'password' : 'text';
        btn.textContent = visivel ? '👁️' : '🙈';
    });
});

const usuarioSalvo = localStorage.getItem(CHAVE_LOGIN_SALVO);
if (usuarioSalvo) {
    inputLoginUsuario.value = usuarioSalvo;
    chkLembrarUsuario.checked = true;
}

formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();

    const login = inputLoginUsuario.value.trim();
    const senha = inputSenhaUsuario.value;

    if (!login || !senha) {
        mostrarAlerta('Preencha usuário e senha.', 'atencao');
        return;
    }

    try {
        setBotaoCarregando(btnEntrarLogin, true);
        const resp = await fetch('../../api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ login, senha }),
        });

        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Não foi possível entrar.', 'erro');
            return;
        }

        if (chkLembrarUsuario.checked) {
            localStorage.setItem(CHAVE_LOGIN_SALVO, login);
        } else {
            localStorage.removeItem(CHAVE_LOGIN_SALVO);
        }

        window.location.href = dados.destino || 'patio.php';
    } catch (err) {
        console.error('Erro no login:', err);
        mostrarAlerta('Falha de comunicação com o servidor.', 'erro');
    } finally {
        setBotaoCarregando(btnEntrarLogin, false);
    }
});