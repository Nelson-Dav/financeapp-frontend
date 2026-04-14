import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi, categoriesApi } from '../../api/transactions';
import { Plus, Pencil, Trash2, Filter, X } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(n);

const emptyForm = { type: 'expense', amount: '', description: '', date: new Date().toISOString().slice(0, 10), reference: '', category: '' };

export default function TransactionsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [filters, setFilters]     = useState({ type: '', category: '' });
  const [showFilters, setShowFilters] = useState(false);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', filters],
    queryFn:  () => transactionsApi.getAll(filters).then(r => r.data.results ?? r.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn:  () => categoriesApi.getAll().then(r => r.data.results ?? r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editing
      ? transactionsApi.update(editing.id, data)
      : transactionsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries(['transactions']);
      qc.invalidateQueries(['dashboard']);
      closeForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => transactionsApi.delete(id),
    onSuccess:  () => {
      qc.invalidateQueries(['transactions']);
      qc.invalidateQueries(['dashboard']);
    },
  });

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowForm(true); };
  const openEdit   = (t)  => { setEditing(t); setForm({ type: t.type, amount: t.amount, description: t.description, date: t.date, reference: t.reference || '', category: t.category || '' }); setShowForm(true); };
  const closeForm  = ()   => { setShowForm(false); setEditing(null); setForm(emptyForm); };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({ ...form, amount: parseFloat(form.amount) });
  };

  const filteredCategories = categories.filter(c => !form.type || c.type === form.type);

  // Totaux
  const totalIncome  = transactions.filter(t => t.type === 'income').reduce((s, t)  => s + parseFloat(t.amount), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);

  return (
    <div>
      {/* En-tête */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}>Transactions</h1>
          <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>Enregistrez vos entrées et sorties d'argent</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => setShowFilters(!showFilters)} style={btnSecondary}>
            <Filter size={16} /> Filtres
          </button>
          <button onClick={openCreate} style={btnPrimary}>
            <Plus size={16} /> Nouvelle transaction
          </button>
        </div>
      </div>

      {/* Résumé rapide */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total entrées',  value: totalIncome,               color: '#10b981' },
          { label: 'Total sorties',  value: totalExpense,              color: '#ef4444' },
          { label: 'Solde période',  value: totalIncome - totalExpense, color: totalIncome - totalExpense >= 0 ? '#3b82f6' : '#ef4444' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'white', borderRadius: '10px', padding: '1rem 1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <p style={{ color: '#6b7280', fontSize: '0.8rem', marginBottom: '0.25rem' }}>{label}</p>
            <p style={{ fontSize: '1.25rem', fontWeight: '700', color }}>{fmt(value)}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      {showFilters && (
        <div style={{ background: 'white', borderRadius: '10px', padding: '1rem', marginBottom: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select style={inputStyle} value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
            <option value="">Tous les types</option>
            <option value="income">Entrées</option>
            <option value="expense">Sorties</option>
          </select>
          <select style={inputStyle} value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">Toutes catégories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={() => setFilters({ type: '', category: '' })} style={{ ...btnSecondary, whiteSpace: 'nowrap' }}>
            <X size={14} /> Réinitialiser
          </button>
        </div>
      )}

      {/* Liste */}
      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        {isLoading ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>Chargement...</p>
        ) : transactions.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: '#9ca3af', marginBottom: '1rem' }}>Aucune transaction enregistrée.</p>
            <button onClick={openCreate} style={btnPrimary}><Plus size={16} /> Ajouter la première</button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f8fafc' }}>
              <tr>
                {['Date', 'Description', 'Catégorie', 'Référence', 'Montant', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1rem', color: '#6b7280', fontSize: '0.8rem', fontWeight: '600', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                  <td style={td}>{t.date}</td>
                  <td style={td}>{t.description || '—'}</td>
                  <td style={td}>
                    {t.category_name
                      ? <span style={{ background: `${t.category_color}20`, color: t.category_color, padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '500' }}>{t.category_name}</span>
                      : <span style={{ color: '#9ca3af' }}>—</span>}
                  </td>
                  <td style={{ ...td, color: '#9ca3af', fontSize: '0.8rem' }}>{t.reference || '—'}</td>
                  <td style={{ ...td, fontWeight: '700', color: t.type === 'income' ? '#10b981' : '#ef4444' }}>
                    {t.type === 'income' ? '+' : '−'}{fmt(t.amount)}
                  </td>
                  <td style={{ ...td, display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => openEdit(t)} style={iconBtn('#3b82f6')}><Pencil size={14} /></button>
                    <button onClick={() => { if (window.confirm('Supprimer cette transaction ?')) deleteMutation.mutate(t.id); }} style={iconBtn('#ef4444')}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal formulaire */}
      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>
                {editing ? 'Modifier la transaction' : 'Nouvelle transaction'}
              </h2>
              <button onClick={closeForm} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Type */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                {[['income', '↑ Entrée', '#10b981'], ['expense', '↓ Sortie', '#ef4444']].map(([val, label, color]) => (
                  <button key={val} type="button"
                    onClick={() => setForm({ ...form, type: val, category: '' })}
                    style={{ flex: 1, padding: '0.6rem', border: `2px solid ${form.type === val ? color : '#e2e8f0'}`, borderRadius: '8px', background: form.type === val ? `${color}15` : 'white', color: form.type === val ? color : '#6b7280', fontWeight: '600', cursor: 'pointer' }}>
                    {label}
                  </button>
                ))}
              </div>

              <label style={labelStyle}>Montant (XOF) *</label>
              <input style={inputStyle} type="number" min="0" step="1" required
                value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="ex: 50000" />

              <label style={labelStyle}>Date *</label>
              <input style={inputStyle} type="date" required
                value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />

              <label style={labelStyle}>Catégorie</label>
              <select style={inputStyle} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="">Sans catégorie</option>
                {filteredCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <label style={labelStyle}>Description</label>
              <input style={inputStyle} value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} placeholder="ex: Vente client Sawadogo" />

              <label style={labelStyle}>Référence / N° facture</label>
              <input style={inputStyle} value={form.reference}
                onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="ex: FAC-2026-001" />

              {saveMutation.isError && (
                <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Une erreur est survenue.</p>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" onClick={closeForm} style={{ ...btnSecondary, flex: 1 }}>Annuler</button>
                <button type="submit" disabled={saveMutation.isPending} style={{ ...btnPrimary, flex: 1, justifyContent: 'center' }}>
                  {saveMutation.isPending ? 'Enregistrement...' : editing ? 'Modifier' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Styles partagés
const btnPrimary   = { display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.6rem 1.1rem', background:'#3b82f6', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600', fontSize:'0.9rem' };
const btnSecondary = { display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.6rem 1.1rem', background:'white', color:'#374151', border:'1px solid #e2e8f0', borderRadius:'8px', cursor:'pointer', fontWeight:'500', fontSize:'0.9rem' };
const iconBtn      = (color) => ({ background:`${color}15`, border:'none', borderRadius:'6px', padding:'0.35rem 0.5rem', cursor:'pointer', color, display:'flex', alignItems:'center' });
const inputStyle   = { width:'100%', padding:'0.65rem 0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', marginBottom:'0.75rem', boxSizing:'border-box', outline:'none' };
const labelStyle   = { display:'block', fontSize:'0.8rem', fontWeight:'600', color:'#374151', marginBottom:'0.25rem' };
const td           = { padding:'0.85rem 1rem', fontSize:'0.875rem', color:'#374151' };
const overlay      = { position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 };
const modal        = { background:'white', borderRadius:'14px', padding:'2rem', width:'100%', maxWidth:'480px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' };