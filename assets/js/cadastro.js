import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const formNovaPessoa = document.getElementById('formNovaPessoa');
const btnSalvarNovaPessoa = document.getElementById('btnSalvarNovaPessoa');

const selectTipoPessoa = document.getElementById('selectTipoPessoa');
const inputNomeCompletoEl = document.getElementById('inputPessoaNomeCompleto');
const tipoSeProprietario = document.getElementById('tipoSeProprietario');
const tipoSeComum = document.getElementById('tipoSeComum');

const selectTipoDeDocumento = document.getElementById('selectTipoDeDocumento');
const inputNumeroDoDocumento = document.getElementById('inputNumeroDoDocumento');

const possuiVeiculo = document.getElementById('possuiVeiculo');
const formVeiculo = document.getElementById('form-veiculo');

const selectRua = document.getElementById('selectRua');
const inputBlocoEl = document.getElementById('inputBloco');
const inputNumeroLoteEl = document.getElementById('inputNumeroLote');
const inputNumeroCasaEl = document.getElementById('inputNumeroCasa');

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

let todosOsLotes = [];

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

// Atualiza o <select id="selectCasaExistente"> conforme o lote selecionado
function atualizarSelectCasa(loteEncontrado, manterCasaValor = '') {
    if (!selectCasaExistente) return;

    const casasBase = loteEncontrado
        ? todosOsLotes.filter((l) => {
            const mesmaRua = String(l.id_rua) === String(loteEncontrado.id_rua);
            const mesmoBloco = String(l.bloco) === String(loteEncontrado.bloco);
            const mesmoLote = String(extrairNumeroLote(l)) === String(extrairNumeroLote(loteEncontrado));
            return mesmaRua && mesmoBloco && mesmoLote;
        })
        : [];

    const casasSet = new Set();
    for (const item of casasBase) {
        const numCasa = extrairNumeroCasa(item);
        if (numCasa) {
            casasSet.add(numCasa);
        }
    }

    const opcoesCasas = Array.from(casasSet).map((num) => ({
        id: num,
        label: num,
    }));

    preencherSelect(selectCasaExistente, opcoesCasas, {
        placeholder: opcoesCasas.length ? 'Selecionar Casa' : 'Sem casa vinculada',
        valorKey: 'id',
        labelKey: 'label',
    });

    const casaPadrao = manterCasaValor || extrairNumeroCasa(loteEncontrado);
    if (casaPadrao && casasSet.has(String(casaPadrao))) {
        selectCasaExistente.value = String(casaPadrao);
    } else if (opcoesCasas.length === 1) {
        selectCasaExistente.value = opcoesCasas[0].id;
    } else {
        selectCasaExistente.value = '';
    }
}

function obterCasaSelecionada() {
    const tipo = selectTipoPessoa.value;
    if (tipo === 'Proprietário') {
        return inputNumeroCasaEl ? inputNumeroCasaEl.value.trim() : '';
    }
    if (tipo === 'Morador' || tipo === 'Aluguel') {
        return selectCasaExistente ? selectCasaExistente.value.trim() : '';
    }
    return '';
}

/**
 * Funil em cascata entre:
 * filtroRuaComum -> filtroBlocoComum -> selectProprietarioExistente -> selectLoteExistente -> selectCasaExistente
 */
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

    // 1. Ruas disponíveis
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

    // 2. Blocos disponíveis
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

    // 3. Proprietários disponíveis (apenas o nome)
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

    // 4. Lotes disponíveis (apenas o número do lote)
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

// Carrega ruas e lotes existentes para popular os selects
async function carregarOpcoesFormulario() {
    try {
        const resp = await fetch('../../api/listar_opcoes_cadastro.php');
        const dados = await lerJsonSeguro(resp);
        if (!resp.ok || !dados.ok) return;

        preencherSelect(selectRua, dados.ruas || [], {
            placeholder: 'Selecione a Rua',
            valorKey: 'id',
            labelKey: 'nome',
        });

        todosOsLotes = dados.lotes || [];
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

    const loteUnicoOuPrimeiro = lotesDoProp.length === 1 ? String(lotesDoProp[0].id) : '';

    atualizarFunilSelects({
        manterRua: filtroRuaComum.value,
        manterBloco: filtroBlocoComum.value,
        manterProprietarioId: propId,
        manterLoteId: loteUnicoOuPrimeiro,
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

// Alterna exibição de veículo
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

// Alterna Proprietário x Morador / Aluguel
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

// Formata documento conforme tipo selecionado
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

// Card embaixo com todas as informações preenchidas
function atualizarCardResumo() {
    if (!cardResumoCadastro) return;

    const tipo = selectTipoPessoa.value;
    const nome = inputNomeCompletoEl.value.trim();
    const tipoDoc = selectTipoDeDocumento.value;
    const numDoc = inputNumeroDoDocumento.value.trim();
    const casa = obterCasaSelecionada();

    let ruaTexto = '';
    let blocoTexto = '';
    let loteTexto = '';
    let propTexto = '';

    if (tipo === 'Proprietário') {
        ruaTexto = selectRua.selectedIndex > 0 ? selectRua.options[selectRua.selectedIndex].text : '';
        blocoTexto = inputBlocoEl.value.trim().toUpperCase();
        loteTexto = inputNumeroLoteEl.value.trim();
        propTexto = nome;
    } else if (tipo === 'Morador' || tipo === 'Aluguel') {
        const loteObj = todosOsLotes.find((l) => String(l.id) === String(selectLoteExistente.value));
        ruaTexto = loteObj?.nome_rua || (filtroRuaComum.selectedIndex > 0 ? filtroRuaComum.options[filtroRuaComum.selectedIndex].text : '');
        blocoTexto = loteObj?.bloco || (filtroBlocoComum.selectedIndex > 0 ? filtroBlocoComum.options[filtroBlocoComum.selectedIndex].text.replace(/^Bloco\s+/i, '') : '');
        loteTexto = loteObj ? extrairNumeroLote(loteObj) : (selectLoteExistente.selectedIndex > 0 ? selectLoteExistente.options[selectLoteExistente.selectedIndex].text : '');
        propTexto = loteObj?.nome_proprietario || (selectProprietarioExistente.selectedIndex > 0 ? selectProprietarioExistente.options[selectProprietarioExistente.selectedIndex].text : '');
    }

    const temAlgumaInfo = Boolean(tipo || nome || ruaTexto || blocoTexto || loteTexto || propTexto || casa);
    if (!temAlgumaInfo) {
        cardResumoCadastro.classList.add('escondido');
        cardResumoCadastro.innerHTML = '';
        return;
    }

    const avisoAluguel = tipo === 'Aluguel'
        ? `<p style="margin: 8px 0 0; font-weight: 600;">Tipo de vínculo: Aluguel${propTexto ? ` • Proprietário: ${escaparHtml(propTexto)}` : ''}.</p>`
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
        <p style="margin: 4px 0;"><strong>Rua:</strong> ${escaparHtml(ruaTexto || '-')}</p>
        <p style="margin: 4px 0;"><strong>Bloco:</strong> ${escaparHtml(blocoTexto || '-')}</p>
        <p style="margin: 4px 0;"><strong>Lote:</strong> ${escaparHtml(loteTexto || '-')}</p>
        <p style="margin: 4px 0;"><strong>Proprietário:</strong> ${escaparHtml(propTexto || '-')}</p>
        <p style="margin: 4px 0;"><strong>Casa:</strong> ${escaparHtml(casa || '-')}</p>
        ${resumoVeiculo}
        ${avisoAluguel}
    `;
    cardResumoCadastro.classList.remove('escondido');
}

possuiVeiculo.addEventListener('change', atualizarEstadoVeiculo);
selectTipoPessoa.addEventListener('change', atualizarEstadoTipoPessoa);

for (const el of [
    inputNomeCompletoEl,
    selectRua,
    inputBlocoEl,
    inputNumeroLoteEl,
    inputNumeroCasaEl,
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

selectTipoDeDocumento.addEventListener('change', () => {
    inputNumeroDoDocumento.value = '';
    formatarDocumento();
    if (!inputNumeroDoDocumento.disabled) {
        inputNumeroDoDocumento.focus();
    }
});

inputNumeroDoDocumento.addEventListener('input', formatarDocumento);

// Envio do formulário (Create)
formNovaPessoa.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const tipoPessoa = selectTipoPessoa.value;
    const nomeCompleto = inputNomeCompletoEl.value.trim();
    const tipoDocumento = selectTipoDeDocumento.value;
    const numeroDocumento = inputNumeroDoDocumento.value.replace(/\D/g, '');
    const numeroCasa = obterCasaSelecionada();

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
            id_rua: selectRua.value ? Number(selectRua.value) : null,
            bloco: inputBlocoEl.value.trim().toUpperCase(),
            numero_lote: inputNumeroLoteEl.value ? Number(inputNumeroLoteEl.value) : null,
            id_lote_existente: selectLoteExistente.value ? Number(selectLoteExistente.value) : null,
            numero_casa: numeroCasa,
        },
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