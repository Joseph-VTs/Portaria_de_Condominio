import { mostrarAlerta, setBotaoCarregando } from './ui.js';

const formReservaSalao = document.getElementById('formReservaSalao');
const inputBuscaMoradorReserva = document.getElementById('inputBuscaMoradorReserva');
const filtroTipoMoradorReserva = document.getElementById('filtroTipoMoradorReserva');
const selectMoradorReserva = document.getElementById('selectMoradorReserva');
const resumoMoradorSelecionado = document.getElementById('resumoMoradorSelecionado');

const inputDataReserva = document.getElementById('inputDataReserva');
const inputHoraInicio = document.getElementById('inputHoraInicio');
const inputHoraFim = document.getElementById('inputHoraFim');
const inputObsReserva = document.getElementById('inputObsReserva');
const btnSalvarReserva = document.getElementById('btnSalvarReserva');

const detalheReservaSalao = document.getElementById('detalheReservaSalao');
const btnMesAnterior = document.getElementById('btnMesAnterior');
const btnMesProximo = document.getElementById('btnMesProximo');
const tituloMesCalendario = document.getElementById('tituloMesCalendario');
const gradeDiasCalendario = document.getElementById('gradeDiasCalendario');

let mesAtual = new Date().toISOString().slice(0, 7);
let hojeStr = new Date().toISOString().slice(0, 10);
let reservasMes = [];
let todosMoradores = [];
let podeGerenciarTudo = false;
let tiposMoradorCarregados = false;

function escaparHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function normalizarTexto(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function formatarDataBr(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '-';
    const [ano, mes, dia] = isoDate.split('-');
    return `${dia}/${mes}/${ano}`;
}

function formatarNomeMes(ym) {
    const [ano, mes] = ym.split('-').map(Number);
    const data = new Date(ano, mes - 1, 1);
    return data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

function somarMeses(ym, delta) {
    const [ano, mes] = ym.split('-').map(Number);
    const data = new Date(ano, mes - 1 + delta, 1);
    const novoAno = data.getFullYear();
    const novoMes = String(data.getMonth() + 1).padStart(2, '0');
    return `${novoAno}-${novoMes}`;
}

function atualizarResumoMorador() {
    if (!resumoMoradorSelecionado || !selectMoradorReserva) return;
    const idSel = Number(selectMoradorReserva.value);
    if (!idSel) {
        resumoMoradorSelecionado.textContent = '';
        return;
    }

    const morador = todosMoradores.find((m) => Number(m.id) === idSel);
    if (!morador) {
        resumoMoradorSelecionado.textContent = '';
        return;
    }

    resumoMoradorSelecionado.textContent = `Vínculo: ${morador.tipo} • ${morador.unidades || 'Sem unidade informada'}`;
}

function popularFiltroTipos(moradores) {
    if (tiposMoradorCarregados || !filtroTipoMoradorReserva) return;

    const tiposUnicos = Array.from(
        new Set(
            (moradores || [])
                .map((m) => String(m.tipo ?? '').trim())
                .filter(Boolean)
        )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    filtroTipoMoradorReserva.innerHTML = '<option value="">Todos os tipos</option>';
    for (const tipo of tiposUnicos) {
        const opt = document.createElement('option');
        opt.value = tipo;
        opt.textContent = tipo;
        filtroTipoMoradorReserva.appendChild(opt);
    }

    tiposMoradorCarregados = true;
}

function aplicarFiltroMoradores(manterSelecao = true) {
    if (!selectMoradorReserva) return;

    const termo = normalizarTexto(inputBuscaMoradorReserva ? inputBuscaMoradorReserva.value : '');
    const tipoSel = filtroTipoMoradorReserva ? filtroTipoMoradorReserva.value : '';
    const valorAnterior = manterSelecao ? selectMoradorReserva.value : '';

    const filtrados = todosMoradores.filter((m) => {
        if (tipoSel && String(m.tipo ?? '') !== tipoSel) {
            return false;
        }
        if (!termo) return true;

        const haystack = normalizarTexto(
            `${m.nome_completo ?? ''} ${m.tipo ?? ''} ${m.unidades ?? ''}`
        );
        return haystack.includes(termo);
    });

    if (filtrados.length === 0) {
        selectMoradorReserva.innerHTML = '<option value="">Nenhum morador encontrado com esse filtro</option>';
        selectMoradorReserva.value = '';
        atualizarResumoMorador();
        return;
    }

    selectMoradorReserva.innerHTML = '<option value="">Selecione o morador...</option>';
    for (const m of filtrados) {
        const opt = document.createElement('option');
        opt.value = String(m.id);
        opt.textContent = `${m.nome_completo} (${m.tipo}) — ${m.unidades}`;
        selectMoradorReserva.appendChild(opt);
    }

    if (valorAnterior && filtrados.some((m) => String(m.id) === valorAnterior)) {
        selectMoradorReserva.value = valorAnterior;
    } else if (filtrados.length === 1 && termo !== '') {
        // Se a pesquisa deixou apenas 1 morador exato, já facilita selecionando
        selectMoradorReserva.value = String(filtrados[0].id);
    }

    atualizarResumoMorador();
}

function esconderDetalheReserva() {
    if (!detalheReservaSalao) return;
    detalheReservaSalao.classList.add('escondido');
    detalheReservaSalao.innerHTML = '';
}

function mostrarDetalhesDia(dataIso, listaDia) {
    if (!detalheReservaSalao || !Array.isArray(listaDia) || listaDia.length === 0) return;

    const blocosHtml = listaDia.map((reserva, idx) => {
        const unidade = [
            reserva.nome_rua ? `Rua: ${escaparHtml(reserva.nome_rua)}` : null,
            reserva.bloco ? `Bloco: ${escaparHtml(reserva.bloco)}` : null,
            reserva.numero_lote ? `Lote: ${escaparHtml(reserva.numero_lote)}` : null,
        ].filter(Boolean).join(' • ') || '-';

        const docHtml = podeGerenciarTudo && reserva.numero_documento
            ? `<p><strong>Documento:</strong> ${escaparHtml(reserva.tipo_documento)}: ${escaparHtml(reserva.numero_documento)}</p>`
            : '';

        const btnCancelarHtml = podeGerenciarTudo
            ? `<button type="button" class="btn-cancelar-reserva-item" data-id="${reserva.id}" style="margin-top: 8px; padding: 6px 12px; border-radius: 6px; background: #dc2626; color: #fff; font-weight: 600; cursor: pointer;">Cancelar este horário</button>`
            : '';

        const separador = idx > 0 ? 'border-top: 1px solid var(--border-color); padding-top: 12px; margin-top: 12px;' : '';

        return `
            <div style="${separador}">
                <p><strong>Horário:</strong> ${escaparHtml(reserva.hora_inicio)} às ${escaparHtml(reserva.hora_fim)}</p>
                <p><strong>Responsável:</strong> ${escaparHtml(reserva.nome_completo)} (${escaparHtml(reserva.tipo_pessoa)})</p>
                ${docHtml}
                <p><strong>Unidade:</strong> ${unidade}</p>
                <p><strong>Observação:</strong> ${escaparHtml(reserva.observacao || '-')}</p>
                ${btnCancelarHtml}
            </div>
        `;
    }).join('');

    detalheReservaSalao.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px;">
            <h3>Reservas em ${escaparHtml(formatarDataBr(dataIso))} (${listaDia.length})</h3>
            <button type="button" id="btnFecharDetalheReserva" style="padding: 4px 10px; border-radius: 6px; background: #e2e8f0; color: #0f172a; font-weight: 600; cursor: pointer;">X</button>
        </div>
        ${blocosHtml}
    `;

    detalheReservaSalao.classList.remove('escondido');

    const btnFechar = document.getElementById('btnFecharDetalheReserva');
    if (btnFechar) {
        btnFechar.addEventListener('click', esconderDetalheReserva);
    }

    for (const btn of detalheReservaSalao.querySelectorAll('.btn-cancelar-reserva-item')) {
        btn.addEventListener('click', () => {
            const idRes = Number(btn.dataset.id);
            const alvo = listaDia.find((item) => Number(item.id) === idRes);
            cancelarReserva(idRes, alvo, btn);
        });
    }
}

async function cancelarReserva(idReserva, reservaInfo, botaoEl) {
    const resumo = reservaInfo
        ? `a reserva do dia ${formatarDataBr(reservaInfo.data_reserva)} das ${reservaInfo.hora_inicio} às ${reservaInfo.hora_fim} (${reservaInfo.nome_completo})`
        : 'esta reserva';

    const confirmou = window.confirm(`Tem certeza que deseja cancelar ${resumo}?`);
    if (!confirmou) return;

    try {
        setBotaoCarregando(botaoEl, true);
        const resp = await fetch('../../api/reservas_salao.php', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: idReserva }),
        });
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao cancelar reserva.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Reserva cancelada.', 'sucesso');
        esconderDetalheReserva();
        await carregarCalendario();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao cancelar reserva.', 'erro');
    } finally {
        setBotaoCarregando(botaoEl, false);
    }
}

function renderizarCalendario() {
    if (!gradeDiasCalendario || !tituloMesCalendario) return;

    tituloMesCalendario.textContent = formatarNomeMes(mesAtual);
    gradeDiasCalendario.innerHTML = '';

    const [ano, mes] = mesAtual.split('-').map(Number);
    const primeiroDiaSemana = new Date(ano, mes - 1, 1).getDay();
    const totalDiasMes = new Date(ano, mes, 0).getDate();

    const mapaReservas = new Map();
    for (const r of reservasMes) {
        if (!mapaReservas.has(r.data_reserva)) {
            mapaReservas.set(r.data_reserva, []);
        }
        mapaReservas.get(r.data_reserva).push(r);
    }

    const dataSelecionada = inputDataReserva ? inputDataReserva.value : '';

    for (let i = 0; i < primeiroDiaSemana; i++) {
        const vazio = document.createElement('div');
        vazio.className = 'cal-dia cal-dia-vazio';
        gradeDiasCalendario.appendChild(vazio);
    }

    for (let dia = 1; dia <= totalDiasMes; dia++) {
        const diaStr = String(dia).padStart(2, '0');
        const dataIso = `${mesAtual}-${diaStr}`;
        const reservasDoDia = mapaReservas.get(dataIso) || [];
        const temReserva = reservasDoDia.length > 0;
        const ehPassado = dataIso < hojeStr;
        const ehSelecionado = dataSelecionada === dataIso;

        const btnDia = document.createElement('button');
        btnDia.type = 'button';
        btnDia.className = 'cal-dia';

        if (temReserva) {
            btnDia.classList.add('cal-dia-reservado');
            if (ehSelecionado) {
                btnDia.classList.add('cal-dia-selecionado');
            }
            const rotulo = reservasDoDia.length === 1
                ? `${reservasDoDia[0].hora_inicio}-${reservasDoDia[0].hora_fim}`
                : `${reservasDoDia.length} horários`;

            btnDia.innerHTML = `
                <span class="cal-dia-numero">${dia}</span>
                <span class="cal-dia-tag">${escaparHtml(rotulo)}</span>
            `;
            btnDia.addEventListener('click', () => {
                if (!ehPassado && inputDataReserva) {
                    inputDataReserva.value = dataIso;
                }
                mostrarDetalhesDia(dataIso, reservasDoDia);
                renderizarCalendario();
            });
        } else if (ehPassado) {
            btnDia.classList.add('cal-dia-passado');
            btnDia.disabled = true;
            btnDia.innerHTML = `
                <span class="cal-dia-numero">${dia}</span>
                <span class="cal-dia-tag">Encerrado</span>
            `;
        } else {
            if (ehSelecionado) {
                btnDia.classList.add('cal-dia-selecionado');
            }
            btnDia.innerHTML = `
                <span class="cal-dia-numero">${dia}</span>
                <span class="cal-dia-tag">${ehSelecionado ? 'Selecionado' : 'Livre'}</span>
            `;
            btnDia.addEventListener('click', () => {
                esconderDetalheReserva();
                if (inputDataReserva) {
                    inputDataReserva.value = dataIso;
                }
                renderizarCalendario();
            });
        }

        gradeDiasCalendario.appendChild(btnDia);
    }
}

async function carregarCalendario() {
    try {
        const resp = await fetch(`../../api/reservas_salao.php?mes=${encodeURIComponent(mesAtual)}`);
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Erro ao carregar calendário.', 'erro');
            return;
        }

        hojeStr = dados.hoje || hojeStr;
        podeGerenciarTudo = Boolean(dados.pode_gerenciar_tudo);
        reservasMes = Array.isArray(dados.reservas) ? dados.reservas : [];

        if (Array.isArray(dados.moradores) && dados.moradores.length > 0) {
            todosMoradores = dados.moradores;
            popularFiltroTipos(todosMoradores);
            aplicarFiltroMoradores(true);
        } else if (todosMoradores.length === 0) {
            todosMoradores = [];
            aplicarFiltroMoradores(false);
        }

        renderizarCalendario();
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao carregar reservas.', 'erro');
    }
}

if (inputBuscaMoradorReserva) {
    inputBuscaMoradorReserva.addEventListener('input', () => {
        aplicarFiltroMoradores(true);
    });
}

if (filtroTipoMoradorReserva) {
    filtroTipoMoradorReserva.addEventListener('change', () => {
        aplicarFiltroMoradores(true);
    });
}

if (selectMoradorReserva) {
    selectMoradorReserva.addEventListener('change', atualizarResumoMorador);
}

btnMesAnterior.addEventListener('click', () => {
    mesAtual = somarMeses(mesAtual, -1);
    esconderDetalheReserva();
    carregarCalendario();
});

btnMesProximo.addEventListener('click', () => {
    mesAtual = somarMeses(mesAtual, 1);
    esconderDetalheReserva();
    carregarCalendario();
});

inputDataReserva.addEventListener('change', async () => {
    const val = inputDataReserva.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return;

    const mesDigitado = val.slice(0, 7);
    if (mesDigitado !== mesAtual) {
        mesAtual = mesDigitado;
        await carregarCalendario();
    } else {
        renderizarCalendario();
    }

    const reservasDoDia = reservasMes.filter((r) => r.data_reserva === val);
    if (reservasDoDia.length > 0) {
        mostrarDetalhesDia(val, reservasDoDia);
    } else {
        esconderDetalheReserva();
    }
});

formReservaSalao.addEventListener('submit', async (e) => {
    e.preventDefault();

    const idPessoa = Number(selectMoradorReserva.value);
    const dataReserva = inputDataReserva.value;
    const horaInicio = inputHoraInicio ? inputHoraInicio.value : '';
    const horaFim = inputHoraFim ? inputHoraFim.value : '';
    const observacao = inputObsReserva.value.trim();

    if (!idPessoa || !dataReserva || !horaInicio || !horaFim) {
        mostrarAlerta('Preencha morador, data, hora de início e hora de fim.', 'atencao');
        return;
    }

    if (horaFim <= horaInicio) {
        mostrarAlerta('A hora de fim deve ser maior que a hora de início.', 'atencao');
        return;
    }

    try {
        setBotaoCarregando(btnSalvarReserva, true);
        const resp = await fetch('../../api/reservas_salao.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_pessoa: idPessoa,
                data_reserva: dataReserva,
                hora_inicio: horaInicio,
                hora_fim: horaFim,
                observacao,
            }),
        });
        const dados = await resp.json();

        if (!resp.ok || !dados.ok) {
            mostrarAlerta(dados.mensagem || 'Não foi possível concluir a reserva.', 'erro');
            return;
        }

        mostrarAlerta(dados.mensagem || 'Reserva confirmada!', 'sucesso');
        inputObsReserva.value = '';
        mesAtual = dataReserva.slice(0, 7);
        await carregarCalendario();

        const reservasDoDia = reservasMes.filter((r) => r.data_reserva === dataReserva);
        if (reservasDoDia.length > 0) {
            mostrarDetalhesDia(dataReserva, reservasDoDia);
        }
    } catch (err) {
        console.error(err);
        mostrarAlerta('Falha de comunicação ao salvar reserva.', 'erro');
    } finally {
        setBotaoCarregando(btnSalvarReserva, false);
    }
});

carregarCalendario();