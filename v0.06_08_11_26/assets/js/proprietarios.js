// Rotas
const rotas = {
    'post_rua': '../api/post_rua.php',
    'post_casa': '../api/post_casa.php',
    'get_ruas': '../api/get_ruas.php'
}

// POST -> Criar Novo Cadastro
document.addEventListener('submit', async function (evento){
    evento.preventDefault()

    // RUA
    if(evento.target && evento.target.id === 'formRua'){
        const formRua = evento.target
        const formData = new FormData(formRua)
        const novaRua = Object.fromEntries(formData.entries())

        try{
            const resposta = await fetch(rotas['post_rua'], {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(novaRua)
            })

            const resultado = await resposta.json()
            if(resultado.sucesso){
                formRua.reset()
                mostrarAlerta('sucesso', '✅ Cadastro realizado com sucesso!');
            } else{
                mostrarAlerta('erro', '❗ Erro: ' + resultado.mensagem);
            }
        } catch(erro){
            console.error('Erro: ', erro)
            mostrarAlerta('erro', '❗ Ocorreu um erro ao tentar conectar com o servidor.');
        }
    }

    // CASA
    if(evento.target && evento.target.id === 'formCasa'){
        const formCasa = evento.target
        const formData = new FormData(formCasa)
        const novaCasa = Object.fromEntries(formData.entries())

        try{
            const resposta = await fetch(rotas['post_casa'], {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(novaCasa)
            })

            const resultado = await resposta.json()
            if(resultado.sucesso){
                formCasa.reset()
                mostrarAlerta('sucesso', '✅ Cadastro realizado com sucesso!');
            } else{
                mostrarAlerta('erro', '❗ Erro: ' + resultado.mensagem);
            }
        } catch(erro){
            console.error('Erro: ', erro)
            mostrarAlerta('erro', '❗ Ocorreu um erro ao tentar conectar com o servidor.');
        }        
    }
})



// GET
async function carregarRuasParaSelect() {
    const selectRuas = document.getElementById('selectRuas')
    if(!selectRuas) return

    try{
        const resposta = await fetch(rotas['get_ruas'])
        const resultado = await resposta.json()

        if(resultado.sucesso){
            selectRuas.innerHTML = '<option value="">Selecione uma Rua</option>'

            resultado.dados.forEach(rua => {
                const option = document.createElement('option')
                option.value = rua.id
                option.textContent = rua.nome
                selectRuas.appendChild(option)
            });
        } else{
            console.error('Erro ao buscar ruas:', resultado.mensagem)
        }
    } catch(erro){
        console.error('Erro na requisição:', erro)
    }
}

carregarRuasParaSelect()