import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const selectTipoPatio = document.getElementById('selectTipoPatio');
const selectRuaPatio = document.getElementById('selectRuaPatio');
const inputBuscaPatio = document.getElementById('inputBuscaPatio');
const btnAtualizarPatio = document.getElementById('btnAtualizarPatio');
const listaCardsPatio = document.getElementById('listaCardsPatio');

let todosRegistros = [];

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

function formatarDataHora(dataStr) {
    if (!dataStr) return '-';
    const normalizada = String(dataStr).replace(' ', 'T');
    const data = new Date(normalizada);
    if (Number.isNaN(data.getTime())) return String(dataStr);
    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatarVeiculo(r) {
    const temPlaca = r.placa_veiculo && r.placa_veiculo !== '-';
    const detalhes = [r.modelo_veiculo, r.cor_veiculo]
        .filter((item) => item && item !== '-')
        .join(' • ');

    if (!temPlaca && !detalhes) return 'Sem veículo';
    if (temPlaca && detalhes) return `${r.placa_veiculo} (${detalhes})`;
    return temPlaca ? r.placa_veiculo : detalhes;
}

function renderizarCards(lista) {
    if (!lista.length) {
        listaCardsPatio.innerHTML = `
            <p class="patio-vazio">Nenhum visitante no pátio para os filtros selecionados.</p>
        `;
        return;
    }

    listaCardsPatio.innerHTML = lista
        .map((r) => {
            const idMov = Number(r.id_movimentacao);
            const nome = r.nome_visitante || 'Visitante';
            const tipo = r.tipo_visitante || 'Visita';
            const entrada = formatarDataHora(r.entrada_em);
            const veiculo = formatarVeiculo(r);

            const rua = r.nome_rua || '-';
            const bloco = r.bloco || '-';
            const lote = r.numero_lote ?? '-';
            const casa = r.numero_casa && r.numero_casa !== '-' ? r.numero_casa : '-';
            const responsavel = r.nome_responsavel && r.nome_responsavel !== '-' ? r.nome_responsavel : '-';
            const obs = r.obs && String(r.obs).trim() !== '' ? r.obs : 'Sem observações';

            return `
                <article class="patio-card">
                    <div class="patio-card-topo">
                        <div>
                            <span class="patio-tag">${escaparHtml(tipo)}</span>
                            <h2 class="patio-nome">${escaparHtml(nome)}</h2>
                        </div>
                        <span class="patio-entrada">Entrada: ${escaparHtml(entrada)}</span>
                    </div>

                    <div class="patio-bloco">
                        <h3 class="patio-subtitulo">Destino</h3>
                        <p class="patio-linha"><strong>Rua:</strong> ${escaparHtml(rua)}</p>
                        <p class="patio-linha"><strong>Bloco:</strong> ${escaparHtml(bloco)} • <strong>Lote:</strong> ${escaparHtml(lote)} • <strong>Casa:</strong> ${escaparHtml(casa)}</p>
                        <p class="patio-linha"><strong>Responsável:</strong> ${escaparHtml(responsavel)}</p>
                        <p class="patio-linha"><strong>Veículo:</strong> ${escaparHtml(veiculo)}</p>
                    </div>

                    <div class="patio-obs">
                        <h3 class="patio-subtitulo">OBS</h3>
                        <p class="patio-obs-texto">${escaparHtml(obs)}</p>
                    </div>

                    <div class="patio-acoes">
                        <button type="button" class="btn-registrar-saida" data-id="${idMov}">
                            Registrar Saída
                        </button>
                    </div>
                </article>
            `;
        })
        .join('');
}

async function registrarSaida(idMovimentacao, botaoEl) {
    if (!idMovimentacao) return;

    try {
        setBotaoCarregando(botaoEl, true);
        const resp = await fetch('../../api/registrar_saida_visitante.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_movimentacao: idMovimentacao }),
        });
        const dados = await lerJsonSeguro(resp);

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao registrar saída.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Saída registrada!', 'sucesso');
        todosRegistros = todosRegistros.filter((item) => Number(item.id_movimentacao) !== idMovimentacao);
        aplicarFiltros();
    } catch (err) {
        console.error('Erro ao registrar saída:', err);
        mostrarAlerta('Falha de comunicação ao registrar saída.', 'erro');
    } finally {
        setBotaoCarregando(botaoEl, false);
    }
}

function aplicarFiltros() {
    const tipo = selectTipoPatio.value;
    const ruaId = selectRuaPatio.value;
    const termo = inputBuscaPatio.value.trim().toLowerCase();

    const filtrados = todosRegistros.filter((r) => {
        if (tipo && String(r.tipo_visitante || '') !== tipo) return false;
        if (ruaId && String(r.id_rua || '') !== ruaId) return false;

        if (termo) {
            const alvo = [
                r.nome_visitante,
                r.tipo_visitante,
                r.obs,
                r.nome_rua,
                r.bloco,
                r.numero_lote,
                r.numero_casa,
                r.nome_responsavel,
                r.placa_veiculo,
                r.modelo_veiculo,
                r.cor_veiculo,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            if (!alvo.includes(termo)) return false;
        }

        return true;
    });

    renderizarCards(filtrados);
}

async function carregarPatio() {
    try {
        setBotaoCarregando(btnAtualizarPatio, true);
        const resp = await fetch('../../api/listar_patio.php');
        const dados = await lerJsonSeguro(resp);

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar pátio.', 'erro');
            return;
        }

        const ruaSelecionadaAnterior = selectRuaPatio.value;
        preencherSelect(selectRuaPatio, dados.ruas || [], {
            placeholder: 'Todas as Ruas',
            valorKey: 'id',
            labelKey: 'nome',
        });
        if (ruaSelecionadaAnterior) {
            selectRuaPatio.value = ruaSelecionadaAnterior;
        }

        todosRegistros = dados.registros || [];
        aplicarFiltros();
    } catch (err) {
        console.error('Erro ao carregar pátio:', err);
        mostrarAlerta('Falha de comunicação ao carregar o pátio.', 'erro');
        listaCardsPatio.innerHTML = `
            <p class="patio-vazio">Não foi possível carregar os registros.</p>
        `;
    } finally {
        setBotaoCarregando(btnAtualizarPatio, false);
    }
}

listaCardsPatio.addEventListener('click', (e) => {
    const botao = e.target.closest('.btn-registrar-saida');
    if (!botao) return;
    const idMov = Number(botao.dataset.id);
    registrarSaida(idMov, botao);
});

selectTipoPatio.addEventListener('change', aplicarFiltros);
selectRuaPatio.addEventListener('change', aplicarFiltros);
inputBuscaPatio.addEventListener('input', aplicarFiltros);
btnAtualizarPatio.addEventListener('click', carregarPatio);

carregarPatio();