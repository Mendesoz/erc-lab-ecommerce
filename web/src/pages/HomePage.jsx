// src/pages/HomePage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight } from 'lucide-react'; // Ícone para dar um charme

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Busca os produtos do Backend
  useEffect(() => {
    fetch('http://localhost:8080/products')
      .then(res => {
        if (!res.ok) throw new Error('Erro na resposta da API');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro ao carregar produtos:", err);
        setLoading(false);
      });
  }, []);

  // Loading com estilo Cyber
  if (loading) {
    return (
      <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '20px' }}>
        <div className="marquee-container" style={{width: '300px'}}>
           <div className="marquee-content">LOADING SYSTEM MODULES // LOADING SYSTEM MODULES //</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* --- FAIXA DO TOPO (MARQUEE) --- */}
      <div className="marquee-container">
        <div className="marquee-content">
          ERC CREATIVE LAB // SYSTEM ONLINE // CHROME PACK // SHIPPING WORLDWIDE // ERC CREATIVE LAB // SYSTEM ONLINE // CHROME PACK // SHIPPING WORLDWIDE //
        </div>
      </div>

      {/* --- HERO BANNER (Capa Impactante) --- */}
      <section className="hero-container">
        <h1 className="hero-logo-big">
          <span className="hero-line-1">ERC</span>
          <span className="hero-line-2">CREATIVE LAB.</span>
        </h1>
        
        <p className="hero-subtext">
          EST. 2026 // INDUSTRIAL DESIGN // SÃO PAULO
        </p>

        <button className="scroll-btn" onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}>
          Enter System
        </button>
      </section>

      {/* --- LISTA DE PRODUTOS --- */}
      <div className="product-grid">
        
        {/* Renderiza os produtos ou Aviso de Vazio */}
        {products.length > 0 ? (
          products.map(product => (
            <Link 
              key={product.produto_id} 
              to={`/product/${product.produto_id}`} 
              className="product-card"
            >
              {/* Imagem (Começa P&B, fica colorida no hover) */}
              <div className="product-image-container">
                <img 
                  src={product.imagem_url || 'https://via.placeholder.com/400x500?text=NO+IMAGE'} 
                  alt={product.nome} 
                />
              </div>

              {/* Informações Técnicas */}
              <div className="product-info">
                <div>
                  <h3 className="product-name">{product.nome}</h3>
                  <p style={{ fontSize: '0.7rem', color: '#666' }}>REF: 00{product.produto_id}</p>
                </div>
                <span className="product-price">
                  R$ {parseFloat(product.preco).toFixed(2)}
                </span>
              </div>

              {/* Botão Fake de "Analisar" */}
              <button className="btn-buy">
                View Item <ArrowDownRight size={14} />
              </button>
            </Link>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px', color: '#444', fontFamily: 'monospace' }}>
            [ SYSTEM ERROR ]<br/>NO PRODUCTS FOUND IN DATABASE.
          </div>
        )}

      </div>
    </div>
  );
}