// src/pages/CartPage.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// --- AQUI ESTAVA O ERRO ---
// Tem que ter "export default" para o MainApp conseguir importar
export default function CartPage() { 
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [isGuest, setIsGuest] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        
        if (!token) {
            // --- MODO GUEST (Sem Login): Lê do LocalStorage ---
            setIsGuest(true);
            const localCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
            setCartItems(localCart);
            calculateTotal(localCart);
        } else {
            // --- MODO LOGADO: Lê do Backend ---
            setIsGuest(false);
            fetch('http://localhost:8080/cart', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            .then(res => res.json())
            .then(data => {
                setCartItems(data);
                calculateTotal(data);
            })
            .catch(err => console.error(err));
        }
    }, []);

    const calculateTotal = (items) => {
        const totalValue = items.reduce((acc, item) => acc + (parseFloat(item.preco) * item.quantidade), 0);
        setTotal(totalValue);
    };

    const handleCheckout = () => {
        if (isGuest) {
            const confirmLogin = window.confirm('🔒 TO FINISH YOUR ORDER, PLEASE LOGIN.\nGo to login page?');
            if (confirmLogin) navigate('/login');
        } else {
            alert('💸 INTEGRAÇÃO DE PAGAMENTO EM BREVE!');
        }
    };

    if (cartItems.length === 0) {
        return (
            <div style={{ padding: '100px 20px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '20px' }}>YOUR CART IS EMPTY.</h2>
                <Link to="/" style={{ textDecoration: 'none', background: '#000', color: '#fff', padding: '15px 30px', fontWeight: 'bold' }}>GO SHOPPING</Link>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '900', borderBottom: '2px solid #000', paddingBottom: '20px', marginBottom: '40px' }}>
                SHOPPING BAG {isGuest && '(GUEST)'}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {cartItems.map((item, index) => (
                    <div key={index} style={{ display: 'flex', gap: '20px', borderBottom: '1px solid #eee', paddingBottom: '20px' }}>
                        <img src={item.imagem_url} alt={item.nome} style={{ width: '100px', height: '120px', objectFit: 'cover', background: '#f4f4f4' }} />
                        <div style={{ flex: 1 }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', textTransform: 'uppercase' }}>{item.nome}</h3>
                            <p style={{ color: '#666' }}>SIZE: {item.tamanho}</p>
                            <p style={{ color: '#666' }}>QTY: {item.quantidade}</p>
                        </div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>R$ {parseFloat(item.preco).toFixed(2)}</div>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: '300px', background: '#f9f9f9', padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '1.2rem', fontWeight: 'bold' }}>
                        <span>TOTAL</span><span>R$ {total.toFixed(2)}</span>
                    </div>
                    <button onClick={handleCheckout} style={{ width: '100%', background: '#000', color: '#fff', border: 'none', padding: '15px', fontWeight: 'bold', cursor: 'pointer', textTransform: 'uppercase' }}>
                        {isGuest ? 'LOGIN TO CHECKOUT' : 'CHECKOUT'}
                    </button>
                </div>
            </div>
        </div>
    );
}