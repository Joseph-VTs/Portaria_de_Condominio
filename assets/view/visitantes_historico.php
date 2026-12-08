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
    <title>Histórico de Visitantes e Acessos — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Voltar</a>
    </header>

    <section>
        <form id="formFiltroVisitantesHist" autocomplete="off">
            <fieldset>
                <legend>Filtros — Saídas Registradas</legend>

                <div>
                    <div>
                        <label for="filtroTipoVisitante">Tipo</label>
                        <select id="filtroTipoVisitante" name="tipo">
                            <option value="">Todos</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroRuaVisitante">Rua</label>
                        <select id="filtroRuaVisitante" name="id_rua">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroBlocoVisitante">Bloco</label>
                        <select id="filtroBlocoVisitante" name="bloco">
                            <option value="">Todos os Blocos</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroDataSaidaVisitante">Data da Saída</label>
                        <input type="date" id="filtroDataSaidaVisitante" name="data_saida">
                    </div>

                    <div>
                        <label for="inputBuscaVisitanteHist">Pesquisar</label>
                        <input
                            type="text"
                            id="inputBuscaVisitanteHist"
                            name="busca"
                            placeholder="Nome, placa, lote ou obs..."
                            maxlength="80"
                        >
                    </div>
                </div>
            </fieldset>
        </form>

        <div id="cardDetalheSaida" class="escondido" style="margin-top: 20px; padding: 18px 22px; border: 1px solid #cbd5e1; border-radius: 10px; background: #ffffff; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);"></div>

        <div style="margin-top: 22px; overflow-x: auto;">
            <table>
                <thead id="theadVisitantesHist"></thead>
                <tbody id="tbodyVisitantesHist">
                    <tr>
                        <td colspan="7">Carregando registros...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <script type="module" src="../js/visitantes_historico.js"></script>
</body>
</html>