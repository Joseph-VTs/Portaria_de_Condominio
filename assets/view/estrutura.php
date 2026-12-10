<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

$usuario = exigirLoginPagina();
$perfil = (string) ($usuario['perfil'] ?? '');
$podeGerenciar = in_array($perfil, ['desenvolvedor', 'sindico_adm'], true);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Estrutura do Condomínio — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Voltar</a>
    </header>

    <section>
        <?php if ($podeGerenciar): ?>
            <form id="formNovaRua" autocomplete="off">
                <fieldset>
                    <legend>Nova Rua</legend>
                    <div>
                        <div>
                            <label for="inputNomeRua">Nome da Rua</label>
                            <input
                                type="text"
                                id="inputNomeRua"
                                name="nome"
                                placeholder="Ex.: Rua das Flores"
                                maxlength="20"
                            >
                        </div>
                        <button type="submit" id="btnSalvarRua">Adicionar Rua</button>
                    </div>
                </fieldset>
            </form>
        <?php endif; ?>

        <form id="formFiltroEstrutura" autocomplete="off" style="margin-top: 20px;">
            <fieldset>
                <legend>Filtrar Lotes e Casas</legend>
                <div>
                    <div>
                        <label for="filtroRuaEstrutura">Rua</label>
                        <select id="filtroRuaEstrutura" name="id_rua">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroBlocoEstrutura">Bloco</label>
                        <select id="filtroBlocoEstrutura" name="bloco">
                            <option value="">Todos os Blocos</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputBuscaEstrutura">Pesquisar</label>
                        <input
                            type="text"
                            id="inputBuscaEstrutura"
                            name="busca"
                            placeholder="Lote, casa ou proprietário..."
                            maxlength="80"
                        >
                    </div>
                </div>
            </fieldset>
        </form>

        <div style="margin-top: 22px; overflow-x: auto;">
            <table>
                <thead>
                    <tr>
                        <th colspan="3">Localização</th>
                        <th colspan="3">Vinculação</th>
                    </tr>
                    <tr>
                        <th>Rua</th>
                        <th>Bloco</th>
                        <th>Lote</th>
                        <th>N° Casa</th>
                        <th>Proprietário</th>
                        <th>Qtd. Pessoas</th>
                    </tr>
                </thead>
                <tbody id="tbodyEstrutura">
                    <tr>
                        <td colspan="6">Carregando estrutura...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <script type="module" src="../js/estrutura.js"></script>
</body>
</html>