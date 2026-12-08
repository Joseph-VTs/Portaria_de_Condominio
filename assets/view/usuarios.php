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
    <title>Gestão de Usuários — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Voltar</a>
        <a href="../../api/logout.php">Sair (<?= htmlspecialchars($usuario['login'], ENT_QUOTES, 'UTF-8') ?>)</a>
    </header>

    <section>
        <form id="formNovoUsuario" autocomplete="off" novalidate>
            <fieldset>
                <legend>Cadastrar Novo Usuário</legend>

                <div>
                    <div>
                        <label for="inputNomeUsuario">Nome Completo</label>
                        <input type="text" id="inputNomeUsuario" name="nome" placeholder="Ex.: Carlos Alberto" required>
                    </div>

                    <div>
                        <label for="inputLoginNovoUsuario">Usuário (Login)</label>
                        <input type="text" id="inputLoginNovoUsuario" name="login" placeholder="Ex.: portaria02" required>
                    </div>

                    <div>
                        <label for="selectPerfilNovoUsuario">Perfil</label>
                        <select id="selectPerfilNovoUsuario" name="perfil">
                            <option value="">Selecionar</option>
                            <option value="sindico_adm">Síndico ADM</option>
                            <option value="funcionario_adm">Funcionário ADM</option>
                            <option value="funcionario">Funcionário</option>
                            <option value="morador">Morador</option>
                        </select>
                    </div>
                </div>

                <div>
                    <div>
                        <label for="inputEmailNovoUsuario">E-mail</label>
                        <input type="email" id="inputEmailNovoUsuario" name="email" placeholder="usuario@dominio.com">
                    </div>

                    <div>
                        <label for="inputTelefoneNovoUsuario">Telefone (SMS)</label>
                        <input type="text" id="inputTelefoneNovoUsuario" name="telefone" placeholder="(51) 99999-9999" maxlength="15">
                    </div>

                    <div>
                        <label for="inputSenhaNovoUsuario">Senha Inicial</label>
                        <div class="campo-senha-wrapper">
                            <input type="password" id="inputSenhaNovoUsuario" name="senha" placeholder="Mínimo 6 caracteres" required>
                            <button type="button" class="btn-toggle-senha" data-alvo="inputSenhaNovoUsuario" aria-label="Mostrar ou ocultar senha">👁️</button>
                        </div>
                    </div>
                </div>
            </fieldset>

            <button type="submit" id="btnSalvarUsuario">Cadastrar Usuário</button>
        </form>
    </section>

    <section>
        <table>
            <thead>
                <tr>
                    <th colspan="6">Equipe Cadastrada</th>
                </tr>
                <tr>
                    <th>Nome</th>
                    <th>Usuário</th>
                    <th>Contato (E-mail / SMS)</th>
                    <th>Perfil</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody id="corpoTabelaUsuarios">
                <tr>
                    <td colspan="6">Carregando usuários...</td>
                </tr>
            </tbody>
        </table>
    </section>

    <!-- Aparece embaixo ao clicar em "Editar" -->
    <section id="painelEditarUsuario" style="display: none;">
        <form id="formEditarUsuario" autocomplete="off" novalidate>
            <fieldset>
                <legend id="legendaEditarUsuario">Editar Usuário</legend>
                <input type="hidden" id="editIdUsuario">

                <div>
                    <div>
                        <label for="editNomeUsuario">Nome Completo</label>
                        <input type="text" id="editNomeUsuario" name="nome" required>
                    </div>

                    <div>
                        <label for="editTelefoneUsuario">Telefone (SMS)</label>
                        <input type="text" id="editTelefoneUsuario" name="telefone" placeholder="(51) 99999-9999" maxlength="15">
                    </div>

                    <div>
                        <label for="editEmailUsuario">E-mail</label>
                        <input type="email" id="editEmailUsuario" name="email" placeholder="usuario@dominio.com">
                    </div>
                </div>

                <div>
                    <div>
                        <label for="editNovaSenhaUsuario">Trocar Senha (opcional)</label>
                        <div class="campo-senha-wrapper">
                            <input type="password" id="editNovaSenhaUsuario" name="nova_senha" placeholder="Deixe vazio para manter">
                            <button type="button" class="btn-toggle-senha" data-alvo="editNovaSenhaUsuario" aria-label="Mostrar ou ocultar senha">👁️</button>
                        </div>
                    </div>

                    <div>
                        <label for="editStatusUsuario">Status</label>
                        <select id="editStatusUsuario" name="ativo">
                            <option value="1">Ativo</option>
                            <option value="0">Desativado</option>
                        </select>
                    </div>
                </div>
            </fieldset>

            <div class="acoes-edicao-usuario">
                <button type="submit" id="btnSalvarEdicaoUsuario">Salvar</button>
                <button type="button" id="btnExcluirUsuario">Excluir</button>
                <button type="button" id="btnCancelarEdicaoUsuario">Cancelar</button>
            </div>
        </form>
    </section>

    <script type="module" src="../js/usuarios.js"></script>
</body>
</html>