<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registro de Acessos</title>
    
    <!-- Estilos do CSS3 -->
    <link rel="stylesheet" href="../css/viewPages.css">
    <link rel="stylesheet" href="../css/style.css">
</head>
<body>
    <header>
        <button id="btnVoltarMenu">Menu</button>
        <button class="nav-link" data-target="secao-start">Cadastrar</button>
        <button class="nav-link" data-target="secao-verRegistros">Visualizar</button>
    </header>

    <section id="secao-start" class="tela-spa">
        <form id="formVisitante" autocomplete="off">
            <fieldset>
                <legend>Registrar Entrada</legend>
                <div>
                    <input type="text" name="nome_visitante" id="nome_visitante" placeholder="Nome" required>
                    <select id="selectTipoDeDocumento">
                        <option value="CPF">CPF</option>
                        <option value="RG">RG</option>
                    </select>
                    <input type="text" name="tipoDeDocumento" id="tipoDeDocumento" placeholder="Número do documento" required>
                </div>
            </fieldset>

            <fieldset>
                <legend>Informações</legend>
                <div>
                    <select id="selectTipoDeEntrada" required>
                        <option value="Visitante">Visitante</option>
                        <option value="Servico">Serviço</option>
                        <option value="Entrega">Entrega</option>
                        <option value="Mudanca">Mudança</option>
                    </select>
                    <select id="selectDestino" required>
                        <option value="">Cadastrar Destino</option>
                    </select>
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

            <div>
                <button type="submit">❕ Cadastrar com Frequência</button>
                <button type="submit">✔ Registrar Entrada</button>
            </div>
        </form>
    </section>

    <section id="secao-verRegistros" class="tela-spa escondido">
        <table border="1">
            <thead>
                <tr>
                    <th colspan="2">Dados</th>
                    <th colspan="3">Veículo</th>
                    <th colspan="2">Informações</th>
                </tr>
                <tr>
                    <th>Nome</th>
                    <th>Documento</th>

                    <th>Modelo</th>
                    <th>Cor</th>
                    <th>Placa</th>

                    <td>Destino</td>
                    <td>Obeservação</td>
                </tr>
            </thead>

            <tbody id="tbodyVerRegistros">
            </tbody>
        </table>
    </section>

    <script src="../js/spaSections.js"></script>
</body>
</html>