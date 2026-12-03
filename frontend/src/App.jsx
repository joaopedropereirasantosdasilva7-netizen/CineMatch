
import { useEffect, useState } from 'react';
import './App.css';
import Carrossel from './components/Carrossel';


const API = 'http://localhost:3000/api/filmes';

const formularioInicial = {
  titulo: '',
  sinopse: '',
  duracao_minutos: '',
  classificacao_indicativa: '',
  url_cartaz: ''
};

function App() {
  const [filmes, setFilmes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [modoManual, setModoManual] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  const [termoBusca, setTermoBusca] = useState('');
  const [resultadosBusca, setResultadosBusca] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [erroBusca, setErroBusca] = useState('');

  const [formulario, setFormulario] = useState(formularioInicial);

  // Carregar catálogo
  async function carregarFilmes() {
    try {
      setErro('');

      const resposta = await fetch(API);

      if (!resposta.ok) {
        throw new Error('Erro ao buscar filmes.');
      }

      const dados = await resposta.json();
      setFilmes(dados);
    } catch {
      setErro('Não foi possível carregar os filmes. Verifique o backend.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarFilmes();
  }, []);

  // Levar o usuário até a pesquisa
  function irParaPesquisa() {
    document.getElementById('pesquisa-filmes')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

  // Buscar filmes na OMDb
  async function buscarFilmes(evento) {
    evento.preventDefault();

    if (!termoBusca.trim()) {
      setErroBusca('Digite o nome de um filme.');
      return;
    }

    setBuscando(true);
    setErroBusca('');
    setResultadosBusca([]);

    try {
      const resposta = await fetch(
        `${API}/buscar?titulo=${encodeURIComponent(termoBusca.trim())}`
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || 'Não foi possível pesquisar.');
      }

      setResultadosBusca(dados.filmes || []);

      if (!dados.filmes || dados.filmes.length === 0) {
        setErroBusca('Nenhum filme encontrado.');
      }
    } catch (erro) {
      setErroBusca(erro.message || 'Erro ao pesquisar filmes.');
    } finally {
      setBuscando(false);
    }
  }

  // Selecionar filme encontrado na OMDb
  function selecionarFilme(filme) {
    setFormulario({
      titulo: filme.titulo,
      sinopse: '',
      duracao_minutos: '',
      classificacao_indicativa: '',
      url_cartaz: filme.url_cartaz || ''
    });

    setModoManual(false);
    setMostrarFormulario(true);
    setMensagem('');
    setErroBusca('');

    setTimeout(() => {
      document.getElementById('formulario-cadastro')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }, 100);
  }

  // Abrir cadastro manual
  function abrirCadastroManual() {
    setFormulario(formularioInicial);
    setModoManual(true);
    setMostrarFormulario(true);
    setMensagem('');

    setTimeout(() => {
      document.getElementById('formulario-cadastro')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }, 100);
  }

  function fecharFormulario() {
    setMostrarFormulario(false);
    setModoManual(false);
    setFormulario(formularioInicial);
  }

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  // Salvar filme no MySQL
  async function cadastrarFilme(evento) {
    evento.preventDefault();

    setSalvando(true);
    setMensagem('');

    try {
      const resposta = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formulario,
          duracao_minutos: Number(formulario.duracao_minutos)
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || 'Não foi possível cadastrar o filme.'
        );
      }

      setMensagem('Filme cadastrado com sucesso!');

      setFormulario(formularioInicial);
      setMostrarFormulario(false);
      setModoManual(false);
      setResultadosBusca([]);

      await carregarFilmes();

    } catch (erroCadastro) {
      setMensagem(
        erroCadastro.message || 'Erro ao cadastrar filme.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="app">

      <Carrossel />

      {/* Destaque principal */}
      <section className="destaque">
        <p className="etiqueta">
          CINEMA É MELHOR EM GRUPO
        </p>

        <h1>
          Qual vai ser o
          <br />
          <span>próximo filme?</span>
        </h1>

        <p className="descricao">
          Descubra filmes, compare opções e escolha o que assistir
          com seus amigos.
        </p>

        <button
          className="botao-principal"
          onClick={irParaPesquisa}
        >
          Encontrar filmes
        </button>
      </section>

      {/* Pesquisa OMDb */}
      <section
        className="pesquisa-filmes"
        id="pesquisa-filmes"
      >
        <div className="titulo-secao">
          <div>
            <p className="etiqueta">DESCUBRA NOVOS FILMES</p>
            <h2>Encontre seu filme</h2>
          </div>
        </div>

        <form
          className="formulario-busca"
          onSubmit={buscarFilmes}
        >
          <input
            type="search"
            value={termoBusca}
            onChange={(evento) => setTermoBusca(evento.target.value)}
            placeholder="Digite o nome do filme..."
          />

          <button
            className="botao-principal"
            type="submit"
            disabled={buscando}
          >
            {buscando ? 'Pesquisando...' : 'Pesquisar'}
          </button>
        </form>

        {erroBusca && (
          <p className="mensagem erro">{erroBusca}</p>
        )}

        {resultadosBusca.length > 0 && (
          <div className="resultados-busca">
            <h3>Resultados encontrados</h3>

            <div className="grade-filmes">
              {resultadosBusca.map((filme) => (
                <article
                  className="filme resultado-filme"
                  key={filme.imdb_id}
                >
                  <div className="cartaz">
                    {filme.url_cartaz ? (
                      <img
                        src={filme.url_cartaz}
                        alt={`Cartaz de ${filme.titulo}`}
                        onError={(evento) => {
                          evento.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="cartaz-vazio">
                        CINE<span>MATCH</span>
                      </div>
                    )}
                  </div>

                  <div className="info-filme">
                    <h3>{filme.titulo}</h3>
                    <p>{filme.ano}</p>

                    <button
                      className="botao-principal"
                      type="button"
                      onClick={() => selecionarFilme(filme)}
                    >
                      Selecionar filme
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Cadastro manual separado */}
        <div className="cadastro-manual">
          <p>Não encontrou o filme que procura?</p>

          <button
            type="button"
            className="botao-secundario"
            onClick={abrirCadastroManual}
          >
            + Cadastrar filme manualmente
          </button>
        </div>
      </section>

      {/* Formulário: aparece somente quando solicitado */}
      {mostrarFormulario && (
        <section
          className="formulario-area"
          id="formulario-cadastro"
        >
          <div className="cabecalho-formulario">
            <div>
              <p className="etiqueta">
                {modoManual ? 'CADASTRO MANUAL' : 'FILME SELECIONADO'}
              </p>

              <h2>
                {modoManual ? 'Cadastrar novo filme' : 'Confirmar filme'}
              </h2>
            </div>

            <button
              type="button"
              className="botao-fechar"
              onClick={fecharFormulario}
            >
              Cancelar
            </button>
          </div>

          <form
            onSubmit={cadastrarFilme}
            className="formulario"
          >
            <label>
              Título *
              <input
                name="titulo"
                value={formulario.titulo}
                onChange={atualizarCampo}
                required
                maxLength={200}
                placeholder="Ex.: Duna"
              />
            </label>

            <label>
              Sinopse
              <textarea
                name="sinopse"
                value={formulario.sinopse}
                onChange={atualizarCampo}
                placeholder="Sobre o que é o filme?"
              />
            </label>

            <div className="campos-linha">
              <label>
                Duração em minutos *
                <input
                  name="duracao_minutos"
                  type="number"
                  min="1"
                  value={formulario.duracao_minutos}
                  onChange={atualizarCampo}
                  required
                  placeholder="120"
                />
              </label>

              <label>
                Classificação
                <select
                  name="classificacao_indicativa"
                  value={formulario.classificacao_indicativa}
                  onChange={atualizarCampo}
                >
                  <option value="">Selecione</option>
                  <option value="L">Livre</option>
                  <option value="10">10 anos</option>
                  <option value="12">12 anos</option>
                  <option value="14">14 anos</option>
                  <option value="16">16 anos</option>
                  <option value="18">18 anos</option>
                </select>
              </label>
            </div>

            <label>
              URL do cartaz
              <input
                name="url_cartaz"
                type="url"
                value={formulario.url_cartaz}
                onChange={atualizarCampo}
                placeholder="https://exemplo.com/cartaz.jpg"
              />
            </label>

            <button
              className="botao-principal"
              type="submit"
              disabled={salvando}
            >
              {salvando ? 'Salvando...' : 'Salvar filme'}
            </button>
          </form>
        </section>
      )}

      {mensagem && (
        <p className="aviso">{mensagem}</p>
      )}

      {/* Catálogo */}
      <section className="catalogo">
        <div className="titulo-secao">
          <div>
            <p className="etiqueta">EXPLORE O CATÁLOGO</p>
            <h2>Filmes disponíveis</h2>
          </div>

          <span className="contador">
            {filmes.length} filmes
          </span>
        </div>

        {carregando && (
          <p className="mensagem">Carregando filmes...</p>
        )}

        {erro && (
          <p className="mensagem erro">{erro}</p>
        )}

        {!carregando && !erro && filmes.length === 0 && (
          <div className="vazio">
            <h3>Seu catálogo está começando</h3>
            <p>Pesquise e adicione o primeiro filme.</p>
          </div>
        )}

        <div className="grade-filmes">
          {filmes.map((filme) => (
            <article className="filme" key={filme.id}>
              <div className="cartaz">
                {filme.url_cartaz ? (
                  <img
                    src={filme.url_cartaz}
                    alt={`Cartaz de ${filme.titulo}`}
                    onError={(evento) => {
                      evento.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="cartaz-vazio">
                    CINE<span>MATCH</span>
                  </div>
                )}

                <span className="classificacao">
                  {filme.classificacao_indicativa || 'L'}
                </span>
              </div>

              <div className="info-filme">
                <h3>{filme.titulo}</h3>
                <p>{filme.duracao_minutos} min</p>

                {filme.sinopse && (
                  <p className="sinopse">
                    {filme.sinopse}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer>
        © 2026 CineMatch · Escolhas melhores, juntos.
      </footer>

    </main>
  );
}

export default App;
