// src/components/Footer.jsx
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#000', color: '#fff', padding: '60px 40px', marginTop: 'auto' }}>
      <div style={{ 
        maxWidth: '1600px', 
        margin: '0 auto', 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '40px',
        fontSize: '0.8rem',
        textTransform: 'uppercase',
        letterSpacing: '1px'
      }}>
        
        {/* COLUNA 1 - BRAND */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '900', letterSpacing: '-1px' }}>ERC CREATIVE LAB</h2>
          <p style={{ color: '#888', textTransform: 'none', fontSize: '0.8rem', lineHeight: '1.5' }}>
            Experimental streetwear developed in São Paulo. <br/>
            Worldwide shipping available.
          </p>
        </div>

        {/* COLUNA 2 - LINKS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <span style={{ fontWeight: '700', color: '#555', marginBottom: '10px' }}>Info</span>
          <Link to="/about">About Us</Link>
          <Link to="/lookbook">Lookbook</Link>
          <Link to="/stores">Stockists</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>

        {/* COLUNA 3 - SUPORTE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <span style={{ fontWeight: '700', color: '#555', marginBottom: '10px' }}>Support</span>
          <a href="#">FAQ</a>
          <a href="#">Shipping & Returns</a>
          <a href="#">Size Guide</a>
          <a href="mailto:contact@erclab.com">Contact</a>
        </div>

        {/* COLUNA 4 - NEWSLETTER */}
        <div>
          <span style={{ fontWeight: '700', color: '#555', display: 'block', marginBottom: '20px' }}>Newsletter</span>
          <div style={{ display: 'flex', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
            <input 
              type="email" 
              placeholder="YOUR EMAIL" 
              style={{ background: 'none', border: 'none', color: '#fff', width: '100%', outline: 'none', textTransform: 'uppercase', fontSize: '0.8rem' }} 
            />
            <button style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>→</button>
          </div>
        </div>

      </div>

      <div style={{ 
        maxWidth: '1600px', 
        margin: '60px auto 0', 
        paddingTop: '20px', 
        borderTop: '1px solid #222', 
        display: 'flex', 
        justifyContent: 'space-between',
        fontSize: '0.7rem',
        color: '#555'
      }}>
        <span>© 2026 ERC CREATIVE LAB</span>
        <span>ALL RIGHTS RESERVED</span>
      </div>
    </footer>
  );
}