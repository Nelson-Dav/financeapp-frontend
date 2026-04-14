import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '../../api/reports';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, AlertCircle } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('fr-FR', { style:'currency', currency:'XOF', maximumFractionDigits:0 }).format(n);

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', borderLeft:`4px solid ${color}` }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <p style={{ color:'#6b7280', fontSize:'0.85rem', marginBottom:'0.5rem' }}>{title}</p>
          <p style={{ fontSize:'1.5rem', fontWeight:'700', color:'#1e293b' }}>{fmt(value)}</p>
          {subtitle && <p style={{ color:'#9ca3af', fontSize:'0.75rem', marginTop:'0.25rem' }}>{subtitle}</p>}
        </div>
        <div style={{ background:`${color}20`, borderRadius:'10px', padding:'0.75rem' }}>
          <Icon size={22} color={color} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => reportsApi.getDashboard().then(r => r.data),
  });

  if (isLoading) return <div style={{ textAlign:'center', marginTop:'4rem', color:'#6b7280' }}>Chargement du tableau de bord...</div>;
  if (error)     return <div style={{ textAlign:'center', marginTop:'4rem', color:'#ef4444' }}>Erreur de chargement.</div>;

  return (
    <div>
      <h1 style={{ fontSize:'1.5rem', fontWeight:'700', color:'#1e293b', marginBottom:'0.25rem' }}>Tableau de bord</h1>
      <p style={{ color:'#6b7280', marginBottom:'2rem' }}>Vue d'ensemble de votre situation financière</p>

      {/* Cartes KPI */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'1rem', marginBottom:'2rem' }}>
        <StatCard title="Solde global"       value={data.global_balance}  icon={Wallet}       color="#3b82f6" subtitle="Toutes périodes confondues" />
        <StatCard title="Entrées du mois"    value={data.month_income}    icon={TrendingUp}   color="#10b981" subtitle="Ce mois-ci" />
        <StatCard title="Sorties du mois"    value={data.month_expense}   icon={TrendingDown} color="#ef4444" subtitle="Ce mois-ci" />
        <StatCard title="Dettes à payer"     value={data.debts_due}       icon={AlertCircle}  color="#f59e0b" subtitle="Non réglées" />
      </div>

      {/* Graphiques */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'2rem' }}>

        {/* Évolution 6 mois */}
        <div style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
          <h2 style={{ fontSize:'1rem', fontWeight:'600', marginBottom:'1rem', color:'#1e293b' }}>Évolution sur 6 mois</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.monthly_trend}>
              <XAxis dataKey="month" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="income"  name="Entrées" fill="#10b981" radius={[4,4,0,0]} />
              <Bar dataKey="expense" name="Sorties" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dépenses par catégorie */}
        <div style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
          <h2 style={{ fontSize:'1rem', fontWeight:'600', marginBottom:'1rem', color:'#1e293b' }}>Dépenses par catégorie</h2>
          {data.chart_by_category.length === 0
            ? <p style={{ color:'#9ca3af', textAlign:'center', marginTop:'4rem' }}>Aucune dépense ce mois</p>
            : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={data.chart_by_category} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                    {data.chart_by_category.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
            )
          }
        </div>
      </div>

      {/* Dernières transactions */}
      <div style={{ background:'white', borderRadius:'12px', padding:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
        <h2 style={{ fontSize:'1rem', fontWeight:'600', marginBottom:'1rem', color:'#1e293b' }}>Dernières transactions</h2>
        {data.recent_transactions.length === 0
          ? <p style={{ color:'#9ca3af' }}>Aucune transaction enregistrée.</p>
          : (
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ borderBottom:'2px solid #f1f5f9' }}>
                  {['Date','Description','Catégorie','Montant'].map(h => (
                    <th key={h} style={{ textAlign:'left', padding:'0.5rem', color:'#6b7280', fontSize:'0.8rem', fontWeight:'600' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recent_transactions.map(t => (
                  <tr key={t.id} style={{ borderBottom:'1px solid #f8fafc' }}>
                    <td style={{ padding:'0.75rem 0.5rem', fontSize:'0.85rem', color:'#6b7280' }}>{t.date}</td>
                    <td style={{ padding:'0.75rem 0.5rem', fontSize:'0.85rem' }}>{t.description || '—'}</td>
                    <td style={{ padding:'0.75rem 0.5rem' }}>
                      <span style={{ background:`${t.color}20`, color:t.color, padding:'0.2rem 0.6rem', borderRadius:'999px', fontSize:'0.75rem', fontWeight:'500' }}>
                        {t.category}
                      </span>
                    </td>
                    <td style={{ padding:'0.75rem 0.5rem', fontWeight:'600', color: t.type==='income' ? '#10b981' : '#ef4444' }}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>
    </div>
  );
}