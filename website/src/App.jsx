import React, { useState } from 'react';
import logo from './assets/logo.png';
import './index.css';
import Dashboard from './Dashboard';

function App() {
  const [view, setView] = useState('landing');

  if (view === 'dashboard') {
    return (
      <div className="app-container">
        <nav className="container" style={{ padding: '1rem 0', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <button className="btn-primary" onClick={() => setView('landing')} style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}>Log Out</button>
        </nav>
        <Dashboard />
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Navigation */}
      <nav className="container" style={{ padding: '2rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src={logo} alt="Aegis Merchant Partners" style={{ 
          height: '140px', 
          mixBlendMode: 'screen', 
          filter: 'brightness(1.1) contrast(1.1) drop-shadow(0 0 20px rgba(212, 175, 55, 0.4))' 
        }} />
        <button className="btn-primary" onClick={() => setView('dashboard')} style={{ fontSize: '0.8rem', padding: '0.6rem 1.5rem' }}>Login</button>
      </nav>

      {/* Hero Section */}
      <header className="container" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
        <div className="fade-in">
          <h4 className="serif" style={{ color: 'var(--gold)', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '1rem' }}>Elite Payment Solutions</h4>
          <h1 style={{ fontSize: '4.5rem', lineHeight: '1.1', marginBottom: '2rem', maxWidth: '800px' }}>
            The New Standard in <span style={{ color: 'var(--gold)' }}>Merchant Profitability.</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-gray)', maxWidth: '600px', marginBottom: '3rem' }}>
            We eliminate credit card processing fees forever. Our proprietary Dual Pricing model returns thousands to your bottom line, where it belongs.
          </p>
          <button className="btn-primary" style={{ animation: 'goldPulse 2s infinite' }}>Secure Your Cost Analysis</button>
        </div>
      </header>

      {/* Features Section */}
      <section style={{ padding: '8rem 0', backgroundColor: 'var(--primary-light)' }}>
        <div className="container">
          <h2 className="serif" style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '4rem' }}>Why Aegis?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div className="glass-card">
              <h3 style={{ color: 'var(--gold)', marginBottom: '1rem' }}>Zero-Fee Processing</h3>
              <p>Eliminate 100% of your processing costs by passing the fee to the consumer. It’s fair, legal, and standard.</p>
            </div>
            <div className="glass-card">
              <h3 style={{ color: 'var(--gold)', marginBottom: '1rem' }}>Next-Day Funding</h3>
              <p>Your capital shouldn't wait. We ensure your funds are in your account the very next business day.</p>
            </div>
            <div className="glass-card">
              <h3 style={{ color: 'var(--gold)', marginBottom: '1rem' }}>Elite Support</h3>
              <p>Direct access to your dedicated partner. No call centers. No automated loops. Just results.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Call to Action */}
      <section className="container" style={{ padding: '8rem 0', textAlign: 'center' }}>
        <h2 className="serif" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Join the Alliance.</h2>
        <p style={{ maxWidth: '700px', margin: '0 auto 3rem', color: 'var(--text-gray)' }}>
          We don't just process payments. We partner with established businesses to maximize every dollar earned. Join the ranks of the most profitable merchants in North Carolina.
        </p>
        <button className="btn-primary">Become a Partner</button>
      </section>

      {/* Footer */}
      <footer style={{ padding: '4rem 0', borderTop: '1px solid var(--glass-border)', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-gray)' }}>
        <div className="container">
          <img src={logo} alt="Aegis Merchant Partners" style={{ height: '40px', marginBottom: '1.5rem', opacity: '0.6' }} />
          <p>&copy; 2026 Aegis Merchant Partners. All Rights Reserved.</p>
          <p style={{ marginTop: '1rem', fontSize: '0.7rem', letterSpacing: '1px' }}>PRESTIGE • INTEGRITY • RESULTS</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
