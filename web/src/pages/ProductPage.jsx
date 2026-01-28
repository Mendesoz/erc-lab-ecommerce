// src/pages/ProductPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, ShieldCheck, Globe, ArrowLeft } from 'lucide-react'; // Ícones técnicos

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);

  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

  // 1. Busca dados
  useEffect(() => {
    fetch(`http://localhost:8080/products/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Produto não encontrado');
        return res.json();
      })
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro:", err);
        setLoading(false);
      });
  }, [id]);

  // 2. Adicionar ao Carrinho
  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('⚠️ SYSTEM ALERT: PLEASE SELECT A SIZE MODULE.');
      return;
    }

    const success = await addToCart(product, selectedSize);

    if (success) {
      const goToCart = window.confirm(`✅ ITEM ADDED TO DATABASE.\nProceed to checkout terminal?`);
      if (goToCart) navigate('/cart');
    } else {
      alert('❌ SYSTEM ERROR: FAILED TO ADD ITEM.');
    }
  };

  // --- LOADING ---
  if (loading) return (
    <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <h2 className="glitch-text">LOADING SCHEMATICS...</h2>
    </div>
  );

  if (!product) return (
    <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <h2>404 // ITEM NOT FOUND IN DATABASE.</h2>
    </div>
  );

  // --- RENDERIZAÇÃO CYBER ---
  return (
    <div className="product-page-container">
      
      {/* Botão Voltar */}
      <button onClick={() => navigate(-1)} className="back-link">
        <ArrowLeft size={16} /> BACK TO GRID
      </button>

      <div className="product-layout">
        
        {/* LADO ESQUERDO: Imagem Técnica */}
        <div className="product-visual">
          <div className="image-frame">
             <img 
               src={product.imagem_url || 'https://via.placeholder.com/600x800'} 
               alt={product.nome} 
             />
             <div className="image-overlay">REF: {id.padStart(4, '0')} // HI-RES</div>
          </div>
        </div>

        {/* LADO DIREITO: Dados Técnicos */}
        <div className="product-data">
          
          <div className="data-header">
            <h1 className="product-title">{product.nome}</h1>
            <span className="product-category">CLASS: {product.categoria || 'EQUIPMENT'}</span>
          </div>

          <div className="price-tag">
            R$ {parseFloat(product.preco).toFixed(2)}
          </div>

          <div className="tech-specs">
            <h3>// DESCRIPTION</h3>
            <p>{product.descricao}</p>
          </div>

          {/* Seletor de Tamanho */}
          <div className="size-module">
            <h3>// SELECT CONFIGURATION</h3>
            <div className="size-grid">
              {sizes.map(size => (
                <button
                  key={size}
                  className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Botão de Ação */}
          <div className="action-module">
            <button className="btn-cyber primary full-width" onClick={handleAddToCart}>
              INITIATE TRANSFER <ShoppingBag size={18} />
            </button>
          </div>

          {/* Badges de Confiança */}
          <div className="trust-badges">
            <div className="badge">
              <Globe size={16} /> <span>GLOBAL SHIPPING</span>
            </div>
            <div className="badge">
              <ShieldCheck size={16} /> <span>SECURE CHECKOUT</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}