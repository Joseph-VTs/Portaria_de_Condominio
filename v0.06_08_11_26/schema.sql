-- 1. Ruas
CREATE TABLE ruas(
    id INT AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL,

    PRIMARY KEY(id)
);

-- 2. Casas
CREATE TABLE casas(
    id INT AUTO_INCREMENT,
    id_rua INT NOT NULL,
    numero INT NOT NULL,
    id_proprietario INT NOT NULL,

    PRIMARY KEY(id),
    FOREIGN KEY(id_rua) REFERENCES ruas(id)
);

-- 3. Dados Pessoais
CREATE TABLE pessoas(
    id INT AUTO_INCREMENT,
    nome VARCHAR(150) NOT NULL,
    tipo_documento ENUM('RG', 'CPF') NOT NULL,
    documento VARCHAR(20) UNIQUE NOT NULL,
    id_rua INT NULL,
    id_casa INT NULL,
    tipo_vinculo ENUM('Proprietario', 'Familiar', 'Inquilino', 'Visitante', 'Servico') NOT NULL,
    status ENUM('Ativo', 'Bloqueado')  NOT NULL DEFAULT 'Ativo',
    frequencia ENUM('Confirmacao', 'Liberado', 'Bloqueado') NOT NULL DEFAULT 'Confirmacao',

    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY(id),
    FOREIGN KEY(id_casa) REFERENCES casas(id)
);

ALTER TABLE casas 
ADD CONSTRAINT fk_casa_proprietario 
FOREIGN KEY(id_proprietario) REFERENCES pessoas(id);

-- 4. Veículos
CREATE TABLE veiculos(
    id INT AUTO_INCREMENT,
    id_proprietario INT NOT NULL,
    tipo_placa ENUM('Antiga', 'Mercosul') NOT NULL,
    placa VARCHAR(10) NOT NULL UNIQUE,
    modelo VARCHAR(20) NOT NULL,
    cor VARCHAR(20) NOT NULL,

    PRIMARY KEY(id),
    FOREIGN KEY(id_proprietario) REFERENCES pessoas(id)
);

-- 5. Movimentações
CREATE TABLE movimentacoes(
    id INT AUTO_INCREMENT,
    id_veiculo INT NOT NULL,
    id_destino_casa INT NULL,
    tipo_movimentacao ENUM('Entrada', 'Saida') NOT NULL,
    objetivo VARCHAR(250) NULL,
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY(id),
    FOREIGN KEY(id_veiculo) REFERENCES veiculos(id),
    FOREIGN KEY(id_destino_casa) REFERENCES casas(id)
);

CREATE INDEX idx_movimentacoes_data_tipo 
ON movimentacoes(data_hora, tipo_movimentacao);