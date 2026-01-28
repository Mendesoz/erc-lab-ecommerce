import { Terminal, Cpu, Zap } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="about-container">
      
      {/* TÍTULO GIGANTE */}
      <h1 className="about-title">
        THE<br/>LABORATORY<br/>MANIFESTO
      </h1>

      <div className="about-grid">
        
        {/* COLUNA ESQUERDA: TEXTO CONCEITUAL */}
        <div className="about-text">
          <p className="highlight-text">
            // EST. 2026 — SÃO PAULO, BR
          </p>
          
          <p>
            A <strong>ERC CREATIVE LAB</strong> não é apenas uma marca de vestuário. 
            É um experimento contínuo na intersecção entre o 
            design industrial, a estética cyber-y2k e a funcionalidade urbana.
          </p>

          <p>
            Tratamos cada peça como um <strong>módulo de software</strong>: 
            testado, iterado e compilado para resistir ao caos da metrópole.
            Nossa missão é equipar os operadores do futuro com a "armadura" necessária 
            para navegar na distopia digital.
          </p>

          <div className="signature">
            <p>ERIC MENDES</p>
            <span>HEAD DEVELOPER & CREATIVE DIRECTOR</span>
          </div>
        </div>

        {/* COLUNA DIREITA: VALORES (ICONES) */}
        <div className="about-values">
          <div className="value-item">
            <Terminal size={32} color="#00FFFF" />
            <h3>CODE & FABRIC</h3>
            <p>A precisão da programação aplicada ao corte e costura.</p>
          </div>

          <div className="value-item">
            <Cpu size={32} color="#00FFFF" />
            <h3>SYSTEM UPGRADES</h3>
            <p>Drops limitados. Sem reposição. Evolução constante.</p>
          </div>

          <div className="value-item">
            <Zap size={32} color="#00FFFF" />
            <h3>HIGH VELOCITY</h3>
            <p>Envio global. Logística otimizada. Performance máxima.</p>
          </div>
        </div>

      </div>
    </div>
  );
}