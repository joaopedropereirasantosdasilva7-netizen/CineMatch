
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './MinhasSalas.css';

function MinhasSalas() {
  const [salas, setSalas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarSalas() {
      try {
        const resposta = await fetch('http://localhost:3000/api/salas');

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar as salas.');
        }

        const dados = await resposta.json();
        setSalas(Array.isArray(dados) ? dados : dados.salas || []);
      } catch (erro) {
        setErro(erro.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarSalas();
  }, []);

  if (carregando) {
    return <p className="salas-mensagem">Carregando suas salas...</p>;
  }

  return (
    <main className="minhas-salas">
      <div className="salas-topo">
        <div>
          <h1>Minhas salas</h1>
          <p>Organize suas sessões de cinema com seus amigos.</p>
        </div>

        <Link to="/salas" className="salas-botao">
          Criar ou entrar em sala
        </Link>
      </div>

      {erro && <p className="salas-erro">{erro}</p>}

      {!erro && salas.length === 0 && (
        <div className="salas-vazio">
          <h2>Nenhuma sala encontrada</h2>
          <p>Crie uma sala ou entre em uma para começar.</p>
          <Link to="/salas" className="salas-botao">
            Explorar salas
          </Link>
        </div>
      )}

      <div className="salas-lista">
        {salas.map((sala) => (
          <article className="sala-card" key={sala.id}>
            <div>
              <h2>{sala.nome}</h2>
              <p>Criador: {sala.criador}</p>
              <p>
                Código: <strong>{sala.codigo}</strong>
              </p>
            </div>

            <span className={`sala-status ${sala.status}`}>
              {sala.status === 'aberta' ? 'Aberta' : 'Encerrada'}
            </span>

            <Link
              to={`/votacao/${sala.codigo}`}
              className="sala-acessar"
            >
              Acessar sala
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}

export default MinhasSalas;
