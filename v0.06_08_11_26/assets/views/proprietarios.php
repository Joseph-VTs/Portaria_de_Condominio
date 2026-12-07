<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Proprietários</title>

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

    <section id="secao-start" class="tela-spa">
        <form id="formProprietario" autocomplete="off">
            <fieldset>
                <legend>Dados do Proprietário</legend>

                <div>
                    <div><input type="text" name="nome_proprietario" id="nome_proprietario" placeholder="Nome" required></div>
                    <div>
                        <select id="selectTipoDeDocumento">
                            <option value="CPF">CPF</option>
                            <option value="RG">RG</option>
                        </select>
                        <input type="text" name="tipoDeDocumento" id="tipoDeDocumento" placeholder="Número do documento" required>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Endereço</legend>
                <div>
                    <div>
                        <select id="selectRuas" required>
                            <option value="">Cadastrar Rua</option>
                        </select>
                        <select id="selectCasas" required>
                            <option value="">Cadastrar Casa</option>
                        </select>
                    </div>
                    <div>
                        <input type="checkbox" name="moraNoLocal" id="moraNoLocal" placeholder="Tem Frequencia" required>
                        <label for="moraNoLocal">Mora no Local</label>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Veículo</legend>
                <div>
                    <div>
                        <select id="selectTipoDaPlaca" required>
                            <option value="Antiga">Antiga</option>
                            <option value="Mercosul">Mercosul</option>
                        </select>
                        <input type="text" name="numeroDaPlaca" id="numeroDaPlaca" placeholder="Número da Placa" required>
                    </div>
                    <div>
                        <input type="text" name="car_modelo" id="car_modelo" placeholder="Modelo" required>
                        <input type="text" name="car_cor" id="car_cor" placeholder="Cor" required>
                    </div>
                </div>  
            </fieldset>

            <button type="submit">Cadastrar Proprietário</button>
        </form>
    </section>

    <section id="secao-visualizar" class="tela-spa escondido">
        <table>
            <thead>
                <tr>
                    <th colspan="3">Dados</th>
                    <th colspan="3">Veículo</th>
                </tr>
                <tr>
                    <th>Nome</th>
                    <th>Rua</th>
                    <th>Casa</th>

                    <th>Modelo</th>
                    <th>Cor</th>
                    <th>Placa</th>
                </tr>
            </thead>

            <tbody id="tbodyVerPropriearios">
            </tbody>
        </table>
    </section>

    <!-- Alerta Global Modular -->
    <div id="alerta-global">
        <span class="mensagem-texto">Mensagem aqui...</span>
        <div class="barra-progresso-container">
            <div class="barra-progresso"></div>
        </div>
    </div>
    <script src="../js/spaSections.js"></script>
</body>
</html>