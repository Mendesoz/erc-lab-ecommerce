// src/pages/AdminPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Plus, Trash2, Layers, LogOut } from 'lucide-react';

export default function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inventory');
  const [loading, setLoading] = useState(false);
  
  const [products, setProducts] = useState([]);
  const [lookbook, setLookbook] = useState([]);
  const [showForm, setShowForm] = useState(false);

  // Estados
  const [productForm, setProductForm] = useState({
    nome: '', descricao: '', preco: '', imagem_url: '', categoria: 'T-Shirts', estoque: 10
  });

  // ATUALIZADO: Só com as colunas que você tem
  const [lookbookForm, setLookbookForm] = useState({
    imagem_url: '', tamanho_grid: 'pequeno', ordem: 0
  });

  // --- FETCH DADOS ---
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'inventory') {
        const res = await fetch('http://localhost:8080/products');
        const data = await res.json();
        setProducts(data);
      } else {
        const res = await fetch('http://localhost:8080/lookbook');
        if(res.ok) setLookbook(await res.json());
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // --- ENVIAR ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const endpoint = activeTab === 'inventory' ? 'products' : 'lookbook';
    const payload = activeTab === 'inventory' ? productForm : lookbookForm;

    try {
      const res = await fetch(`http://localhost:8080/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert('✅ ITEM DEPLOYED.');
        setShowForm(false);
        setProductForm({ ...productForm, nome: '', preco: '', imagem_url: '' });
        // Limpa formulário do lookbook
        setLookbookForm({ imagem_url: '', tamanho_grid: 'pequeno', ordem: 0 });
        fetchData();
      } else {
        alert('❌ ERROR UPLOADING.');
      }
    } catch (err) { alert('CONNECTION ERROR.'); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("DELETE ITEM?")) return;
    const token = localStorage.getItem('token');
    const endpoint = activeTab === 'inventory' ? `products/${id}` : `lookbook/${id}`;
    await fetch(`http://localhost:8080/${endpoint}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }});
    fetchData();
  };

  return (
    <div className="admin-container">
      <div className="admin-header-tabs">
        <div><h1 className="admin-title">COMMAND CENTER</h1></div>
        <button onClick={handleLogout} className="btn-logout">LOGOUT <LogOut size={16} /></button>
      </div>

      <div className="action-bar">
        <div className="tab-switcher">
            <button className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => setActiveTab('inventory')}>INVENTORY</button>
            <button className={`tab-btn ${activeTab === 'lookbook' ? 'active' : ''}`} onClick={() => setActiveTab('lookbook')}>LOOKBOOK</button>
        </div>
        <button className="btn-cyber primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'CANCEL' : 'NEW ENTRY'} <Plus size={16} /></button>
      </div>

      {showForm && (
        <div className="admin-form-panel">
            <form onSubmit={handleSubmit} className="create-form">
                <h3>// NEW ENTRY: {activeTab.toUpperCase()}</h3>
                
                {activeTab === 'inventory' ? (
                    /* Formulário de Produtos (Mantido Igual) */
                    <>
                        <div className="form-row">
                            <input className="cyber-input" placeholder="NAME" value={productForm.nome} onChange={e => setProductForm({...productForm, nome: e.target.value})} required />
                            <input className="cyber-input" placeholder="PRICE" type="number" value={productForm.preco} onChange={e => setProductForm({...productForm, preco: e.target.value})} required />
                        </div>
                        <input className="cyber-input full" placeholder="IMAGE URL" value={productForm.imagem_url} onChange={e => setProductForm({...productForm, imagem_url: e.target.value})} />
                        <div className="form-row">
                             <select className="cyber-input" value={productForm.categoria} onChange={e => setProductForm({...productForm, categoria: e.target.value})}>
                                <option value="T-Shirts">T-Shirts</option>
                                <option value="Hoodies">Hoodies</option>
                                <option value="Pants">Pants</option>
                            </select>
                            <input className="cyber-input" placeholder="STOCK" type="number" value={productForm.estoque} onChange={e => setProductForm({...productForm, estoque: e.target.value})} />
                        </div>
                        <textarea className="cyber-input full" placeholder="DESC" value={productForm.descricao} onChange={e => setProductForm({...productForm, descricao: e.target.value})} />
                    </>
                ) : (
                    /* Formulário de Lookbook (ATUALIZADO PARA SUAS COLUNAS) */
                    <>
                        <input className="cyber-input full" placeholder="IMAGE URL" value={lookbookForm.imagem_url} onChange={e => setLookbookForm({...lookbookForm, imagem_url: e.target.value})} required />
                        {lookbookForm.imagem_url && <img src={lookbookForm.imagem_url} className="img-preview" />}
                        
                        <div className="form-row">
                             <select className="cyber-input" value={lookbookForm.tamanho_grid} onChange={e => setLookbookForm({...lookbookForm, tamanho_grid: e.target.value})}>
                                <option value="pequeno">Grid Normal (1x)</option>
                                <option value="grande">Grid Grande (2x)</option>
                            </select>
                            <input 
                                className="cyber-input" 
                                placeholder="ORDEM (0, 1, 2...)" 
                                type="number" 
                                value={lookbookForm.ordem} 
                                onChange={e => setLookbookForm({...lookbookForm, ordem: e.target.value})} 
                            />
                        </div>
                    </>
                )}
                <button type="submit" className="btn-cyber primary full-width">DEPLOY</button>
            </form>
        </div>
      )}

      {/* Tabelas de Listagem */}
      {activeTab === 'inventory' ? (
        <div className="admin-table-container">
            {/* Tabela de Produtos aqui (igual anterior) */}
             <table className="cyber-table">
                <thead><tr><th>ID</th><th>IMG</th><th>NAME</th><th>ACTION</th></tr></thead>
                <tbody>
                    {products.map(p => (
                        <tr key={p.produto_id}>
                            <td>#{p.produto_id}</td>
                            <td><img src={p.imagem_url} className="table-img"/></td>
                            <td>{p.nome}</td>
                            <td><button className="action-btn delete" onClick={() => handleDelete(p.produto_id)}><Trash2 size={16}/></button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      ) : (
        /* Grid Lookbook */
        <div className="lookbook-admin-grid">
            {lookbook.map(l => (
                <div key={l.id} className="admin-look-card">
                    <img src={l.imagem_url} />
                    <div className="admin-look-info">
                        <p>ORDEM: {l.ordem} | {l.tamanho_grid}</p>
                    </div>
                    <button className="delete-overlay" onClick={() => handleDelete(l.id)}><Trash2 size={20}/></button>
                </div>
            ))}
        </div>
      )}
    </div>
  );
}