import { mostrarAlerta, preencherSelect } from './ui.js';

const formFiltroPessoas = document.getElementById('formFiltroPessoas');
const filtroTipoPessoa = document.getElementById('filtroTipoPessoa');
const filtroRuaPessoa = document.getElementById('filtroRuaPessoa');
const filtroBlocoPessoa = document.getElementById('filtroBlocoPessoa');
const filtroLotePessoa = document.getElementById('filtroLotePessoa');
const inputBuscaPessoa = document.getElementById('inputBuscaPessoa');

const theadPessoas = document.getElementById('theadPessoas');
const tbodyPessoas = document.getElementById('tbodyPessoas');

let filtrosCarregados = false;
let timerBusca = null;

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatarDocumentoExibicao(tipoDoc, numeroDoc) {
    const num = String(numeroDoc ?? '').replace(/\D/g, '');
    if (!num) return '-';

    let formatado = num;
    if (tipoDoc === 'CPF' && num.length === 11) {
        formatado = num.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    } else if (tipoDoc === 'RG' && num.length === 9) {
        formatado = num.replace(/(\d{2})(\d{3})(\d{3})(\d{1})/, '$1.$2.$3-$4');
    }

    return tipoDoc ? `${tipoDoc}: ${formatado}` : formatado;
}

function renderizarCabecalho(podeVerSensiveis) {
    if (!theadPessoas) return;

    if (podeVerSensiveis) {
        theadPessoas.innerHTML = `
            <tr>
                <th colspan="3">Pessoa</th>
                <th colspan="3">Endereço / Veículos</th>
            </tr>
            <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Documento / Status</th>
                <th>Rua / Bloco / Lote / Casa</th>
                <th>Veículos</th>
                <th>Cadastro</th>
            </tr>
        `;
    } else {
        theadPessoas.innerHTML = `
            <tr>
                <th colspan="2">Pessoa</th>
                <th colspan="2">Endereço / Veículos</th>
            </tr>
            <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Rua / Bloco / Lote / Casa</th>
                <th>Veículos</th>
            </tr>
        `;
    }
}

function renderizarLinhas(pessoas, podeVerSensiveis) {
    if (!tbodyPessoas) return;

    const totalColunas = podeVerSensiveis ? 6 : 4;

    if (!Array.isArray(pessoas) || pessoas.length === 0) {
        tbodyPessoas.innerHTML = `
            <tr>
                <td colspan="${totalColunas}">Nenhuma pessoa encontrada com os filtros selecionados.</td>
            </tr>
        `;
        return;
    }

    tbodyPessoas.innerHTML = pessoas.map((p) => {
        const enderecoPartes = [
            p.ruas ? `Rua: ${escaparHtml(p.ruas)}` : null,
            p.blocos ? `Bloco: ${escaparHtml(p.blocos)}` : null,
            p.lotes ? `Lote: ${escaparHtml(p.lotes)}` : null,
            p.casas ? `Casa: ${escaparHtml(p.casas)}` : null,
        ].filter(Boolean);

        const enderecoHtml = enderecoPartes.length ? enderecoPartes.join(' • ') : '-';
        const veiculosHtml = p.veiculos_resumo ? escaparHtml(p.veiculos_resumo) : '-';

        if (podeVerSensiveis) {
            const docTexto = formatarDocumentoExibicao(p.tipo_documento, p.numero_documento);
            const statusTexto = Number(p.bloqueado) === 1 ? 'Bloqueado' : 'Ativo';
            const dataCadastro = p.criado_em ? String(p.criado_em).slice(0, 10) : '-';

            return `
                <tr>
                    <td>${escaparHtml(p.nome_completo)}</td>
                    <td>${escaparHtml(p.tipo)}</td>
                    <td>${escaparHtml(docTexto)} (${escaparHtml(statusTexto)})</td>
                    <td>${enderecoHtml}</td>
                    <td>${veiculosHtml}</td>
                    <td>${escaparHtml(dataCadastro)}</td>
                </tr>
            `;
        }

        return `
            <tr>
                <td>${escaparHtml(p.nome_completo)}</td>
                <td>${escaparHtml(p.tipo)}</td>
                <td>${enderecoHtml}</td>
                <td>${veiculosHtml}</td>
            </tr>
        `;
    }).join('');
}

function popularFiltrosAuxiliares(dados) {
    if (filtrosCarregados) return;

    preencherSelect(filtroRuaPessoa, dados.ruas || [], {
        placeholder: 'Todas as Ruas',
        valorKey: 'id',
        labelKey: 'nome',
    });

    const opcoesBlocos = (dados.blocos || []).map((b) => ({
        id: String(b),
        label: `Bloco ${b}`,
    }));
    preencherSelect(filtroBlocoPessoa, opcoesBlocos, {
        placeholder: 'Todos os Blocos',
        valorKey: 'id',
        labelKey: 'label',
    });

    const opcoesLotes = (dados.lotes || []).map((num) => ({
        id: String(num),
        label: String(num),
    }));
    preencherSelect(filtroLotePessoa, opcoesLotes, {
        placeholder: 'Todos os Lotes',
        valorKey: 'id',
        labelKey: 'label',
    });

    filtrosCarregados = true;
}

async function carregarPessoas() {
    const params = new URLSearchParams();
    if (filtroTipoPessoa.value) params.set('tipo', filtroTipoPessoa.value);
    if (filtroRuaPessoa.value) params.set('id_rua', filtroRuaPessoa.value);
    if (filtroBlocoPessoa.value) params.set('bloco', filtroBlocoPessoa.value);
    if (filtroLotePessoa.value) params.set('numero_lote', filtroLotePessoa.value);
    if (inputBuscaPessoa.value.trim()) params.set('busca', inputBuscaPessoa.value.trim());

    try {
        const queryString = params.toString();
        const url = `../../api/listar_pessoas.php${queryString ? `?${queryString}` : ''}`;
        const resp = await fetch(url);
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar pessoas.', 'erro');
            return;
        }

        popularFiltrosAuxiliares(dados);
        const podeVerSensiveis = Boolean(dados.pode_ver_dados_sensiveis);
        renderizarCabecalho(podeVerSensiveis);
        renderizarLinhas(dados.pessoas || [], podeVerSensiveis);
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao buscar pessoas.', 'erro');
    }
}

formFiltroPessoas.addEventListener('submit', (e) => e.preventDefault());

for (const selectFiltro of [filtroTipoPessoa, filtroRuaPessoa, filtroBlocoPessoa, filtroLotePessoa]) {
    selectFiltro.addEventListener('change', carregarPessoas);
}

inputBuscaPessoa.addEventListener('input', () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(carregarPessoas, 250);
});

carregarPessoas();