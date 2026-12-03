
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './Votacao.css';

const API = 'http://localhost:3000/api';

export default function Votacao() {
  const { codigo } = useParams();

  const [filmes, setFilmes] = useState([]);
  const [sala, setSala] = useState(null);
  const [selecionado, setSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [votando, setVotando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [votoConfirmado, setVotoConfirmado] = useState(false);

  // Carregar sala e resultados
  useEffect(() => {
    async function carregarVotacao() {
      try {
        setCarregando(true);
        setErro('');

        const usuarioSalvo = localStorage.getItem('cinematch_usuario');

        if (!usuarioSalvo) {
          throw new Error('Faça login para acessar a votação.');
        }

        const usuario = JSON.parse(usuarioSalvo);

        if (!usuario.id) {
          throw new Error('Não foi possível identificar seu usuário.');
        }

        // Buscar salas das quais o usuário participa
        const respostaSalas = await fetch(
          `${API}/salas?usuarioId=${usuario.id}`
        );

        if (!respostaSalas.ok) {
          throw new Error('Não foi possível carregar as salas.');
        }

        const salas = await respostaSalas.json();

        // Encontrar a sala pelo código
        const salaEncontrada = salas.find(
          (item) =>
            item.codigo.toUpperCase() === codigo.toUpperCase()
        );

        if (!salaEncontrada) {
          throw new Error(
            'Sala não encontrada ou você não participa dela.'
          );
        }

        setSala(salaEncontrada);

        // Buscar resultados da votação
        const respostaVotos = await fetch(
          `${API}/salas/${salaEncontrada.id}/votos?usuarioId=${usuario.id}`
        );

        if (!respostaVotos.ok) {
          throw new Error('Não foi possível carregar os votos.');
        }

        const dados = await respostaVotos.json();

        setFilmes(dados.resultados || []);

      } catch (error) {
        setErro(error.message || 'Erro ao carregar votação.');
      } finally {
        setCarregando(false);
      }
    }

    carregarVotacao();
  }, [codigo]);

  // Atualizar o ranking automaticamente a cada 5 segundos
  useEffect(() => {
    if (!sala) return;

    const usuarioSalvo = localStorage.getItem('cinematch_usuario');

    if (!usuarioSalvo) return;

    const usuario = JSON.parse(usuarioSalvo);

    async function atualizarRanking() {
      try {
        const resposta = await fetch(
          `${API}/salas/${sala.id}/votos?usuarioId=${usuario.id}`
        );

        if (!resposta.ok) return;

        const dados = await resposta.json();

        setFilmes(dados.resultados || []);
      } catch (error) {
        console.error('Erro ao atualizar ranking:', error);
      }
    }

    const intervalo = setInterval(atualizarRanking, 5000);

    return () => clearInterval(intervalo);
  }, [sala]);

  // Registrar voto no backend
  async function votar() {
    if (selecionado === null || !sala) {
      setMensagem('Escolha um filme antes de votar.');
      return;
    }

    try {
      setVotando(true);
      setMensagem('');
      setErro('');

      const usuario = JSON.parse(
        localStorage.getItem('cinematch_usuario')
      );

      const resposta = await fetch(
        `${API}/salas/${sala.id}/votos`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            usuarioId: usuario.id,
            filmeId: selecionado,
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || 'Erro ao registrar voto.');
      }

      // Atualizar os resultados após votar
      const respostaVotos = await fetch(
        `${API}/salas/${sala.id}/votos?usuarioId=${usuario.id}`
      );

      if (!respostaVotos.ok) {
        throw new Error(
          'Voto registrado, mas não foi possível atualizar os resultados.'
        );
      }

      const resultados = await respostaVotos.json();

      setFilmes(resultados.resultados || []);
      setVotoConfirmado(true);
      setMensagem('Seu voto foi registrado com sucesso!');

    } catch (error) {
      setErro(error.message || 'Não foi possível registrar seu voto.');
    } finally {
      setVotando(false);
    }
  }

  return (
    <main className="votacao-pagina">

      <header className="votacao-cabecalho">
        <p className="votacao-etiqueta">
          CINEMATCH / VOTAÇÃO
        </p>

        <h1>
          Escolham o próximo <span>filme.</span>
        </h1>

        <p>
          Cada pessoa escolhe seu favorito. No final, vocês decidem
          juntos o que assistir.
        </p>

        {codigo && (
          <div className="votacao-codigo">
            <span>Código da sala</span>
            <strong>{codigo.toUpperCase()}</strong>
          </div>
        )}

        {sala && (
          <p className="votacao-nome-sala">
            Sala: {sala.nome}
          </p>
        )}
      </header>

      <section className="votacao-conteudo">

        <div className="votacao-titulo">
          <div>
            <h2>Filmes disponíveis</h2>
            <p>Selecione sua opção favorita.</p>
          </div>

          <span className="votacao-contador">
            {filmes.length} {filmes.length === 1 ? 'filme' : 'filmes'}
          </span>
        </div>

        {carregando && (
          <p className="votacao-estado">
            Carregando votação...
          </p>
        )}

        {erro && (
          <p className="votacao-erro" role="alert">
            {erro}
          </p>
        )}

        {!carregando && !erro && filmes.length === 0 && (
          <p className="votacao-estado">
            Nenhum filme cadastrado ainda.
          </p>
        )}

        {!carregando && !erro && filmes.length > 0 && (
          <>
            <div className="votacao-grade">

              {filmes.map((filme, index) => {
                const id = filme.id;
                const titulo = filme.titulo || 'Filme';
                const cartaz = filme.url_cartaz;

                return (
                  <button
                    type="button"
                    key={id}
                    className={`votacao-filme ${
                      selecionado === id ? 'selecionado' : ''
                    }`}
                    onClick={() => {
                      setSelecionado(id);
                      setVotoConfirmado(false);
                      setMensagem('');
                    }}
                    aria-pressed={selecionado === id}
                  >

                    <div className="votacao-cartaz">

                      {Number(filme.total_votos) > 0 && index < 3 && (
                        <span className={`votacao-posicao posicao-${index + 1}`}>
                          {index + 1}º lugar
                          {index === 0 ? ' 🥇' : index === 1 ? ' 🥈' : ' 🥉'}
                        </span>
                      )}

                      {cartaz ? (
                        <img
                          src={cartaz}
                          alt={`Cartaz de ${titulo}`}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <span className="votacao-sem-cartaz">
                          CINEMATCH
                        </span>
                      )}

                    </div>

                    <div className="votacao-filme-info">
                      <strong>{titulo}</strong>

                      <span>
                        {filme.duracao_minutos
                          ? `${filme.duracao_minutos} min`
                          : 'Duração não informada'}
                      </span>

                      <span className="votacao-votos">
                        {filme.total_votos}{' '}
                        {Number(filme.total_votos) === 1 ? 'voto' : 'votos'}
                      </span>

                      <span className="votacao-nomes-votantes">
                        {filme.nomes_votantes
                          ? `Votaram: ${filme.nomes_votantes}`
                          : 'Ainda sem votos'}
                      </span>
                    </div>

                    <span className="votacao-selecao">
                      {selecionado === id
                        ? 'Selecionado'
                        : 'Escolher filme'}
                    </span>

                  </button>
                );
              })}

            </div>

            <div className="votacao-acoes">

              <p aria-live="polite">
                {mensagem}
              </p>

              <button
                type="button"
                className="votacao-botao"
                onClick={votar}
                disabled={selecionado === null || votando}
              >
                {votando
                  ? 'Registrando voto...'
                  : votoConfirmado
                    ? 'Confirmar novo voto'
                    : 'Confirmar voto'}
              </button>

            </div>
          </>
        )}

      </section>
    </main>
  );
}
