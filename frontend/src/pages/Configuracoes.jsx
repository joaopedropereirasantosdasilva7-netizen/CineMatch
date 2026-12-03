
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Configuracoes.css';

function Configuracoes() {
    const [preferencias, setPreferencias] = useState(() => {
        try {
            const salvas = JSON.parse(
                localStorage.getItem('cinematch_configuracoes')
            );

            return {
                notificacoes: true,
                convites: true,
                votacoes: true,
                novidades: false,
                ...salvas
            };
        } catch {
            return {
                notificacoes: true,
                convites: true,
                votacoes: true,
                novidades: false
            };
        }
    });

    useEffect(() => {
        localStorage.setItem(
            'cinematch_configuracoes',
            JSON.stringify(preferencias)
        );

        // Remove qualquer tema claro salvo anteriormente.
        document.documentElement.removeAttribute('data-theme');
    }, [preferencias]);

    function alterarPreferencia(campo, valor) {
        setPreferencias((anterior) => ({
            ...anterior,
            [campo]: valor
        }));
    }

    return (
        <main className="configuracoes-container">
            <div className="configuracoes-cabecalho">
                <span className="configuracoes-etiqueta">
                    PERSONALIZAÇÃO
                </span>

                <h1>Configurações</h1>

                <p>
                    Personalize sua experiência no CineMatch.
                </p>
            </div>

            <section className="configuracoes-card">
                <h2>Notificações</h2>
                <p>Escolha quais avisos deseja receber.</p>

                <label className="config-opcao">
                    <span>
                        <strong>Notificações gerais</strong>
                        <small>Receber avisos da plataforma.</small>
                    </span>

                    <input
                        type="checkbox"
                        checked={preferencias.notificacoes}
                        onChange={(e) =>
                            alterarPreferencia('notificacoes', e.target.checked)
                        }
                    />
                </label>

                <label className="config-opcao">
                    <span>
                        <strong>Convites para salas</strong>
                        <small>Ser avisado quando receber convites.</small>
                    </span>

                    <input
                        type="checkbox"
                        checked={preferencias.convites}
                        onChange={(e) =>
                            alterarPreferencia('convites', e.target.checked)
                        }
                    />
                </label>

                <label className="config-opcao">
                    <span>
                        <strong>Votações</strong>
                        <small>Acompanhar votações das suas salas.</small>
                    </span>

                    <input
                        type="checkbox"
                        checked={preferencias.votacoes}
                        onChange={(e) =>
                            alterarPreferencia('votacoes', e.target.checked)
                        }
                    />
                </label>

                <label className="config-opcao">
                    <span>
                        <strong>Novidades do CineMatch</strong>
                        <small>Receber informações sobre novos recursos.</small>
                    </span>

                    <input
                        type="checkbox"
                        checked={preferencias.novidades}
                        onChange={(e) =>
                            alterarPreferencia('novidades', e.target.checked)
                        }
                    />
                </label>
            </section>

            <section className="configuracoes-card">
                <h2>Conta e segurança</h2>
                <p>Gerencie suas informações pessoais.</p>

                <Link to="/perfil" className="config-link">
                    Editar meu perfil →
                </Link>
            </section>

            <section className="configuracoes-card">
                <h2>Ajuda e suporte</h2>
                <p>Precisa de ajuda para usar o CineMatch?</p>

                <Link to="/cineai" className="config-link">
                    Acessar CineAI →
                </Link>
            </section>

            <Link to="/" className="config-voltar">
                ← Voltar para o início
            </Link>
        </main>
    );
}

export default Configuracoes;
