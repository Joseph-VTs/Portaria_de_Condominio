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
const filtroNomeDestino = document.getElementById('filtroNomeDestino');
const listaSugestoesPessoa = document.getElementById('listaSugestoesPessoa');
const selectCasaDestino = document.getElementById('selectCasaDestino');
const selectBlocoDestino = document.getElementById('selectBlocoDestino');
const selectLoteDestino = document.getElementById('selectLoteDestino');
const selectDestinoLote = document.getElementById('selectDestinoLote');
const resumoDestinoSelecionado = document.getElementById('resumoDestinoSelecionado');
const inputObsVisitante = document.getElementById('inputObsVisitante');

let todosDestinos = [];
let sugestoesAtuais = [];
let pessoaFocoId = null;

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

function obterPessoasDaUnidade(destino) {
    if (Array.isArray(destino?.pessoas_unidade) && destino.pessoas_unidade.length > 0) {
        return destino.pessoas_unidade;
    }
    if (destino?.nome_pessoa) {
        return [{
            id_pessoa: destino.id_pessoa ?? null,
            nome_pessoa: destino.nome_pessoa,
            papel_unidade: destino.tipo_pessoa || '',
        }];
    }
    return [];
}

function formatarTextoDestino(d) {
    const pessoas = obterPessoasDaUnidade(d).map((p) => p.nome_pessoa).filter(Boolean);
    const nomes = pessoas.length ? pessoas.join(', ') : (d.nome_pessoa || 'Sem morador/proprietário');
    const rua = d.nome_rua || '-';
    const casa = d.numero_casa && d.numero_casa !== '-' ? `Casa ${d.numero_casa}` : 'Sem casa';
    const bloco = d.bloco ? `Bloco ${d.bloco}` : 'Sem bloco';
    const lote = d.numero_lote != null ? `Lote ${d.numero_lote}` : 'Sem lote';
    return `${nomes} — ${rua} — ${casa} — ${bloco} — ${lote}`;
}

function atualizarResumoDestino() {
    const idSelecionado = selectDestinoLote.value;
    if (!idSelecionado) {
        resumoDestinoSelecionado.classList.add('escondido');
        resumoDestinoSelecionado.innerHTML = '';
        return;
    }

    const destino = todosDestinos.find((item) => String(item.id_lote) === String(idSelecionado));
    if (!destino) return;

    const pessoas = obterPessoasDaUnidade(destino);

    // Cada pessoa vira um card idêntico aos de endereço: tipo no topo (resumo-label) e nome embaixo (resumo-valor)
    const cardsPessoas = pessoas.length
        ? pessoas.map((p) => ({
            label: p.papel_unidade || p.tipo_pessoa || 'Morador',
            valor: p.nome_pessoa || 'Não informado',
        }))
        : [{ label: 'Pessoa', valor: 'Não informado' }];

    // Depois, no final, os detalhes do endereço
    const cardsEndereco = [
        { label: 'Rua', valor: destino.nome_rua || '-' },
        { label: 'Nº da Casa', valor: destino.numero_casa && destino.numero_casa !== '-' ? destino.numero_casa : '-' },
        { label: 'Bloco', valor: destino.bloco || '-' },
        { label: 'Nº do Lote', valor: destino.numero_lote ?? '-' },
    ];

    const todosCards = [...cardsPessoas, ...cardsEndereco];

    resumoDestinoSelecionado.classList.remove('escondido');
    resumoDestinoSelecionado.innerHTML = todosCards
        .map(
            (c) => `
            <div class="resumo-card">
                <span class="resumo-label">${escaparHtml(c.label)}</span>
                <span class="resumo-valor">${escaparHtml(c.valor)}</span>
            </div>
        `
        )
        .join('');
}

function esconderSugestoes() {
    listaSugestoesPessoa.classList.add('escondido');
    listaSugestoesPessoa.innerHTML = '';
}

function renderizarSugestoes(lista) {
    sugestoesAtuais = lista;
    const termo = filtroNomeDestino.value.trim();

    if (!termo) {
        esconderSugestoes();
        return;
    }

    listaSugestoesPessoa.classList.remove('escondido');

    if (!lista.length) {
        listaSugestoesPessoa.innerHTML = '<div class="sugestao-vazia">Nenhuma pessoa correspondente encontrada.</div>';
        return;
    }

    listaSugestoesPessoa.innerHTML = lista
        .slice(0, 12)
        .map((item, idx) => {
            const nome = item.nome_exibicao || item.destino.nome_pessoa || 'Sem morador/proprietário';
            const rua = item.destino.nome_rua || '-';
            const casa = item.destino.numero_casa && item.destino.numero_casa !== '-' ? item.destino.numero_casa : '-';
            const bloco = item.destino.bloco || '-';
            const lote = item.destino.numero_lote ?? '-';

            return `
                <button type="button" class="sugestao-item" data-idx="${idx}">
                    <span class="sugestao-nome">${escaparHtml(nome)}</span>
                    <span class="sugestao-meta">Rua: ${escaparHtml(rua)} • Casa: ${escaparHtml(casa)} • Bloco: ${escaparHtml(bloco)} • Lote: ${escaparHtml(lote)}</span>
                </button>
            `;
        })
        .join('');
}

function selecionarSugestao(itemSugestao) {
    if (!itemSugestao || !itemSugestao.destino) return;
    const destino = itemSugestao.destino;

    pessoaFocoId = itemSugestao.id_pessoa ?? null;
    filtroRuaDestino.value = destino.id_rua ? String(destino.id_rua) : '';
    filtroNomeDestino.value = itemSugestao.nome_exibicao || destino.nome_pessoa || '';
    esconderSugestoes();

    filtrarDestinos({
        forcarCasa: destino.numero_casa && destino.numero_casa !== '-' ? String(destino.numero_casa) : '',
        forcarBloco: destino.bloco ? String(destino.bloco) : '',
        forcarLote: destino.numero_lote != null ? String(destino.numero_lote) : '',
        forcarDestinoId: String(destino.id_lote),
    });
}

function sincronizarSelectFiltro(selectEl, valores, valorAtual, labelTodos = 'Todos') {
    const opcoes = valores.map((v) => ({ id: v, label: v }));
    preencherSelect(selectEl, opcoes, {
        placeholder: labelTodos,
        valorKey: 'id',
        labelKey: 'label',
    });

    if (valorAtual && valores.includes(valorAtual)) {
        selectEl.value = valorAtual;
    } else {
        selectEl.value = '';
    }
}

function filtrarDestinos(overrides = {}) {
    const ruaId = filtroRuaDestino.value;
    const termoNome = filtroNomeDestino.value.trim().toLowerCase();

    const casaDesejada = overrides.forcarCasa !== undefined ? overrides.forcarCasa : selectCasaDestino.value;
    const blocoDesejado = overrides.forcarBloco !== undefined ? overrides.forcarBloco : selectBlocoDestino.value;
    const loteDesejado = overrides.forcarLote !== undefined ? overrides.forcarLote : selectLoteDestino.value;
    const destinoDesejado = overrides.forcarDestinoId !== undefined ? overrides.forcarDestinoId : selectDestinoLote.value;

    const baseRuaENome = todosDestinos.filter((d) => {
        const bateRua = !ruaId || String(d.id_rua) === ruaId;
        const pessoas = obterPessoasDaUnidade(d);
        const nomesCombinados = [
            d.nome_pessoa || '',
            ...pessoas.map((p) => p.nome_pessoa || ''),
        ].join(' ').toLowerCase();

        const bateNome = !termoNome || nomesCombinados.includes(termoNome);
        return bateRua && bateNome;
    });

    if (document.activeElement === filtroNomeDestino && termoNome) {
        const sugestoes = [];
        for (const d of baseRuaENome) {
            const pessoas = obterPessoasDaUnidade(d);
            const casadas = pessoas.filter((p) => (p.nome_pessoa || '').toLowerCase().includes(termoNome));
            if (casadas.length > 0) {
                for (const p of casadas) {
                    sugestoes.push({
                        id_pessoa: p.id_pessoa ?? null,
                        nome_exibicao: p.nome_pessoa,
                        destino: d,
                    });
                }
            } else {
                sugestoes.push({
                    id_pessoa: null,
                    nome_exibicao: d.nome_pessoa || 'Sem morador/proprietário',
                    destino: d,
                });
            }
        }
        renderizarSugestoes(sugestoes);
    }

    const casasDisponiveis = Array.from(
        new Set(
            baseRuaENome
                .filter((d) => (!blocoDesejado || String(d.bloco || '') === blocoDesejado) && (!loteDesejado || String(d.numero_lote ?? '') === loteDesejado))
                .map((d) => d.numero_casa)
                .filter((c) => c && c !== '-')
                .map(String)
        )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));

    const blocosDisponiveis = Array.from(
        new Set(
            baseRuaENome
                .filter((d) => (!casaDesejada || String(d.numero_casa || '') === casaDesejada) && (!loteDesejado || String(d.numero_lote ?? '') === loteDesejado))
                .map((d) => d.bloco)
                .filter(Boolean)
                .map(String)
        )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    const lotesDisponiveis = Array.from(
        new Set(
            baseRuaENome
                .filter((d) => (!casaDesejada || String(d.numero_casa || '') === casaDesejada) && (!blocoDesejado || String(d.bloco || '') === blocoDesejado))
                .map((d) => d.numero_lote)
                .filter((l) => l != null && String(l) !== '')
                .map(String)
        )
    ).sort((a, b) => Number(a) - Number(b));

    sincronizarSelectFiltro(selectCasaDestino, casasDisponiveis, casaDesejada, 'Todos');
    sincronizarSelectFiltro(selectBlocoDestino, blocosDisponiveis, blocoDesejado, 'Todos');
    sincronizarSelectFiltro(selectLoteDestino, lotesDisponiveis, loteDesejado, 'Todos');

    const casaAtiva = selectCasaDestino.value;
    const blocoAtivo = selectBlocoDestino.value;
    const loteAtivo = selectLoteDestino.value;

    const finais = baseRuaENome.filter((d) => {
        const bateCasa = !casaAtiva || String(d.numero_casa || '') === casaAtiva;
        const bateBloco = !blocoAtivo || String(d.bloco || '') === blocoAtivo;
        const bateLote = !loteAtivo || String(d.numero_lote ?? '') === loteAtivo;
        return bateCasa && bateBloco && bateLote;
    });

    const opcoesDestino = finais.map((d) => ({
        id: String(d.id_lote),
        label: formatarTextoDestino(d),
    }));

    preencherSelect(selectDestinoLote, opcoesDestino, {
        placeholder: opcoesDestino.length ? 'Selecione o destino' : 'Nenhum destino encontrado',
        valorKey: 'id',
        labelKey: 'label',
    });

    if (destinoDesejado && opcoesDestino.some((o) => o.id === destinoDesejado)) {
        selectDestinoLote.value = destinoDesejado;
    } else if (opcoesDestino.length === 1) {
        selectDestinoLote.value = opcoesDestino[0].id;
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

listaSugestoesPessoa.addEventListener('click', (e) => {
    const botao = e.target.closest('.sugestao-item');
    if (!botao) return;
    const idx = Number(botao.dataset.idx);
    selecionarSugestao(sugestoesAtuais[idx]);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.destino-campo-busca')) {
        esconderSugestoes();
    }
});

chkVeiculoVisitante.addEventListener('change', alternarVeiculo);
filtroRuaDestino.addEventListener('change', () => {
    pessoaFocoId = null;
    filtrarDestinos();
});
filtroNomeDestino.addEventListener('input', () => {
    pessoaFocoId = null;
    filtrarDestinos();
});
filtroNomeDestino.addEventListener('focus', () => {
    if (filtroNomeDestino.value.trim()) {
        filtrarDestinos();
    }
});
selectCasaDestino.addEventListener('change', () => filtrarDestinos({ forcarDestinoId: '' }));
selectBlocoDestino.addEventListener('change', () => filtrarDestinos({ forcarDestinoId: '' }));
selectLoteDestino.addEventListener('change', () => filtrarDestinos({ forcarDestinoId: '' }));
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
        pessoaFocoId = null;
        formVisitante.reset();
        esconderSugestoes();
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