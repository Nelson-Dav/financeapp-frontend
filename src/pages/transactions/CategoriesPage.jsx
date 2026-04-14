import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '../../api/transactions';
import { Plus, Trash2, X } from 'lucide-react';

const COLORS = ['#3b82f6','#10b981','#ef4444','#f59e0b','#8b5cf6','#06b6d4','#ec4899','#84cc16'];
const emptyForm = { name: '', type: 'expense', color: '#3b82f6', icon: '' };

export default function CategoriesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(emptyForm);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn:  () => categoriesApi.getAll().then(r => r.data.results ?? r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => categoriesApi.create(data),
    onSuccess:  () => { qc.invalidateQueries(['categories']); setShowForm(false); setForm(emptyForm); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => categoriesApi.delete(id),
    onSuccess:  () => qc.invalidateQueries(['categories']),
  });

  const income  = categories.filter(c => c.type === 'income');
  const expense = categories.filter(c => c.type === 'expense');

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:'700', color:'#1e293b' }}>Catégories</h1>
          <p style={{ color:'#6b7280', fontSize:'0.85rem' }}>Organisez vos transactions par catégorie</p>
        </div>
        <button onClick={() => setShowForm(true)} style={btnPrimary}><Plus size={16} /> Nouvelle catégorie</button>
      </div>

      {[['Entrées', income], ['Sorties', expense]].map(([title, list]) => (
        <div key={title} style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', marginBottom:'1rem' }}>
          <h2 style={{ fontSize:'1rem', fontWeight:'600', color:'#1e293b', marginBottom:'1rem' }}>{title}</h2>
          {list.length === 0
            ? <p style={{ color:'#9ca3af', fontSize:'0.85rem' }}>Aucune catégorie.</p>
            : (
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
                {list.map(c => (
                  <div key={c.id} style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:`${c.color}15`, border:`1px solid ${c.color}40`, borderRadius:'8px', padding:'0.4rem 0.75rem' }}>
                    <span style={{ width:10, height:10, borderRadius:'50%', background:c.color, display:'inline-block' }} />
                    <span style={{ fontSize:'0.85rem', fontWeight:'500', color:'#1e293b' }}>{c.name}</span>
                    <button onClick={() => { if (window.confirm('Supprimer ?')) deleteMutation.mutate(c.id); }}
                      style={{ background:'none', border:'none', cursor:'pointer', color:'#9ca3af', padding:0, display:'flex' }}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      ))}

      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
              <h2 style={{ fontWeight:'700', color:'#1e293b' }}>Nouvelle catégorie</h2>
              <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form); }}>
              <label style={labelStyle}>Nom *</label>
              <input style={inputStyle} required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="ex: Ventes, Loyer..." />

              <label style={labelStyle}>Type *</label>
              <div style={{ display:'flex', gap:'0.5rem', marginBottom:'0.75rem' }}>
                {[['income','Entrée','#10b981'],['expense','Sortie','#ef4444']].map(([val, label, color]) => (
                  <button key={val} type="button" onClick={() => setForm({...form, type: val})}
                    style={{ flex:1, padding:'0.6rem', border:`2px solid ${form.type===val ? color : '#e2e8f0'}`, borderRadius:'8px', background: form.type===val ? `${color}15` : 'white', color: form.type===val ? color : '#6b7280', fontWeight:'600', cursor:'pointer' }}>
                    {label}
                  </button>
                ))}
              </div>

              <label style={labelStyle}>Couleur</label>
              <div style={{ display:'flex', gap:'0.5rem', marginBottom:'0.75rem', flexWrap:'wrap' }}>
                {COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm({...form, color: c})}
                    style={{ width:28, height:28, borderRadius:'50%', background:c, border: form.color===c ? '3px solid #1e293b' : '3px solid transparent', cursor:'pointer' }} />
                ))}
              </div>

              <div style={{ display:'flex', gap:'0.75rem', marginTop:'1rem' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{...btnSecondary, flex:1}}>Annuler</button>
                <button type="submit" disabled={createMutation.isPending} style={{...btnPrimary, flex:1, justifyContent:'center'}}>
                  {createMutation.isPending ? 'Création...' : 'Créer'}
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
const inputStyle   = { width:'100%', padding:'0.65rem 0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', marginBottom:'0.75rem', boxSizing:'border-box' };
const labelStyle   = { display:'block', fontSize:'0.8rem', fontWeight:'600', color:'#374151', marginBottom:'0.25rem' };
const overlay      = { position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 };
const modal        = { background:'white', borderRadius:'14px', padding:'2rem', width:'100%', maxWidth:'440px', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' };