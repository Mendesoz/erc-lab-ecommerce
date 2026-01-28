// src/pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, ShieldCheck } from 'lucide-react'; // Ícones para dar clima

export default function LoginPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_URL = 'http://localhost:8080/api/auth';

  // --- PASSO 1: Pedir o código ---
  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/otp-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (res.ok) {
        setStep(2); 
      } else {
        alert(data.error || 'Erro ao enviar código.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão com o Mainframe.');
    }
    setLoading(false);
  };

  // --- PASSO 2: Validar o código ---
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/otp-verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        window.dispatchEvent(new Event("storage"));
        
        navigate('/'); 
        window.location.reload(); 
      } else {
        alert(data.error || 'Código de acesso inválido.');
      }
    } catch (err) {
      console.error(err);
      alert('Falha na autenticação.');
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      
      <div className="login-box">
        {/* Cabeçalho do Card de Login */}
        <div className="login-header">
           <Terminal size={24} className="login-icon" />
           <h1>{step === 1 ? 'SYSTEM ACCESS' : 'SECURITY CHECK'}</h1>
        </div>
        
        <p className="login-desc">
          {step === 1 ? 'ENTER AUTHORIZED EMAIL ID' : `CODE SENT TO: ${email}`}
        </p>

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className="login-form">
            <input 
              className="cyber-input"
              type="email" 
              placeholder="USER@DOMAIN.COM" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn-cyber primary" disabled={loading}>
              {loading ? 'CONNECTING...' : 'REQUEST ACCESS KEY'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="login-form">
            <input 
              className="cyber-input text-center"
              type="text" 
              placeholder="000 000" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              maxLength="6"
            />
            <button type="submit" className="btn-cyber primary" disabled={loading}>
              {loading ? 'VERIFYING...' : 'UNLOCK SYSTEM'} <ShieldCheck size={16} />
            </button>
            <button type="button" onClick={() => setStep(1)} className="btn-text">
               CANCEL
            </button>
          </form>
        )}
      </div>
    </div>
  );
}