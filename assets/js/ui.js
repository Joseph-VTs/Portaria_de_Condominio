// User Interface costuma ser o arquivo responsável pela manipulação visual e interativa da tela — 
// ou seja, tudo o que muda o que o usuário vê ou sente na interface, sem cuidar diretamente de regras de negócio 
// complexas ou chamadas cruas de API/banco.

// ==========================================================================
// CONTROLE DE INTERFACE (ui.js)
// ==========================================================================

let timerAlerta = null;

function garantirAlertaGlobal() {
    let alerta = document.getElementById('alerta-global');
    if (!alerta) {
        alerta = document.createElement('div');
        alerta.id = 'alerta-global';
        alerta.setAttribute('role', 'status');
        alerta.setAttribute('aria-live', 'polite');
        alerta.innerHTML = `
            <span class="mensagem-texto"></span>
            <div class="barra-progresso-container">
                <div class="barra-progresso"></div>
            </div>
        `;
        document.body.appendChild(alerta);
    }
    return alerta;
}

/**
 * Exibe o toast #alerta-global
 * @param {string} mensagem
 * @param {'sucesso' | 'erro' | 'atencao'} tipo
 * @param {number} duracaoMs
 */
export function mostrarAlerta(mensagem, tipo = 'sucesso', duracaoMs = 4000) {
    const alerta = garantirAlertaGlobal();
    const textoEl = alerta.querySelector('.mensagem-texto');

    clearTimeout(timerAlerta);

    alerta.classList.remove('sucesso', 'erro', 'atencao', 'mostrar', 'animar');
    void alerta.offsetWidth; // Reinicia animação CSS

    textoEl.textContent = mensagem;
    alerta.style.setProperty('--duracao-alerta', `${duracaoMs}ms`);
    alerta.classList.add(tipo, 'mostrar', 'animar');

    timerAlerta = setTimeout(() => {
        alerta.classList.remove('mostrar', 'animar');
    }, duracaoMs);
}

export function setBotaoCarregando(botao, carregando, textoCarregando = 'Salvando...') {
    if (!botao) return;
    if (carregando) {
        botao.dataset.textoOriginal = botao.textContent;
        botao.textContent = textoCarregando;
        botao.disabled = true;
    } else {
        botao.textContent = botao.dataset.textoOriginal || botao.textContent;
        botao.disabled = false;
    }
}

export function preencherSelect(selectEl, itens, { placeholder = 'Selecione...', valorKey = 'id', labelKey = 'nome' } = {}) {
    if (!selectEl) return;
    selectEl.innerHTML = `<option value="">${placeholder}</option>`;
    for (const item of itens) {
        const option = document.createElement('option');
        option.value = item[valorKey];
        option.textContent = item[labelKey];
        selectEl.appendChild(option);
    }
}