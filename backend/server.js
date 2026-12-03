
require('dotenv').config();

const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const db = require('./database');
const cineaiRoutes = require('./routes/cineai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/cineai', (req, res, next) => {
    console.log('🎬 Requisição recebida pela CineAI:', req.method, req.originalUrl);
    next();
}, cineaiRoutes);

// Cadastrar usuário
app.post('/api/usuarios/cadastro', async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: 'Nome, e-mail e senha são obrigatórios.'
            });
        }

        if (senha.length < 8) {
            return res.status(400).json({
                mensagem: 'A senha deve ter pelo menos 8 caracteres.'
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const [usuariosExistentes] = await db.query(
            'SELECT id FROM usuarios WHERE email = ?',
            [emailNormalizado]
        );

        if (usuariosExistentes.length > 0) {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const [resultado] = await db.query(
            'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
            [nome.trim(), emailNormalizado, senhaHash]
        );

        return res.status(201).json({
            sucesso: true,
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: {
                id: resultado.insertId,
                nome: nome.trim(),
                email: emailNormalizado
            }
        });

    } catch (erro) {
        console.error('Erro ao cadastrar usuário:', erro.message);

        return res.status(500).json({
            mensagem: 'Erro ao cadastrar usuário.'
        });
    }
});

// Fazer login
app.post('/api/usuarios/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: 'E-mail e senha são obrigatórios.'
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const [usuarios] = await db.query(
            'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
            [emailNormalizado]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        const usuario = usuarios[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );
        
        return res.json({
            sucesso: true,
            mensagem: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error('Erro ao fazer login:', erro.message);

        return res.status(500).json({
            mensagem: 'Erro ao fazer login.'
        });
    }
});

// Atualizar perfil do usuário
app.put('/api/usuarios/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'ID de usuário inválido.'
            });
        }

        if (typeof nome !== 'string' || !nome.trim()) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'O nome é obrigatório.'
            });
        }

        const [resultado] = await db.query(
            'UPDATE usuarios SET nome = ? WHERE id = ?',
            [nome.trim(), id]
        );

        if (resultado.affectedRows === 0) {
            const [usuariosExistentes] = await db.query(
                'SELECT id FROM usuarios WHERE id = ?',
                [id]
            );

            if (usuariosExistentes.length === 0) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Usuário não encontrado.'
                });
            }
        }

        const [usuarios] = await db.query(
            'SELECT id, nome, email FROM usuarios WHERE id = ?',
            [id]
        );

        return res.json({
            sucesso: true,
            mensagem: 'Perfil atualizado com sucesso!',
            usuario: usuarios[0]
        });

    } catch (erro) {
        console.error('Erro ao atualizar perfil:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao atualizar perfil.'
        });
    }
});

// Rota inicial
app.get('/', (req, res) => {
    res.json({
        projeto: 'CineMatch',
        mensagem: 'API funcionando!',
        status: 'online'
    });
});

// Verificar conexão com MySQL
app.get('/api/status', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            sucesso: true,
            mensagem: 'Backend conectado ao MySQL!'
        });

    } catch (erro) {
        console.error('Erro no MySQL:', erro.message);

        res.status(500).json({
            sucesso: false,
            mensagem: 'Não foi possível conectar ao MySQL.'
        });
    }
});

// Buscar filmes na OMDb API
app.get('/api/filmes/buscar', async (req, res) => {
    try {
        const titulo = String(req.query.titulo || '').trim();

        if (!titulo) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Informe o título do filme.'
            });
        }

        const apiKey = process.env.OMDB_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                sucesso: false,
                mensagem: 'Chave da OMDb não configurada no backend.'
            });
        }

        const url = new URL('https://www.omdbapi.com/');
        url.searchParams.set('apikey', apiKey);
        url.searchParams.set('s', titulo);
        url.searchParams.set('type', 'movie');

        const resposta = await fetch(url);
        const dados = await resposta.json();

        if (dados.Response === 'False') {
            return res.status(404).json({
                sucesso: false,
                mensagem: dados.Error || 'Nenhum filme encontrado.'
            });
        }

        const filmes = dados.Search.map(filme => ({
            imdb_id: filme.imdbID,
            titulo: filme.Title,
            ano: filme.Year,
            tipo: filme.Type,
            url_cartaz: filme.Poster !== 'N/A'
                ? filme.Poster
                : null
        }));

        return res.json({
            sucesso: true,
            filmes
        });

    } catch (erro) {
        console.error('Erro na busca OMDb:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao pesquisar filmes.'
        });
    }
});

// Listar filmes cadastrados
app.get('/api/filmes', async (req, res) => {
    try {
        const [filmes] = await db.query(
            'SELECT * FROM filmes ORDER BY titulo ASC'
        );

        res.json(filmes);

    } catch (erro) {
        console.error('Erro ao buscar filmes:', erro.message);

        res.status(500).json({
            mensagem: 'Erro ao buscar filmes.'
        });
    }
});

// Cadastrar filme
app.post('/api/filmes', async (req, res) => {
    try {
        const {
            titulo,
            sinopse,
            duracao_minutos,
            classificacao_indicativa,
            url_cartaz
        } = req.body;

        if (!titulo || !duracao_minutos) {
            return res.status(400).json({
                mensagem: 'Título e duração são obrigatórios.'
            });
        }

        const sql = `
            INSERT INTO filmes (
                titulo,
                sinopse,
                duracao_minutos,
                classificacao_indicativa,
                url_cartaz
            )
            VALUES (?, ?, ?, ?, ?)
        `;

        const [resultado] = await db.query(sql, [
            titulo,
            sinopse || null,
            duracao_minutos,
            classificacao_indicativa || null,
            url_cartaz || null
        ]);

        res.status(201).json({
            sucesso: true,
            mensagem: 'Filme cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar filme:', erro.message);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar filme.'
        });
    }
});

// Gerar código da sala
function gerarCodigo() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Criar sala
app.post('/api/salas', async (req, res) => {
    const conexao = await db.getConnection();

    try {
        const { nome, usuarioId } = req.body;
        const idUsuario = Number(usuarioId);

        if (
            typeof nome !== 'string' ||
            !nome.trim() ||
            !Number.isInteger(idUsuario) ||
            idUsuario <= 0
        ) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Nome da sala e usuário válido são obrigatórios.'
            });
        }

        const [usuarios] = await conexao.query(
            'SELECT id, nome FROM usuarios WHERE id = ?',
            [idUsuario]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Usuário não encontrado.'
            });
        }

        const criador = usuarios[0].nome;
        const codigo = gerarCodigo();

        await conexao.beginTransaction();

        const [resultado] = await conexao.query(
            `INSERT INTO salas (nome, codigo, criador, id_criador)
             VALUES (?, ?, ?, ?)`,
            [nome.trim(), codigo, criador, idUsuario]
        );

        const salaId = resultado.insertId;

        await conexao.query(
            `INSERT INTO participantes_salas (sala_id, usuario_id)
             VALUES (?, ?)`,
            [salaId, idUsuario]
        );

        await conexao.commit();

        return res.status(201).json({
            sucesso: true,
            mensagem: 'Sala criada com sucesso!',
            sala: {
                id: salaId,
                nome: nome.trim(),
                codigo,
                criador,
                id_criador: idUsuario,
                status: 'aberta'
            }
        });

    } catch (erro) {
        await conexao.rollback();

        console.error('Erro ao criar sala:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao criar a sala.'
        });

    } finally {
        conexao.release();
    }
});

// Entrar em uma sala pelo código de convite
app.post('/api/salas/entrar', async (req, res) => {
    try {
        const { codigo, usuarioId } = req.body;

        const idUsuario = Number(usuarioId);
        const codigoNormalizado = String(codigo || '').trim().toUpperCase();

        if (
            !codigoNormalizado ||
            !Number.isInteger(idUsuario) ||
            idUsuario <= 0
        ) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Código e usuário válido são obrigatórios.'
            });
        }

        // Verificar se o usuário existe
        const [usuarios] = await db.query(
            'SELECT id FROM usuarios WHERE id = ?',
            [idUsuario]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Usuário não encontrado.'
            });
        }

        // Procurar a sala pelo código
        const [salas] = await db.query(
            `SELECT id, nome, codigo, status
             FROM salas
             WHERE codigo = ?`,
            [codigoNormalizado]
        );

        if (salas.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Código de convite não encontrado.'
            });
        }

        const sala = salas[0];

        if (sala.status !== 'aberta') {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Esta sala está encerrada.'
            });
        }

        // Verificar se já participa
        const [participacoes] = await db.query(
            `SELECT sala_id
             FROM participantes_salas
             WHERE sala_id = ? AND usuario_id = ?`,
            [sala.id, idUsuario]
        );

        if (participacoes.length > 0) {
            return res.json({
                sucesso: true,
                mensagem: 'Você já participa desta sala!',
                sala
            });
        }

        // Registrar participação
        await db.query(
            `INSERT INTO participantes_salas (sala_id, usuario_id)
             VALUES (?, ?)`,
            [sala.id, idUsuario]
        );

        return res.status(200).json({
            sucesso: true,
            mensagem: 'Você entrou na sala com sucesso!',
            sala
        });

    } catch (erro) {
        console.error('Erro ao entrar na sala:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao entrar na sala.'
        });
    }
});

// Listar salas do usuário
app.get('/api/salas', async (req, res) => {
    try {
        const usuarioId = Number(req.query.usuarioId);

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Informe um ID de usuário válido.'
            });
        }

        const [salas] = await db.query(
            `SELECT DISTINCT salas.*
             FROM salas
             LEFT JOIN participantes_salas
                ON participantes_salas.sala_id = salas.id
             WHERE salas.id_criador = ?
                OR participantes_salas.usuario_id = ?
             ORDER BY salas.criada_em DESC`,
            [usuarioId, usuarioId]
        );

        return res.json(salas);

    } catch (erro) {
        console.error('Erro ao listar salas:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao buscar salas.'
        });
    }
});

// Registrar ou trocar voto em uma sala
app.post('/api/salas/:salaId/votos', async (req, res) => {
    try {
        const salaId = Number(req.params.salaId);
        const { usuarioId, filmeId } = req.body;

        const idUsuario = Number(usuarioId);
        const idFilme = Number(filmeId);

        if (
            !Number.isInteger(salaId) || salaId <= 0 ||
            !Number.isInteger(idUsuario) || idUsuario <= 0 ||
            !Number.isInteger(idFilme) || idFilme <= 0
        ) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Sala, usuário e filme devem ser válidos.'
            });
        }

        // Verificar se a sala existe e está aberta
        const [salas] = await db.query(
            'SELECT id, status FROM salas WHERE id = ?',
            [salaId]
        );

        if (salas.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Sala não encontrada.'
            });
        }

        if (salas[0].status !== 'aberta') {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Esta sala está encerrada.'
            });
        }

        // Verificar se o usuário participa da sala
        const [participacoes] = await db.query(
            `SELECT sala_id
             FROM participantes_salas
             WHERE sala_id = ? AND usuario_id = ?`,
            [salaId, idUsuario]
        );

        if (participacoes.length === 0) {
            return res.status(403).json({
                sucesso: false,
                mensagem: 'Você não participa desta sala.'
            });
        }

        // Verificar se o filme existe
        const [filmes] = await db.query(
            'SELECT id FROM filmes WHERE id = ?',
            [idFilme]
        );

        if (filmes.length === 0) {
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Filme não encontrado.'
            });
        }

        // Registrar voto ou atualizar o voto anterior
        await db.query(
            `INSERT INTO votos_salas (sala_id, usuario_id, filme_id)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
             filme_id = VALUES(filme_id),
             votado_em = CURRENT_TIMESTAMP`,
            [salaId, idUsuario, idFilme]
        );

        return res.json({
            sucesso: true,
            mensagem: 'Voto registrado com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao registrar voto:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao registrar o voto.'
        });
    }
});



// Consultar resultado da votação de uma sala
app.get('/api/salas/:salaId/votos', async (req, res) => {
    try {
      const salaId = Number(req.params.salaId);
      const usuarioId = Number(req.query.usuarioId);
  
      if (
        !Number.isInteger(salaId) || salaId <= 0 ||
        !Number.isInteger(usuarioId) || usuarioId <= 0
      ) {
        return res.status(400).json({
          sucesso: false,
          mensagem: 'Informe uma sala e um usuário válidos.'
        });
      }
  
      // Verificar se o usuário participa da sala
      const [participacoes] = await db.query(
        `SELECT sala_id
         FROM participantes_salas
         WHERE sala_id = ? AND usuario_id = ?`,
        [salaId, usuarioId]
      );
  
      if (participacoes.length === 0) {
        return res.status(403).json({
          sucesso: false,
          mensagem: 'Você não participa desta sala.'
        });
      }
  
      // Buscar filmes, quantidade de votos e nomes dos participantes
      const [resultados] = await db.query(
        `SELECT
            filmes.id,
            filmes.titulo,
            filmes.sinopse,
            filmes.duracao_minutos,
            filmes.classificacao_indicativa,
            filmes.url_cartaz,
            COUNT(votos_salas.usuario_id) AS total_votos,
            GROUP_CONCAT(
              DISTINCT usuarios.nome
              ORDER BY usuarios.nome
              SEPARATOR ', '
            ) AS nomes_votantes
  
         FROM filmes
  
         LEFT JOIN votos_salas
            ON votos_salas.filme_id = filmes.id
            AND votos_salas.sala_id = ?
  
         LEFT JOIN usuarios
            ON usuarios.id = votos_salas.usuario_id
  
         GROUP BY
            filmes.id,
            filmes.titulo,
            filmes.sinopse,
            filmes.duracao_minutos,
            filmes.classificacao_indicativa,
            filmes.url_cartaz
  
         ORDER BY total_votos DESC, filmes.titulo ASC`,
        [salaId]
      );
  
      return res.json({
        sucesso: true,
        resultados
      });
  
    } catch (erro) {
      console.error('Erro ao consultar votação:', erro.message);
  
      return res.status(500).json({
        sucesso: false,
        mensagem: 'Erro ao consultar os votos.'
      });
    }
  });
  

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`CineMatch rodando na porta ${PORT}`);
    console.log('Acesso local: http://localhost:' + PORT);
    console.log('Acesso pela rede: http://192.168.1.8:' + PORT);
});
