import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { debtsApi } from '../../api/budgets';
import { Plus, Pencil, Trash2, X, CheckCircle, Clock } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('fr-FR', { style:'currency', currency:'XOF', maximumFractionDigits:0 }).format(n);
const emptyForm = { type:'payable', contact:'', amount:'', due_date:'', description:'', is_paid: false };

export default function DebtsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(emptyForm);
  const [tab, setTab]           = useState('all'); // all | payable | receivable

  const { data: debts = [], isLoading } = useQuery({
    queryKey: ['debts'],
    queryFn:  () => debtsApi.getAll().then(r => r.data.results ?? r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editing ? debtsApi.update(editing.id, data) : debtsApi.create(data),
    onSuccess:  () => { qc.invalidateQueries(['debts']); qc.invalidateQueries(['dashboard']); closeForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => debtsApi.delete(id),
    onSuccess:  () => { qc.invalidateQueries(['debts']); qc.invalidateQueries(['dashboard']); },
  });

  const togglePaid = (debt) => {
    debtsApi.update(debt.id, { ...debt, is_paid: !debt.is_paid })
      .then(() => { qc.invalidateQueries(['debts']); qc.invalidateQueries(['dashboard']); });
  };

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowForm(true); };
  const openEdit   = (d) => { setEditing(d); setForm({ type:d.type, contact:d.contact, amount:d.amount, due_date:d.due_date||'', description:d.description||'', is_paid:d.is_paid }); setShowForm(true); };
  const closeForm  = () => { setShowForm(false); setEditing(null); setForm(emptyForm); };

  const filtered = debts.filter(d => tab === 'all' || d.type === tab);

  const totalPayable    = debts.filter(d => !d.is_paid && d.type === 'payable').reduce((s,d)    => s + parseFloat(d.amount), 0);
  const totalReceivable = debts.filter(d => !d.is_paid && d.type === 'receivable').reduce((s,d) => s + parseFloat(d.amount), 0);

  const isOverdue = (due_date) => due_date && new Date(due_date) < new Date() ;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:'700', color:'#1e293b' }}>Dettes & Créances</h1>
          <p style={{ color:'#6b7280', fontSize:'0.85rem' }}>Suivez ce que vous devez et ce qu'on vous doit</p>
        </div>
        <button onClick={openCreate} style={btnPrimary}><Plus size={16} /> Nouvelle entrée</button>
      </div>

      {/* Résumé */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1.5rem' }}>
        <div style={{ background:'white', borderRadius:'12px', padding:'1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', borderLeft:'4px solid #ef4444' }}>
          <p style={{ color:'#6b7280', fontSize:'0.8rem', marginBottom:'0.25rem' }}>À payer (non réglé)</p>
          <p style={{ fontSize:'1.4rem', fontWeight:'700', color:'#ef4444' }}>{fmt(totalPayable)}</p>
        </div>
        <div style={{ background:'white', borderRadius:'12px', padding:'1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', borderLeft:'4px solid #10b981' }}>
          <p style={{ color:'#6b7280', fontSize:'0.8rem', marginBottom:'0.25rem' }}>À recevoir (non réglé)</p>
          <p style={{ fontSize:'1.4rem', fontWeight:'700', color:'#10b981' }}>{fmt(totalReceivable)}</p>
        </div>
      </div>

      {/* Onglets */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
        {[['all','Tout'],['payable','À payer'],['receivable','À recevoir']].map(([val, label]) => (
          <button key={val} onClick={() => setTab(val)}
            style={{ padding:'0.5rem 1rem', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:'500', fontSize:'0.85rem',
              background: tab === val ? '#1e293b' : 'white',
              color:      tab === val ? 'white'   : '#6b7280',
              boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            {label}
          </button>
        ))}
      </div>

      {/* Liste */}
      <div style={{ background:'white', borderRadius:'12px', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', overflow:'hidden' }}>
        {isLoading ? (
          <p style={{ padding:'2rem', textAlign:'center', color:'#6b7280' }}>Chargement...</p>
        ) : filtered.length === 0 ? (
          <div style={{ padding:'3rem', textAlign:'center' }}>
            <p style={{ color:'#9ca3af', marginBottom:'1rem' }}>Aucune entrée.</p>
            <button onClick={openCreate} style={btnPrimary}><Plus size={16} /> Ajouter</button>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead style={{ background:'#f8fafc' }}>
              <tr>
                {['Contact','Type','Montant','Échéance','Statut',''].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'0.75rem 1rem', color:'#6b7280', fontSize:'0.8rem', fontWeight:'600', borderBottom:'1px solid #e2e8f0' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d.id} style={{ borderBottom:'1px solid #f1f5f9', opacity: d.is_paid ? 0.55 : 1 }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                  <td style={td}>
                    <span style={{ fontWeight:'600', color:'#1e293b' }}>{d.contact}</span>
                    {d.description && <p style={{ fontSize:'0.75rem', color:'#9ca3af', margin:0 }}>{d.description}</p>}
                  </td>
                  <td style={td}>
                    <span style={{ padding:'0.2rem 0.6rem', borderRadius:'999px', fontSize:'0.75rem', fontWeight:'600',
                      background: d.type === 'payable' ? '#fee2e2' : '#d1fae5',
                      color:      d.type === 'payable' ? '#dc2626' : '#059669' }}>
                      {d.type === 'payable' ? 'À payer' : 'À recevoir'}
                    </span>
                  </td>
                  <td style={{ ...td, fontWeight:'700', color: d.type === 'payable' ? '#ef4444' : '#10b981' }}>{fmt(d.amount)}</td>
                  <td style={td}>
                    {d.due_date ? (
                      <span style={{ display:'flex', alignItems:'center', gap:'0.3rem', color: isOverdue(d.due_date) && !d.is_paid ? '#ef4444' : '#6b7280', fontSize:'0.85rem' }}>
                        {isOverdue(d.due_date) && !d.is_paid ? <Clock size={13} color="#ef4444" /> : null}
                        {new Date(d.due_date).toLocaleDateString('fr-FR')}
                      </span>
                    ) : '—'}
                  </td>
                  <td style={td}>
                    <button onClick={() => togglePaid(d)}
                      style={{ display:'flex', alignItems:'center', gap:'0.3rem', padding:'0.25rem 0.6rem', borderRadius:'999px', border:'none', cursor:'pointer', fontSize:'0.75rem', fontWeight:'600',
                        background: d.is_paid ? '#d1fae5' : '#f1f5f9',
                        color:      d.is_paid ? '#059669' : '#6b7280' }}>
                      <CheckCircle size={13} />
                      {d.is_paid ? 'Réglé' : 'En attente'}
                    </button>
                  </td>
                  <td style={{ ...td, display:'flex', gap:'0.4rem' }}>
                    <button onClick={() => openEdit(d)} style={iconBtn('#3b82f6')}><Pencil size={14} /></button>
                    <button onClick={() => { if (window.confirm('Supprimer ?')) deleteMutation.mutate(d.id); }} style={iconBtn('#ef4444')}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
              <h2 style={{ fontWeight:'700', color:'#1e293b' }}>{editing ? 'Modifier' : 'Nouvelle dette / créance'}</h2>
              <button onClick={closeForm} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={e => { e.preventDefault(); saveMutation.mutate({ ...form, amount: parseFloat(form.amount) }); }}>

              <label style={labelStyle}>Type *</label>
              <div style={{ display:'flex', gap:'0.5rem', marginBottom:'0.75rem' }}>
                {[['payable','À payer','#ef4444'],['receivable','À recevoir','#10b981']].map(([val, label, color]) => (
                  <button key={val} type="button" onClick={() => setForm({...form, type: val})}
                    style={{ flex:1, padding:'0.6rem', border:`2px solid ${form.type===val ? color : '#e2e8f0'}`, borderRadius:'8px',
                      background: form.type===val ? `${color}15` : 'white', color: form.type===val ? color : '#6b7280', fontWeight:'600', cursor:'pointer' }}>
                    {label}
                  </button>
                ))}
              </div>

              <label style={labelStyle}>Client / Fournisseur *</label>
              <input style={inputStyle} required value={form.contact}
                onChange={e => setForm({...form, contact: e.target.value})} placeholder="ex: Fournisseur Diallo" />

              <label style={labelStyle}>Montant (XOF) *</label>
              <input style={inputStyle} type="number" min="1" required
                value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="ex: 75000" />

              <label style={labelStyle}>Date d'échéance</label>
              <input style={inputStyle} type="date"
                value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} />

              <label style={labelStyle}>Description</label>
              <input style={inputStyle} value={form.description}
                onChange={e => setForm({...form, description: e.target.value})} placeholder="ex: Facture marchandises avril" />

              <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.5rem' }}>
                <button type="button" onClick={closeForm} style={{...btnSecondary, flex:1}}>Annuler</button>
                <button type="submit" disabled={saveMutation.isPending} style={{...btnPrimary, flex:1, justifyContent:'center'}}>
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

const btnPrimary   = { display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.6rem 1.1rem', background:'#3b82f6', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600', fontSize:'0.9rem' };
const btnSecondary = { display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.6rem 1.1rem', background:'white', color:'#374151', border:'1px solid #e2e8f0', borderRadius:'8px', cursor:'pointer', fontWeight:'500', fontSize:'0.9rem' };
const iconBtn      = (color) => ({ background:`${color}15`, border:'none', borderRadius:'6px', padding:'0.35rem 0.5rem', cursor:'pointer', color, display:'flex', alignItems:'center' });
const inputStyle   = { width:'100%', padding:'0.65rem 0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', marginBottom:'0.75rem', boxSizing:'border-box' };
const labelStyle   = { display:'block', fontSize:'0.8rem', fontWeight:'600', color:'#374151', marginBottom:'0.25rem' };
const td           = { padding:'0.85rem 1rem', fontSize:'0.875rem', color:'#374151' };
const overlay      = { position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 };
const modal        = { background:'white', borderRadius:'14px', padding:'2rem', width:'100%', maxWidth:'460px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' };