import { mostrarAlerta, setBotaoCarregando } from './ui.js';

const formNovoUsuario = document.getElementById('formNovoUsuario');
const inputNomeUsuario = document.getElementById('inputNomeUsuario');
const inputLoginNovoUsuario = document.getElementById('inputLoginNovoUsuario');
const selectPerfilNovoUsuario = document.getElementById('selectPerfilNovoUsuario');
const inputEmailNovoUsuario = document.getElementById('inputEmailNovoUsuario');
const inputTelefoneNovoUsuario = document.getElementById('inputTelefoneNovoUsuario');
const inputSenhaNovoUsuario = document.getElementById('inputSenhaNovoUsuario');
const btnSalvarUsuario = document.getElementById('btnSalvarUsuario');

const painelEditarUsuario = document.getElementById('painelEditarUsuario');
const formEditarUsuario = document.getElementById('formEditarUsuario');
const legendaEditarUsuario = document.getElementById('legendaEditarUsuario');
const editIdUsuario = document.getElementById('editIdUsuario');
const editNomeUsuario = document.getElementById('editNomeUsuario');
const editTelefoneUsuario = document.getElementById('editTelefoneUsuario');
const editEmailUsuario = document.getElementById('editEmailUsuario');
const editNovaSenhaUsuario = document.getElementById('editNovaSenhaUsuario');
const editStatusUsuario = document.getElementById('editStatusUsuario');
const btnSalvarEdicaoUsuario = document.getElementById('btnSalvarEdicaoUsuario');
const btnExcluirUsuario = document.getElementById('btnExcluirUsuario');
const btnCancelarEdicaoUsuario = document.getElementById('btnCancelarEdicaoUsuario');

const corpoTabelaUsuarios = document.getElementById('corpoTabelaUsuarios');

let usuariosCache = [];

document.querySelectorAll('.btn-toggle-senha').forEach((btn) => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.alvo);
        if (!input) return;
        const visivel = input.type === 'text';
        input.type = visivel ? 'password' : 'text';
        btn.textContent = visivel ? '👁️' : '🙈';
    });
});

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatarPerfil(perfil) {
    if (perfil === 'sindico_adm') return 'Síndico ADM';
    if (perfil === 'desenvolvedor') return 'Desenvolvedor';
    if (perfil === 'funcionario') return 'Funcionário';
    if (perfil === 'morador') return 'Morador';
    return 'Funcionário ADM';
}

function formatarContato(u) {
    const partes = [u.email, u.telefone].filter(Boolean);
    return partes.length ? partes.join(' • ') : '-';
}

function fecharPainelEdicao() {
    formEditarUsuario.reset();
    editIdUsuario.value = '';
    painelEditarUsuario.style.display = 'none';
}

function abrirPainelEdicao(usuario) {
    editIdUsuario.value = String(usuario.id);
    legendaEditarUsuario.textContent = `Editar Usuário (${usuario.login})`;
    editNomeUsuario.value = usuario.nome || '';
    editTelefoneUsuario.value = usuario.telefone || '';
    editEmailUsuario.value = usuario.email || '';
    editNovaSenhaUsuario.value = '';
    editNovaSenhaUsuario.type = 'password';
    editStatusUsuario.value = Number(usuario.ativo) === 1 ? '1' : '0';

    painelEditarUsuario.style.display = 'block';
    painelEditarUsuario.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderizarUsuarios(lista) {
    if (!lista.length) {
        corpoTabelaUsuarios.innerHTML = '<tr><td colspan="6">Nenhum usuário encontrado.</td></tr>';
        return;
    }

    corpoTabelaUsuarios.innerHTML = lista
        .map((u) => {
            const id = Number(u.id);
            const ativo = Number(u.ativo) === 1;
            return `
                <tr>
                    <td>${escaparHtml(u.nome)}</td>
                    <td>${escaparHtml(u.login)}</td>
                    <td>${escaparHtml(formatarContato(u))}</td>
                    <td>${escaparHtml(formatarPerfil(u.perfil))}</td>
                    <td>${ativo ? 'Ativo' : 'Desativado'}</td>
                    <td>
                        <button type="button" class="btn-editar-usuario" data-id="${id}">
                            Editar
                        </button>
                    </td>
                </tr>
            `;
        })
        .join('');
}

async function carregarUsuarios() {
    try {
        const resp = await fetch('../../api/usuarios.php');
        const dados = await resp.json();
        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar usuários.', 'erro');
            return;
        }
        usuariosCache = dados.usuarios || [];
        renderizarUsuarios(usuariosCache);
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha ao carregar usuários.', 'erro');
    }
}

formNovoUsuario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
        acao: 'criar',
        nome: inputNomeUsuario.value.trim(),
        login: inputLoginNovoUsuario.value.trim(),
        perfil: selectPerfilNovoUsuario.value,
        email: inputEmailNovoUsuario.value.trim(),
        telefone: inputTelefoneNovoUsuario.value.trim(),
        senha: inputSenhaNovoUsuario.value,
    };

    try {
        setBotaoCarregando(btnSalvarUsuario, true);
        const resp = await fetch('../../api/usuarios.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao cadastrar usuário.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Usuário cadastrado!', 'sucesso');
        formNovoUsuario.reset();
        carregarUsuarios();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao cadastrar usuário.', 'erro');
    } finally {
        setBotaoCarregando(btnSalvarUsuario, false);
    }
});

corpoTabelaUsuarios.addEventListener('click', (e) => {
    const botao = e.target.closest('.btn-editar-usuario');
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const usuario = usuariosCache.find((item) => Number(item.id) === id);
    if (!usuario) {
        mostrarAlerta('Usuário não encontrado para edição.', 'erro');
        return;
    }

    abrirPainelEdicao(usuario);
});

formEditarUsuario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = Number(editIdUsuario.value);
    if (!id) {
        mostrarAlerta('Selecione um usuário para editar.', 'atencao');
        return;
    }

    const payload = {
        acao: 'editar',
        id,
        nome: editNomeUsuario.value.trim(),
        telefone: editTelefoneUsuario.value.trim(),
        email: editEmailUsuario.value.trim(),
        nova_senha: editNovaSenhaUsuario.value,
        ativo: Number(editStatusUsuario.value),
    };

    try {
        setBotaoCarregando(btnSalvarEdicaoUsuario, true);
        const resp = await fetch('../../api/usuarios.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao salvar alterações.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Usuário atualizado!', 'sucesso');
        fecharPainelEdicao();
        carregarUsuarios();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao salvar alterações.', 'erro');
    } finally {
        setBotaoCarregando(btnSalvarEdicaoUsuario, false);
    }
});

btnExcluirUsuario.addEventListener('click', async () => {
    const id = Number(editIdUsuario.value);
    const nome = editNomeUsuario.value.trim() || 'este usuário';
    if (!id) return;

    const confirmado = window.confirm(
        `Tem certeza que deseja excluir "${nome}"? Esta ação não pode ser desfeita.`
    );
    if (!confirmado) return;

    try {
        setBotaoCarregando(btnExcluirUsuario, true);
        const resp = await fetch('../../api/usuarios.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ acao: 'excluir', id }),
        });
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao excluir usuário.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Usuário excluído!', 'sucesso');
        fecharPainelEdicao();
        carregarUsuarios();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao excluir usuário.', 'erro');
    } finally {
        setBotaoCarregando(btnExcluirUsuario, false);
    }
});

btnCancelarEdicaoUsuario.addEventListener('click', fecharPainelEdicao);

carregarUsuarios();