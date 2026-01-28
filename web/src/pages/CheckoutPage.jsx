// src/pages/CheckoutPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CreditCard, MapPin, CheckCircle, Lock } from 'lucide-react';

export default function CheckoutPage() {
  // SEGURANÇA 1: Valores padrão para evitar crash se o Contexto demorar
  const { cartItems = [], cartTotal = 0, clearCart } = useCart();
  
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [form, setForm] = useState({
    address: '',
    city: '',
    zip: '',
    payment: 'credit_card'
  });

  // Se carrinho vazio, chuta de volta pra loja (com verificação de segurança)
  useEffect(() => {
    if (cartItems && cartItems.length === 0) {
      navigate('/');
    }
  }, [cartItems, navigate]);

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:8080/checkout', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        await clearCart(); 
        alert('✅ SYSTEM: ORDER CONFIRMED.');
        navigate('/profile'); 
      } else {
        alert('❌ SYSTEM ERROR: TRANSACTION FAILED.');
      }
    } catch (err) {
      console.error(err);
      alert('CONNECTION LOST.');
    }
    setLoading(false);
  };

  // SEGURANÇA 2: Se por algum motivo cartItems for nulo, mostra Loading ao invés de quebrar
  if (!cartItems) return <div style={{padding: 50, color: '#fff'}}>LOADING DATA...</div>;

  return (
    <div className="checkout-container">
      <h1 className="checkout-title">
        SECURE CHECKOUT <Lock size={20} color="#00FFFF" />
      </h1>

      <div className="checkout-grid">
        
        {/* LADO ESQUERDO: FORMULÁRIO */}
        <div className="checkout-form-section">
          
          <div className="section-header">
            <MapPin size={18} /> <h3>SHIPPING MODULE</h3>
          </div>
          
          <form id="checkout-form" onSubmit={handleCheckout} className="form-grid">
            <input 
              className="cyber-input full" 
              placeholder="FULL ADDRESS (RUA, NÚMERO)" 
              name="address" 
              required 
              onChange={handleInputChange}
            />
            <div className="input-row">
              <input 
                className="cyber-input" 
                placeholder="CITY / STATE" 
                name="city" 
                required 
                onChange={handleInputChange}
              />
              <input 
                className="cyber-input" 
                placeholder="ZIP CODE (CEP)" 
                name="zip" 
                required 
                onChange={handleInputChange}
              />
            </div>
          </form>

          <div className="section-header mt-40">
             <CreditCard size={18} /> <h3>PAYMENT METHOD</h3>
          </div>

          <div className="payment-options">
            <button 
              type="button"
              className={`payment-btn ${form.payment === 'credit_card' ? 'active' : ''}`}
              onClick={() => setForm({...form, payment: 'credit_card'})}
            >
              CREDIT CARD
            </button>
            <button 
              type="button"
              className={`payment-btn ${form.payment === 'pix' ? 'active' : ''}`}
              onClick={() => setForm({...form, payment: 'pix'})}
            >
              PIX (INSTANT)
            </button>
          </div>

        </div>

        {/* LADO DIREITO: RESUMO */}
        <div className="checkout-summary">
          <h3>ORDER SUMMARY</h3>
          
          <div className="summary-items">
            {cartItems.map((item, index) => (
              <div key={item.carrinho_item_id || index} className="summary-row">
                <span>{item.quantidade}x {item.nome} ({item.tamanho})</span>
                <span>R$ {(parseFloat(item.preco) * item.quantidade).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total-row">
            <span>SUBTOTAL</span>
            {/* SEGURANÇA 3: Garante que cartTotal é numero antes do toFixed */}
            <span>R$ {(cartTotal || 0).toFixed(2)}</span>
          </div>
          <div className="summary-total-row">
            <span>SHIPPING</span>
            <span style={{color: '#00FFFF'}}>FREE</span>
          </div>
          
          <div className="summary-divider"></div>

          <div className="summary-final-total">
            <span>TOTAL</span>
            <span>R$ {(cartTotal || 0).toFixed(2)}</span>
          </div>

          <button 
            type="submit" 
            form="checkout-form" 
            className="btn-cyber primary full-width mt-20"
            disabled={loading}
          >
            {loading ? 'PROCESSING...' : 'CONFIRM ORDER'} <CheckCircle size={18} />
          </button>
          
          <p className="secure-notice">
            <Lock size={12} /> ENCRYPTED TRANSACTION // SSL SECURE
          </p>

        </div>

      </div>
    </div>
  );
}