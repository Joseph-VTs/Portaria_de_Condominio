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
    <title>Pessoas — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Início</a>
        <?php if (temPermissao('paginas', 'cadastro.php', $usuario)): ?>
            <a href="cadastro.php">Novo Cadastro</a>
        <?php endif; ?>
        <?php if (temPermissao('paginas', 'patio.php', $usuario)): ?>
            <a href="patio.php">Pátio</a>
        <?php endif; ?>
        <a href="../../api/logout.php">Sair</a>
    </header>

    <section>
        <form id="formFiltroPessoas" autocomplete="off">
            <fieldset>
                <legend>Filtros de Busca</legend>

                <div>
                    <div>
                        <label for="filtroTipoPessoa">Tipo</label>
                        <select id="filtroTipoPessoa" name="tipo">
                            <option value="">Todos</option>
                            <option value="Proprietário">Proprietário</option>
                            <option value="Morador">Morador</option>
                            <option value="Aluguel">Aluguel</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroRuaPessoa">Rua</label>
                        <select id="filtroRuaPessoa" name="id_rua">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroBlocoPessoa">Bloco</label>
                        <select id="filtroBlocoPessoa" name="bloco">
                            <option value="">Todos os Blocos</option>
                        </select>
                    </div>

                    <div>
                        <label for="filtroLotePessoa">Lote</label>
                        <select id="filtroLotePessoa" name="numero_lote">
                            <option value="">Todos os Lotes</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputBuscaPessoa">Pesquisar</label>
                        <input
                            type="text"
                            id="inputBuscaPessoa"
                            name="busca"
                            placeholder="Nome ou placa..."
                            maxlength="80"
                        >
                    </div>
                </div>
            </fieldset>
        </form>

        <div id="detalhesPessoaCard" class="escondido" style="margin-top: 20px; padding: 18px 22px; border: 1px solid #cbd5e1; border-radius: 10px; background: #ffffff; box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);"></div>

        <div id="tabelaPessoasContainer" style="margin-top: 22px; overflow-x: auto;">
            <table>
                <thead id="theadPessoas"></thead>
                <tbody id="tbodyPessoas">
                    <tr>
                        <td colspan="7">Carregando registros...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <script type="module" src="../js/pessoas.js"></script>
</body>
</html>