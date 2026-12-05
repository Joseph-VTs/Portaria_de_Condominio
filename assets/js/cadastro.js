import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const formNovaPessoa = document.getElementById('formNovaPessoa');
const btnSalvarNovaPessoa = document.getElementById('btnSalvarNovaPessoa');

const selectTipoPessoa = document.getElementById('selectTipoPessoa');
const tipoSeProprietario = document.getElementById('tipoSeProprietario');
const tipoSeComum = document.getElementById('tipoSeComum');

const selectTipoDeDocumento = document.getElementById('selectTipoDeDocumento');
const inputNumeroDoDocumento = document.getElementById('inputNumeroDoDocumento');

const possuiVeiculo = document.getElementById('possuiVeiculo');
const formVeiculo = document.getElementById('form-veiculo');

const selectRua = document.getElementById('selectRua');

// Elementos de filtro e seleção sincronizada (Morador / Aluguel)
const filtroRuaComum = document.getElementById('filtroRuaComum');
const filtroBlocoComum = document.getElementById('filtroBlocoComum');
const selectProprietarioExistente = document.getElementById('selectProprietarioExistente');
const selectLoteExistente = document.getElementById('selectLoteExistente');

let todosOsLotes = [];

async function lerJsonSeguro(resp) {
    const texto = await resp.text();
    try {
        return JSON.parse(texto);
    } catch {
        throw new Error(`Resposta não-JSON (${resp.status}): ${texto}`);
    }
}

// Popula filtros e selects sincronizados de Morador/Aluguel
function atualizarFiltrosESelectsComum({ manterLoteId = '', manterProprietarioId = '' } = {}) {
    const ruaSelecionada = filtroRuaComum.value;
    const blocoSelecionado = filtroBlocoComum.value;

    const lotesFiltrados = todosOsLotes.filter((lote) => {
        const bateRua = !ruaSelecionada || String(lote.id_rua) === ruaSelecionada;
        const bateBloco = !blocoSelecionado || String(lote.bloco) === blocoSelecionado;
        return bateRua && bateBloco;
    });

    // Monta lista única de proprietários dentro do filtro atual
    const mapaProprietarios = new Map();
    for (const lote of lotesFiltrados) {
        const propId = String(lote.id_proprietario);
        if (!mapaProprietarios.has(propId)) {
            mapaProprietarios.set(propId, {
                id: propId,
                label: `${lote.nome_proprietario} (${lote.descricao_lote})`,
            });
        } else {
            const atual = mapaProprietarios.get(propId);
            atual.label = `${lote.nome_proprietario} (Múltiplos lotes)`;
        }
    }

    preencherSelect(selectProprietarioExistente, Array.from(mapaProprietarios.values()), {
        placeholder: 'Selecionar Proprietário',
        valorKey: 'id',
        labelKey: 'label',
    });

    // Se um proprietário específico estiver selecionado e tiver mais de 1 lote, filtra os lotes dele
    const lotesParaSelect = manterProprietarioId
        ? lotesFiltrados.filter((l) => String(l.id_proprietario) === String(manterProprietarioId))
        : lotesFiltrados;

    const opcoesLotes = lotesParaSelect.map((lote) => ({
        id: String(lote.id),
        label: `${lote.descricao_lote} — Prop.: ${lote.nome_proprietario}`,
    }));

    preencherSelect(selectLoteExistente, opcoesLotes, {
        placeholder: 'Selecionar Lote',
        valorKey: 'id',
        labelKey: 'label',
    });

    if (manterProprietarioId && mapaProprietarios.has(String(manterProprietarioId))) {
        selectProprietarioExistente.value = String(manterProprietarioId);
    }

    if (manterLoteId && opcoesLotes.some((l) => l.id === String(manterLoteId))) {
        selectLoteExistente.value = String(manterLoteId);
    }
}

function popularFiltrosBaseComum() {
    // Ruas únicas presentes nos lotes cadastrados
    const mapaRuas = new Map();
    const blocosSet = new Set();

    for (const lote of todosOsLotes) {
        mapaRuas.set(String(lote.id_rua), {
            id: String(lote.id_rua),
            nome: lote.nome_rua,
        });
        blocosSet.add(String(lote.bloco));
    }

    preencherSelect(filtroRuaComum, Array.from(mapaRuas.values()), {
        placeholder: 'Todas as Ruas',
        valorKey: 'id',
        labelKey: 'nome',
    });

    const blocosOrdenados = Array.from(blocosSet)
        .sort()
        .map((b) => ({ id: b, nome: `Bloco ${b}` }));

    preencherSelect(filtroBlocoComum, blocosOrdenados, {
        placeholder: 'Todos os Blocos',
        valorKey: 'id',
        labelKey: 'nome',
    });

    atualizarFiltrosESelectsComum();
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
        popularFiltrosBaseComum();
    } catch (err) {
        console.error('Erro ao carregar opções:', err);
    }
}

// Eventos dos filtros (Rua e Bloco)
filtroRuaComum.addEventListener('change', () => {
    atualizarFiltrosESelectsComum();
});

filtroBlocoComum.addEventListener('change', () => {
    atualizarFiltrosESelectsComum();
});

// Ao selecionar Proprietário -> identifica o(s) Lote(s) automaticamente
selectProprietarioExistente.addEventListener('change', () => {
    const propId = selectProprietarioExistente.value;
    if (!propId) {
        atualizarFiltrosESelectsComum();
        return;
    }

    const lotesDoProprietario = todosOsLotes.filter(
        (l) => String(l.id_proprietario) === propId
    );
    const primeiroLoteId = lotesDoProprietario[0] ? String(lotesDoProprietario[0].id) : '';

    atualizarFiltrosESelectsComum({
        manterProprietarioId: propId,
        manterLoteId: primeiroLoteId,
    });
});

// Ao selecionar Lote -> identifica o Proprietário automaticamente
selectLoteExistente.addEventListener('change', () => {
    const loteId = selectLoteExistente.value;
    if (!loteId) {
        selectProprietarioExistente.value = '';
        return;
    }

    const loteEncontrado = todosOsLotes.find((l) => String(l.id) === loteId);
    if (loteEncontrado) {
        selectProprietarioExistente.value = String(loteEncontrado.id_proprietario);
    }
});

// Alterna exibição de veículo
function atualizarEstadoVeiculo() {
    if (possuiVeiculo.checked) {
        formVeiculo.classList.remove('escondido');
        formVeiculo.style.display = 'flex';
    } else {
        formVeiculo.classList.add('escondido');
        formVeiculo.style.display = 'none';
    }
}

// Alterna Proprietário x Morador/Aluguel
function atualizarEstadoTipoPessoa() {
    const tipo = selectTipoPessoa.value;
    if (tipo === 'Morador' || tipo === 'Aluguel') {
        tipoSeProprietario.classList.add('escondido');
        tipoSeComum.classList.remove('escondido');
    } else {
        tipoSeProprietario.classList.remove('escondido');
        tipoSeComum.classList.add('escondido');
    }
}

// Formata documento conforme tipo selecionado
function formatarDocumento() {
    const tipo = selectTipoDeDocumento.value;
    if (!tipo) {
        inputNumeroDoDocumento.value = '';
        inputNumeroDoDocumento.disabled = true;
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
}

possuiVeiculo.addEventListener('change', atualizarEstadoVeiculo);
selectTipoPessoa.addEventListener('change', atualizarEstadoTipoPessoa);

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
    const nomeCompleto = document.getElementById('inputPessoaNomeCompleto').value.trim();
    const tipoDocumento = selectTipoDeDocumento.value;
    const numeroDocumento = inputNumeroDoDocumento.value.replace(/\D/g, '');
    const numeroCasa = document.getElementById('inputNumeroCasa').value.trim();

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
    if (!numeroCasa) {
        mostrarAlerta('Informe o número da casa.', 'atencao');
        return;
    }

    const payload = {
        tipo_pessoa: tipoPessoa,
        nome_completo: nomeCompleto,
        tipo_documento: tipoDocumento,
        numero_documento: numeroDocumento,
        endereco: {
            id_rua: selectRua.value ? Number(selectRua.value) : null,
            bloco: document.getElementById('inputBloco').value.trim().toUpperCase(),
            numero_lote: document.getElementById('inputNumeroLote').value ? Number(document.getElementById('inputNumeroLote').value) : null,
            id_lote_existente: selectLoteExistente.value ? Number(selectLoteExistente.value) : null,
            numero_casa: numeroCasa,
        },
        veiculo: possuiVeiculo.checked ? {
            modelo: document.getElementById('inputVeiculoModelo').value.trim(),
            cor: document.getElementById('inputVeiculoCor').value.trim(),
            tipo_placa: document.getElementById('selectTipoPlaca').value,
            numero_placa: document.getElementById('inputNumeroPlaca').value.trim().toUpperCase(),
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