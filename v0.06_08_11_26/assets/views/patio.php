<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pátio do Condomínio</title>
    
    <!-- Estilos do CSS3 -->
    <link rel="stylesheet" href="../css/viewPages.css">
    <link rel="stylesheet" href="../css/style.css">
</head>
<body>
    <header>
        <button id="btnVoltarMenu">Menu</button>
        <button class="nav-link" data-target="secao-start">Cadastrar</button>
        <button class="nav-link" data-target="secao-visualizar">Visualizar</button>
    </header>

    <!-- RUA -->
    <section id="secao-start">
        <form id="formRua" autocomplete="off">
            <fieldset>
                <legend>Cadastrar Rua</legend>
                <div>
                    <input type="text" name="nome_rua" id="idDaRua" placeholder="Nome da Rua" required>
                </div>
            </fieldset>

            <button type="submit">Cadastrar Rua</button>
        </form>
    </section>

    <!-- CASA -->
    <section>
        <form id="formCasa" autocomplete="off">
            <fieldset>
                <legend>Cadastrar Casa</legend>
                <div>
                    <select name="rua_id" id="selectRuas">
                        <option value="">Cadastrar Rua</option>
                    </select>
                    <input type="number" name="numero_casa" id="idDaCasa" placeholder="Número da Casa" required>
                </div>
            </fieldset>

            <button type="submit">Cadastrar Casa</button>
        </form>
    </section>

    <!-- Alerta Global Modular -->
    <div id="alerta-global">
        <span class="mensagem-texto">Mensagem aqui...</span>
        <div class="barra-progresso-container">
            <div class="barra-progresso"></div>
        </div>
    </div>

    <!-- SPA -->
    <script src="../js/spaSections.js"></script>
    <script src="../js/interecoes.js"></script>

    <!-- Async Fetch -->
    <script src="../js/patio.js"></script>
</body>
</html>