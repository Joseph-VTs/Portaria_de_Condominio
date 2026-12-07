<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Novo Cadastro</title>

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
    
    <section>
        <form id="formNovoCadastro" autocomplete="off">
            <fieldset>
                <legend>Dados</legend>
                <div>
                    <div>
                        <input type="text" name="nome" id="id_do_nome" placeholder="Nome" required>
                    </div>
                    <div>
                        <select name="select_tipo_documento" id="selectTipoDeDocumento" required>
                            <option value="CPF">CPF</option>
                            <option value="RG">RG</option>
                        </select>
                        <input type="text" name="numero_documento" id="id_do_numero_documento" placeholder="Número do Documento" required>
                    </div>
                    <div>
                        <select name="tipo_vinculo" id="selectTipoDeVinculo" required>
                            <option value="Proprietario">Proprietário</option>
                            <option value="Familiar">Familiar</option>
                            <option value="Inquilino">Inquilíno</option>
                            <option value="Visitante">Visitante</option>
                            <option value="Servico">Serviço</option>
                        </select>
                    </div>
                    <div>
                        <select name="status" id="selectStatus" required>
                            <option value="Ativo">Ativo</option>
                            <option value="Bloqueado">Bloqueado</option>
                        </select>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Endereço</legend>
                <div>
                    <div>
                        <select name="rua_id" id="selectRuas" required>
                            <option value="">Selecione uma Rua</option>
                        </select>
                    </div>
                    <div>
                        <select name="casa_id" id="selectCasas" required>
                            <option value="">Selecione uma Casa</option>
                        </select>
                    </div>
                    <div>
                        <label for="selectFrequencia">Qual á Frequência?</label>
                        <select name="frequencia" id="selectFrequencia" required>
                            <option value="Corfirmacao">Confirmacão</option>
                            <option value="Liberado">Liberado</option>
                            <option value="Bloqueado">Bloqueado</option>
                        </select>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Veículo</legend>
                <div>
                    <div>
                        <select name="tipo_placa" id="selectTipoDePlaca" required>
                            <option value="Mercosul">Mercosul</option>
                            <option value="Antigo">Antigo</option>
                        </select>
                        <input type="text" name="tipo_placa" id="id_do_tipo_placa" placeholder="Placa" required>
                    </div>
                    <div>
                        <input type="text" name="c_modelo" id="id_do_modelo" placeholder="Modelo" required>
                    </div>
                    <div>
                        <input type="text" name="c_cor" id="id_da_cor" placeholder="Cor" required>
                    </div>
                </div>
            </fieldset>
        </form>
    </section>
</body>
</html>