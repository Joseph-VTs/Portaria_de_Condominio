import { mostrarAlerta, preencherSelect, setBotaoCarregando } from './ui.js';

const formFiltroPessoas = document.getElementById('formFiltroPessoas');
const filtroTipoPessoa = document.getElementById('filtroTipoPessoa');
const filtroRuaPessoa = document.getElementById('filtroRuaPessoa');
const filtroBlocoPessoa = document.getElementById('filtroBlocoPessoa');
const filtroLotePessoa = document.getElementById('filtroLotePessoa');
const inputBuscaPessoa = document.getElementById('inputBuscaPessoa');

const detalhesPessoaCard = document.getElementById('detalhesPessoaCard');
const theadPessoas = document.getElementById('theadPessoas');
const tbodyPessoas = document.getElementById('tbodyPessoas');

let pessoasCache = [];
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

function fecharDetalhes() {
    if (!detalhesPessoaCard) return;
    detalhesPessoaCard.classList.add('escondido');
    detalhesPessoaCard.innerHTML = '';
}

function abrirDetalhesPessoa(pessoa) {
    if (!detalhesPessoaCard || !pessoa) return;

    const imoveisLista = Array.isArray(pessoa.imoveis) && pessoa.imoveis.length
        ? pessoa.imoveis.map((im) => {
            const partes = [
                im.nome_rua ? `Rua: ${escaparHtml(im.nome_rua)}` : null,
                im.bloco ? `Bloco: ${escaparHtml(im.bloco)}` : null,
                im.numero_lote ? `Lote: ${escaparHtml(im.numero_lote)}` : null,
                im.numero_casa ? `Casa: ${escaparHtml(im.numero_casa)}` : null,
            ].filter(Boolean);
            return `<li style="margin: 4px 0;">${partes.join(' • ') || '-'}</li>`;
        }).join('')
        : '<li style="margin: 4px 0;">Nenhum imóvel vinculado.</li>';

    const veiculosLista = Array.isArray(pessoa.veiculos) && pessoa.veiculos.length
        ? pessoa.veiculos.map((v) => {
            const placaInfo = v.tipo_placa ? `${escaparHtml(v.tipo_placa)}: ${escaparHtml(v.numero_placa)}` : escaparHtml(v.numero_placa);
            return `<li style="margin: 4px 0;">${escaparHtml(v.modelo)} (${escaparHtml(v.cor)}) — ${placaInfo}</li>`;
        }).join('')
        : '<li style="margin: 4px 0;">Nenhum veículo vinculado.</li>';

    const blocoSensivelHtml = podeVerSensiveisCache
        ? `
            <p style="margin: 4px 0;"><strong>Documento:</strong> ${escaparHtml(formatarDocumentoExibicao(pessoa.tipo_documento, pessoa.numero_documento))}</p>
            <p style="margin: 4px 0;"><strong>Status:</strong> ${Number(pessoa.bloqueado) === 1 ? 'Bloqueado' : 'Ativo'}</p>
            <p style="margin: 4px 0;"><strong>Cadastrado em:</strong> ${escaparHtml(pessoa.criado_em || '-')}</p>
        `
        : '';

    detalhesPessoaCard.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 10px;">
            <h3 style="margin: 0; font-size: 1.15rem; font-weight: 700; color: var(--primary);">Detalhes — ${escaparHtml(pessoa.nome_completo)}</h3>
            <button type="button" id="btnFecharDetalhesPessoa" style="padding: 6px 12px; border-radius: 6px; background: #e2e8f0; color: #0f172a; font-weight: 600; cursor: pointer;">Fechar</button>
        </div>
        <p style="margin: 4px 0;"><strong>Tipo:</strong> ${escaparHtml(pessoa.tipo)}</p>
        ${blocoSensivelHtml}
        <div style="margin-top: 10px;">
            <strong style="display: block; margin-bottom: 4px;">Imóveis / Lotes:</strong>
            <ul style="padding-left: 18px; list-style: disc;">${imoveisLista}</ul>
        </div>
        <div style="margin-top: 10px;">
            <strong style="display: block; margin-bottom: 4px;">Veículos:</strong>
            <ul style="padding-left: 18px; list-style: disc;">${veiculosLista}</ul>
        </div>
    `;

    detalhesPessoaCard.classList.remove('escondido');

    const btnFechar = document.getElementById('btnFecharDetalhesPessoa');
    if (btnFechar) {
        btnFechar.addEventListener('click', fecharDetalhes);
    }
}

async function alternarBloqueio(idPessoa, novoBloqueado, botaoEl) {
    try {
        setBotaoCarregando(botaoEl, true);
        const resp = await fetch('../../api/alternar_bloqueio_pessoa.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_pessoa: Number(idPessoa),
                bloqueado: Number(novoBloqueado),
            }),
        });
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao atualizar bloqueio.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Status atualizado.', 'sucesso');
        await carregarPessoas();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao alterar status.', 'erro');
    } finally {
        setBotaoCarregando(botaoEl, false);
    }
}

function renderizarCabecalho(podeVerSensiveis) {
    if (!theadPessoas) return;

    if (podeVerSensiveis) {
        theadPessoas.innerHTML = `
            <tr>
                <th colspan="3">Pessoa</th>
                <th colspan="3">Endereço / Veículos / Ações</th>
            </tr>
            <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Documento / Status</th>
                <th>Rua / Bloco / Lote / Casa</th>
                <th>Veículos</th>
                <th>Ações</th>
            </tr>
        `;
    } else {
        theadPessoas.innerHTML = `
            <tr>
                <th colspan="2">Pessoa</th>
                <th colspan="3">Endereço / Veículos / Ações</th>
            </tr>
            <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Rua / Bloco / Lote / Casa</th>
                <th>Veículos</th>
                <th>Ações</th>
            </tr>
        `;
    }
}

function renderizarLinhas(pessoas, podeVerSensiveis) {
    if (!tbodyPessoas) return;

    const totalColunas = podeVerSensiveis ? 6 : 5;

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

        const btnDetalhesHtml = `
            <button
                type="button"
                class="btn-ver-detalhes-pessoa"
                data-id-pessoa="${p.id}"
                style="padding: 6px 12px; border-radius: 6px; background: var(--primary); color: #fff; font-weight: 600; cursor: pointer;"
            >Detalhes</button>
        `;

        if (podeVerSensiveis) {
            const docTexto = formatarDocumentoExibicao(p.tipo_documento, p.numero_documento);
            const estaBloqueado = Number(p.bloqueado) === 1;
            const statusTexto = estaBloqueado ? 'Bloqueado' : 'Ativo';
            const proximoBloqueado = estaBloqueado ? 0 : 1;
            const textoBotaoBloqueio = estaBloqueado ? 'Desbloquear' : 'Bloquear';
            const corBotaoBloqueio = estaBloqueado ? '#16a34a' : '#dc2626';

            return `
                <tr>
                    <td>${escaparHtml(p.nome_completo)}</td>
                    <td>${escaparHtml(p.tipo)}</td>
                    <td>${escaparHtml(docTexto)} (${escaparHtml(statusTexto)})</td>
                    <td>${enderecoHtml}</td>
                    <td>${veiculosHtml}</td>
                    <td style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
                        ${btnDetalhesHtml}
                        <button
                            type="button"
                            class="btn-toggle-bloqueio-pessoa"
                            data-id-pessoa="${p.id}"
                            data-proximo-bloqueio="${proximoBloqueado}"
                            style="padding: 6px 12px; border-radius: 6px; background: ${corBotaoBloqueio}; color: #fff; font-weight: 600; cursor: pointer;"
                        >${textoBotaoBloqueio}</button>
                    </td>
                </tr>
            `;
        }

        return `
            <tr>
                <td>${escaparHtml(p.nome_completo)}</td>
                <td>${escaparHtml(p.tipo)}</td>
                <td>${enderecoHtml}</td>
                <td>${veiculosHtml}</td>
                <td>${btnDetalhesHtml}</td>
            </tr>
        `;
    }).join('');

    for (const btn of tbodyPessoas.querySelectorAll('.btn-ver-detalhes-pessoa')) {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.idPessoa);
            const encontrada = pessoasCache.find((item) => Number(item.id) === id);
            if (encontrada) {
                abrirDetalhesPessoa(encontrada);
            }
        });
    }

    for (const btn of tbodyPessoas.querySelectorAll('.btn-toggle-bloqueio-pessoa')) {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.idPessoa);
            const proximo = Number(btn.dataset.proximoBloqueio);
            alternarBloqueio(id, proximo, btn);
        });
    }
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
        podeVerSensiveisCache = Boolean(dados.pode_ver_dados_sensiveis);
        pessoasCache = Array.isArray(dados.pessoas) ? dados.pessoas : [];

        renderizarCabecalho(podeVerSensiveisCache);
        renderizarLinhas(pessoasCache, podeVerSensiveisCache);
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