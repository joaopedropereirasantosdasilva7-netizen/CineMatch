
import { useState } from 'react';
import './CineAI.css';

const API = 'http://localhost:3000/api/cineai/chat';

function CineAI() {
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  const [mensagens, setMensagens] = useState([
    {
      tipo: 'cineai',
      texto: 'Olá! Sou a CineAI 🍿. Posso ajudar com filmes, salas, votações e outras funcionalidades do CineMatch. O que deseja saber?'
    }
  ]);

  async function enviarMensagem(e) {
    e.preventDefault();

    if (!mensagem.trim() || carregando) return;

    const texto = mensagem.trim();

    const historico = mensagens.map((item) => ({
      role: item.tipo === 'usuario' ? 'user' : 'assistant',
      content: item.texto
    }));

    setMensagens((anteriores) => [
      ...anteriores,
      { tipo: 'usuario', texto }
    ]);

    setMensagem('');
    setCarregando(true);

    try {
      const token = localStorage.getItem('cinematch_token');

      const resposta = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          mensagem: texto,
          historico
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || 'Erro ao conversar com a CineAI.'
        );
      }

      setMensagens((anteriores) => [
        ...anteriores,
        {
          tipo: 'cineai',
          texto: dados.resposta || 'Não consegui gerar uma resposta.',
          filmes: dados.filmes || []
        }
      ]);

    } catch (erro) {
      setMensagens((anteriores) => [
        ...anteriores,
        {
          tipo: 'cineai',
          texto: erro.message || 'Ocorreu um erro ao conversar.',
          filmes: []
        }
      ]);

    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="cineai-container">

      <header className="cineai-header">
        <div className="cineai-avatar">🎬</div>

        <div>
          <h1>CineAI</h1>
          <p>Sua assistente inteligente</p>
        </div>

        <span className="cineai-status">Online</span>
      </header>

      <section className="cineai-mensagens">
        {mensagens.map((item, index) => (
          <div
            key={index}
            className={`cineai-mensagem ${item.tipo}`}
          >
            <div className="cineai-bolha">
              {item.texto}
            </div>

            {item.filmes?.length > 0 && (
              <div className="cineai-filmes">
                {item.filmes.map((filme, i) => (
                  <article
                    className="cineai-filme-card"
                    key={`${filme.titulo}-${i}`}
                  >
                    <div className="cineai-filme-cartaz">
                      {filme.url_cartaz ? (
                        <img
                          src={filme.url_cartaz}
                          alt={`Cartaz de ${filme.titulo}`}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="cineai-cartaz-vazio">
                          🎬
                          <span>Sem cartaz</span>
                        </div>
                      )}
                    </div>

                    <div className="cineai-filme-info">
                      <h3>{filme.titulo}</h3>
                      <p>
                        ⏱️ {filme.duracao_minutos || 'Não informada'} min
                      </p>
                      <span>
                        Classificação: {filme.classificacao_indicativa || 'Não informada'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ))}

        {carregando && (
          <div className="cineai-mensagem cineai">
            <div className="cineai-bolha">
              CineAI está pensando...
            </div>
          </div>
        )}
      </section>

      <form className="cineai-form" onSubmit={enviarMensagem}>
        <input
          type="text"
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Pergunte qualquer coisa sobre o CineMatch..."
          disabled={carregando}
        />

        <button
          type="submit"
          disabled={carregando || !mensagem.trim()}
        >
          {carregando ? 'Enviando...' : 'Enviar'}
        </button>
      </form>

    </main>
  );
}

export default CineAI;
