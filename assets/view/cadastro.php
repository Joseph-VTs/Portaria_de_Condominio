<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

$usuario = exigirLoginPagina();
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
        <a href="inicio.php">Início</a>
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
                        <div>
                            <label for="inputNumeroDoDocumento">Número</label>
                            <input type="text" placeholder="Número do Documento" id="inputNumeroDoDocumento" name="numero_documento" disabled>
                        </div>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Endereço</legend>

                <div id="tipoSeProprietario">
                    <div id="listaLotesProprietario" style="display: flex; flex-direction: column; gap: 14px; width: 100%;">
                        <div class="linha-lote-proprietario" data-indice="0" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc;">
                            <div>
                                <label for="selectRua_0">Rua</label>
                                <select id="selectRua_0" class="prop-rua" name="id_rua[]">
                                    <option value="">Selecione a Rua</option>
                                </select>
                            </div>

                            <div>
                                <label for="inputBloco_0">Bloco</label>
                                <input type="text" class="prop-bloco" id="inputBloco_0" name="bloco[]" placeholder="Bloco (ex.: A)" maxlength="1">
                            </div>

                            <div>
                                <label for="inputNumeroLote_0">Lote</label>
                                <input type="number" class="prop-lote" id="inputNumeroLote_0" name="numero_lote[]" placeholder="Nº do Lote" min="1">
                            </div>

                            <div>
                                <label for="inputNumeroCasa_0">Casa</label>
                                <input type="text" class="prop-casa" id="inputNumeroCasa_0" name="numero_casa[]" placeholder="Número da Casa" maxlength="45">
                            </div>

                            <button type="button" id="btnAdicionarLoteProp" title="Acrescentar mais um lote" aria-label="Acrescentar mais um lote" style="padding: 8px 14px; font-size: 1.2rem; font-weight: 700; border-radius: 6px; background: #1e293b; color: #fff; cursor: pointer;">+</button>
                        </div>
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

                    <div id="campoCasaExistente">
                        <label for="selectCasaExistente">Casa</label>
                        <select id="selectCasaExistente" name="numero_casa_select">
                            <option value="">Selecionar Casa</option>
                        </select>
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
                            <option value="Antiga">Antigo</option>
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

        <div id="cardResumoCadastro" class="escondido" style="margin-top: 20px; padding: 16px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc;"></div>
    </section>

    <script type="module" src="../js/cadastro.js"></script>
</body>
</html>