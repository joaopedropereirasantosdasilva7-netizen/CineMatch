
const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

const autenticarToken = require('../middleware/auth');
const db = require('../database');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Normalizar textos para facilitar a identificação das perguntas
function normalizar(texto = '') {
    return String(texto)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

// Procurar um filme pelo título
function buscarFilme(mensagem, filmes) {
    const texto = normalizar(mensagem);

    return filmes.find(filme =>
        texto.includes(normalizar(filme.titulo))
    );
}

// Criar respostas quando a IA estiver indisponível
function respostaAlternativa(mensagem, filmes, historico = []) {
    const texto = normalizar(mensagem);

    // Identificar pedidos de explicação ou continuação
    const pedeDetalhes = [
        'passo a passo',
        'explique melhor',
        'explica melhor',
        'me explique',
        'me explica',
        'detalhe',
        'como assim',
        'pode explicar',
        'nao entendi',
        'continue',
        'continua',
        'mais detalhes'
    ].some(termo => texto.includes(termo));

    // Recuperar o assunto anterior
    if (pedeDetalhes) {
        const perguntaAnterior = [...historico]
            .reverse()
            .find(item =>
                item &&
                item.role === 'user' &&
                typeof item.content === 'string' &&
                normalizar(item.content) !== texto
            );

        const assunto = normalizar(
            perguntaAnterior?.content || ''
        );

        if (
            assunto.includes('convidar') ||
            assunto.includes('amigos') ||
            assunto.includes('codigo') ||
            assunto.includes('compartilhar')
        ) {
            return {
                resposta: `Claro! Vou explicar como convidar seus amigos para uma sessão no CineMatch. 🍿

1. Entre na sua conta do CineMatch.
2. Acesse a área de salas.
3. Crie uma sala, caso ainda não tenha criado uma.
4. Depois de criar, localize o código de convite da sala.
5. Copie esse código.
6. Envie o código para seus amigos.
7. Seus amigos devem acessar o CineMatch.
8. Eles devem escolher a opção de entrar em uma sala.
9. Depois, devem digitar o código recebido.

Pronto! Assim vocês poderão organizar uma sessão juntos. 🎬

Se algum desses passos não aparecer na sua tela, me diga em qual etapa você está.`,
                filmes: []
            };
        }

        if (
            assunto.includes('cadastro') ||
            assunto.includes('registrar') ||
            assunto.includes('criar conta')
        ) {
            return {
                resposta: `Claro! Veja como fazer seu cadastro no CineMatch:

1. Acesse a página inicial do CineMatch.
2. Procure a opção de cadastro.
3. Clique nessa opção.
4. Preencha os campos solicitados.
5. Confira se os dados estão corretos.
6. Envie o formulário.
7. Depois, acesse a opção de login.
8. Entre utilizando suas credenciais.

Pronto! Você poderá começar a utilizar sua conta.

Se alguma etapa estiver diferente na sua tela, me conte o que está aparecendo.`,
                filmes: []
            };
        }

        if (
            assunto.includes('login') ||
            assunto.includes('senha') ||
            assunto.includes('entrar na conta')
        ) {
            return {
                resposta: `Vamos por partes:

1. Acesse a página do CineMatch.
2. Procure a opção de login.
3. Informe seu e-mail ou usuário, conforme solicitado.
4. Digite sua senha.
5. Confira os dados.
6. Clique para entrar.

Se não conseguir acessar, me diga qual mensagem de erro apareceu.`,
                filmes: []
            };
        }

        if (
            assunto.includes('criar sala') ||
            assunto.includes('nova sala')
        ) {
            return {
                resposta: `Veja como criar uma sala:

1. Entre na sua conta do CineMatch.
2. Acesse a área de salas.
3. Escolha a opção de criar uma sala.
4. Informe o nome solicitado.
5. Confirme a criação.
6. Depois, compartilhe o código com seus amigos.

Assim você poderá organizar uma sessão em grupo! 🎬`,
                filmes: []
            };
        }

        if (
            assunto.includes('votar') ||
            assunto.includes('votacao')
        ) {
            return {
                resposta: `Veja como funciona a votação:

1. Entre na sala desejada.
2. Acesse a área de votação, se disponível.
3. Confira os filmes apresentados.
4. Escolha o filme que deseja apoiar.
5. Registre seu voto conforme as opções da tela.
6. Consulte os resultados quando estiverem disponíveis.

A votação ajuda o grupo a decidir o que assistir! 🍿`,
                filmes: []
            };
        }

        if (
            assunto.includes('catalogo') ||
            assunto.includes('filme')
        ) {
            return {
                resposta: 'Claro! Para consultar o catálogo, acesse a área de filmes do CineMatch. Você pode escolher um título para conferir as informações disponíveis, como sinopse, duração e classificação.',
                filmes
            };
        }

        return {
            resposta: 'Claro! Quero explicar direitinho. Você está falando sobre cadastro, login, criação de salas, convites, votação ou catálogo de filmes?',
            filmes: []
        };
    }

    // Procurar filme específico
    const filmeEncontrado = buscarFilme(mensagem, filmes);

    if (filmeEncontrado) {
        return {
            resposta: 'Encontrei este filme no catálogo! 🍿 Confira as informações abaixo.',
            filmes: [filmeEncontrado]
        };
    }

    // Saudações
    if (/^(oi|ola|e ai|bom dia|boa tarde|boa noite)\b/.test(texto)) {
        return {
            resposta: 'Olá! 🍿 Sou a CineAI, assistente virtual do CineMatch. Posso ajudar com filmes, salas, convites, votações, cadastro e outras dúvidas da plataforma. O que deseja saber?',
            filmes: []
        };
    }

    // Sobre o CineMatch
    if (
        texto.includes('cinematch') ||
        texto.includes('como funciona') ||
        texto.includes('o que e') ||
        texto.includes('sobre a plataforma')
    ) {
        return {
            resposta: 'O CineMatch é uma plataforma para organizar sessões de cinema em grupo. Você pode consultar filmes, criar salas, convidar amigos por código e votar para decidir o que assistir. 🎬',
            filmes: []
        };
    }

    // Catálogo
    if (
        texto.includes('catalogo') ||
        texto.includes('quais filmes') ||
        texto.includes('filmes disponiveis') ||
        texto.includes('filmes cadastrados') ||
        texto.includes('listar filmes') ||
        texto.includes('mostrar filmes')
    ) {
        return {
            resposta: filmes.length
                ? `Encontrei ${filmes.length} filme(s) no catálogo! 🍿 Confira as opções abaixo.`
                : 'Ainda não existem filmes cadastrados no catálogo.',
            filmes
        };
    }

    // Recomendações
    if (
        texto.includes('recomenda') ||
        texto.includes('indica um filme') ||
        texto.includes('o que assistir') ||
        texto.includes('sugestao de filme') ||
        texto.includes('qual filme assistir')
    ) {
        return {
            resposta: filmes.length
                ? '🍿 Separei algumas opções do catálogo para você!'
                : 'Ainda não existem filmes cadastrados para recomendar.',
            filmes: filmes.slice(0, 3)
        };
    }

    // Duração
    if (
        texto.includes('duracao') ||
        texto.includes('quanto tempo') ||
        texto.includes('quantos minutos')
    ) {
        return {
            resposta: 'Diga o título do filme para consultar sua duração.',
            filmes: []
        };
    }

    // Classificação indicativa
    if (
        texto.includes('classificacao') ||
        texto.includes('idade indicativa')
    ) {
        return {
            resposta: 'A classificação indicativa aparece nos cards dos filmes. Diga o título de um filme se quiser consultar sua classificação.',
            filmes: []
        };
    }

    // Criar sala
    if (
        texto.includes('criar sala') ||
        texto.includes('criar uma sala') ||
        texto.includes('nova sala')
    ) {
        return {
            resposta: '🎬 Para criar uma sala, acesse a área de salas do CineMatch, escolha a opção de criar e informe o nome solicitado. Depois, você poderá compartilhar o código com seus amigos.',
            filmes: []
        };
    }

    // Entrar em salas
    if (
        texto.includes('entrar na sala') ||
        texto.includes('participar da sala') ||
        texto.includes('entrar em uma sala')
    ) {
        return {
            resposta: 'Para participar de uma sala, acesse a área de salas e escolha a opção de entrar usando um código. Digite o código recebido do criador da sala.',
            filmes: []
        };
    }

    // Convites
    if (
        texto.includes('convidar') ||
        texto.includes('codigo') ||
        texto.includes('compartilhar sala') ||
        texto.includes('chamar amigos')
    ) {
        return {
            resposta: '🍿 O criador da sala pode compartilhar o código de convite com os amigos. Os convidados utilizam esse código na opção de entrar em uma sala.',
            filmes: []
        };
    }

    // Votações
    if (
        texto.includes('votar') ||
        texto.includes('votacao') ||
        texto.includes('votos') ||
        texto.includes('resultado')
    ) {
        return {
            resposta: '🗳️ As votações permitem que os participantes de uma sala escolham os filmes que desejam assistir. Depois, o grupo pode consultar os resultados.',
            filmes: []
        };
    }

    // Cadastro
    if (
        texto.includes('cadastro') ||
        texto.includes('registrar') ||
        texto.includes('criar conta')
    ) {
        return {
            resposta: 'Para começar, acesse a opção de cadastro, preencha os dados solicitados e envie o formulário. Depois, utilize suas credenciais para entrar.',
            filmes: []
        };
    }

    // Login
    if (
        texto.includes('login') ||
        texto.includes('senha') ||
        texto.includes('entrar na conta')
    ) {
        return {
            resposta: 'Acesse a opção de login e informe suas credenciais. Confira os dados digitados caso não consiga entrar.',
            filmes: []
        };
    }

    // Perfil
    if (
        texto.includes('perfil') ||
        texto.includes('minha conta')
    ) {
        return {
            resposta: 'Acesse a área de perfil para consultar as informações e opções disponíveis na sua conta.',
            filmes: []
        };
    }

    // Problemas técnicos
    if (
        texto.includes('erro') ||
        texto.includes('nao funciona') ||
        texto.includes('problema') ||
        texto.includes('bug') ||
        texto.includes('travou')
    ) {
        return {
            resposta: 'Vamos resolver isso! 🔧 Em qual área aconteceu o problema: login, perfil, catálogo, salas ou votação? Se puder, descreva o que apareceu na tela.',
            filmes: []
        };
    }

    // Ajuda geral
    if (
        texto.includes('ajuda') ||
        texto.includes('funcionalidades') ||
        texto.includes('o que voce faz')
    ) {
        return {
            resposta: 'Posso ajudar com catálogo, filmes, recomendações, cadastro, login, perfil, criação de salas, convites, códigos e votações. Qual assunto deseja explorar?',
            filmes: []
        };
    }

    // Resposta padrão
    return {
        resposta: 'Não consegui identificar exatamente sua dúvida. Pode explicar um pouco mais? Posso ajudar com qualquer área do CineMatch. 😊',
        filmes: []
    };
}

// Rota principal da CineAI
router.post('/chat', autenticarToken, async (req, res) => {
    // Declarados fora do try para ficarem disponíveis no catch
    const mensagem = req.body.mensagem;
    const historicoRecebido = req.body.historico;

    const historico = Array.isArray(historicoRecebido)
        ? historicoRecebido
            .filter(item =>
                item &&
                ['user', 'assistant'].includes(item.role) &&
                typeof item.content === 'string' &&
                item.content.trim()
            )
            .slice(-12)
            .map(item => ({
                role: item.role,
                content: item.content.slice(0, 3000)
            }))
        : [];

    try {
        if (typeof mensagem !== 'string' || !mensagem.trim()) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'Digite uma mensagem para a CineAI.'
            });
        }

        // Buscar catálogo no banco de dados
        const [catalogo] = await db.query(`
            SELECT
                titulo,
                sinopse,
                duracao_minutos,
                classificacao_indicativa,
                url_cartaz
            FROM filmes
            ORDER BY titulo ASC
            LIMIT 40
        `);

        const texto = normalizar(mensagem);

        const consultarCatalogo = [
            'catalogo',
            'quais filmes',
            'filmes disponiveis',
            'filmes cadastrados',
            'listar filmes',
            'mostrar filmes',
            'filme'
        ].some(termo => texto.includes(termo));

        const instrucoes = `
Você é a CineAI, assistente oficial do CineMatch.

O CineMatch é uma plataforma para organizar sessões de cinema em grupo.

FUNCIONALIDADES CONHECIDAS:
- Cadastro e login.
- Perfil de usuário.
- Catálogo e cadastro de filmes.
- Consulta de informações dos filmes.
- Criação de salas.
- Entrada em salas por código.
- Participação de usuários.
- Convites para amigos.
- Votação de filmes.
- Consulta dos resultados.

SUAS RESPONSABILIDADES:
1. Responder perguntas sobre todas as áreas do CineMatch.
2. Explicar procedimentos passo a passo quando solicitado.
3. Entender mensagens curtas como "me explique", "e depois?" e "não entendi" usando o histórico.
4. Manter o contexto da conversa.
5. Recomendar filmes usando o catálogo disponível.
6. Ajudar o usuário a resolver dúvidas e problemas.

REGRAS:
- Responda em português brasileiro.
- Seja amigável, clara e objetiva.
- Não invente funcionalidades, botões ou informações.
- Não afirme que executou ações no sistema.
- Se não souber algo, explique com transparência.
- Se a pergunta não tiver relação com o CineMatch, informe educadamente que seu foco é a plataforma.

CATÁLOGO ATUAL:
${JSON.stringify(catalogo)}
`;

        // Tentar utilizar a OpenAI
        try {
            const respostaIA = await openai.responses.create({
                model: 'gpt-4.1-mini',
                instructions: instrucoes,
                input: [
                    ...historico,
                    {
                        role: 'user',
                        content: mensagem.trim()
                    }
                ],
                max_output_tokens: 900
            });

            const resposta = respostaIA.output_text;

            if (!resposta) {
                throw new Error('A IA não retornou uma resposta.');
            }

            return res.json({
                sucesso: true,
                resposta,
                filmes: consultarCatalogo ? catalogo : [],
                modo: 'openai'
            });

        } catch (erroIA) {
            console.error('OpenAI indisponível:', erroIA.message);

            // Resposta alternativa com acesso ao histórico
            const resultado = respostaAlternativa(
                mensagem,
                catalogo,
                historico
            );

            return res.json({
                sucesso: true,
                resposta: resultado.resposta,
                filmes: resultado.filmes,
                modo: 'alternativo'
            });
        }

    } catch (erro) {
        console.error('Erro na rota CineAI:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Não foi possível consultar a CineAI. Tente novamente.'
        });
    }
});

module.exports = router;
