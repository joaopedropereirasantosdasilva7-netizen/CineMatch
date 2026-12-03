
import { useState } from 'react';
import './Acessibilidade.css';

export default function Acessibilidade() {
  const [aberto, setAberto] = useState(false);
  const [textoGrande, setTextoGrande] = useState(false);
  const [altoContraste, setAltoContraste] = useState(false);

  function alternarTexto() {
    const novoValor = !textoGrande;
    setTextoGrande(novoValor);
    document.documentElement.classList.toggle('texto-grande', novoValor);
  }

  function alternarContraste() {
    const novoValor = !altoContraste;
    setAltoContraste(novoValor);
    document.documentElement.classList.toggle('alto-contraste', novoValor);
  }

  return (
    <div className="acessibilidade">
      <button
        type="button"
        className="botao-acessibilidade"
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-controls="opcoes-acessibilidade"
      >
        ♿ Acessibilidade
      </button>

      {aberto && (
        <div id="opcoes-acessibilidade" className="opcoes-acessibilidade">
          <button type="button" onClick={alternarTexto} aria-pressed={textoGrande}>
            {textoGrande ? 'Texto normal' : 'Aumentar texto'}
          </button>

          <button
            type="button"
            onClick={alternarContraste}
            aria-pressed={altoContraste}
          >
            {altoContraste ? 'Contraste normal' : 'Alto contraste'}
          </button>
        </div>
      )}
    </div>
  );
}
