
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Autenticacao.css';

const API = 'http://localhost:3000/api/usuarios';

export default function Autenticacao({ onLogin }) {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  const navegar = useNavigate();

  async function enviarFormulario(evento) {
    evento.preventDefault();
    setMensagem('');
    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API}/${modoCadastro ? 'cadastro' : 'login'}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            modoCadastro ? { nome, email, senha } : { email, senha }
          ),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok || !dados.sucesso) {
        throw new Error(
          dados.mensagem || dados.erro || 'Não foi possível acessar a conta.'
        );
      }

      if (!dados.usuario) {
        throw new Error('O servidor não retornou os dados da conta.');
      }

      localStorage.setItem(
        'cinematch_usuario',
        JSON.stringify(dados.usuario)
      );

      if (dados.token) {
        localStorage.setItem('cinematch_token', dados.token);
      }

      onLogin(dados.usuario);
      navegar('/');
    } catch (erro) {
      setMensagem(
        erro.message === 'Failed to fetch'
          ? 'Não foi possível conectar ao servidor. Verifique se o backend está ligado.'
          : erro.message || 'Ocorreu um erro. Tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="pagina-autenticacao">
      <div className="autenticacao-overlay"></div>

      <section className="cartao-autenticacao">
        <div className="autenticacao-conteudo">

          <div className="etiqueta">
            <span className="logo-cine">CINE</span>
            <span className="logo-match">MATCH</span>
          </div>

          <div className="autenticacao-intro">
            <h1>
              {modoCadastro ? 'Crie sua conta' : 'Bem-vindo de volta'}
            </h1>

            <p>
              {modoCadastro
                ? 'Entre para começar a organizar seus filmes com amigos.'
                : 'Entre na sua conta para continuar.'}
            </p>
          </div>

          <form onSubmit={enviarFormulario}>
            {modoCadastro && (
              <label>
                Nome
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome"
                  autoComplete="name"
                  required
                  maxLength={100}
                />
              </label>
            )}

            <label>
              E-mail
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Senha
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                autoComplete={
                  modoCadastro ? 'new-password' : 'current-password'
                }
                required
                minLength={modoCadastro ? 6 : undefined}
              />
            </label>

            {mensagem && (
              <p className="mensagem-autenticacao" role="alert">
                {mensagem}
              </p>
            )}

            <button
              className="botao-autenticacao"
              type="submit"
              disabled={carregando}
            >
              {carregando
                ? 'Aguarde...'
                : modoCadastro
                  ? 'Criar conta'
                  : 'Entrar na conta'}
            </button>
          </form>

          <div className="alternar-autenticacao">
            <span>
              {modoCadastro
                ? 'Já tem uma conta?'
                : 'Ainda não tem uma conta?'}
            </span>

            <button
              type="button"
              onClick={() => {
                setModoCadastro(!modoCadastro);
                setMensagem('');
              }}
            >
              {modoCadastro ? 'Fazer login' : 'Criar conta'}
            </button>
          </div>

          <p className="autenticacao-rodape">
            Sua próxima experiência cinematográfica começa aqui.
          </p>

        </div>
      </section>
    </main>
  );
}
