
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Perfil.css';

function Perfil() {
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cinematch_usuario')) || {};
    } catch {
      return {};
    }
  });

  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(usuario.nome || '');

  function salvarAlteracoes() {
    const usuarioAtualizado = {
      ...usuario,
      nome: nome.trim()
    };

    localStorage.setItem(
      'cinematch_usuario',
      JSON.stringify(usuarioAtualizado)
    );

    setUsuario(usuarioAtualizado);
    setEditando(false);
  }

  return (
    <main className="pagina-perfil">
      <div className="perfil-cabecalho">
        <span className="perfil-avatar-grande">
          {(usuario.nome || 'U').charAt(0).toUpperCase()}
        </span>

        <div>
          <h1>{usuario.nome || 'Usuário'}</h1>
          <p>Bem-vindo ao seu espaço no CineMatch.</p>
        </div>
      </div>

      <section className="perfil-card">
        <div className="perfil-card-topo">
          <h2>Informações da conta</h2>

          {!editando && (
            <button
              className="perfil-editar"
              onClick={() => setEditando(true)}
            >
              Editar perfil
            </button>
          )}
        </div>

        <div className="perfil-campo">
          <label>Nome completo</label>

          {editando ? (
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          ) : (
            <p>{usuario.nome || 'Não informado'}</p>
          )}
        </div>

        <div className="perfil-campo">
          <label>E-mail</label>
          <p>{usuario.email || 'Não informado'}</p>
        </div>

        {editando && (
          <div className="perfil-acoes">
            <button
              className="perfil-salvar"
              onClick={salvarAlteracoes}
              disabled={!nome.trim()}
            >
              Salvar alterações
            </button>

            <button
              className="perfil-cancelar"
              onClick={() => {
                setNome(usuario.nome || '');
                setEditando(false);
              }}
            >
              Cancelar
            </button>
          </div>
        )}
      </section>

      <Link to="/" className="perfil-voltar">
        ← Voltar ao início
      </Link>
    </main>
  );
}

export default Perfil;
