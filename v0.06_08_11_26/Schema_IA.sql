-- 1. Ruas
CREATE TABLE ruas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL
);

-- 2. Casas (Sabe a rua e quem é o dono proprietário legal)
CREATE TABLE casas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_rua INT NOT NULL,
    numero_casa VARCHAR(20) NOT NULL,
    id_proprietario INT NULL, 
    FOREIGN KEY (id_rua) REFERENCES ruas(id)
);

-- 3. Pessoas (Cadastro central: Moradores, Inquilinos, Familiares, etc.)
CREATE TABLE pessoas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    tipo_documento ENUM('CPF', 'RG') NOT NULL,
    numero_documento VARCHAR(20) UNIQUE NOT NULL,
    id_casa INT NULL, -- Onde a pessoa mora (NULL se o proprietário morar fora)
    tipo_vinculo ENUM('Proprietario', 'Inquilino', 'Familiar', 'Prestador') NOT NULL,
    status ENUM('Ativo', 'Bloqueado') DEFAULT 'Ativo',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_casa) REFERENCES casas(id)
);

-- Adiciona a chave estrangeira do proprietário na tabela casas (evita conflito circular)
ALTER TABLE casas ADD CONSTRAINT fk_casa_proprietario 
FOREIGN KEY (id_proprietario) REFERENCES pessoas(id);

-- 4. Veículos (Preparado para a API do DETRAN e vinculado diretamente à casa ou pessoa)
CREATE TABLE veiculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_casa INT NOT NULL, -- O veículo pertence a esta residência (facilita liberação automática da placa)
    modelo VARCHAR(50) NULL,
    cor VARCHAR(30) NULL,
    tipo_placa ENUM('Antiga', 'Mercosul') NOT NULL,
    numero_placa VARCHAR(10) UNIQUE NOT NULL,
    FOREIGN KEY (id_casa) REFERENCES casas(id)
);

-- 5. Pré-cadastro de Visitantes / Convites (Feito pelo morador pelo app/painel)
CREATE TABLE visitantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_pessoa INT NOT NULL, -- Dados básicos do visitante (Nome, CPF/RG cadastrados)
    id_destino_casa INT NOT NULL, -- Casa que ele vai visitar
    tipo ENUM('Visitante', 'Frequente', 'Entregador', 'Servico') NOT NULL,
    status_autorizacao ENUM('Pendente', 'Autorizado', 'Negado', 'Utilizado') DEFAULT 'Pendente',
    data_visita_prevista DATE NOT NULL,
    autorizado_por INT NULL, -- ID do morador que gerou o convite
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_pessoa) REFERENCES pessoas(id),
    FOREIGN KEY (id_destino_casa) REFERENCES casas(id),
    FOREIGN KEY (autorizado_por) REFERENCES pessoas(id)
);

-- 6. Movimentações da Portaria (Registra cada passagem na cancela: Entrada e Saída)
CREATE TABLE movimentacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_veiculo INT NOT NULL,
    id_condutor INT NOT NULL, -- Quem está dirigindo (tabela pessoas)
    id_destino_casa INT NULL, -- NULL para moradores (vão pra casa); Obrigatório para visitantes
    tipo_movimentacao ENUM('Entrada', 'Saida') NOT NULL,
    objetivo VARCHAR(255) NULL, -- Preenchido para visitantes/entregadores
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_veiculo) REFERENCES veiculos(id),
    FOREIGN KEY (id_condutor) REFERENCES pessoas(id),
    FOREIGN KEY (id_destino_casa) REFERENCES casas(id)
);