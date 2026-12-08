import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const formNovaPessoa = document.getElementById('formNovaPessoa');
const btnSalvarNovaPessoa = document.getElementById('btnSalvarNovaPessoa');

const selectTipoPessoa = document.getElementById('selectTipoPessoa');
const inputNomeCompletoEl = document.getElementById('inputPessoaNomeCompleto');
const tipoSeProprietario = document.getElementById('tipoSeProprietario');
const tipoSeComum = document.getElementById('tipoSeComum');

const listaLotesProprietario = document.getElementById('listaLotesProprietario');
const btnAdicionarLoteProp = document.getElementById('btnAdicionarLoteProp');

const selectTipoDeDocumento = document.getElementById('selectTipoDeDocumento');
const inputNumeroDoDocumento = document.getElementById('inputNumeroDoDocumento');

const possuiVeiculo = document.getElementById('possuiVeiculo');
const formVeiculo = document.getElementById('form-veiculo');

// Selects do funil em cascata (Morador / Aluguel)
const filtroRuaComum = document.getElementById('filtroRuaComum');
const filtroBlocoComum = document.getElementById('filtroBlocoComum');
const selectProprietarioExistente = document.getElementById('selectProprietarioExistente');
const selectLoteExistente = document.getElementById('selectLoteExistente');
const selectCasaExistente = document.getElementById('selectCasaExistente');

const inputVeiculoModeloEl = document.getElementById('inputVeiculoModelo');
const inputVeiculoCorEl = document.getElementById('inputVeiculoCor');
const selectTipoPlacaEl = document.getElementById('selectTipoPlaca');
const inputNumeroPlacaEl = document.getElementById('inputNumeroPlaca');

const cardResumoCadastro = document.getElementById('cardResumoCadastro');

let opcoesRuasCache = [];
let todosOsLotes = [];
let todasAsCasas = [];
let contadorLinhasLote = 1;

async function lerJsonSeguro(resp) {
    const texto = await resp.text();
    try {
        return JSON.parse(texto);
    } catch {
        throw new Error(`Resposta não-JSON (${resp.status}): ${texto}`);
    }
}

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function popularSelectRua(selectEl, valorAtual = '') {
    if (!selectEl) return;
    preencherSelect(selectEl, opcoesRuasCache, {
        placeholder: 'Selecione a Rua',
        valorKey: 'id',
        labelKey: 'nome',
    });
    if (valorAtual && opcoesRuasCache.some((r) => String(r.id) === String(valorAtual))) {
        selectEl.value = String(valorAtual);
    }
}

function criarLinhaLoteProprietario() {
    if (!listaLotesProprietario) return;

    const idx = contadorLinhasLote++;
    const linha = document.createElement('div');
    linha.className = 'linha-lote-proprietario';
    linha.dataset.indice = String(idx);
    linha.style.cssText =
        'display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc;';

    linha.innerHTML = `
        <div>
            <label for="selectRua_${idx}">Rua</label>
            <select id="selectRua_${idx}" class="prop-rua" name="id_rua[]">
                <option value="">Selecione a Rua</option>
            </select>
        </div>

        <div>
            <label for="inputBloco_${idx}">Bloco</label>
            <input type="text" class="prop-bloco" id="inputBloco_${idx}" name="bloco[]" placeholder="Bloco (ex.: A)" maxlength="1">
        </div>

        <div>
            <label for="inputNumeroLote_${idx}">Lote</label>
            <input type="number" class="prop-lote" id="inputNumeroLote_${idx}" name="numero_lote[]" placeholder="Nº do Lote" min="1">
        </div>

        <div>
            <label for="inputNumeroCasa_${idx}">Casa</label>
            <input type="text" class="prop-casa" id="inputNumeroCasa_${idx}" name="numero_casa[]" placeholder="Número da Casa" maxlength="45">
        </div>

        <button type="button" class="btn-remover-lote-prop" title="Excluir este lote" aria-label="Excluir este lote" style="padding: 8px 13px; font-size: 1.15rem; font-weight: 700; border-radius: 6px; background: #dc2626; color: #fff; cursor: pointer;">×</button>
    `;

    const selectNovaRua = linha.querySelector('.prop-rua');
    popularSelectRua(selectNovaRua);

    const btnRemover = linha.querySelector('.btn-remover-lote-prop');
    btnRemover.addEventListener('click', () => {
        linha.remove();
        atualizarCardResumo();
    });

    for (const campo of linha.querySelectorAll('select, input')) {
        campo.addEventListener('input', atualizarCardResumo);
        campo.addEventListener('change', atualizarCardResumo);
    }

    listaLotesProprietario.appendChild(linha);
    atualizarCardResumo();
}

function resetarLinhasLoteProprietario() {
    if (!listaLotesProprietario) return;
    const linhasExtras = listaLotesProprietario.querySelectorAll('.linha-lote-proprietario:not([data-indice="0"])');
    for (const extra of linhasExtras) {
        extra.remove();
    }

    const primeira = listaLotesProprietario.querySelector('.linha-lote-proprietario[data-indice="0"]');
    if (primeira) {
        const rua0 = primeira.querySelector('.prop-rua');
        const bloco0 = primeira.querySelector('.prop-bloco');
        const lote0 = primeira.querySelector('.prop-lote');
        const casa0 = primeira.querySelector('.prop-casa');
        if (rua0) popularSelectRua(rua0, '');
        if (bloco0) bloco0.value = '';
        if (lote0) lote0.value = '';
        if (casa0) casa0.value = '';
    }
}

function coletarLotesProprietario() {
    if (!listaLotesProprietario) return [];
    const linhas = Array.from(listaLotesProprietario.querySelectorAll('.linha-lote-proprietario'));
    return linhas.map((linha) => {
        const ruaEl = linha.querySelector('.prop-rua');
        const blocoEl = linha.querySelector('.prop-bloco');
        const loteEl = linha.querySelector('.prop-lote');
        const casaEl = linha.querySelector('.prop-casa');

        return {
            id_rua: ruaEl && ruaEl.value ? Number(ruaEl.value) : null,
            nome_rua: ruaEl && ruaEl.selectedIndex > 0 ? ruaEl.options[ruaEl.selectedIndex].text : '',
            bloco: blocoEl ? blocoEl.value.trim().toUpperCase() : '',
            numero_lote: loteEl && loteEl.value ? Number(loteEl.value) : null,
            numero_casa: casaEl ? casaEl.value.trim() : '',
        };
    });
}

if (btnAdicionarLoteProp) {
    btnAdicionarLoteProp.addEventListener('click', criarLinhaLoteProprietario);
}

// Retorna apenas o número do lote
function extrairNumeroLote(lote) {
    if (!lote) return '';
    if (lote.numero_lote !== undefined && lote.numero_lote !== null && String(lote.numero_lote).trim() !== '') {
        return String(lote.numero_lote).trim();
    }
    if (lote.lote !== undefined && lote.lote !== null && String(lote.lote).trim() !== '') {
        return String(lote.lote).trim();
    }
    const match = String(lote.descricao_lote || '').match(/lote\s*[:#-]?\s*([a-z0-9]+)/i);
    return match ? match[1] : String(lote.id ?? '');
}

// Retorna o número da casa vinculado ao lote (se vier na resposta da API)
function extrairNumeroCasa(lote) {
    if (!lote) return '';
    return String(lote.numero_casa ?? lote.casa ?? '').trim();
}

// Preenche o <select id="selectCasaExistente"> com os números das casas correspondentes ao lote
function atualizarSelectCasa(loteEncontrado, manterCasaValor = '') {
    if (!selectCasaExistente) return;

    if (!loteEncontrado) {
        preencherSelect(selectCasaExistente, [], {
            placeholder: 'Selecionar Casa',
            valorKey: 'id',
            labelKey: 'label',
        });
        selectCasaExistente.value = '';
        return;
    }

    const casasDoLote = todasAsCasas.filter((c) => {
        const bateIdLote = String(c.id_lote) === String(loteEncontrado.id);
        const bateMesmoLoteFisico =
            String(c.id_rua) === String(loteEncontrado.id_rua) &&
            String(c.bloco) === String(loteEncontrado.bloco) &&
            String(c.numero_lote) === String(loteEncontrado.numero_lote);
        return bateIdLote || bateMesmoLoteFisico;
    });

    const casasSet = new Set();
    for (const c of casasDoLote) {
        const num = String(c.numero ?? '').trim();
        if (num) casasSet.add(num);
    }

    if (casasSet.size === 0 && loteEncontrado.numero_casa) {
        const numFallback = String(loteEncontrado.numero_casa).trim();
        if (numFallback) casasSet.add(numFallback);
    }

    const opcoesCasas = Array.from(casasSet).map((num) => ({
        id: num,
        label: num,
    }));

    preencherSelect(selectCasaExistente, opcoesCasas, {
        placeholder: opcoesCasas.length ? 'Selecionar Casa' : 'Sem casa cadastrada',
        valorKey: 'id',
        labelKey: 'label',
    });

    const alvo = manterCasaValor || String(loteEncontrado.numero_casa ?? '').trim();
    if (alvo && casasSet.has(alvo)) {
        selectCasaExistente.value = alvo;
    } else if (opcoesCasas.length === 1) {
        selectCasaExistente.value = opcoesCasas[0].id;
    } else {
        selectCasaExistente.value = '';
    }
}

function obterCasaSelecionada() {
    const tipo = selectTipoPessoa.value;
    if (tipo === 'Proprietário') {
        const lotes = coletarLotesProprietario();
        return lotes[0]?.numero_casa || '';
    }
    if (tipo === 'Morador' || tipo === 'Aluguel') {
        return selectCasaExistente ? selectCasaExistente.value.trim() : '';
    }
    return '';
}

function atualizarFunilSelects({
    manterRua = '',
    manterBloco = '',
    manterProprietarioId = '',
    manterLoteId = '',
    manterCasa = '',
} = {}) {
    const ruaAtual = manterRua || filtroRuaComum.value;
    const blocoAtual = manterBloco || filtroBlocoComum.value;
    const propAtual = manterProprietarioId || selectProprietarioExistente.value;
    const loteAtual = manterLoteId || selectLoteExistente.value;

    // 1. Ruas
    const baseRuas = todosOsLotes.filter((l) => {
        const okBloco = !blocoAtual || String(l.bloco) === blocoAtual;
        const okProp = !propAtual || String(l.id_proprietario) === propAtual;
        const okLote = !loteAtual || String(l.id) === loteAtual;
        return okBloco && okProp && okLote;
    });

    const mapaRuas = new Map();
    for (const l of baseRuas) {
        if (l.id_rua !== undefined && l.id_rua !== null) {
            mapaRuas.set(String(l.id_rua), { id: String(l.id_rua), nome: l.nome_rua });
        }
    }
    preencherSelect(filtroRuaComum, Array.from(mapaRuas.values()), {
        placeholder: 'Todas as Ruas',
        valorKey: 'id',
        labelKey: 'nome',
    });
    if (ruaAtual && mapaRuas.has(String(ruaAtual))) {
        filtroRuaComum.value = String(ruaAtual);
    }

    const ruaFiltrada = filtroRuaComum.value;

    // 2. Blocos
    const baseBlocos = todosOsLotes.filter((l) => {
        const okRua = !ruaFiltrada || String(l.id_rua) === ruaFiltrada;
        const okProp = !propAtual || String(l.id_proprietario) === propAtual;
        const okLote = !loteAtual || String(l.id) === loteAtual;
        return okRua && okProp && okLote;
    });

    const blocosSet = new Set();
    for (const l of baseBlocos) {
        if (l.bloco !== undefined && l.bloco !== null && String(l.bloco).trim() !== '') {
            blocosSet.add(String(l.bloco).trim());
        }
    }
    const opcoesBlocos = Array.from(blocosSet)
        .sort()
        .map((b) => ({ id: b, nome: `Bloco ${b}` }));
    preencherSelect(filtroBlocoComum, opcoesBlocos, {
        placeholder: 'Todos os Blocos',
        valorKey: 'id',
        labelKey: 'nome',
    });
    if (blocoAtual && blocosSet.has(String(blocoAtual))) {
        filtroBlocoComum.value = String(blocoAtual);
    }

    const blocoFiltrado = filtroBlocoComum.value;

    // 3. Proprietários (somente o nome)
    const baseProps = todosOsLotes.filter((l) => {
        const okRua = !ruaFiltrada || String(l.id_rua) === ruaFiltrada;
        const okBloco = !blocoFiltrado || String(l.bloco) === blocoFiltrado;
        const okLote = !loteAtual || String(l.id) === loteAtual;
        return okRua && okBloco && okLote;
    });

    const mapaProps = new Map();
    for (const l of baseProps) {
        const pid = String(l.id_proprietario ?? '');
        if (pid && !mapaProps.has(pid)) {
            mapaProps.set(pid, {
                id: pid,
                nome: String(l.nome_proprietario || '').trim() || 'Proprietário',
            });
        }
    }
    preencherSelect(selectProprietarioExistente, Array.from(mapaProps.values()), {
        placeholder: 'Selecionar Proprietário',
        valorKey: 'id',
        labelKey: 'nome',
    });
    if (propAtual && mapaProps.has(String(propAtual))) {
        selectProprietarioExistente.value = String(propAtual);
    }

    const propFiltrado = selectProprietarioExistente.value;

    // 4. Lotes (somente o número do lote)
    const baseLotes = todosOsLotes.filter((l) => {
        const okRua = !ruaFiltrada || String(l.id_rua) === ruaFiltrada;
        const okBloco = !blocoFiltrado || String(l.bloco) === blocoFiltrado;
        const okProp = !propFiltrado || String(l.id_proprietario) === propFiltrado;
        return okRua && okBloco && okProp;
    });

    const opcoesLotes = baseLotes.map((l) => ({
        id: String(l.id),
        numero: extrairNumeroLote(l),
    }));
    preencherSelect(selectLoteExistente, opcoesLotes, {
        placeholder: 'Selecionar Lote',
        valorKey: 'id',
        labelKey: 'numero',
    });
    if (loteAtual && opcoesLotes.some((l) => l.id === String(loteAtual))) {
        selectLoteExistente.value = String(loteAtual);
    }

    const loteSelecionadoObj = todosOsLotes.find(
        (l) => String(l.id) === String(selectLoteExistente.value)
    ) || null;

    atualizarSelectCasa(loteSelecionadoObj, manterCasa);
    atualizarCardResumo();
}

async function carregarOpcoesFormulario() {
    try {
        const resp = await fetch('../../api/listar_opcoes_cadastro.php');
        const dados = await lerJsonSeguro(resp);
        if (!resp.ok || !dados.ok) return;

        opcoesRuasCache = dados.ruas || [];
        for (const selectEl of document.querySelectorAll('.prop-rua')) {
            popularSelectRua(selectEl, selectEl.value);
        }

        todosOsLotes = dados.lotes || [];
        todasAsCasas = dados.casas || [];
        atualizarFunilSelects();
    } catch (err) {
        console.error('Erro ao carregar opções:', err);
    }
}

filtroRuaComum.addEventListener('change', () => {
    atualizarFunilSelects({
        manterRua: filtroRuaComum.value,
        manterBloco: '',
        manterProprietarioId: '',
        manterLoteId: '',
        manterCasa: '',
    });
});

filtroBlocoComum.addEventListener('change', () => {
    atualizarFunilSelects({
        manterRua: filtroRuaComum.value,
        manterBloco: filtroBlocoComum.value,
        manterProprietarioId: '',
        manterLoteId: '',
        manterCasa: '',
    });
});

selectProprietarioExistente.addEventListener('change', () => {
    const propId = selectProprietarioExistente.value;
    const lotesDoProp = propId
        ? todosOsLotes.filter((l) => {
            const okProp = String(l.id_proprietario) === propId;
            const okRua = !filtroRuaComum.value || String(l.id_rua) === filtroRuaComum.value;
            const okBloco = !filtroBlocoComum.value || String(l.bloco) === filtroBlocoComum.value;
            return okProp && okRua && okBloco;
        })
        : [];

    const loteSelecionado = lotesDoProp.length === 1 ? String(lotesDoProp[0].id) : '';

    atualizarFunilSelects({
        manterRua: filtroRuaComum.value,
        manterBloco: filtroBlocoComum.value,
        manterProprietarioId: propId,
        manterLoteId: loteSelecionado,
        manterCasa: '',
    });
});

selectLoteExistente.addEventListener('change', () => {
    const loteId = selectLoteExistente.value;
    const loteObj = todosOsLotes.find((l) => String(l.id) === loteId);
    const propVinculado = loteObj ? String(loteObj.id_proprietario) : selectProprietarioExistente.value;

    atualizarFunilSelects({
        manterRua: filtroRuaComum.value,
        manterBloco: filtroBlocoComum.value,
        manterProprietarioId: propVinculado,
        manterLoteId: loteId,
        manterCasa: '',
    });
});

if (selectCasaExistente) {
    selectCasaExistente.addEventListener('change', atualizarCardResumo);
}

function atualizarEstadoVeiculo() {
    if (possuiVeiculo.checked) {
        formVeiculo.classList.remove('escondido');
        formVeiculo.style.display = 'flex';
    } else {
        formVeiculo.classList.add('escondido');
        formVeiculo.style.display = 'none';
    }
    atualizarCardResumo();
}

function atualizarEstadoTipoPessoa() {
    const tipo = selectTipoPessoa.value;
    if (tipo === 'Morador' || tipo === 'Aluguel') {
        tipoSeProprietario.classList.add('escondido');
        tipoSeComum.classList.remove('escondido');
        const loteObj = todosOsLotes.find((l) => String(l.id) === String(selectLoteExistente.value));
        atualizarSelectCasa(loteObj || null);
    } else {
        tipoSeProprietario.classList.remove('escondido');
        tipoSeComum.classList.add('escondido');
    }
    atualizarCardResumo();
}

function formatarDocumento() {
    const tipo = selectTipoDeDocumento.value;
    if (!tipo) {
        inputNumeroDoDocumento.value = '';
        inputNumeroDoDocumento.disabled = true;
        atualizarCardResumo();
        return;
    }

    inputNumeroDoDocumento.disabled = false;
    let valor = inputNumeroDoDocumento.value.replace(/\D/g, '');

    if (tipo === 'CPF') {
        valor = valor.slice(0, 11);
        valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
        valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
        valor = valor.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else if (tipo === 'RG') {
        valor = valor.slice(0, 9);
        valor = valor.replace(/(\d{2})(\d)/, '$1.$2');
        valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
        valor = valor.replace(/(\d{3})(\d{1})$/, '$1-$2');
    } else if (tipo === 'CNH') {
        valor = valor.slice(0, 11);
    }

    inputNumeroDoDocumento.value = valor;
    atualizarCardResumo();
}

function atualizarCardResumo() {
    if (!cardResumoCadastro) return;

    const tipo = selectTipoPessoa.value;
    const nome = inputNomeCompletoEl.value.trim();
    const tipoDoc = selectTipoDeDocumento.value;
    const numDoc = inputNumeroDoDocumento.value.trim();
    const casa = obterCasaSelecionada();

    let resumoEnderecoHtml = '';

    if (tipo === 'Proprietário') {
        const lotesProp = coletarLotesProprietario();
        const temAlgumLote = lotesProp.some((l) => l.nome_rua || l.bloco || l.numero_lote || l.numero_casa);

        if (temAlgumLote) {
            const itensHtml = lotesProp.map((l, i) => {
                const partes = [
                    l.nome_rua ? `Rua: ${escaparHtml(l.nome_rua)}` : null,
                    l.bloco ? `Bloco: ${escaparHtml(l.bloco)}` : null,
                    l.numero_lote ? `Lote: ${escaparHtml(l.numero_lote)}` : null,
                    l.numero_casa ? `Casa: ${escaparHtml(l.numero_casa)}` : null,
                ].filter(Boolean);
                return `<p style="margin: 4px 0;"><strong>Imóvel ${i + 1}:</strong> ${partes.length ? partes.join(' • ') : '-'}</p>`;
            }).join('');
            resumoEnderecoHtml = itensHtml;
        }
    } else if (tipo === 'Morador' || tipo === 'Aluguel') {
        const loteObj = todosOsLotes.find((l) => String(l.id) === String(selectLoteExistente.value));
        const ruaTexto = loteObj?.nome_rua || (filtroRuaComum.selectedIndex > 0 ? filtroRuaComum.options[filtroRuaComum.selectedIndex].text : '');
        const blocoTexto = loteObj?.bloco || (filtroBlocoComum.selectedIndex > 0 ? filtroBlocoComum.options[filtroBlocoComum.selectedIndex].text.replace(/^Bloco\s+/i, '') : '');
        const loteTexto = loteObj ? extrairNumeroLote(loteObj) : (selectLoteExistente.selectedIndex > 0 ? selectLoteExistente.options[selectLoteExistente.selectedIndex].text : '');
        const propTexto = loteObj?.nome_proprietario || (selectProprietarioExistente.selectedIndex > 0 ? selectProprietarioExistente.options[selectProprietarioExistente.selectedIndex].text : '');

        if (ruaTexto || blocoTexto || loteTexto || propTexto || casa) {
            resumoEnderecoHtml = `
                <p style="margin: 4px 0;"><strong>Rua:</strong> ${escaparHtml(ruaTexto || '-')}</p>
                <p style="margin: 4px 0;"><strong>Bloco:</strong> ${escaparHtml(blocoTexto || '-')}</p>
                <p style="margin: 4px 0;"><strong>Lote:</strong> ${escaparHtml(loteTexto || '-')}</p>
                <p style="margin: 4px 0;"><strong>Proprietário:</strong> ${escaparHtml(propTexto || '-')}</p>
                <p style="margin: 4px 0;"><strong>Casa:</strong> ${escaparHtml(casa || '-')}</p>
            `;
        }
    }

    const temAlgumaInfo = Boolean(tipo || nome || resumoEnderecoHtml);
    if (!temAlgumaInfo) {
        cardResumoCadastro.classList.add('escondido');
        cardResumoCadastro.innerHTML = '';
        return;
    }

    const propVinculadoTexto = tipo === 'Aluguel'
        ? (() => {
            const loteObj = todosOsLotes.find((l) => String(l.id) === String(selectLoteExistente.value));
            const p = loteObj?.nome_proprietario || (selectProprietarioExistente.selectedIndex > 0 ? selectProprietarioExistente.options[selectProprietarioExistente.selectedIndex].text : '');
            return `<p style="margin: 8px 0 0; font-weight: 600;">Tipo de vínculo: Aluguel${p ? ` • Proprietário: ${escaparHtml(p)}` : ''}.</p>`;
        })()
        : '';

    let resumoVeiculo = '';
    if (possuiVeiculo.checked) {
        const modelo = inputVeiculoModeloEl.value.trim();
        const cor = inputVeiculoCorEl.value.trim();
        const tipoPlaca = selectTipoPlacaEl.value;
        const numPlaca = inputNumeroPlacaEl.value.trim().toUpperCase();
        const partesCarro = [modelo, cor, tipoPlaca && numPlaca ? `${tipoPlaca}: ${numPlaca}` : numPlaca].filter(Boolean);
        if (partesCarro.length) {
            resumoVeiculo = `<p style="margin: 4px 0 0;"><strong>Veículo:</strong> ${escaparHtml(partesCarro.join(' • '))}</p>`;
        }
    }

    cardResumoCadastro.innerHTML = `
        <h3 style="margin: 0 0 8px;">Resumo das Informações</h3>
        <p style="margin: 4px 0;"><strong>Tipo:</strong> ${escaparHtml(tipo || '-')}</p>
        <p style="margin: 4px 0;"><strong>Nome:</strong> ${escaparHtml(nome || '-')}</p>
        <p style="margin: 4px 0;"><strong>Documento:</strong> ${escaparHtml(tipoDoc && numDoc ? `${tipoDoc} - ${numDoc}` : (tipoDoc || '-'))}</p>
        ${resumoEnderecoHtml}
        ${resumoVeiculo}
        ${propVinculadoTexto}
    `;
    cardResumoCadastro.classList.remove('escondido');
}

possuiVeiculo.addEventListener('change', atualizarEstadoVeiculo);
selectTipoPessoa.addEventListener('change', atualizarEstadoTipoPessoa);

for (const el of [
    inputNomeCompletoEl,
    inputVeiculoModeloEl,
    inputVeiculoCorEl,
    selectTipoPlacaEl,
    inputNumeroPlacaEl,
]) {
    if (el) {
        el.addEventListener('input', atualizarCardResumo);
        el.addEventListener('change', atualizarCardResumo);
    }
}

if (listaLotesProprietario) {
    listaLotesProprietario.addEventListener('input', atualizarCardResumo);
    listaLotesProprietario.addEventListener('change', atualizarCardResumo);
}

selectTipoDeDocumento.addEventListener('change', () => {
    inputNumeroDoDocumento.value = '';
    formatarDocumento();
    if (!inputNumeroDoDocumento.disabled) {
        inputNumeroDoDocumento.focus();
    }
});

inputNumeroDoDocumento.addEventListener('input', formatarDocumento);

formNovaPessoa.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const tipoPessoa = selectTipoPessoa.value;
    const nomeCompleto = inputNomeCompletoEl.value.trim();
    const tipoDocumento = selectTipoDeDocumento.value;
    const numeroDocumento = inputNumeroDoDocumento.value.replace(/\D/g, '');
    const lotesProp = coletarLotesProprietario();
    const primeiroLote = lotesProp[0] || {};

    if (!tipoPessoa) {
        mostrarAlerta('Selecione o tipo de pessoa.', 'atencao');
        return;
    }
    if (!nomeCompleto) {
        mostrarAlerta('Nome completo não pode ser vazio.', 'atencao');
        return;
    }
    if (!tipoDocumento || !numeroDocumento) {
        mostrarAlerta('Selecione o documento e informe o número.', 'atencao');
        return;
    }

    const payload = {
        tipo_pessoa: tipoPessoa,
        nome_completo: nomeCompleto,
        tipo_documento: tipoDocumento,
        numero_documento: numeroDocumento,
        endereco: {
            id_rua: primeiroLote.id_rua ?? null,
            bloco: primeiroLote.bloco ?? '',
            numero_lote: primeiroLote.numero_lote ?? null,
            id_lote_existente: selectLoteExistente.value ? Number(selectLoteExistente.value) : null,
            numero_casa: obterCasaSelecionada(),
        },
        enderecos_proprietario: tipoPessoa === 'Proprietário' ? lotesProp : [],
        veiculo: possuiVeiculo.checked ? {
            modelo: inputVeiculoModeloEl.value.trim(),
            cor: inputVeiculoCorEl.value.trim(),
            tipo_placa: selectTipoPlacaEl.value,
            numero_placa: inputNumeroPlacaEl.value.trim().toUpperCase(),
        } : null,
    };

    try {
        setBotaoCarregando(btnSalvarNovaPessoa, true);

        const resp = await fetch('../../api/criar_pessoa.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const resultado = await lerJsonSeguro(resp);

        if (!resp.ok || !resultado.ok) {
            mostrarAlerta(resultado.mensagem || 'Erro ao salvar cadastro.', 'erro');
            return;
        }

        mostrarAlerta(resultado.mensagem || 'Cadastro salvo com sucesso!', 'sucesso');
        formNovaPessoa.reset();
        resetarLinhasLoteProprietario();
        atualizarEstadoVeiculo();
        atualizarEstadoTipoPessoa();
        formatarDocumento();
        carregarOpcoesFormulario();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação com o servidor.', 'erro');
    } finally {
        setBotaoCarregando(btnSalvarNovaPessoa, false);
    }
});

atualizarEstadoVeiculo();
atualizarEstadoTipoPessoa();
formatarDocumento();
carregarOpcoesFormulario();