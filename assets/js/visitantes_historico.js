import { mostrarAlerta, preencherSelect } from './ui.js';

const formFiltroVisitantesHist = document.getElementById('formFiltroVisitantesHist');
const filtroTipoVisitante = document.getElementById('filtroTipoVisitante');
const filtroRuaVisitante = document.getElementById('filtroRuaVisitante');
const filtroBlocoVisitante = document.getElementById('filtroBlocoVisitante');
const filtroDataSaidaVisitante = document.getElementById('filtroDataSaidaVisitante');
const inputBuscaVisitanteHist = document.getElementById('inputBuscaVisitanteHist');

const cardDetalheSaida = document.getElementById('cardDetalheSaida');
const theadVisitantesHist = document.getElementById('theadVisitantesHist');
const tbodyVisitantesHist = document.getElementById('tbodyVisitantesHist');

let registrosCache = [];
let podeVerSensiveisCache = false;
let filtrosCarregados = false;
let timerBusca = null;

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function parseDataSql(isoOuSql) {
    if (!isoOuSql) return null;
    const normalizada = String(isoOuSql).replace(' ', 'T');
    const data = new Date(normalizada);
    return Number.isNaN(data.getTime()) ? null : data;
}

function formatarDataHora(isoOuSql) {
    if (!isoOuSql) return '-';
    const data = parseDataSql(isoOuSql);
    if (!data) return String(isoOuSql);
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function calcularPermanencia(entradaStr, saidaStr) {
    const entrada = parseDataSql(entradaStr);
    const saida = parseDataSql(saidaStr);
    if (!entrada || !saida) return '-';

    const diffMin = Math.max(0, Math.round((saida.getTime() - entrada.getTime()) / 60000));
    if (diffMin < 60) {
        return `${diffMin} min`;
    }
    const horas = Math.floor(diffMin / 60);
    const minutos = diffMin % 60;
    return minutos > 0 ? `${horas}h ${minutos}min` : `${horas}h`;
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

function fecharCardDetalhe() {
    if (!cardDetalheSaida) return;
    cardDetalheSaida.classList.add('escondido');
    cardDetalheSaida.innerHTML = '';
}

function abrirCardCompleto(item) {
    if (!cardDetalheSaida || !item) return;

    const destino = [
        item.nome_rua ? `Rua: ${escaparHtml(item.nome_rua)}` : null,
        item.bloco ? `Bloco: ${escaparHtml(item.bloco)}` : null,
        item.numero_lote ? `Lote: ${escaparHtml(item.numero_lote)}` : null,
    ].filter(Boolean).join(' • ') || '-';

    const veiculo = [
        item.veiculo_modelo || null,
        item.veiculo_cor || null,
        item.numero_placa
            ? `Placa: ${escaparHtml(item.numero_placa)}${item.tipo_placa ? ` (${escaparHtml(item.tipo_placa)})` : ''}`
            : null,
    ].filter(Boolean).join(' • ') || 'A pé / Sem veículo';

    const permanencia = calcularPermanencia(item.entrada_em, item.saida_em);
    const bloqueado = Number(item.bloqueado) === 1;

    const badgeBloqueioHtml = podeVerSensiveisCache
        ? `<span class="vis-hist-badge ${bloqueado ? 'vis-hist-badge-bloqueado' : ''}">${bloqueado ? 'Bloqueado' : 'Cadastro Liberado'}</span>`
        : '';

    const docCardHtml = podeVerSensiveisCache
        ? `
            <div class="vis-hist-item">
                <span class="vis-hist-label">Documento</span>
                <span class="vis-hist-valor">${escaparHtml(formatarDocumentoExibicao(item.tipo_documento, item.numero_documento))}</span>
            </div>
        `
        : '';

    cardDetalheSaida.innerHTML = `
        <div class="vis-hist-card-topo">
            <div>
                <h3 class="vis-hist-card-titulo">${escaparHtml(item.nome)}</h3>
                <div class="vis-hist-card-sub">
                    <span class="vis-hist-badge">${escaparHtml(item.tipo_visitante || 'Visitante')}</span>
                    <span class="vis-hist-badge vis-hist-badge-saida">${escaparHtml(item.status_saida || 'Saída registrada')}</span>
                    ${badgeBloqueioHtml}
                    <span class="vis-hist-badge">#${escaparHtml(item.id_movimentacao)}</span>
                </div>
            </div>
            <button type="button" id="btnFecharCardSaida">Fechar</button>
        </div>

        <div class="vis-hist-grade">
            ${docCardHtml}
            <div class="vis-hist-item">
                <span class="vis-hist-label">Destino</span>
                <span class="vis-hist-valor">${destino}</span>
            </div>
            <div class="vis-hist-item">
                <span class="vis-hist-label">Veículo</span>
                <span class="vis-hist-valor">${veiculo}</span>
            </div>
            <div class="vis-hist-item">
                <span class="vis-hist-label">Entrada</span>
                <span class="vis-hist-valor">${escaparHtml(formatarDataHora(item.entrada_em))}</span>
            </div>
            <div class="vis-hist-item">
                <span class="vis-hist-label">Saída</span>
                <span class="vis-hist-valor">${escaparHtml(formatarDataHora(item.saida_em))}</span>
            </div>
            <div class="vis-hist-item">
                <span class="vis-hist-label">Permanência</span>
                <span class="vis-hist-valor">${escaparHtml(permanencia)}</span>
            </div>
        </div>

        <div class="vis-hist-obs-box">
            <span class="vis-hist-label">Observação</span>
            <div class="vis-hist-valor">${escaparHtml(item.obs || 'Nenhuma observação registrada.')}</div>
        </div>
    `;

    cardDetalheSaida.classList.remove('escondido');

    const btnFechar = document.getElementById('btnFecharCardSaida');
    if (btnFechar) {
        btnFechar.addEventListener('click', fecharCardDetalhe);
    }
}

function renderizarCabecalho(podeVerSensiveis) {
    if (!theadVisitantesHist) return;

    if (podeVerSensiveis) {
        theadVisitantesHist.innerHTML = `
            <tr>
                <th colspan="3">Pessoa &amp; Destino</th>
                <th colspan="4">Movimentação &amp; Detalhes</th>
            </tr>
            <tr>
                <th>Nome / Tipo</th>
                <th>Documento</th>
                <th>Destino</th>
                <th>Entrada / Permanência</th>
                <th>Saída</th>
                <th>Veículo / Obs.</th>
                <th>Ação</th>
            </tr>
        `;
    } else {
        theadVisitantesHist.innerHTML = `
            <tr>
                <th colspan="2">Pessoa &amp; Destino</th>
                <th colspan="4">Movimentação &amp; Detalhes</th>
            </tr>
            <tr>
                <th>Nome / Tipo</th>
                <th>Destino</th>
                <th>Entrada / Permanência</th>
                <th>Saída</th>
                <th>Veículo / Obs.</th>
                <th>Ação</th>
            </tr>
        `;
    }
}

function renderizarLinhas(registros, podeVerSensiveis) {
    if (!tbodyVisitantesHist) return;

    const totalColunas = podeVerSensiveis ? 7 : 6;

    if (!Array.isArray(registros) || registros.length === 0) {
        tbodyVisitantesHist.innerHTML = `
            <tr>
                <td colspan="${totalColunas}">Nenhuma saída registrada encontrada com esses filtros.</td>
            </tr>
        `;
        return;
    }

    tbodyVisitantesHist.innerHTML = registros.map((r) => {
        const pessoaHtml = `
            <strong>${escaparHtml(r.nome)}</strong><br>
            <small>${escaparHtml(r.tipo_visitante || 'Visitante')}</small>
        `;

        const destino = [
            r.nome_rua ? `Rua: ${escaparHtml(r.nome_rua)}` : null,
            r.bloco ? `Bloco: ${escaparHtml(r.bloco)}` : null,
            r.numero_lote ? `Lote: ${escaparHtml(r.numero_lote)}` : null,
        ].filter(Boolean).join(' • ') || '-';

        const permanencia = calcularPermanencia(r.entrada_em, r.saida_em);
        const entradaHtml = `
            <span>${escaparHtml(formatarDataHora(r.entrada_em))}</span><br>
            <small>Permanência: ${escaparHtml(permanencia)}</small>
        `;

        const veiculoObs = [
            r.numero_placa ? `Placa: ${escaparHtml(r.numero_placa)}` : null,
            r.veiculo_modelo ? escaparHtml(r.veiculo_modelo) : null,
            r.obs ? `Obs: ${escaparHtml(r.obs)}` : null,
        ].filter(Boolean).join(' • ') || '-';

        const btnCardHtml = `
            <button
                type="button"
                class="btn-abrir-card-saida"
                data-id-mov="${r.id_movimentacao}"
            >Ver card</button>
        `;

        if (podeVerSensiveis) {
            const docTexto = formatarDocumentoExibicao(r.tipo_documento, r.numero_documento);
            const bloqueadoTag = Number(r.bloqueado) === 1 ? ' • Bloqueado' : '';

            return `
                <tr>
                    <td>${pessoaHtml}</td>
                    <td>${escaparHtml(docTexto + bloqueadoTag)}</td>
                    <td>${destino}</td>
                    <td>${entradaHtml}</td>
                    <td><strong>${escaparHtml(formatarDataHora(r.saida_em))}</strong></td>
                    <td>${veiculoObs}</td>
                    <td>${btnCardHtml}</td>
                </tr>
            `;
        }

        return `
            <tr>
                <td>${pessoaHtml}</td>
                <td>${destino}</td>
                <td>${entradaHtml}</td>
                <td><strong>${escaparHtml(formatarDataHora(r.saida_em))}</strong></td>
                <td>${veiculoObs}</td>
                <td>${btnCardHtml}</td>
            </tr>
        `;
    }).join('');

    for (const btn of tbodyVisitantesHist.querySelectorAll('.btn-abrir-card-saida')) {
        btn.addEventListener('click', () => {
            const idMov = Number(btn.dataset.idMov);
            const encontrado = registrosCache.find((item) => Number(item.id_movimentacao) === idMov);
            if (encontrado) {
                abrirCardCompleto(encontrado);
            }
        });
    }
}

function popularFiltros(dados) {
    if (filtrosCarregados) return;

    const tiposPadrao = ['Visitante', 'Entregador', 'Prestador de Serviço', 'Frequente'];
    const tiposBanco = Array.isArray(dados.tipos) ? dados.tipos : [];
    const todosTipos = Array.from(new Set([...tiposPadrao, ...tiposBanco]))
        .filter(Boolean)
        .map((t) => ({ id: String(t), label: String(t) }));

    preencherSelect(filtroTipoVisitante, todosTipos, {
        placeholder: 'Todos',
        valorKey: 'id',
        labelKey: 'label',
    });

    preencherSelect(filtroRuaVisitante, dados.ruas || [], {
        placeholder: 'Todas as Ruas',
        valorKey: 'id',
        labelKey: 'nome',
    });

    const opcoesBlocos = (dados.blocos || []).map((b) => ({
        id: String(b),
        label: `Bloco ${b}`,
    }));
    preencherSelect(filtroBlocoVisitante, opcoesBlocos, {
        placeholder: 'Todos os Blocos',
        valorKey: 'id',
        labelKey: 'label',
    });

    filtrosCarregados = true;
}

async function carregarHistoricoVisitantes() {
    const params = new URLSearchParams();
    if (filtroTipoVisitante.value) params.set('tipo', filtroTipoVisitante.value);
    if (filtroRuaVisitante.value) params.set('id_rua', filtroRuaVisitante.value);
    if (filtroBlocoVisitante.value) params.set('bloco', filtroBlocoVisitante.value);
    if (filtroDataSaidaVisitante.value) params.set('data_saida', filtroDataSaidaVisitante.value);
    if (inputBuscaVisitanteHist.value.trim()) params.set('busca', inputBuscaVisitanteHist.value.trim());

    try {
        const qs = params.toString();
        const url = `../../api/listar_visitantes_historico.php${qs ? `?${qs}` : ''}`;
        const resp = await fetch(url);
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar histórico de visitantes.', 'erro');
            return;
        }

        popularFiltros(dados);
        podeVerSensiveisCache = Boolean(dados.pode_ver_dados_sensiveis);
        registrosCache = Array.isArray(dados.registros) ? dados.registros : [];

        renderizarCabecalho(podeVerSensiveisCache);
        renderizarLinhas(registrosCache, podeVerSensiveisCache);
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao buscar histórico de visitantes.', 'erro');
    }
}

formFiltroVisitantesHist.addEventListener('submit', (e) => e.preventDefault());

for (const campo of [
    filtroTipoVisitante,
    filtroRuaVisitante,
    filtroBlocoVisitante,
    filtroDataSaidaVisitante,
]) {
    campo.addEventListener('change', carregarHistoricoVisitantes);
}

inputBuscaVisitanteHist.addEventListener('input', () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(carregarHistoricoVisitantes, 250);
});

carregarHistoricoVisitantes();