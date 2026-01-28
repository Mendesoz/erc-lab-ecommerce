// src/pages/LookbookPage.jsx
import { useEffect, useState } from 'react';
import { Camera, MapPin, Aperture } from 'lucide-react';

export default function LookbookPage() {
  const [lookbookItems, setLookbookItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8080/lookbook')
      .then(res => res.json())
      .then(data => {
        setLookbookItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => setLoading(false));
  }, []);

  if (loading) return <div style={{height:'80vh', display:'flex', alignItems:'center', justifyContent:'center'}}>LOADING VISUALS...</div>;

  return (
    <div className="lookbook-container">
      
      <div className="lookbook-header">
        <div className="lb-meta">
          <span><Aperture size={14} /> CAMPAIGN: CHROMA TECH</span>
          <span><MapPin size={14} /> LOC: SÃO PAULO, BR</span>
          <span><Camera size={14} /> SEASON: 01 // 2026</span>
        </div>
        <h1 className="glitch-title">VISUAL_DOSSIER</h1>
      </div>

      <div className="masonry-grid">
        {lookbookItems.length === 0 ? (
            <div style={{textAlign: 'center', color: '#666'}}>NO VISUAL DATA.</div>
        ) : (
            lookbookItems.map((item) => (
            <div key={item.id} className={`look-card ${item.tamanho_grid}`}>
                <img src={item.imagem_url} alt="Lookbook Visual" />
                
                <div className="look-overlay">
                    {/* Como não temos título, usamos dados técnicos do banco */}
                    <h3>IMG_SEQ: 00{item.ordem}</h3>
                    <p>DB_ID: {item.id} // {item.tamanho_grid.toUpperCase()}</p>
                </div>
                
                <div className="scan-line"></div>
            </div>
            ))
        )}
      </div>

    </div>
  );
}