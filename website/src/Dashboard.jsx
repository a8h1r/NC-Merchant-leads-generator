import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import './index.css';

const STATUSES = ['NEW', 'TALKING', 'APPROVED', 'LOST'];

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('NEW');
  const [selectedLead, setSelectedLead] = useState(null);

  // New state for sorting and filtering
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });
  const [scoreFilter, setScoreFilter] = useState({ min: '', max: '' });

  useEffect(() => {
    fetchLeads();
    
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'leads' },
        (payload) => {
          console.log('Real-time change received:', payload);
          fetchLeads();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const validLeads = (data || []).filter(lead => {
        const name = lead.business_name ? lead.business_name.trim().toLowerCase() : '';
        return name && name !== 'unknown business';
      });

      setLeads(validLeads);
      
      if (selectedLead) {
        const updatedSelectedLead = validLeads.find(l => l.id === selectedLead.id);
        if (updatedSelectedLead) {
          setSelectedLead(updatedSelectedLead);
        } else {
          setSelectedLead(null);
        }
      }
    } catch (error) {
      console.error('Error fetching leads:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      
      const updatedLeads = leads.map(lead => lead.id === id ? { ...lead, status: newStatus } : lead);
      setLeads(updatedLeads);
      
      if (selectedLead && selectedLead.id === id) {
        setSelectedLead({ ...selectedLead, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating status:', error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'NEW': return 'var(--gold)';
      case 'TALKING': return '#4299E1';
      case 'APPROVED': return '#48BB78';
      case 'LOST': return '#F56565';
      default: return 'var(--text-gray)';
    }
  };

  const handleSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  if (loading) {
    return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}><h2>Loading Command Center...</h2></div>;
  }

  // 1. Filter by Active Tab
  let processedLeads = leads.filter(l => (l.status || 'NEW') === activeTab);

  // 2. Filter by Score Range
  if (scoreFilter.min !== '') {
    processedLeads = processedLeads.filter(l => l.score >= parseInt(scoreFilter.min, 10));
  }
  if (scoreFilter.max !== '') {
    processedLeads = processedLeads.filter(l => l.score <= parseInt(scoreFilter.max, 10));
  }

  // 3. Sort
  processedLeads.sort((a, b) => {
    if (sortConfig.key === 'score') {
      return sortConfig.direction === 'asc' ? a.score - b.score : b.score - a.score;
    }
    if (sortConfig.key === 'created_at') {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return sortConfig.direction === 'asc' ? dateA - dateB : dateB - dateA;
    }
    return 0;
  });

  return (
    <div style={{ padding: '0 2rem 2rem 2rem', maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>
      
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h2 className="serif" style={{ fontSize: '2.5rem' }}>Command Center</h2>
      </header>

      {/* Google Sheets Style Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)', marginBottom: '2rem' }}>
        {STATUSES.map(status => (
          <button
            key={status}
            onClick={() => setActiveTab(status)}
            style={{
              flex: 1,
              padding: '1rem',
              background: 'transparent',
              color: activeTab === status ? getStatusColor(status) : 'var(--text-gray)',
              border: 'none',
              borderBottom: activeTab === status ? `3px solid ${getStatusColor(status)}` : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: activeTab === status ? '600' : '400',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              transition: 'var(--transition)'
            }}
          >
            {status === 'TALKING' ? 'Under Talks' : status} ({leads.filter(l => (l.status || 'NEW') === status).length})
          </button>
        ))}
      </div>

      {/* Lead List for Active Tab (Spreadsheet Style) */}
      <div style={{ backgroundColor: 'var(--primary-light)', border: '1px solid var(--glass-border)', borderRadius: '8px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '1rem', color: 'var(--text-gray)', fontWeight: '600', textTransform: 'uppercase', fontSize: '0.8rem' }}>Business Name</th>
              <th style={{ padding: '1rem', color: 'var(--text-gray)', fontWeight: '600', textTransform: 'uppercase', fontSize: '0.8rem' }}>Address</th>
              <th style={{ padding: '1rem', color: 'var(--text-gray)', fontWeight: '600', textTransform: 'uppercase', fontSize: '0.8rem' }}>Permit Type</th>
              <th style={{ padding: '1rem', color: 'var(--text-gray)', fontWeight: '600', textTransform: 'uppercase', fontSize: '0.8rem', cursor: 'pointer', verticalAlign: 'top' }} onClick={() => handleSort('score')}>
                Score {sortConfig.key === 'score' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕'}
              </th>
              <th style={{ padding: '1rem', color: 'var(--text-gray)', fontWeight: '600', textTransform: 'uppercase', fontSize: '0.8rem', cursor: 'pointer', verticalAlign: 'top' }} onClick={() => handleSort('created_at')}>
                Date Added {sortConfig.key === 'created_at' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕'}
              </th>
            </tr>
          </thead>
          <tbody>
            {processedLeads.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-gray)' }}>
                  No leads match these filters.
                </td>
              </tr>
            ) : (
              processedLeads.map((lead, index) => (
                <tr 
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  style={{ 
                    borderBottom: '1px solid var(--glass-border)',
                    backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)'}
                >
                  <td style={{ padding: '1rem', color: 'var(--text-white)', fontWeight: '500' }}>{lead.business_name}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-gray)', fontSize: '0.9rem' }}>{lead.address}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-gray)', fontSize: '0.9rem' }}>{lead.permit_type || 'N/A'}</td>
                  <td style={{ padding: '1rem', color: getStatusColor(activeTab), fontWeight: '600' }}>{lead.score}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-gray)', fontSize: '0.9rem' }}>{new Date(lead.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Lead Details Modal Overlay */}
      {selectedLead && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(10, 25, 47, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '2rem'
        }} onClick={() => setSelectedLead(null)}>
          
          <div style={{
            backgroundColor: 'var(--primary-light)',
            border: '1px solid var(--glass-border)',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '800px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2.5rem',
            position: 'relative',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }} onClick={(e) => e.stopPropagation()}>
            
            <button 
              onClick={() => setSelectedLead(null)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', color: 'var(--text-gray)', fontSize: '1.5rem', cursor: 'pointer' }}
            >
              &times;
            </button>

            <h2 className="serif" style={{ color: 'var(--gold)', fontSize: '2rem', marginBottom: '0.5rem' }}>{selectedLead.business_name}</h2>
            <p style={{ color: 'var(--text-gray)', fontSize: '1.1rem', marginBottom: '2rem' }}>📍 {selectedLead.address}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
              <div>
                <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Principal Owner</p>
                <p style={{ fontSize: '1.1rem' }}>{selectedLead.principal_name || 'N/A'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Phone</p>
                <p style={{ fontSize: '1.1rem' }}>{selectedLead.contractor_phone || 'N/A'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Permit Type</p>
                <p style={{ fontSize: '1.1rem' }}>{selectedLead.permit_type || 'N/A'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Lead Score</p>
                <p style={{ fontSize: '1.1rem', color: 'var(--gold)' }}>{selectedLead.score} / 100 ({selectedLead.tier} Tier)</p>
              </div>
            </div>

            {selectedLead.notes && (
              <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>System Notes</p>
                <p style={{ fontSize: '0.95rem' }}>{selectedLead.notes}</p>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '2rem', marginTop: '2rem' }}>
              <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem', textAlign: 'center' }}>Update Pipeline Status</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                {STATUSES.map(s => (
                  <button 
                    key={s} 
                    onClick={() => updateStatus(selectedLead.id, s)}
                    disabled={(selectedLead.status || 'NEW') === s}
                    style={{ 
                      background: (selectedLead.status || 'NEW') === s ? getStatusColor(s) : 'transparent', 
                      border: `1px solid ${getStatusColor(s)}`, 
                      color: (selectedLead.status || 'NEW') === s ? '#0A192F' : getStatusColor(s), 
                      padding: '0.6rem 1.5rem', 
                      fontSize: '0.85rem', 
                      fontWeight: '600',
                      borderRadius: '4px', 
                      cursor: (selectedLead.status || 'NEW') === s ? 'default' : 'pointer',
                      textTransform: 'uppercase',
                      opacity: (selectedLead.status || 'NEW') === s ? 1 : 0.8
                    }}
                  >
                    {s === 'TALKING' ? 'MOVE TO TALKS' : `MARK AS ${s}`}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
