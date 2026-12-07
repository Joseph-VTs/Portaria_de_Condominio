<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Moradores</title>
    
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
        <form id="formMorador" autocomplete="off">
            <fieldset>
                <legend>Cadastrar Morador</legend>
                <div>
                    <input type="text" name="nome_morador" id="nome_morador" placeholder="Nome" required>
                    <select id="selectTipoDeDocumento">
                        <option value="CPF">CPF</option>
                        <option value="RG">RG</option>
                    </select>
                    <input type="text" name="tipoDeDocumento" id="tipoDeDocumento" placeholder="Número do documento" required>
                </div>
            </fieldset>

            <fieldset>
                <legend>Endereço</legend>
                <div>
                    <select id="selectProprietarios" required>
                        <option value="">Cadastrar Proprietário</option>
                    </select>
                    <select id="selectRuas" required>
                        <option value="">Cadastrar Rua</option>
                    </select>
                    <select id="selectCasas" required>
                        <option value="">Cadastrar Casa</option>
                    </select>
                    <div>
                        <input type="checkbox" name="moraNoLocal" id="moraNoLocal" placeholder="Tem Frequencia" required>
                        <label for="moraNoLocal">Mora no Local</label>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Veículo</legend>
                <div>
                    <select id="selectTipoDaPlaca" required>
                        <option value="Antiga">Antiga</option>
                        <option value="Mercosul">Mercosul</option>
                    </select>
                    <input type="text" name="numeroDaPlaca" id="numeroDaPlaca" placeholder="Número da Placa" required>
                    <input type="text" name="car_modelo" id="car_modelo" placeholder="Modelo" required>
                    <input type="text" name="car_cor" id="car_cor" placeholder="Cor" required>
                </div>
            </fieldset>

            <button type="submit">Cadastrar Morador</button>
        </form>
    </section>

    <section id="secao-visualizar" class="tela-spa escondido">
        <table border="1">
            <thead>
                <tr>
                    <th colspan="4">Dados</th>
                    <th colspan="3">Veículo</th>
                </tr>
                <tr>
                    <th>Proprietario</th>
                    <th>Morador</th>
                    <th>Rua</th>
                    <th>Casa</th>

                    <th>Modelo</th>
                    <th>Cor</th>
                    <th>Placa</th>
                </tr>
            </thead>

            <tbody id="tbodyVerMoradores">
                <tr>
                    <td>José</td>
                    <td>Talita</td>
                    <td>Bela Vista</td>
                    <td>N° 34</td>

                    <td>Celta</td>
                    <td>Cinza</td>
                    <td>AAA0A01</td>
                </tr>
            </tbody>
        </table>
    </section>

    <script src="../js/spaSections.js"></script>
</body>
</html>