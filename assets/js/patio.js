import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const selectStatusPatio = document.getElementById('selectStatusPatio');
const selectTipoPatio = document.getElementById('selectTipoPatio');
const selectRuaPatio = document.getElementById('selectRuaPatio');
const inputBuscaPatio = document.getElementById('inputBuscaPatio');
const btnAtualizarPatio = document.getElementById('btnAtualizarPatio');
const corpoTabelaPatio = document.getElementById('corpoTabelaPatio');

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
    const placa = r.placa_veiculo && r.placa_veiculo !== '-' ? r.placa_veiculo : 'Sem veículo';
    const detalhes = [r.modelo_veiculo, r.cor_veiculo]
        .filter((item) => item && item !== '-')
        .join(' • ');
    return detalhes ? `${placa} (${detalhes})` : placa;
}

function renderizarTabela(lista) {
    if (!lista.length) {
        corpoTabelaPatio.innerHTML = `
            <tr>
                <td colspan="11">Nenhum registro encontrado para os filtros selecionados.</td>
            </tr>
        `;
        return;
    }

    corpoTabelaPatio.innerHTML = lista
        .map((r) => {
            const nome = r.nome_visitante || 'Visitante sem veículo vinculado';
            const tipo = r.tipo_visitante || '-';
            const doc = r.numero_documento
                ? `${r.tipo_documento ? `${r.tipo_documento}: ` : ''}${r.numero_documento}`
                : '-';
            const obs = r.obs || '-';
            const rua = r.nome_rua || '-';
            const blocoLote = `Bloco ${r.bloco || '-'} / Lote ${r.numero_lote ?? '-'}`;
            const casa = r.numero_casa && r.numero_casa !== '-' ? r.numero_casa : '-';
            const responsavel = r.nome_responsavel || '-';
            const entrada = formatarDataHora(r.entrada_em);
            const saidaStatus = r.saida_em
                ? `Saída: ${formatarDataHora(r.saida_em)}`
                : 'No pátio';
            const veiculoTexto = formatarVeiculo(r);

            return `
                <tr>
                    <td>${escaparHtml(nome)}</td>
                    <td>${escaparHtml(tipo)}</td>
                    <td>${escaparHtml(doc)}</td>
                    <td>${escaparHtml(obs)}</td>
                    <td>${escaparHtml(rua)}</td>
                    <td>${escaparHtml(blocoLote)}</td>
                    <td>${escaparHtml(casa)}</td>
                    <td>${escaparHtml(responsavel)}</td>
                    <td>${escaparHtml(entrada)}</td>
                    <td>${escaparHtml(saidaStatus)}</td>
                    <td>${escaparHtml(veiculoTexto)}</td>
                </tr>
            `;
        })
        .join('');
}

function aplicarFiltros() {
    const status = selectStatusPatio.value;
    const tipo = selectTipoPatio.value;
    const ruaId = selectRuaPatio.value;
    const termo = inputBuscaPatio.value.trim().toLowerCase();

    const filtrados = todosRegistros.filter((r) => {
        const estaNoPatio = r.saida_em === null || r.saida_em === '';
        if (status === 'ativos' && !estaNoPatio) return false;
        if (status === 'finalizados' && estaNoPatio) return false;

        if (tipo && String(r.tipo_visitante || '') !== tipo) return false;
        if (ruaId && String(r.id_rua || '') !== ruaId) return false;

        if (termo) {
            const alvo = [
                r.nome_visitante,
                r.tipo_visitante,
                r.numero_documento,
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

    renderizarTabela(filtrados);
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
        corpoTabelaPatio.innerHTML = `
            <tr>
                <td colspan="11">Não foi possível carregar os registros.</td>
            </tr>
        `;
    } finally {
        setBotaoCarregando(btnAtualizarPatio, false);
    }
}

selectStatusPatio.addEventListener('change', aplicarFiltros);
selectTipoPatio.addEventListener('change', aplicarFiltros);
selectRuaPatio.addEventListener('change', aplicarFiltros);
inputBuscaPatio.addEventListener('input', aplicarFiltros);
btnAtualizarPatio.addEventListener('click', carregarPatio);

carregarPatio();