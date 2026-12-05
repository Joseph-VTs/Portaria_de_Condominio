<?php

declare(strict_types=1);
?>
<!DOCTYPE html>
<html lang="pt-BR">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cadastro de Visitantes — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>

<body>
    <header>
        <a href="../../index.html">Início</a>
        <a href="registro_acessos.php">Registrar Acessos</a>
        <a href="cadastro.php">Novo Cadastro</a>
        <a href="visitantes.php">Visitantes</a>
        <a href="patio.php">Pátio</a>
    </header>

    <section>
        <form autocomplete="off" id="formVisitante" novalidate>
            <fieldset>
                <legend>Visitante</legend>

                <div>
                    <div>
                        <label for="selectTipoVisitante">Tipo</label>
                        <select id="selectTipoVisitante" name="tipo">
                            <option value="Visita" selected>Visita</option>
                            <option value="Frequente">Frequente</option>
                            <option value="Entregador">Entregador</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputNomeVisitante">Nome</label>
                        <input type="text" placeholder="Nome Completo" id="inputNomeVisitante" name="nome" maxlength="250" required>
                    </div>

                    <div>
                        <label for="selectTipoDocVisitante">Documento</label>
                        <select id="selectTipoDocVisitante" name="tipo_documento">
                            <option value="CPF" selected>CPF</option>
                            <option value="RG">RG</option>
                            <option value="CNH">CNH</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputNumDocVisitante">Número</label>
                        <input type="text" placeholder="Número do Documento" id="inputNumDocVisitante" name="numero_documento" maxlength="20" required>
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Destino</legend>

                <div class="destino-linha">
                    <div class="destino-campo">
                        <label for="filtroRuaDestino">1. Rua</label>
                        <select id="filtroRuaDestino">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>
                </div>

                <div class="destino-linha">
                    <div class="destino-campo destino-campo-busca">
                        <label for="filtroNomeDestino">2. Pessoa (digite para buscar)</label>
                        <input type="text" placeholder="Digite o nome da pessoa..." id="filtroNomeDestino" autocomplete="off">
                        <div id="listaSugestoesPessoa" class="sugestoes-pessoa escondido" role="listbox"></div>
                    </div>
                </div>

                <div class="destino-linha destino-linha-tripla">
                    <div class="destino-campo">
                        <label for="selectCasaDestino">3. Nº da Casa</label>
                        <select id="selectCasaDestino">
                            <option value="">Todos</option>
                        </select>
                    </div>

                    <div class="destino-campo">
                        <label for="selectBlocoDestino">Bloco</label>
                        <select id="selectBlocoDestino">
                            <option value="">Todos</option>
                        </select>
                    </div>

                    <div class="destino-campo">
                        <label for="selectLoteDestino">Nº do Lote</label>
                        <select id="selectLoteDestino">
                            <option value="">Todos</option>
                        </select>
                    </div>
                </div>

                <div class="destino-linha">
                    <div class="destino-campo">
                        <label for="selectDestinoLote">Destino Final</label>
                        <select id="selectDestinoLote" name="id_lote_destino" required>
                            <option value="">Selecione o destino</option>
                        </select>
                    </div>
                </div>

                <div class="destino-linha">
                    <div id="resumoDestinoSelecionado" class="resumo-destino escondido"></div>
                </div>
            </fieldset>

            <div>
                <label for="chkVeiculoVisitante">Possui Veículo?</label>
                <input type="checkbox" id="chkVeiculoVisitante" name="possui_veiculo">
            </div>

            <fieldset id="blocoVeiculoVisitante" class="escondido">
                <legend>Carro</legend>

                <div>
                    <div>
                        <label for="inputModeloVisitante">Modelo</label>
                        <input type="text" placeholder="Modelo" id="inputModeloVisitante" name="modelo" maxlength="20">
                    </div>

                    <div>
                        <label for="inputCorVisitante">Cor</label>
                        <input type="text" placeholder="Cor" id="inputCorVisitante" name="cor" maxlength="20">
                    </div>

                    <div>
                        <label for="selectTipoPlacaVisitante">Placa</label>
                        <select id="selectTipoPlacaVisitante" name="tipo_placa">
                            <option value="Mercosul" selected>Mercosul</option>
                            <option value="Antiga">Antiga</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputPlacaVisitante">Número</label>
                        <input type="text" placeholder="Número da Placa" id="inputPlacaVisitante" name="numero_placa" maxlength="10">
                    </div>
                </div>
            </fieldset>

            <fieldset>
                <legend>Observação</legend>

                <div>
                    <div>
                        <label for="inputObsVisitante">OBS</label>
                        <input type="text" placeholder="Observação (opcional)" id="inputObsVisitante" name="obs" maxlength="250">
                    </div>
                </div>
            </fieldset>

            <button type="submit" id="btnSalvarVisitante">Salvar</button>
        </form>
    </section>

    <script type="module" src="../js/visitantes.js"></script>
</body>

</html>