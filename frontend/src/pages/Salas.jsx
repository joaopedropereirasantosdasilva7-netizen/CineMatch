
import { useEffect, useState } from 'react';
import './Salas.css';

const API = 'http://localhost:3000/api/salas';

function Salas() {
    const [salas, setSalas] = useState([]);
    const [nome, setNome] = useState('');
    const [codigoConvite, setCodigoConvite] = useState('');
    const [entrando, setEntrando] = useState(false);
    const [usuario, setUsuario] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [codigoCriado, setCodigoCriado] = useState('');

    // Recuperar usuário conectado
    useEffect(() => {
        try {
            const usuarioSalvo = localStorage.getItem('cinematch_usuario');

            if (usuarioSalvo) {
                setUsuario(JSON.parse(usuarioSalvo));
            } else {
                setErro('Você precisa entrar na sua conta para acessar as salas.');
                setCarregando(false);
            }
        } catch {
            setErro('Não foi possível identificar o usuário conectado.');
            setCarregando(false);
        }
    }, []);

    // Buscar salas do usuário
    async function carregarSalas(usuarioId) {
        try {
            const resposta = await fetch(
                `${API}?usuarioId=${encodeURIComponent(usuarioId)}`
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem || 'Não foi possível buscar as salas.'
                );
            }

            setSalas(dados);
            setErro('');

        } catch (erroBusca) {
            setErro(
                erroBusca.message || 'Não foi possível carregar as salas.'
            );
        } finally {
            setCarregando(false);
        }
    }

    // Carregar salas quando identificar o usuário
    useEffect(() => {
        if (usuario?.id) {
            carregarSalas(usuario.id);
        }
    }, [usuario]);

    // Criar sala
    async function criarSala(evento) {
        evento.preventDefault();

        setErro('');
        setMensagem('');
        setCodigoCriado('');

        if (!usuario?.id) {
            setErro('Faça login para criar uma sala.');
            return;
        }

        if (!nome.trim()) {
            setErro('Digite um nome para a sala.');
            return;
        }

        setSalvando(true);

        try {
            const resposta = await fetch(API, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nome: nome.trim(),
                    usuarioId: usuario.id
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem || 'Erro ao criar sala.'
                );
            }

            setCodigoCriado(dados.sala.codigo);
            setMensagem('Sala criada com sucesso!');
            setNome('');

            await carregarSalas(usuario.id);

        } catch (erroCriacao) {
            setErro(
                erroCriacao.message || 'Não foi possível criar a sala.'
            );
        } finally {
            setSalvando(false);
        }
    }

    // Copiar código de convite
    async function copiarCodigo(codigo) {
        try {
            await navigator.clipboard.writeText(codigo);
            setMensagem('Código copiado! Compartilhe com seus amigos.');
        } catch {
            setMensagem(
                `Não foi possível copiar automaticamente. Código: ${codigo}`
            );
        }
    }
    async function entrarNaSala(evento) {
      evento.preventDefault();
  
      setErro('');
      setMensagem('');
  
      if (!usuario?.id) {
          setErro('Faça login para entrar em uma sala.');
          return;
      }
  
      if (!codigoConvite.trim()) {
          setErro('Digite o código de convite.');
          return;
      }
  
      setEntrando(true);
  
      try {
          const resposta = await fetch(`${API}/entrar`, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                  codigo: codigoConvite.trim().toUpperCase(),
                  usuarioId: usuario.id
              })
          });
  
          const dados = await resposta.json();
  
          if (!resposta.ok) {
              throw new Error(
                  dados.mensagem || 'Não foi possível entrar na sala.'
              );
          }
  
          setMensagem(dados.mensagem);
          setCodigoConvite('');
  
          await carregarSalas(usuario.id);
  
      } catch (erroEntrada) {
          setErro(erroEntrada.message);
      } finally {
          setEntrando(false);
      }
  }
    return (
        <main className="salas-pagina">

            <section className="salas-intro">
                <p className="etiqueta">
                    SEU GRUPO, SEU PRÓXIMO FILME
                </p>

                <h1>
                    Organize seu <span>cinema.</span>
                </h1>

                <p>
                    Crie uma sala, convide seus amigos e decidam juntos
                    o que assistir.
                </p>
            </section>

            <div className="salas-layout">
            <section className="criar-sala">
    <h2>Entrar em uma sala</h2>

    <p className="texto-apoio">
        Recebeu um convite? Digite o código enviado pelo seu amigo.
    </p>

    <form onSubmit={entrarNaSala}>
        <label>
            Código de convite

            <input
                value={codigoConvite}
                onChange={(evento) =>
                    setCodigoConvite(evento.target.value.toUpperCase())
                }
                placeholder="Ex.: MLCMO7"
                maxLength={10}
                required
            />
        </label>

        <button type="submit" disabled={entrando || !usuario}>
            {entrando ? 'Entrando...' : 'Entrar na sala'}
        </button>
    </form>
</section>

                {/* Criar sala */}
                <section className="criar-sala">
                    <h2>Criar uma sala</h2>

                    <p className="texto-apoio">
                        Dê um nome ao encontro e gere seu código de convite.
                    </p>

                    <form onSubmit={criarSala}>
                        <label>
                            Nome da sala

                            <input
                                value={nome}
                                onChange={(evento) => setNome(evento.target.value)}
                                placeholder="Ex.: Sexta do cinema"
                                maxLength={100}
                                required
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={salvando || !usuario}
                        >
                            {salvando ? 'Criando sala...' : '+ Criar sala'}
                        </button>
                    </form>

                    {codigoCriado && (
                        <div className="codigo-sucesso">
                            <p>
                                Sua sala está pronta! Convide seus amigos
                                com este código:
                            </p>

                            <strong className="codigo-grande">
                                {codigoCriado}
                            </strong>

                            <button
                                type="button"
                                className="botao-copiar"
                                onClick={() => copiarCodigo(codigoCriado)}
                            >
                                Copiar código
                            </button>
                        </div>
                    )}

                    {mensagem && (
                        <p className="mensagem-salas">{mensagem}</p>
                    )}

                    {erro && (
                        <p className="erro-salas">{erro}</p>
                    )}
                </section>

                {/* Listagem de salas */}
                <section className="lista-salas">

                    <div className="lista-salas-topo">
                        <div>
                            <p className="etiqueta">
                                SEUS ENCONTROS
                            </p>

                            <h2>Minhas salas</h2>
                        </div>

                        <span className="contador-salas">
                            {salas.length}
                        </span>
                    </div>

                    {carregando && (
                        <p className="texto-apoio">
                            Carregando salas...
                        </p>
                    )}

                    {!carregando && !erro && salas.length === 0 && (
                        <div className="salas-vazias">
                            <h3>Nenhuma sala por enquanto</h3>

                            <p>
                                Crie sua primeira sala e reúna seus amigos.
                            </p>
                        </div>
                    )}

                    <div className="grade-salas">
                        {salas.map((sala) => (
                            <article
                                className="cartao-sala"
                                key={sala.id}
                            >
                                <span className="sala-status">
                                    {sala.status === 'aberta'
                                        ? '● Aberta'
                                        : 'Encerrada'}
                                </span>

                                <h3>{sala.nome}</h3>

                                <p>Criada por {sala.criador}</p>

                                <div className="sala-codigo">
                                    <span>Código de convite</span>

                                    <strong>{sala.codigo}</strong>
                                </div>

                                <button
                                    type="button"
                                    className="botao-copiar"
                                    onClick={() => copiarCodigo(sala.codigo)}
                                >
                                    Copiar convite
                                </button>
                            </article>
                        ))}
                    </div>

                </section>
            </div>

            <footer className="rodape-salas">
                © 2026 CineMatch · Escolhas melhores, juntos.
            </footer>

        </main>
    );
}

export default Salas;
