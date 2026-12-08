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
    <title>Histórico de Acessos — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Voltar</a>
    </header>

    <section>
        <form id="formFiltroHistorico" autocomplete="off">
            <fieldset>
                <legend>Filtros do Histórico</legend>

                <div>
                    <div>
                        <label for="filtroOrigemHistorico">Origem</label>
                        <select id="filtroOrigemHistorico" name="origem">
                            <option value="">Todos</option>
                            <option value="visitante">Visitantes / Entregadores</option>
                            <option value="morador">Moradores</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroStatusHistorico">Status</label>
                        <select id="filtroStatusHistorico" name="status">
                            <option value="">Todos</option>
                            <option value="aberto">No Pátio (Sem saída)</option>
                            <option value="finalizado">Saída Registrada</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroDataIniHistorico">De</label>
                        <input type="date" id="filtroDataIniHistorico" name="data_ini">
                    </div>

                    <div>
                        <label for="filtroDataFimHistorico">Até</label>
                        <input type="date" id="filtroDataFimHistorico" name="data_fim">
                    </div>

                    <div>
                        <label for="filtroRuaHistorico">Rua</label>
                        <select id="filtroRuaHistorico" name="id_rua">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroBlocoHistorico">Bloco</label>
                        <select id="filtroBlocoHistorico" name="bloco">
                            <option value="">Todos os Blocos</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputBuscaHistorico">Pesquisar</label>
                        <input
                            type="text"
                            id="inputBuscaHistorico"
                            name="busca"
                            placeholder="Nome, placa, lote ou obs..."
                            maxlength="80"
                        >
                    </div>
                </div>
            </fieldset>
        </form>

        <div style="margin-top: 22px; overflow-x: auto;">
            <table>
                <thead id="theadHistorico"></thead>
                <tbody id="tbodyHistorico">
                    <tr>
                        <td colspan="7">Carregando histórico...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <script type="module" src="../js/historico.js"></script>
</body>
</html>