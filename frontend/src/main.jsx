
import { StrictMode, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    useNavigate,
} from 'react-router-dom';

import App from './App.jsx';
import Perfil from './pages/Perfil.jsx';
import Configuracoes from './pages/Configuracoes.jsx';
import MinhasSalas from './pages/MinhasSalas.jsx';
import Salas from './pages/Salas.jsx';
import Votacao from './pages/Votacao.jsx';
import Autenticacao from './pages/Autenticacao.jsx';
import CineAI from './pages/CineAI.jsx';

import './index.css';

function Layout() {
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('cinematch_usuario')) || null;
        } catch {
            return null;
        }
    });

    const [menuAberto, setMenuAberto] = useState(false);
    const [mostrarSplash, setMostrarSplash] = useState(true);

    useEffect(() => {
        const temporizador = setTimeout(() => {
            setMostrarSplash(false);
        }, 5000);

        return () => clearTimeout(temporizador);
    }, []);

    function sair() {
        localStorage.removeItem('cinematch_usuario');
        localStorage.removeItem('cinematch_token');

        setUsuario(null);
        setMenuAberto(false);

        navigate('/');
    }

    return (
        <>
            {mostrarSplash && (
                <div className="splash-screen">
                    <div className="splash-conteudo">
                        <h1 className="splash-logo">
                            CINE<span>MATCH</span>
                        </h1>

                        <p className="splash-frase">
                            Seu próximo filme começa aqui.
                        </p>

                        <div className="splash-carregamento">
                            <div className="splash-progresso"></div>
                        </div>
                    </div>
                </div>
            )}

            <header className="topo">
                <Link className="logo" to="/">
                    CINE<span>MATCH</span>
                </Link>

                <nav className="navegacao">
                    <Link to="/">Início</Link>
                    <Link to="/salas">Salas</Link>

                    {usuario && (
                        <Link to="/cineai">CineAI</Link>
                    )}

                    {usuario ? (
                        <div className="perfil-container">
                            <button
                                type="button"
                                className="perfil-botao"
                                onClick={() => setMenuAberto(!menuAberto)}
                            >
                                <span className="avatar-usuario">
                                    {(usuario.nome || 'U').charAt(0).toUpperCase()}
                                </span>

                                <span className="nome-usuario">
                                    {usuario.nome}
                                </span>

                                <span className="seta-perfil">
                                    {menuAberto ? '▲' : '▼'}
                                </span>
                            </button>

                            {menuAberto && (
                                <div className="menu-perfil">
                                    <div className="menu-perfil-info">
                                        <strong>{usuario.nome}</strong>
                                        <small>{usuario.email}</small>
                                    </div>

                                    <Link
                                        to="/perfil"
                                        onClick={() => setMenuAberto(false)}
                                    >
                                        Meu perfil
                                    </Link>

                                    <Link
                                        to="/minhas-salas"
                                        onClick={() => setMenuAberto(false)}
                                    >
                                        Minhas salas
                                    </Link>

                                    <Link
                                        to="/configuracoes"
                                        onClick={() => setMenuAberto(false)}
                                    >
                                        Configurações
                                    </Link>

                                    <button
                                        type="button"
                                        className="botao-sair"
                                        onClick={sair}
                                    >
                                        Sair da conta
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link className="link-entrar" to="/acesso">
                            Entrar
                        </Link>
                    )}
                </nav>
            </header>

            <Routes>
                <Route path="/" element={<App />} />

                <Route path="/cineai" element={<CineAI />} />

                <Route path="/salas" element={<Salas />} />

                <Route path="/perfil" element={<Perfil />} />

                <Route
                    path="/configuracoes"
                    element={<Configuracoes />}
                />

                <Route
                    path="/minhas-salas"
                    element={<MinhasSalas />}
                />

                <Route
                    path="/votacao/:codigo"
                    element={<Votacao />}
                />

                <Route
                    path="/acesso"
                    element={<Autenticacao onLogin={setUsuario} />}
                />
            </Routes>
        </>
    );
}

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <Layout />
        </BrowserRouter>
    </StrictMode>
);
