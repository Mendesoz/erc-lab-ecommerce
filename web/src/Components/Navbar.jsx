// src/Components/Navbar.jsx
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, User, ShieldCheck, LogIn } from 'lucide-react';

export default function Navbar() {
  // AJUSTE 1: Trocamos cartCount por cartItems (que é o que existe no Contexto)
  const { cartItems, toggleCart } = useCart();
  
  // Calculamos a quantidade aqui mesmo
  const itemCount = cartItems ? cartItems.length : 0;

  // AJUSTE 2: Pega usuário com segurança
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  // AJUSTE 3: Verifica TANTO 'isAdmin' QUANTO 'is_admin' (pra garantir que funcione sempre)
  const isAdmin = user && (user.isAdmin === true || user.is_admin === true);

  return (
    <nav>
      {/* LADO ESQUERDO */}
      <div className="nav-links-left">
        <Link to="/">Shop</Link>
        <Link to="/lookbook">Lookbook</Link>
        
        {/* O BOTÃO SECRETO DO CHEFE */}
        {isAdmin && (
           <Link to="/admin" style={{ color: '#ff4444', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' }}>
             <ShieldCheck size={14} /> ADMIN
           </Link>
        )}
      </div>

      {/* CENTRO */}
      <Link to="/" className="logo">
        ERC LAB.
      </Link>

      {/* LADO DIREITO */}
      <div className="nav-links-right">
        
        {user.email ? (
          <Link to="/profile" title="Minha Conta">
             <User size={20} />
          </Link>
        ) : (
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
             LOGIN <LogIn size={16} />
          </Link>
        )}

        {/* Carrinho Atualizado */}
        <button onClick={toggleCart} className="nav-icon-btn">
           <ShoppingBag size={20} />
           <span style={{ fontSize: '0.8rem', marginTop: '2px' }}>({itemCount})</span>
        </button>

      </div>
    </nav>
  );
}