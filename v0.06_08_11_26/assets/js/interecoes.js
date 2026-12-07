function mostrarAlerta(tipo, mensagemTexto) {
    const alerta = document.getElementById('alerta-global');
    const spanMensagem = alerta.querySelector('.mensagem-texto');
    
    // Define o texto
    spanMensagem.textContent = mensagemTexto;

    // Remove classes anteriores de tipo e animação
    alerta.classList.remove('sucesso', 'erro', 'atencao', 'mostrar', 'animar');
    
    // Adiciona a classe correspondente ao tipo enviado (sucesso, erro ou atencao)
    alerta.classList.add(tipo);

    // Força o reflow para reiniciar a animação da barra
    void alerta.offsetWidth; 

    // Mostra o alerta e inicia a animação
    alerta.classList.add('mostrar', 'animar');

    // Esconde automaticamente após 4 segundos
    setTimeout(() => {
        alerta.classList.remove('mostrar');
    }, 4000);
}