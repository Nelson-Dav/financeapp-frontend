import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [form, setForm] = useState({ 
    username: '', 
    email: '', 
    company_name: '',
    password: '', 
    password2: '' 
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); 
    
    // Validation côté client
    if (form.password !== form.password2) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      // On envoie form, mais vous pouvez exclure password2 si votre API ne le demande pas
      await register(form);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      setError(
        data 
          ? Object.values(data).flat().join(' ') 
          : 'Une erreur inattendue est survenue lors de la création du compte.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>FinanceApp</h1>
          <h2 style={styles.subtitle}>Créer un compte</h2>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <input 
              style={styles.input} 
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Nom d'utilisateur" 
              required 
            />
          </div>

          <div style={styles.inputGroup}>
            <input 
              style={styles.input} 
              type="email" 
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Adresse email" 
              required 
            />
          </div>

          <div style={styles.inputGroup}>
            <input 
              style={styles.input} 
              name="company_name"
              value={form.company_name}
              onChange={handleChange}
              placeholder="Nom de l'entreprise (optionnel)" 
            />
          </div>

          <div style={styles.inputGroup}>
            <input 
              style={styles.input} 
              type="password" 
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Mot de passe" 
              required 
              minLength={6}
            />
          </div>

          <div style={styles.inputGroup}>
            <input 
              style={styles.input} 
              type="password" 
              name="password2"
              value={form.password2}
              onChange={handleChange}
              placeholder="Confirmer le mot de passe" 
              required 
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Création en cours...' : 'Créer mon compte'}
          </button>
        </form>

        <p style={styles.footerText}>
          Déjà un compte ?{' '}
          <Link to="/login" style={styles.link}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { 
    minHeight: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    background: '#f3f4f6',
    padding: '1rem'
  },
  card: { 
    background: 'white', 
    padding: '2.5rem 2rem', 
    borderRadius: '12px', 
    width: '100%', 
    maxWidth: '420px', 
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' 
  },
  header: {
    marginBottom: '2rem'
  },
  title: { 
    textAlign: 'center', 
    fontSize: '2rem', 
    margin: '0 0 0.5rem 0', 
    color: '#1d4ed8',
    fontWeight: '700',
    letterSpacing: '-0.025em'
  },
  subtitle: { 
    textAlign: 'center', 
    color: '#6b7280', 
    margin: 0,
    fontSize: '1rem',
    fontWeight: '400'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  inputGroup: {
    width: '100%'
  },
  input: { 
    width: '100%', 
    padding: '0.875rem 1rem', 
    border: '1px solid #d1d5db', 
    borderRadius: '8px', 
    fontSize: '0.95rem', 
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.2s',
    backgroundColor: '#f9fafb'
  },
  button: { 
    width: '100%', 
    padding: '0.875rem', 
    background: '#1d4ed8', 
    color: 'white', 
    border: 'none', 
    borderRadius: '8px', 
    fontSize: '1rem', 
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '0.5rem',
    transition: 'background-color 0.2s'
  },
  error: { 
    background: '#fef2f2', 
    color: '#991b1b', 
    padding: '0.875rem', 
    borderRadius: '8px', 
    marginBottom: '1.5rem',
    fontSize: '0.9rem',
    border: '1px solid #fecaca',
    textAlign: 'center'
  },
  footerText: {
    textAlign: 'center', 
    marginTop: '2rem',
    color: '#4b5563',
    fontSize: '0.95rem'
  },
  link: {
    color: '#1d4ed8',
    textDecoration: 'none',
    fontWeight: '500'
  }
};