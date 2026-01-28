// src/pages/ProfilePage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, LogOut, User, Clock, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Logout: Limpa tudo e chuta pra Home
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event("storage")); // Avisa a Navbar
    navigate('/');
    window.location.reload();
  };

  // Busca os pedidos
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    fetch('http://localhost:8080/my-orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [navigate]);

  if (loading) return (
    <div className="center-screen">
      <h2 className="glitch-text">LOADING USER DATA...</h2>
    </div>
  );

  return (
    <div className="profile-container">
      
      {/* CABEÇALHO DO PERFIL */}
      <div className="profile-header">
        <div className="user-info">
          <div className="avatar-circle">
            <User size={40} />
          </div>
          <div>
            <h3>OPERATOR:</h3>
            <h1>{user.nome || user.email}</h1>
            <span className="user-id">ID: {user.cliente_id?.toString().padStart(6, '0')}</span>
          </div>
        </div>
        
        <button onClick={handleLogout} className="btn-logout">
          DISCONNECT <LogOut size={16} />
        </button>
      </div>

      <hr className="divider" />

      {/* HISTÓRICO DE PEDIDOS */}
      <div className="orders-section">
        <h2 className="section-title">
          <Package size={20} /> TRANSACTION LOG ({orders.length})
        </h2>

        <div className="orders-list">
          {orders.length === 0 ? (
            <div className="no-orders">
              <p>NO TRANSACTIONS RECORDED.</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.pedido_id} className="order-card">
                
                <div className="order-header">
                  <div className="order-id">
                    REF: #{order.pedido_id.toString().padStart(4, '0')}
                  </div>
                  <div className={`order-status ${order.status_pedido.toLowerCase()}`}>
                    {order.status_pedido}
                  </div>
                </div>

                <div className="order-details">
                  <div className="detail-item">
                    <Clock size={14} />
                    <span>{new Date(order.data_pedido).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-item">
                    <CheckCircle size={14} />
                    <span>TOTAL: <strong>R$ {parseFloat(order.valor_total).toFixed(2)}</strong></span>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}