// src/Components/CartSidebar.jsx
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartSidebar() {
  // SEGURANÇA 1: Adicionamos valores padrão (= []) caso o contexto falhe
  const { isCartOpen, toggleCart, cartItems = [], removeFromCart, cartTotal = 0 } = useCart();
  
  const sidebarRef = useRef();
  const navigate = useNavigate();

  // Fecha se clicar fora
  useEffect(() => {
    function handleClickOutside(event) {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        if (isCartOpen) toggleCart();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isCartOpen, toggleCart]);

  // Se estiver fechado, não renderiza nada
  if (!isCartOpen) return null;

  return (
    <div className="cart-overlay">
      <div className="cart-sidebar" ref={sidebarRef}>
        
        {/* CABEÇALHO */}
        <div className="cart-header">
          {/* SEGURANÇA 2: Usa ?. para evitar erro se cartItems for null */}
          <h2>SYSTEM BAG ({cartItems?.length || 0})</h2>
          <button onClick={toggleCart} className="close-btn">
            <X size={24} />
          </button>
        </div>

        {/* LISTA DE ITENS */}
        <div className="cart-items">
          {/* SEGURANÇA 3: Verifica se existe E se tem tamanho */}
          {(!cartItems || cartItems.length === 0) ? (
            <div className="empty-cart">
              <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: '20px' }} />
              <p>NO MODULES INSTALLED.</p>
              <button onClick={toggleCart} className="btn-text">
                RETURN TO GRID
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={`${item.produto_id}-${item.tamanho}`} className="cart-item">
                
                <div className="item-img">
                  {/* Fallback para imagem quebrada */}
                  <img src={item.imagem_url || 'https://via.placeholder.com/100'} alt={item.nome} />
                </div>

                <div className="item-info">
                  <h4>{item.nome}</h4>
                  <p className="item-meta">
                    SIZE: {item.tamanho} // QTY: {item.quantidade}
                  </p>
                  <span className="item-price">
                    R$ {parseFloat(item.preco).toFixed(2)}
                  </span>
                </div>

                <button 
                  onClick={() => removeFromCart(item.produto_id, item.tamanho)}
                  className="remove-btn"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* RODAPÉ */}
        {cartItems && cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>TOTAL ESTIMATED</span>
              <span>R$ {cartTotal.toFixed(2)}</span>
            </div>

            <button 
              className="btn-cyber primary full-width"
              onClick={() => {
                toggleCart(); // Fecha o sidebar
                navigate('/checkout'); // Vai pra página nova
              }}
            >
              PROCEED TO CHECKOUT <ArrowRight size={16} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}