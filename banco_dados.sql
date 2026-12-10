-- Criacao dos tipos enumerados em portugues
CREATE TYPE perfil_usuario AS ENUM ('CLIENTE', 'MOTORISTA');
CREATE TYPE status_reserva AS ENUM ('PENDENTE', 'ACEITA', 'CONCLUIDA', 'CANCELADA');
CREATE TYPE tipo_veiculo AS ENUM (
    'CARRINHO_DE_MAO',
    'MOTO',
    'UTILITARIO',
    'CAMINHONETE',
    'CAMINHAO_BAU'
);

-- 1. Tabela de Usuarios (Clientes e Motoristas)
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha_hash TEXT NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    perfil perfil_usuario NOT NULL DEFAULT 'CLIENTE',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela de Carretos (Anúncios)
CREATE TABLE carretos (
    id SERIAL PRIMARY KEY,
    motorista_id INTEGER UNIQUE NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    cidade VARCHAR(100) NOT NULL,
    tipo_veiculo tipo_veiculo NOT NULL DEFAULT 'UTILITARIO',
    modelo_veiculo VARCHAR(100) NOT NULL,
    capacidade_kg INTEGER NOT NULL CHECK (capacidade_kg > 0),
    valor_base NUMERIC(10, 2) NOT NULL CHECK (valor_base >= 0),
    descricao TEXT,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabela de Reservas (Solicitações de Carreto)
CREATE TABLE reservas (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    carreto_id INTEGER NOT NULL REFERENCES carretos(id) ON DELETE CASCADE,
    endereco_origem VARCHAR(255) NOT NULL,
    endereco_destino VARCHAR(255) NOT NULL,
    data_agendada TIMESTAMP NOT NULL,
    observacoes TEXT,
    status status_reserva NOT NULL DEFAULT 'PENDENTE',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indices para acelerar a busca
CREATE INDEX idx_carretos_busca ON carretos (LOWER(cidade), tipo_veiculo, disponivel);
CREATE INDEX idx_reservas_cliente ON reservas (cliente_id);
CREATE INDEX idx_reservas_carreto ON reservas (carreto_id);