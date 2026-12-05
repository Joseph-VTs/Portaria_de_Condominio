// Botão de Salva + Verificações
const btnSalvarNovaPessoa = document.getElementById('btnSalvarNovaPessoa')
const formNovaPessoa = document.getElementById('formNovaPessoa')

formNovaPessoa.addEventListener('submit', (evento) =>{
    evento.preventDefault()

    const inputPessoaNomeCompleto = document.getElementById('inputPessoaNomeCompleto').value
    if(inputPessoaNomeCompleto === ''){
        alert('Nome não pode ser vazio')
        return
    }
})


// Se possuir Veículo
const possuiVeiculo = document.getElementById('possuiVeiculo')
const formVeiculo = document.getElementById('form-veiculo')
formVeiculo.style.display = 'none'

possuiVeiculo.addEventListener('change', () =>{
    if(possuiVeiculo.checked){
        formVeiculo.style.display = 'flex'
    } else{
        formVeiculo.style.display = 'none'
    }
})


// Proprietário x Morador x Aluguel
const selectTipoPessoa = document.getElementById('selectTipoPessoa')
const tipoSeProprietario = document.getElementById('tipoSeProprietario')
const tipoSeComum = document.getElementById('tipoSeComum')
tipoSeProprietario.style.display = 'block'
tipoSeComum.style.display = 'none'

selectTipoPessoa.addEventListener('change', () =>{
    const valorOption = selectTipoPessoa.value

    if(valorOption === 'Proprietário'){
        tipoSeProprietario.style.display = 'block'
        tipoSeComum.style.display = 'none'
    } else if(valorOption === 'Morador' || valorOption === 'Aluguel'){
        tipoSeProprietario.style.display = 'none'
        tipoSeComum.style.display = 'block'
    }
})

// Verificação do RG x CPF x CNH
const selectTipoDeDocumento = document.getElementById('selectTipoDeDocumento')
const inputNumeroDoDocumento = document.getElementById('inputNumeroDoDocumento')
inputNumeroDoDocumento.disabled = true

selectTipoDeDocumento.addEventListener('change', () =>{
    inputNumeroDoDocumento.value = ''
    const tipo = selectTipoDeDocumento.value
    if(tipo === 'selectVazio' || tipo === ''){
        alert('Selecionar Tipo de Documento')
        inputNumeroDoDocumento.disabled = true
    } else{
        inputNumeroDoDocumento.disabled = false
        inputNumeroDoDocumento.focus();
    }
})

inputNumeroDoDocumento.addEventListener('input', () =>{
    const tipo = selectTipoDeDocumento.value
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
})

// Para pegar limpo antes de salvar no BD:
// const valorLimpo = inputNumeroDoDocumento.value.replace(/\D/g, '')