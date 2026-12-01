import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const formVisitante = document.getElementById('formVisitante');
const btnSalvarVisitante = document.getElementById('btnSalvarVisitante');

const selectTipoVisitante = document.getElementById('selectTipoVisitante');
const inputNomeVisitante = document.getElementById('inputNomeVisitante');
const selectTipoDocVisitante = document.getElementById('selectTipoDocVisitante');
const inputNumDocVisitante = document.getElementById('inputNumDocVisitante');

const chkVeiculoVisitante = document.getElementById('chkVeiculoVisitante');
const blocoVeiculoVisitante = document.getElementById('blocoVeiculoVisitante');
const inputModeloVisitante = document.getElementById('inputModeloVisitante');
const inputCorVisitante = document.getElementById('inputCorVisitante');
const selectTipoPlacaVisitante = document.getElementById('selectTipoPlacaVisitante');
const inputPlacaVisitante = document.getElementById('inputPlacaVisitante');

const filtroRuaDestino = document.getElementById('filtroRuaDestino');
const selectPessoaDestino = document.getElementById('selectPessoaDestino');
const filtroNomeDestino = document.getElementById('filtroNomeDestino');
const filtroCasaDestino = document.getElementById('filtroCasaDestino');
const filtroLoteDestino = document.getElementById('filtroLoteDestino');
const filtroBlocoDestino = document.getElementById('filtroBlocoDestino');
const selectDestinoLote = document.getElementById('selectDestinoLote');
const resumoDestinoSelecionado = document.getElementById('resumoDestinoSelecionado');
const inputObsVisitante = document.getElementById('inputObsVisitante');

let todosDestinos = [];

async function lerJsonSeguro(resp) {
    const texto = await resp.text();
    try {
        return JSON.parse(texto);
    } catch {
        throw new Error(`Resposta não-JSON (${resp.status}): ${texto}`);
    }
}

function formatarTextoDestino(d) {
    const nome = d.nome_pessoa || 'Sem morador/proprietário';
    const rua = d.nome_rua || '-';
    const bloco = d.bloco || '-';
    const lote = d.numero_lote ?? '-';
    const casa = d.numero_casa || '-';
    return `${nome} — ${rua} — Bloco ${bloco} — Lote ${lote} — Casa ${casa}`;
}

function atualizarResumoDestino() {
    const idSelecionado = selectDestinoLote.value;
    if (!idSelecionado) {
        resumoDestinoSelecionado.classList.add('escondido');
        resumoDestinoSelecionado.textContent = '';
        return;
    }

    const destino = todosDestinos.find((item) => String(item.id_lote) === String(idSelecionado));
    if (!destino) return;

    resumoDestinoSelecionado.classList.remove('escondido');
    resumoDestinoSelecionado.innerHTML = [
        `<strong>Pessoa:</strong> ${destino.nome_pessoa || '-'}`,
        `<strong>Rua:</strong> ${destino.nome_rua || '-'}`,
        `<strong>Bloco:</strong> ${destino.bloco || '-'}`,
        `<strong>Lote:</strong> ${destino.numero_lote ?? '-'}`,
        `<strong>Casa:</strong> ${destino.numero_casa || '-'}`,
    ].join('  |  ');
}

function atualizarSelectPessoas(destinosDaRua, pessoaAtual) {
    const mapaPessoas = new Map();

    for (const d of destinosDaRua) {
        if (!d.nome_pessoa) continue;
        const chave = d.id_pessoa ? `id:${d.id_pessoa}` : `nome:${d.nome_pessoa.toLowerCase()}`;
        if (!mapaPessoas.has(chave)) {
            mapaPessoas.set(chave, {
                valor: chave,
                label: d.tipo_pessoa ? `${d.nome_pessoa} (${d.tipo_pessoa})` : d.nome_pessoa,
            });
        }
    }

    const listaPessoas = Array.from(mapaPessoas.values());
    preencherSelect(selectPessoaDestino, listaPessoas, {
        placeholder: listaPessoas.length ? 'Todas as Pessoas' : 'Nenhuma pessoa nesta rua',
        valorKey: 'valor',
        labelKey: 'label',
    });

    if (pessoaAtual && listaPessoas.some((p) => p.valor === pessoaAtual)) {
        selectPessoaDestino.value = pessoaAtual;
    } else if (listaPessoas.length === 1) {
        selectPessoaDestino.value = listaPessoas[0].valor;
    }
}

function filtrarDestinos() {
    const ruaId = filtroRuaDestino.value;
    const termoNome = filtroNomeDestino.value.trim().toLowerCase();
    const casaFiltro = filtroCasaDestino.value.trim().toLowerCase();
    const loteFiltro = filtroLoteDestino.value.trim();
    const blocoFiltro = filtroBlocoDestino.value.trim().toLowerCase();

    const pessoaAnterior = selectPessoaDestino.value;
    const destinoAnterior = selectDestinoLote.value;

    // 1. Filtra pela rua escolhida
    const porRua = todosDestinos.filter((d) => !ruaId || String(d.id_rua) === ruaId);

    // Atualiza o select de pessoas disponíveis nessa rua
    atualizarSelectPessoas(porRua, pessoaAnterior);
    const pessoaSelecionada = selectPessoaDestino.value;

    // 2. Aplica pessoa selecionada, texto digitado e detalhes (casa, lote, bloco)
    const filtrados = porRua.filter((d) => {
        const chavePessoa = d.id_pessoa ? `id:${d.id_pessoa}` : `nome:${(d.nome_pessoa || '').toLowerCase()}`;
        const batePessoaSelect = !pessoaSelecionada || chavePessoa === pessoaSelecionada;

        const nomePessoa = (d.nome_pessoa || '').toLowerCase();
        const bateTextoNome = !termoNome || nomePessoa.includes(termoNome);

        const numeroCasa = String(d.numero_casa || '').toLowerCase();
        const bateCasa = !casaFiltro || numeroCasa.includes(casaFiltro);

        const numeroLote = String(d.numero_lote ?? '');
        const bateLote = !loteFiltro || numeroLote === loteFiltro;

        const bloco = String(d.bloco || '').toLowerCase();
        const bateBloco = !blocoFiltro || bloco === blocoFiltro;

        return batePessoaSelect && bateTextoNome && bateCasa && bateLote && bateBloco;
    });

    const opcoes = filtrados.map((d) => ({
        id: String(d.id_lote),
        label: formatarTextoDestino(d),
    }));

    preencherSelect(selectDestinoLote, opcoes, {
        placeholder: opcoes.length ? 'Selecione o destino' : 'Nenhum destino encontrado',
        valorKey: 'id',
        labelKey: 'label',
    });

    if (destinoAnterior && opcoes.some((o) => o.id === destinoAnterior)) {
        selectDestinoLote.value = destinoAnterior;
    } else if (opcoes.length === 1) {
        selectDestinoLote.value = opcoes[0].id;
    }

    atualizarResumoDestino();
}

async function carregarDestinos() {
    try {
        const resp = await fetch('../../api/listar_destinos_visitante.php');
        const dados = await lerJsonSeguro(resp);
        if (!resp.ok || !dados.ok) return;

        preencherSelect(filtroRuaDestino, dados.ruas || [], {
            placeholder: 'Todas as Ruas',
            valorKey: 'id',
            labelKey: 'nome',
        });

        todosDestinos = dados.destinos || [];
        filtrarDestinos();
    } catch (err) {
        console.error('Erro ao carregar destinos:', err);
        mostrarAlerta('Erro ao carregar lista de destinos.', 'erro');
    }
}

function alternarVeiculo() {
    const ativo = chkVeiculoVisitante.checked;
    blocoVeiculoVisitante.classList.toggle('escondido', !ativo);
    blocoVeiculoVisitante.style.display = ativo ? 'flex' : 'none';
}

chkVeiculoVisitante.addEventListener('change', alternarVeiculo);

filtroRuaDestino.addEventListener('change', () => {
    selectPessoaDestino.value = '';
    filtrarDestinos();
});

selectPessoaDestino.addEventListener('change', filtrarDestinos);
filtroNomeDestino.addEventListener('input', filtrarDestinos);
filtroCasaDestino.addEventListener('input', filtrarDestinos);
filtroLoteDestino.addEventListener('input', filtrarDestinos);
filtroBlocoDestino.addEventListener('input', filtrarDestinos);
selectDestinoLote.addEventListener('change', atualizarResumoDestino);

formVisitante.addEventListener('submit', async (e) => {
    e.preventDefault();

    const tipo = selectTipoVisitante ? selectTipoVisitante.value : 'Visita';
    const nome = inputNomeVisitante.value.trim();
    const tipoDocumento = selectTipoDocVisitante.value;
    const numeroDocumento = inputNumDocVisitante.value.replace(/\D/g, '');
    const idLoteDestino = selectDestinoLote.value ? Number(selectDestinoLote.value) : 0;
    const obs = inputObsVisitante.value.trim();

    if (!nome || !numeroDocumento || !idLoteDestino) {
        mostrarAlerta('Preencha nome, documento e selecione o destino.', 'atencao');
        return;
    }

    const payload = {
        tipo,
        nome,
        tipo_documento: tipoDocumento,
        numero_documento: numeroDocumento,
        id_lote_destino: idLoteDestino,
        obs,
        veiculo: chkVeiculoVisitante.checked ? {
            modelo: inputModeloVisitante.value.trim(),
            cor: inputCorVisitante.value.trim(),
            tipo_placa: selectTipoPlacaVisitante.value,
            numero_placa: inputPlacaVisitante.value.trim().toUpperCase(),
        } : null,
    };

    try {
        setBotaoCarregando(btnSalvarVisitante, true);
        const resp = await fetch('../../api/criar_visitante.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const resultado = await lerJsonSeguro(resp);

        if (!resp.ok || !resultado.ok) {
            mostrarAlerta(resultado.mensagem || 'Erro ao registrar visitante.', 'erro');
            return;
        }

        mostrarAlerta(resultado.mensagem || 'Entrada registrada!', 'sucesso');
        formVisitante.reset();
        alternarVeiculo();
        filtrarDestinos();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação com o servidor.', 'erro');
    } finally {
        setBotaoCarregando(btnSalvarVisitante, false);
    }
});

alternarVeiculo();
carregarDestinos();