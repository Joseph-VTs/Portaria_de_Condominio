const btnVoltarMenu = document.getElementById('btnVoltarMenu');

if (btnVoltarMenu) {
    btnVoltarMenu.addEventListener('click', (e) => {
        // Previne qualquer comportamento padrão que possa atualizar a página antes da hora
        e.preventDefault(); 
        
        // Força exatamente o caminho correto que você precisa ir
        window.location.href = '/Funcionais em PHP/Portaria de Condominio/v0.06_08_11_26/index.html';
    });
}


document.addEventListener('DOMContentLoaded', () => {
    const botoesMenu = document.querySelectorAll('.nav-link');
    const todasAsSecoes = document.querySelectorAll('.tela-spa');

    function alternarTela(idAlvo) {
        todasAsSecoes.forEach(secao => {
            if (secao.id === idAlvo) {
                secao.classList.remove('escondido');
            } else {
                secao.classList.add('escondido');
            }
        });
    }

    // Adiciona o evento de clique nos botões de navegação
    botoesMenu.forEach(botao => {
        botao.addEventListener('click', (evento) => {
            const idDesejado = evento.target.getAttribute('data-target');
            alternarTela(idDesejado);
        });
    });

    // FORÇA A ABERTURA NA TELA DE CADASTRO ASSIM QUE A PÁGINA CARREGA (F5)
    alternarTela('secao-start');
});