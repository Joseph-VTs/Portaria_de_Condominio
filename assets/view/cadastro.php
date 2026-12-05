<?php
declare(strict_types=1);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Novo Cadastro — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="../../index.html">Início</a>
        <a href="registro_acessos.php">Registrar Acessos</a>
        <a href="cadastro.php">Novo Cadastro</a>
        <a href="patio.php">Pátio</a>
    </header>

    <section>
        <form autocomplete="off" id="formNovaPessoa">
            <fieldset>
                <legend>Pessoa</legend>

                <div>
                    <div>
                        <label for="selectTipoPessoa">Tipo</label>
                        <select id="selectTipoPessoa" name="tipo_pessoa">
                            <option value="">Selecionar Tipo</option>
                            <option value="Proprietário">Proprietário</option>
                            <option value="Morador">Morador</option>
                            <option value="Aluguel">Aluguel</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputPessoaNomeCompleto">Nome</label>
                        <input type="text" placeholder="Nome Completo" id="inputPessoaNomeCompleto" name="nome_completo" maxlength="45">
                    </div>

                    <div>
                        <label for="selectTipoDeDocumento">Documento</label>
                        <select id="selectTipoDeDocumento" name="tipo_documento">
                            <option value="">Tipo de Documento</option>
                            <option value="CPF">CPF</option>
                            <option value="RG">RG</option>
                            <option value="CNH">CNH</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputNumeroDoDocumento">Número</label>
                        <input type="text" placeholder="Número do Documento" id="inputNumeroDoDocumento" name="numero_documento" disabled>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Endereço</legend>

                <div id="tipoSeProprietario">
                    <div>
                        <label for="selectRua">Rua</label>
                        <select id="selectRua" name="id_rua">
                            <option value="">Selecione a Rua</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputBloco">Bloco</label>
                        <input type="text" placeholder="Bloco (ex.: A)" id="inputBloco" name="bloco" maxlength="1">
                    </div>

                    <div>
                        <label for="inputNumeroLote">Lote</label>
                        <input type="number" placeholder="Nº do Lote" id="inputNumeroLote" name="numero_lote" min="1">
                    </div>
                </div>

                <div id="tipoSeComum" class="escondido">
                    <div>
                        <label for="filtroRuaComum">Filtrar Rua</label>
                        <select id="filtroRuaComum">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroBlocoComum">Filtrar Bloco</label>
                        <select id="filtroBlocoComum">
                            <option value="">Todos os Blocos</option>
                        </select>
                    </div>

                    <div>
                        <label for="selectProprietarioExistente">Proprietário</label>
                        <select id="selectProprietarioExistente">
                            <option value="">Selecionar Proprietário</option>
                        </select>
                    </div>

                    <div>
                        <label for="selectLoteExistente">Lote</label>
                        <select id="selectLoteExistente" name="id_lote">
                            <option value="">Selecionar Lote</option>
                        </select>
                    </div>
                </div>

                <div>
                    <div>
                        <label for="inputNumeroCasa">Casa</label>
                        <input type="text" placeholder="Número da Casa" id="inputNumeroCasa" name="numero_casa" maxlength="45">
                    </div>
                </div>
            </fieldset>

            <div>
                <label for="possuiVeiculo">Possui Veículo?</label>
                <input type="checkbox" id="possuiVeiculo" name="possui_veiculo">
            </div>

            <fieldset id="form-veiculo" class="escondido">
                <legend>Carro</legend>
                <div>
                    <div>
                        <label for="inputVeiculoModelo">Modelo</label>
                        <input type="text" placeholder="Modelo" id="inputVeiculoModelo" name="modelo" maxlength="20">
                    </div>
                    <div>
                        <label for="inputVeiculoCor">Cor</label>
                        <input type="text" placeholder="Cor" id="inputVeiculoCor" name="cor" maxlength="20">
                    </div>
                    <div>
                        <label for="selectTipoPlaca">Placa</label>
                        <select id="selectTipoPlaca" name="tipo_placa">
                            <option value="">Tipo da Placa</option>
                            <option value="Antigo">Antigo</option>
                            <option value="Mercosul">Mercosul</option>
                        </select>
                    </div>
                    <div>
                        <label for="inputNumeroPlaca">Número</label>
                        <input type="text" placeholder="Número da Placa" id="inputNumeroPlaca" name="numero_placa" maxlength="20">
                    </div>
                </div>
            </fieldset>

            <button type="submit" id="btnSalvarNovaPessoa">Salvar</button>
        </form>
    </section>

    <script type="module" src="../js/cadastro.js"></script>
</body>
</html>