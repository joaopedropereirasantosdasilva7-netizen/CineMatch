
import { useEffect, useState } from 'react';
import './Carrossel.css';

const slides = [
  {
    titulo: 'O próximo filme começa com vocês.',
    descricao:
      'Descubra uma forma mais fácil de combinar uma ida ao cinema com seus amigos.',
    imagem:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1800&q=85',
  },
  {
    titulo: 'A escolha é de todo mundo.',
    descricao:
      'Crie uma sala e vote nos filmes que o grupo mais quer assistir.',
    imagem:
      'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1800&q=85',
  },
  {
    titulo: 'Menos indecisão. Mais cinema.',
    descricao:
      'Organize as preferências do grupo e facilite a escolha do próximo filme.',
    imagem:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1800&q=85',
  },
];

export default function Carrossel() {
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAtual((anterior) => (anterior + 1) % slides.length);
    }, 5000);

    return () => clearInterval(intervalo);
  }, []);

  return (
    <section className="carrossel">
      {slides.map((slide, indice) => (
        <div
          key={slide.titulo}
          className={`carrossel-slide ${
            indice === atual ? 'ativo' : ''
          }`}
          style={{ backgroundImage: `url("${slide.imagem}")` }}
          aria-hidden={indice !== atual}
        >
          <div className="carrossel-conteudo">
            <span className="carrossel-etiqueta">
              SUA PRÓXIMA SESSÃO
            </span>

            <h1>{slide.titulo}</h1>
            <p>{slide.descricao}</p>

            <div className="carrossel-indicadores">
              {slides.map((item, i) => (
                <button
                  key={item.titulo}
                  type="button"
                  className={i === atual ? 'indicador ativo' : 'indicador'}
                  onClick={() => setAtual(i)}
                  aria-label={`Mostrar apresentação ${i + 1}`}
                  aria-pressed={i === atual}
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
