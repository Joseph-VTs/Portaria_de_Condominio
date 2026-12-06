<?php
declare(strict_types=1);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pátio — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="../../index.html">Início</a>
        <a href="visitantes.php">Registrar Acessos</a>
    </header>

    <section>
        <form id="formFiltroPatio" autocomplete="off" onsubmit="return false;">
            <fieldset>
                <legend>Filtros do Pátio (Visitantes / Prestadores / Entregas)</legend>

                <div>
                    <div>
                        <label for="selectStatusPatio">Status</label>
                        <select id="selectStatusPatio">
                            <option value="ativos" selected>No Pátio (Sem Saída)</option>
                            <option value="todos">Todos os Registros</option>
                            <option value="finalizados">Saída Registrada</option>
                        </select>
                    </div>

                    <div>
                        <label for="selectTipoPatio">Tipo</label>
                        <select id="selectTipoPatio">
                            <option value="">Todos</option>
                            <option value="Visita">Visita</option>
                            <option value="Frequente">Frequente</option>
                            <option value="Entregador">Entregador</option>
                        </select>
                    </div>

                    <div>
                        <label for="selectRuaPatio">Rua</label>
                        <select id="selectRuaPatio">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputBuscaPatio">Buscar</label>
                        <input type="text" id="inputBuscaPatio" placeholder="Nome, documento, placa ou destino...">
                    </div>

                    <div>
                        <button type="button" id="btnAtualizarPatio">Atualizar</button>
                    </div>
                </div>
            </fieldset>
        </form>
    </section>

    <section>
        <table>
            <thead>
                <tr>
                    <th colspan="4">Visitante</th>
                    <th colspan="4">Destino</th>
                    <th colspan="3">Veículo e Movimentação</th>
                </tr>
                <tr>
                    <th>Nome</th>
                    <th>Tipo</th>
                    <th>Documento</th>
                    <th>OBS</th>
                    <th>Rua</th>
                    <th>Bloco / Lote</th>
                    <th>Casa</th>
                    <th>Responsável</th>
                    <th>Entrada</th>
                    <th>Saída / Status</th>
                    <th>Placa</th>
                </tr>
            </thead>
            <tbody id="corpoTabelaPatio">
                <tr>
                    <td colspan="11">Carregando registros do pátio...</td>
                </tr>
            </tbody>
        </table>
    </section>

    <script type="module" src="../js/patio.js"></script>
</body>
</html>