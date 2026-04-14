import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '../../api/reports';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Bell } from 'lucide-react';

const fmt    = (n) => new Intl.NumberFormat('fr-FR', { style:'currency', currency:'XOF', maximumFractionDigits:0 }).format(n);
const months = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

export default function ReportsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year,  setYear]  = useState(now.getFullYear());
  const [tab,   setTab]   = useState('report'); // report | alerts

  const { data: report, isLoading: loadingReport } = useQuery({
    queryKey: ['monthly-report', month, year],
    queryFn:  () => reportsApi.getMonthly(year, month).then(r => r.data),
  });

  const { data: alertsData, isLoading: loadingAlerts } = useQuery({
    queryKey: ['alerts'],
    queryFn:  () => reportsApi.getAlerts ? reportsApi.getAlerts().then(r => r.data) : Promise.resolve({ alerts: [] }),
  });

  const alertColors = { danger:'#fef2f2', warning:'#fffbeb', success:'#f0fdf4' };
  const alertBorder = { danger:'#fecaca', warning:'#fde68a', success:'#bbf7d0' };
  const alertText   = { danger:'#dc2626', warning:'#d97706', success:'#16a34a' };

  const exportCSV = () => {
    if (!report) return;
    const rows = [
      ['Date','Type','Catégorie','Description','Référence','Montant'],
      ...report.transactions.map(t => [t.date, t.type === 'income' ? 'Entrée' : 'Sortie', t.category, t.description, t.reference, t.amount]),
    ];
    const csv     = rows.map(r => r.join(';')).join('\n');
    const blob    = new Blob(['\uFEFF' + csv], { type:'text/csv;charset=utf-8;' });
    const url     = URL.createObjectURL(blob);
    const link    = document.createElement('a');
    link.href     = url;
    link.download = `rapport_${months[month-1]}_${year}.csv`;
    link.click();
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:'700', color:'#1e293b' }}>Rapports & Alertes</h1>
          <p style={{ color:'#6b7280', fontSize:'0.85rem' }}>Analyses financières et recommandations intelligentes</p>
        </div>
        {tab === 'report' && (
          <button onClick={exportCSV} style={btnPrimary}><Download size={16} /> Exporter CSV</button>
        )}
      </div>

      {/* Onglets */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem' }}>
        {[['report','📊 Rapport mensuel'],['alerts','🔔 Alertes intelligentes']].map(([val, label]) => (
          <button key={val} onClick={() => setTab(val)}
            style={{ padding:'0.6rem 1.25rem', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:'600', fontSize:'0.9rem',
              background: tab === val ? '#1e293b' : 'white',
              color:      tab === val ? 'white'   : '#6b7280',
              boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            {label}
          </button>
        ))}
      </div>

      {/* ===== RAPPORT MENSUEL ===== */}
      {tab === 'report' && (
        <div>
          {/* Sélecteur période */}
          <div style={{ background:'white', borderRadius:'10px', padding:'1rem 1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', marginBottom:'1.5rem', display:'flex', gap:'1rem', alignItems:'center' }}>
            <div>
              <label style={labelStyle}>Mois</label>
              <select style={{ ...inputStyle, width:'140px', marginBottom:0 }} value={month} onChange={e => setMonth(parseInt(e.target.value))}>
                {months.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Année</label>
              <input style={{ ...inputStyle, width:'100px', marginBottom:0 }} type="number" value={year} onChange={e => setYear(parseInt(e.target.value))} />
            </div>
          </div>

          {loadingReport ? (
            <p style={{ textAlign:'center', color:'#6b7280' }}>Chargement...</p>
          ) : report && (
            <>
              {/* KPIs */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
                {[
                  { label:'Total entrées',  value: report.total_income,  color:'#10b981' },
                  { label:'Total sorties',  value: report.total_expense, color:'#ef4444' },
                  { label:'Résultat net',   value: report.net,           color: report.net >= 0 ? '#3b82f6' : '#ef4444' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ background:'white', borderRadius:'10px', padding:'1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', borderLeft:`4px solid ${color}` }}>
                    <p style={{ color:'#6b7280', fontSize:'0.8rem', marginBottom:'0.25rem' }}>{label}</p>
                    <p style={{ fontSize:'1.4rem', fontWeight:'700', color }}>{fmt(value)}</p>
                  </div>
                ))}
              </div>

              {/* Graphiques */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1.5rem' }}>
                {/* Dépenses par catégorie */}
                <div style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <h3 style={{ fontWeight:'600', color:'#1e293b', marginBottom:'1rem' }}>Dépenses par catégorie</h3>
                  {report.by_category.filter(c => c.type === 'expense').length === 0
                    ? <p style={{ color:'#9ca3af' }}>Aucune dépense.</p>
                    : (
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie data={report.by_category.filter(c => c.type === 'expense')} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={75}
                            label={({ category, percent }) => `${category} ${(percent*100).toFixed(0)}%`}>
                            {report.by_category.filter(c => c.type === 'expense').map((item, i) => (
                              <Cell key={i} fill={item.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={v => fmt(v)} />
                        </PieChart>
                      </ResponsiveContainer>
                    )
                  }
                </div>

                {/* Entrées par catégorie */}
                <div style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <h3 style={{ fontWeight:'600', color:'#1e293b', marginBottom:'1rem' }}>Entrées par catégorie</h3>
                  {report.by_category.filter(c => c.type === 'income').length === 0
                    ? <p style={{ color:'#9ca3af' }}>Aucune entrée.</p>
                    : (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={report.by_category.filter(c => c.type === 'income')} layout="vertical">
                          <XAxis type="number" tick={{ fontSize:11 }} />
                          <YAxis type="category" dataKey="category" tick={{ fontSize:11 }} width={90} />
                          <Tooltip formatter={v => fmt(v)} />
                          <Bar dataKey="total" radius={[0,4,4,0]}>
                            {report.by_category.filter(c => c.type === 'income').map((item, i) => (
                              <Cell key={i} fill={item.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    )
                  }
                </div>
              </div>

              {/* Tableau transactions */}
              <div style={{ background:'white', borderRadius:'12px', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', overflow:'hidden' }}>
                <div style={{ padding:'1rem 1.5rem', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h3 style={{ fontWeight:'600', color:'#1e293b' }}>
                    Détail des transactions — {months[month-1]} {year}
                  </h3>
                  <span style={{ fontSize:'0.8rem', color:'#6b7280' }}>{report.transactions.length} transaction(s)</span>
                </div>
                {report.transactions.length === 0
                  ? <p style={{ padding:'2rem', textAlign:'center', color:'#9ca3af' }}>Aucune transaction ce mois.</p>
                  : (
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse' }}>
                        <thead style={{ background:'#f8fafc' }}>
                          <tr>
                            {['Date','Type','Catégorie','Description','Référence','Montant'].map(h => (
                              <th key={h} style={{ textAlign:'left', padding:'0.75rem 1rem', color:'#6b7280', fontSize:'0.8rem', fontWeight:'600', borderBottom:'1px solid #e2e8f0' }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {report.transactions.map(t => (
                            <tr key={t.id} style={{ borderBottom:'1px solid #f1f5f9' }}
                              onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                              onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                              <td style={td}>{t.date}</td>
                              <td style={td}>
                                <span style={{ padding:'0.2rem 0.5rem', borderRadius:'999px', fontSize:'0.75rem', fontWeight:'600',
                                  background: t.type === 'income' ? '#d1fae5' : '#fee2e2',
                                  color:      t.type === 'income' ? '#059669' : '#dc2626' }}>
                                  {t.type === 'income' ? 'Entrée' : 'Sortie'}
                                </span>
                              </td>
                              <td style={td}>{t.category}</td>
                              <td style={td}>{t.description}</td>
                              <td style={{ ...td, color:'#9ca3af', fontSize:'0.8rem' }}>{t.reference}</td>
                              <td style={{ ...td, fontWeight:'700', color: t.type === 'income' ? '#10b981' : '#ef4444' }}>
                                {t.type === 'income' ? '+' : '−'}{fmt(t.amount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                }
              </div>
            </>
          )}
        </div>
      )}

      {/* ===== ALERTES ===== */}
      {tab === 'alerts' && (
        <div>
          {loadingAlerts ? (
            <p style={{ textAlign:'center', color:'#6b7280' }}>Analyse en cours...</p>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {(alertsData?.alerts || []).map((alert, i) => (
                <div key={i} style={{
                  background: alertColors[alert.type] || '#f8fafc',
                  border:     `1px solid ${alertBorder[alert.type] || '#e2e8f0'}`,
                  borderRadius:'10px', padding:'1rem 1.25rem',
                  display:'flex', gap:'0.75rem', alignItems:'flex-start'
                }}>
                  <span style={{ fontSize:'1.3rem', lineHeight:1 }}>{alert.icon}</span>
                  <div>
                    <p style={{ fontWeight:'700', color: alertText[alert.type] || '#1e293b', marginBottom:'0.2rem' }}>{alert.title}</p>
                    <p style={{ color:'#374151', fontSize:'0.875rem', lineHeight:1.5 }}>{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const btnPrimary = { display:'flex', alignItems:'center', gap:'0.4rem', padding:'0.6rem 1.1rem', background:'#3b82f6', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'600', fontSize:'0.9rem' };
const inputStyle = { width:'100%', padding:'0.65rem 0.75rem', border:'1px solid #e2e8f0', borderRadius:'8px', fontSize:'0.9rem', marginBottom:'0.75rem', boxSizing:'border-box' };
const labelStyle = { display:'block', fontSize:'0.8rem', fontWeight:'600', color:'#374151', marginBottom:'0.25rem' };
const td         = { padding:'0.75rem 1rem', fontSize:'0.875rem', color:'#374151' };