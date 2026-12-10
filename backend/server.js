require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

const app = express();
app.use(cors());
app.use(express.json());

// Conexão PostgreSQL configurada com SSL obrigatório para o Render
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const SEGREDO_JWT = process.env.JWT_SECRET || 'segredo_padrao_freto';

// CHECAR AUTENTICAÇÃO JWT
function verificarAutenticacao(req, res, next) {
  const cabecalhoAuth = req.headers.authorization;
  if (!cabecalhoAuth) {
    return res.status(401).json({ erro: 'Token de autenticação não fornecido.' });
  }

  const partes = cabecalhoAuth.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ erro: 'Formato de token inválido.' });
  }

  try {
    const decodificado = jwt.verify(partes[1], SEGREDO_JWT);
    req.usuario = decodificado; // { id, perfil }
    return next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Token expirado ou inválido.' });
  }
}

// ESQUEMAS DE VALIDAÇÃO (ZOD)
const esquemaCadastro = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  telefone: z.string().min(8, 'Telefone inválido'),
  perfil: z.enum(['CLIENTE', 'MOTORISTA']),
});

const esquemaLogin = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(1, 'Senha obrigatória'),
});

const esquemaPerfil = z.object({
  nome: z.string().min(2, 'Nome muito curto'),
  telefone: z.string().min(8, 'Telefone inválido'),
});

const esquemaCarreto = z.object({
  cidade: z.string().min(2, 'Informe a cidade de atuação'),
  tipo_veiculo: z.enum([
    'CARRINHO_DE_MAO',
    'MOTO',
    'UTILITARIO',
    'CAMINHONETE',
    'CAMINHAO_BAU',
  ]),
  modelo_veiculo: z.string().min(2, 'Informe o modelo ou descrição do equipamento'),
  capacidade_kg: z.number().int().positive('Capacidade deve ser maior que zero'),
  valor_base: z.number().nonnegative('Valor base não pode ser negativo'),
  descricao: z.string().optional(),
});

const esquemaReserva = z.object({
  carreto_id: z.number().int().positive(),
  endereco_origem: z.string().min(3, 'Informe o endereço de origem'),
  endereco_destino: z.string().min(3, 'Informe o endereço de destino'),
  data_agendada: z.string().min(5, 'Informe a data e hora agendada'),
  observacoes: z.string().optional(),
});

const esquemaEditarReserva = z.object({
  endereco_origem: z.string().min(3),
  endereco_destino: z.string().min(3),
  data_agendada: z.string().min(5),
  observacoes: z.string().optional(),
});


// ROTAS DE AUTENTICAÇÃO (/autenticacao)

app.get('/', (req, res) => {
  res.json({ mensagem: 'API Fretô online e operando!' });
});

app.post('/autenticacao/cadastrar', async (req, res) => {
  try {
    const dados = esquemaCadastro.parse(req.body);
    const emailExistente = await pool.query('SELECT id FROM usuarios WHERE email = $1', [
      dados.email.toLowerCase(),
    ]);

    if (emailExistente.rows.length > 0) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(dados.senha, 10);
    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash, telefone, perfil)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, email, telefone, perfil`,
      [dados.nome, dados.email.toLowerCase(), senhaHash, dados.telefone, dados.perfil]
    );

    const usuario = resultado.rows[0];
    const token = jwt.sign({ id: usuario.id, perfil: usuario.perfil }, SEGREDO_JWT, {
      expiresIn: '7d',
    });

    return res.status(201).json({ usuario, token });
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro interno ao cadastrar usuário.' });
  }
});

app.post('/autenticacao/login', async (req, res) => {
  try {
    const dados = esquemaLogin.parse(req.body);
    const resultado = await pool.query('SELECT * FROM usuarios WHERE email = $1', [
      dados.email.toLowerCase(),
    ]);

    if (resultado.rows.length === 0) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    const usuario = resultado.rows[0];
    const senhaValida = await bcrypt.compare(dados.senha, usuario.senha_hash);

    if (!senhaValida) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    const token = jwt.sign({ id: usuario.id, perfil: usuario.perfil }, SEGREDO_JWT, {
      expiresIn: '7d',
    });

    return res.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        telefone: usuario.telefone,
        perfil: usuario.perfil,
      },
      token,
    });
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro ao realizar login.' });
  }
});

app.put('/autenticacao/perfil', verificarAutenticacao, async (req, res) => {
  try {
    const dados = esquemaPerfil.parse(req.body);
    const resultado = await pool.query(
      `UPDATE usuarios SET nome = $1, telefone = $2
       WHERE id = $3
       RETURNING id, nome, email, telefone, perfil`,
      [dados.nome, dados.telefone, req.usuario.id]
    );

    return res.json({ usuario: resultado.rows[0] });
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro ao atualizar perfil.' });
  }
});

// ROTAS DE CARRETOS (/carretos)
app.get('/carretos', verificarAutenticacao, async (req, res) => {
  try {
    const { cidade, tipo_veiculo } = req.query;
    const condicoes = ['c.disponivel = TRUE'];
    const valores = [];

    if (cidade && cidade.trim() !== '') {
      valores.push(`%${cidade.trim().toLowerCase()}%`);
      condicoes.push(`LOWER(c.cidade) LIKE $${valores.length}`);
    }

    if (tipo_veiculo && tipo_veiculo.trim() !== '' && tipo_veiculo !== 'TODOS') {
      valores.push(tipo_veiculo.trim());
      condicoes.push(`c.tipo_veiculo = $${valores.length}`);
    }

    const consulta = `
      SELECT c.*, u.nome AS nome_motorista, u.telefone AS telefone_motorista
      FROM carretos c
      JOIN usuarios u ON u.id = c.motorista_id
      WHERE ${condicoes.join(' AND ')}
      ORDER BY c.atualizado_em DESC
    `;

    const resultado = await pool.query(consulta, valores);
    return res.json(resultado.rows);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao buscar carretos disponíveis.' });
  }
});

app.get('/carretos/meu-anuncio', verificarAutenticacao, async (req, res) => {
  try {
    if (req.usuario.perfil !== 'MOTORISTA') {
      return res.status(403).json({ erro: 'Acesso permitido apenas para prestadores.' });
    }

    const resultado = await pool.query('SELECT * FROM carretos WHERE motorista_id = $1', [
      req.usuario.id,
    ]);

    return res.json(resultado.rows[0] || null);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao carregar anúncio do prestador.' });
  }
});

app.post('/carretos', verificarAutenticacao, async (req, res) => {
  try {
    if (req.usuario.perfil !== 'MOTORISTA') {
      return res.status(403).json({ erro: 'Apenas prestadores podem cadastrar carretos.' });
    }

    const dados = esquemaCarreto.parse(req.body);
    const existente = await pool.query('SELECT id FROM carretos WHERE motorista_id = $1', [
      req.usuario.id,
    ]);

    if (existente.rows.length > 0) {
      return res.status(400).json({ erro: 'Você já possui um anúncio ativo. Edite-o.' });
    }

    const resultado = await pool.query(
      `INSERT INTO carretos (motorista_id, cidade, tipo_veiculo, modelo_veiculo, capacidade_kg, valor_base, descricao)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.usuario.id,
        dados.cidade.trim(),
        dados.tipo_veiculo,
        dados.modelo_veiculo.trim(),
        dados.capacidade_kg,
        dados.valor_base,
        dados.descricao || '',
      ]
    );

    return res.status(201).json(resultado.rows[0]);
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro ao cadastrar carreto.' });
  }
});

app.put('/carretos/:id', verificarAutenticacao, async (req, res) => {
  try {
    const { id } = req.params;
    const dados = esquemaCarreto.parse(req.body);

    const resultado = await pool.query(
      `UPDATE carretos
       SET cidade = $1, tipo_veiculo = $2, modelo_veiculo = $3, capacidade_kg = $4,
           valor_base = $5, descricao = $6, atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $7 AND motorista_id = $8
       RETURNING *`,
      [
        dados.cidade.trim(),
        dados.tipo_veiculo,
        dados.modelo_veiculo.trim(),
        dados.capacidade_kg,
        dados.valor_base,
        dados.descricao || '',
        id,
        req.usuario.id,
      ]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Anúncio não encontrado ou sem permissão.' });
    }

    return res.json(resultado.rows[0]);
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro ao atualizar anúncio.' });
  }
});

app.patch('/carretos/:id/disponibilidade', verificarAutenticacao, async (req, res) => {
  try {
    const { id } = req.params;
    const { disponivel } = req.body;

    if (typeof disponivel !== 'boolean') {
      return res.status(400).json({ erro: 'Informe disponivel como true ou false.' });
    }

    const resultado = await pool.query(
      `UPDATE carretos
       SET disponivel = $1, atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $2 AND motorista_id = $3
       RETURNING *`,
      [disponivel, id, req.usuario.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Anúncio não encontrado ou sem permissão.' });
    }

    return res.json(resultado.rows[0]);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao atualizar disponibilidade.' });
  }
});

app.delete('/carretos/:id', verificarAutenticacao, async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query(
      'DELETE FROM carretos WHERE id = $1 AND motorista_id = $2 RETURNING id',
      [id, req.usuario.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Anúncio não encontrado ou sem permissão.' });
    }

    return res.json({ mensagem: 'Anúncio excluído com sucesso.' });
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao excluir anúncio.' });
  }
});

// ROTAS DE RESERVAS (/reservas)
app.post('/reservas', verificarAutenticacao, async (req, res) => {
  const clienteDb = await pool.connect();
  try {
    if (req.usuario.perfil !== 'CLIENTE') {
      return res.status(403).json({ erro: 'Apenas clientes podem solicitar reservas.' });
    }

    const dados = esquemaReserva.parse(req.body);

    await clienteDb.query('BEGIN');

    const carretoRes = await clienteDb.query(
      'SELECT * FROM carretos WHERE id = $1 FOR UPDATE',
      [dados.carreto_id]
    );

    if (carretoRes.rows.length === 0) {
      await clienteDb.query('ROLLBACK');
      return res.status(404).json({ erro: 'Carreto não encontrado.' });
    }

    const carreto = carretoRes.rows[0];
    if (!carreto.disponivel) {
      await clienteDb.query('ROLLBACK');
      return res.status(409).json({ erro: 'Este carreto acabou de ser reservado por outro cliente.' });
    }

    const novaReserva = await clienteDb.query(
      `INSERT INTO reservas (cliente_id, carreto_id, endereco_origem, endereco_destino, data_agendada, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.usuario.id,
        dados.carreto_id,
        dados.endereco_origem,
        dados.endereco_destino,
        dados.data_agendada,
        dados.observacoes || '',
      ]
    );

    await clienteDb.query(
      'UPDATE carretos SET disponivel = FALSE, atualizado_em = CURRENT_TIMESTAMP WHERE id = $1',
      [dados.carreto_id]
    );

    await clienteDb.query('COMMIT');
    return res.status(201).json(novaReserva.rows[0]);
  } catch (erro) {
    await clienteDb.query('ROLLBACK');
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro ao processar reserva.' });
  } finally {
    clienteDb.release();
  }
});

app.get('/reservas', verificarAutenticacao, async (req, res) => {
  try {
    if (req.usuario.perfil === 'CLIENTE') {
      const resultado = await pool.query(
        `SELECT r.*, c.cidade, c.tipo_veiculo, c.modelo_veiculo, c.valor_base,
                u.nome AS nome_motorista, u.telefone AS telefone_motorista
         FROM reservas r
         JOIN carretos c ON c.id = r.carreto_id
         JOIN usuarios u ON u.id = c.motorista_id
         WHERE r.cliente_id = $1
         ORDER BY r.criado_em DESC`,
        [req.usuario.id]
      );
      return res.json(resultado.rows);
    } else {
      const resultado = await pool.query(
        `SELECT r.*, u.nome AS nome_cliente, u.telefone AS telefone_cliente
         FROM reservas r
         JOIN carretos c ON c.id = r.carreto_id
         JOIN usuarios u ON u.id = r.cliente_id
         WHERE c.motorista_id = $1
         ORDER BY r.criado_em DESC`,
        [req.usuario.id]
      );
      return res.json(resultado.rows);
    }
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro ao listar reservas.' });
  }
});

app.put('/reservas/:id', verificarAutenticacao, async (req, res) => {
  try {
    const { id } = req.params;
    const dados = esquemaEditarReserva.parse(req.body);

    const resultado = await pool.query(
      `UPDATE reservas
       SET endereco_origem = $1, endereco_destino = $2, data_agendada = $3, observacoes = $4
       WHERE id = $5 AND cliente_id = $6 AND status = 'PENDENTE'
       RETURNING *`,
      [
        dados.endereco_origem,
        dados.endereco_destino,
        dados.data_agendada,
        dados.observacoes || '',
        id,
        req.usuario.id,
      ]
    );

    if (resultado.rows.length === 0) {
      return res.status(400).json({
        erro: 'Reserva não encontrada ou já foi aceita/finalizada e não pode ser editada.',
      });
    }

    return res.json(resultado.rows[0]);
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return res.status(400).json({ erro: erro.errors[0].message });
    }
    return res.status(500).json({ erro: 'Erro ao editar reserva.' });
  }
});

app.patch('/reservas/:id/status', verificarAutenticacao, async (req, res) => {
  const clienteDb = await pool.connect();
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACEITA', 'CONCLUIDA', 'CANCELADA'].includes(status)) {
      return res.status(400).json({ erro: 'Status inválido.' });
    }

    await clienteDb.query('BEGIN');

    const busca = await clienteDb.query(
      `SELECT r.*, c.motorista_id
       FROM reservas r
       JOIN carretos c ON c.id = r.carreto_id
       WHERE r.id = $1 FOR UPDATE`,
      [id]
    );

    if (busca.rows.length === 0) {
      await clienteDb.query('ROLLBACK');
      return res.status(404).json({ erro: 'Reserva não encontrada.' });
    }

    const reserva = busca.rows[0];
    const ehClienteDono = reserva.cliente_id === req.usuario.id;
    const ehMotoristaDono = reserva.motorista_id === req.usuario.id;

    if (!ehClienteDono && !ehMotoristaDono) {
      await clienteDb.query('ROLLBACK');
      return res.status(403).json({ erro: 'Sem permissão para alterar esta reserva.' });
    }

    if (ehClienteDono && status !== 'CANCELADA') {
      await clienteDb.query('ROLLBACK');
      return res.status(403).json({ erro: 'Cliente só pode cancelar a reserva.' });
    }

    const atualizada = await clienteDb.query(
      'UPDATE reservas SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    // Libera o carreto automaticamente se cancelada ou concluída
    if (status === 'CANCELADA' || status === 'CONCLUIDA') {
      await clienteDb.query(
        'UPDATE carretos SET disponivel = TRUE, atualizado_em = CURRENT_TIMESTAMP WHERE id = $1',
        [reserva.carreto_id]
      );
    }

    await clienteDb.query('COMMIT');
    return res.json(atualizada.rows[0]);
  } catch (erro) {
    await clienteDb.query('ROLLBACK');
    return res.status(500).json({ erro: 'Erro ao atualizar status da reserva.' });
  } finally {
    clienteDb.release();
  }
});

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
  console.log(`Servidor Fretô rodando na porta ${PORTA}`);
});