import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const formNovaRua = document.getElementById('formNovaRua');
const inputNomeRua = document.getElementById('inputNomeRua');
const btnSalvarRua = document.getElementById('btnSalvarRua');

const formFiltroEstrutura = document.getElementById('formFiltroEstrutura');
const filtroRuaEstrutura = document.getElementById('filtroRuaEstrutura');
const filtroBlocoEstrutura = document.getElementById('filtroBlocoEstrutura');
const inputBuscaEstrutura = document.getElementById('inputBuscaEstrutura');
const tbodyEstrutura = document.getElementById('tbodyEstrutura');

let filtrosCarregados = false;
let timerBusca = null;

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderizarUnidades(unidades) {
    if (!tbodyEstrutura) return;

    if (!Array.isArray(unidades) || unidades.length === 0) {
        tbodyEstrutura.innerHTML = `
            <tr>
                <td colspan="6">Nenhuma unidade encontrada com os filtros atuais.</td>
            </tr>
        `;
        return;
    }

    tbodyEstrutura.innerHTML = unidades.map((u) => `
        <tr>
            <td>${escaparHtml(u.nome_rua || '-')}</td>
            <td>${escaparHtml(u.bloco || '-')}</td>
            <td>${escaparHtml(u.numero_lote || '-')}</td>
            <td>${escaparHtml(u.casas || '-')}</td>
            <td>${escaparHtml(u.nome_proprietario || '-')}</td>
            <td>${escaparHtml(String(u.total_casas ?? 0))}</td>
        </tr>
    `).join('');
}

function popularFiltros(dados) {
    if (filtrosCarregados) return;

    preencherSelect(filtroRuaEstrutura, dados.ruas || [], {
        placeholder: 'Todas as Ruas',
        valorKey: 'id',
        labelKey: 'nome',
    });

    const opcoesBlocos = (dados.blocos || []).map((b) => ({
        id: String(b),
        label: `Bloco ${b}`,
    }));
    preencherSelect(filtroBlocoEstrutura, opcoesBlocos, {
        placeholder: 'Todos os Blocos',
        valorKey: 'id',
        labelKey: 'label',
    });

    filtrosCarregados = true;
}

async function carregarEstrutura() {
    const params = new URLSearchParams();
    if (filtroRuaEstrutura.value) params.set('id_rua', filtroRuaEstrutura.value);
    if (filtroBlocoEstrutura.value) params.set('bloco', filtroBlocoEstrutura.value);
    if (inputBuscaEstrutura.value.trim()) params.set('busca', inputBuscaEstrutura.value.trim());

    try {
        const qs = params.toString();
        const resp = await fetch(`../../api/listar_estrutura.php${qs ? `?${qs}` : ''}`);
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar estrutura.', 'erro');
            return;
        }

        popularFiltros(dados);
        renderizarUnidades(dados.unidades || []);
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao buscar estrutura.', 'erro');
    }
}

if (formNovaRua) {
    formNovaRua.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = inputNomeRua ? inputNomeRua.value.trim() : '';

        if (!nome) {
            mostrarAlerta('Digite o nome da rua.', 'atencao');
            return;
        }

        try {
            setBotaoCarregando(btnSalvarRua, true);
            const resp = await fetch('../../api/criar_rua.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome }),
            });
            const dados = await resp.json();

            if (!resp.ok || !dados.ok) {
                mostrarAlerta(dados.mensagem || 'Erro ao cadastrar rua.', 'erro');
                return;
            }

            mostrarAlerta(dados.mensagem || 'Rua cadastrada!', 'sucesso');
            if (inputNomeRua) inputNomeRua.value = '';
            filtrosCarregados = false;
            await carregarEstrutura();
        } catch (err) {
            console.error(err);
            mostrarAlerta('Falha de comunicação ao salvar rua.', 'erro');
        } finally {
            setBotaoCarregando(btnSalvarRua, false);
        }
    });
}

formFiltroEstrutura.addEventListener('submit', (e) => e.preventDefault());
filtroRuaEstrutura.addEventListener('change', carregarEstrutura);
filtroBlocoEstrutura.addEventListener('change', carregarEstrutura);
inputBuscaEstrutura.addEventListener('input', () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(carregarEstrutura, 250);
});

carregarEstrutura();