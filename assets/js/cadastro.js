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
const selectLoteExistente = document.getElementById('selectLoteExistente');

async function lerJsonSeguro(resp) {
    const texto = await resp.text();
    try {
        return JSON.parse(texto);
    } catch {
        throw new Error(`Resposta não-JSON (${resp.status}): ${texto}`);
    }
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

        preencherSelect(selectLoteExistente, dados.lotes || [], {
            placeholder: 'Selecione o Lote',
            valorKey: 'id',
            labelKey: 'descricao',
        });
    } catch (err) {
        console.error('Erro ao carregar opções:', err);
    }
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