import { mostrarAlerta, preencherSelect } from './ui.js';

const formFiltroHistorico = document.getElementById('formFiltroHistorico');
const filtroOrigemHistorico = document.getElementById('filtroOrigemHistorico');
const filtroStatusHistorico = document.getElementById('filtroStatusHistorico');
const filtroDataIniHistorico = document.getElementById('filtroDataIniHistorico');
const filtroDataFimHistorico = document.getElementById('filtroDataFimHistorico');
const filtroRuaHistorico = document.getElementById('filtroRuaHistorico');
const filtroBlocoHistorico = document.getElementById('filtroBlocoHistorico');
const inputBuscaHistorico = document.getElementById('inputBuscaHistorico');

const theadHistorico = document.getElementById('theadHistorico');
const tbodyHistorico = document.getElementById('tbodyHistorico');

let filtrosCarregados = false;
let timerBusca = null;

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatarDataHora(isoOuSql) {
    if (!isoOuSql) return 'Em aberto';
    const normalizada = String(isoOuSql).replace(' ', 'T');
    const data = new Date(normalizada);
    if (Number.isNaN(data.getTime())) return String(isoOuSql);
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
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
    if (!theadHistorico) return;

    if (podeVerSensiveis) {
        theadHistorico.innerHTML = `
            <tr>
                <th colspan="3">Pessoa / Acesso</th>
                <th colspan="4">Destino / Horários / Veículo</th>
            </tr>
            <tr>
                <th>Nome / Tipo</th>
                <th>Documento</th>
                <th>Destino (Rua / Bloco / Lote)</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Obs.</th>
                <th>Veículo / Placa</th>
            </tr>
        `;
    } else {
        theadHistorico.innerHTML = `
            <tr>
                <th colspan="2">Pessoa / Acesso</th>
                <th colspan="4">Destino / Horários / Veículo</th>
            </tr>
            <tr>
                <th>Nome / Tipo</th>
                <th>Destino (Rua / Bloco / Lote)</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Obs.</th>
                <th>Veículo / Placa</th>
            </tr>
        `;
    }
}

function renderizarLinhas(registros, podeVerSensiveis) {
    if (!tbodyHistorico) return;

    const totalColunas = podeVerSensiveis ? 7 : 6;

    if (!Array.isArray(registros) || registros.length === 0) {
        tbodyHistorico.innerHTML = `
            <tr>
                <td colspan="${totalColunas}">Nenhuma movimentação encontrada para os filtros selecionados.</td>
            </tr>
        `;
        return;
    }

    tbodyHistorico.innerHTML = registros.map((r) => {
        const tipoRotulo = [r.origem, r.subtipo].filter(Boolean).join(' • ');
        const nomeTipoHtml = `<strong>${escaparHtml(r.nome_pessoa)}</strong><br><small>${escaparHtml(tipoRotulo)}</small>`;

        const destinoPartes = [
            r.nome_rua ? `Rua: ${escaparHtml(r.nome_rua)}` : null,
            r.bloco ? `Bloco: ${escaparHtml(r.bloco)}` : null,
            r.numero_lote ? `Lote: ${escaparHtml(r.numero_lote)}` : null,
        ].filter(Boolean);
        const destinoHtml = destinoPartes.length ? destinoPartes.join(' • ') : '-';

        const entradaHtml = escaparHtml(formatarDataHora(r.entrada_em));
        const saidaHtml = r.saida_em
            ? escaparHtml(formatarDataHora(r.saida_em))
            : '<strong>No pátio</strong>';

        const obsHtml = r.obs ? escaparHtml(r.obs) : '-';

        const veiculoPartes = [
            r.veiculo_modelo || null,
            r.veiculo_cor || null,
            r.numero_placa ? `<strong>${escaparHtml(r.numero_placa)}</strong>` : null,
        ].filter(Boolean);
        const veiculoHtml = veiculoPartes.length ? veiculoPartes.join(' • ') : '-';

        if (podeVerSensiveis) {
            const docTexto = formatarDocumentoExibicao(r.tipo_documento, r.numero_documento);
            const bloqueadoTag = Number(r.bloqueado) === 1 ? ' (Bloqueado)' : '';

            return `
                <tr>
                    <td>${nomeTipoHtml}</td>
                    <td>${escaparHtml(docTexto + bloqueadoTag)}</td>
                    <td>${destinoHtml}</td>
                    <td>${entradaHtml}</td>
                    <td>${saidaHtml}</td>
                    <td>${obsHtml}</td>
                    <td>${veiculoHtml}</td>
                </tr>
            `;
        }

        return `
            <tr>
                <td>${nomeTipoHtml}</td>
                <td>${destinoHtml}</td>
                <td>${entradaHtml}</td>
                <td>${saidaHtml}</td>
                <td>${obsHtml}</td>
                <td>${veiculoHtml}</td>
            </tr>
        `;
    }).join('');
}

function popularFiltros(dados) {
    if (filtrosCarregados) return;

    preencherSelect(filtroRuaHistorico, dados.ruas || [], {
        placeholder: 'Todas as Ruas',
        valorKey: 'id',
        labelKey: 'nome',
    });

    const opcoesBlocos = (dados.blocos || []).map((b) => ({
        id: String(b),
        label: `Bloco ${b}`,
    }));
    preencherSelect(filtroBlocoHistorico, opcoesBlocos, {
        placeholder: 'Todos os Blocos',
        valorKey: 'id',
        labelKey: 'label',
    });

    filtrosCarregados = true;
}

async function carregarHistorico() {
    const params = new URLSearchParams();
    if (filtroOrigemHistorico.value) params.set('origem', filtroOrigemHistorico.value);
    if (filtroStatusHistorico.value) params.set('status', filtroStatusHistorico.value);
    if (filtroDataIniHistorico.value) params.set('data_ini', filtroDataIniHistorico.value);
    if (filtroDataFimHistorico.value) params.set('data_fim', filtroDataFimHistorico.value);
    if (filtroRuaHistorico.value) params.set('id_rua', filtroRuaHistorico.value);
    if (filtroBlocoHistorico.value) params.set('bloco', filtroBlocoHistorico.value);
    if (inputBuscaHistorico.value.trim()) params.set('busca', inputBuscaHistorico.value.trim());

    try {
        const qs = params.toString();
        const url = `../../api/listar_historico.php${qs ? `?${qs}` : ''}`;
        const resp = await fetch(url);
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar histórico.', 'erro');
            return;
        }

        popularFiltros(dados);
        const podeVerSensiveis = Boolean(dados.pode_ver_dados_sensiveis);
        renderizarCabecalho(podeVerSensiveis);
        renderizarLinhas(dados.registros || [], podeVerSensiveis);
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao buscar histórico.', 'erro');
    }
}

formFiltroHistorico.addEventListener('submit', (e) => e.preventDefault());

for (const campo of [
    filtroOrigemHistorico,
    filtroStatusHistorico,
    filtroDataIniHistorico,
    filtroDataFimHistorico,
    filtroRuaHistorico,
    filtroBlocoHistorico,
]) {
    campo.addEventListener('change', carregarHistorico);
}

inputBuscaHistorico.addEventListener('input', () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(carregarHistorico, 250);
});

carregarHistorico();