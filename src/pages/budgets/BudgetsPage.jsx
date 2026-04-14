import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetsApi } from '../../api/budgets';
import { categoriesApi } from '../../api/transactions';
import { Plus, Pencil, Trash2, X, AlertTriangle } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('fr-FR', { style:'currency', currency:'XOF', maximumFractionDigits:0 }).format(n);

const now      = new Date();
const emptyForm = { category:'', amount:'', period:'monthly', month: now.getMonth()+1, year: now.getFullYear() };

function ProgressBar({ spent, total, color }) {
  const pct = total > 0 ? Math.min((spent / total) * 100, 100) : 0;
  const barColor = pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981';
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', color:'#6b7280', marginBottom:'0.3rem' }}>
        <span>Dépensé : {fmt(spent)}</span>
        <span>{pct.toFixed(0)}%</span>
      </div>
      <div style={{ background:'#f1f5f9', borderRadius:'999px', height:8, overflow:'hidden' }}>
        <div style={{ width:`${pct}%`, background:barColor, height:'100%', borderRadius:'999px', transition:'width 0.4s' }} />
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', marginTop:'0.3rem' }}>
        <span style={{ color: barColor, fontWeight:'600' }}>
          {pct >= 100 ? '⚠ Dépassé !' : `Reste : ${fmt(Math.max(total - spent, 0))}`}
        </span>
        <span style={{ color:'#9ca3af' }}>Plafond : {fmt(total)}</span>
      </div>
    </div>
  );
}

export default function BudgetsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(emptyForm);

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn:  () => budgetsApi.getAll().then(r => r.data.results ?? r.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn:  () => categoriesApi.getAll().then(r => r.data.results ?? r.data),
  });

  const expenseCategories = categories.filter(c => c.type === 'expense');

  const saveMutation = useMutation({
    mutationFn: (data) => editing ? budgetsApi.update(editing.id, data) : budgetsApi.create(data),
    onSuccess:  () => { qc.invalidateQueries(['budgets']); closeForm(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => budgetsApi.delete(id),
    onSuccess:  () => qc.invalidateQueries(['budgets']),
  });

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowForm(true); };
  const openEdit   = (b) => {
    setEditing(b);
    setForm({ category: b.category, amount: b.amount, period: b.period, month: b.month || now.getMonth()+1, year: b.year || now.getFullYear() });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditing(null); setForm(emptyForm); };

  const overBudget = budgets.filter(b => b.spent >= b.amount);

  return (
    <div>
      {/* En-tête */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:'700', color:'#1e293b' }}>Budgets</h1>
          <p style={{ color:'#6b7280', fontSize:'0.85rem' }}>Définissez des plafonds de dépenses par catégorie</p>
        </div>
        <button onClick={openCreate} style={btnPrimary}><Plus size={16} /> Nouveau budget</button>
      </div>

      {/* Alerte dépassements */}
      {overBudget.length > 0 && (
        <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', padding:'1rem 1.25rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <AlertTriangle size={20} color="#ef4444" />
          <p style={{ color:'#dc2626', fontWeight:'500', fontSize:'0.9rem' }}>
            {overBudget.length} budget{overBudget.length > 1 ? 's' : ''} dépassé{overBudget.length > 1 ? 's' : ''} ce mois !
            {' '}{overBudget.map(b => b.category_name).join(', ')}
          </p>
        </div>
      )}

      {/* Grille budgets */}
      {isLoading ? (
        <p style={{ textAlign:'center', color:'#6b7280', marginTop:'3rem' }}>Chargement...</p>
      ) : budgets.length === 0 ? (
        <div style={{ background:'white', borderRadius:'12px', padding:'3rem', textAlign:'center', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
          <p style={{ color:'#9ca3af', marginBottom:'1rem' }}>Aucun budget défini.</p>
          <button onClick={openCreate} style={btnPrimary}><Plus size={16} /> Créer le premier budget</button>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1rem' }}>
          {budgets.map(b => (
            <div key={b.id} style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1rem' }}>
                <div>
                  <h3 style={{ fontWeight:'700', color:'#1e293b', marginBottom:'0.2rem' }}>{b.category_name}</h3>
                  <span style={{ fontSize:'0.75rem', color:'#6b7280', background:'#f1f5f9', padding:'0.2rem 0.5rem', borderRadius:'999px' }}>
                    {b.period === 'monthly' ? `Mensuel — ${String(b.month).padStart(2,'0')}/${b.year}` : 'Hebdomadaire'}
                  </span>
                </div>
                <div style={{ display:'flex', gap:'0.4rem' }}>
                  <button onClick={() => openEdit(b)} style={iconBtn('#3b82f6')}><Pencil size={14} /></button>
                  <button onClick={() => { if (window.confirm('Supprimer ce budget ?')) deleteMutation.mutate(b.id); }} style={iconBtn('#ef4444')}><Trash2 size={14} /></button>
                </div>
              </div>
              <ProgressBar spent={b.spent} total={parseFloat(b.amount)} />
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
              <h2 style={{ fontWeight:'700', color:'#1e293b' }}>{editing ? 'Modifier le budget' : 'Nouveau budget'}</h2>
              <button onClick={closeForm} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={e => { e.preventDefault(); saveMutation.mutate({ ...form, amount: parseFloat(form.amount) }); }}>

              <label style={labelStyle}>Catégorie de dépense *</label>
              <select style={inputStyle} required value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                <option value="">Sélectionner...</option>
                {expenseCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <label style={labelStyle}>Plafond (XOF) *</label>
              <input style={inputStyle} type="number" min="1" required
                value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="ex: 200000" />

              <label style={labelStyle}>Période *</label>
              <select style={inputStyle} value={form.period} onChange={e => setForm({...form, period: e.target.value})}>
                <option value="monthly">Mensuel</option>
                <option value="weekly">Hebdomadaire</option>
              </select>

              {form.period === 'monthly' && (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                  <div>
                    <label style={labelStyle}>Mois</label>
                    <select style={inputStyle} value={form.month} onChange={e => setForm({...form, month: parseInt(e.target.value)})}>
                      {['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'].map((m,i) => (
                        <option key={i} value={i+1}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Année</label>
                    <input style={inputStyle} type="number" value={form.year} onChange={e => setForm({...form, year: parseInt(e.target.value)})} />
                  </div>
                </div>
              )}

              <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.5rem' }}>
                <button type="button" onClick={closeForm} style={{...btnSecondary, flex:1}}>Annuler</button>
                <button type="submit" disabled={saveMutation.isPending} style={{...btnPrimary, flex:1, justifyContent:'center'}}>
                  {saveMutation.isPending ? 'Enregistrement...' : editing ? 'Modifier' : 'Créer'}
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
const overlay      = { position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 };
const modal        = { background:'white', borderRadius:'14px', padding:'2rem', width:'100%', maxWidth:'460px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' };