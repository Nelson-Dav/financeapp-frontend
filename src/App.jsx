import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage       from './pages/auth/LoginPage';
import RegisterPage    from './pages/auth/RegisterPage';
import Layout          from './components/Layout';
import DashboardPage   from './pages/dashboard/DashboardPage';
import TransactionsPage from './pages/transactions/TransactionsPage';
import BudgetsPage     from './pages/budgets/BudgetsPage';
import DebtsPage       from './pages/budgets/DebtsPage';
import CategoriesPage from './pages/transactions/CategoriesPage';
import ReportsPage from './pages/reports/ReportsPage';



function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', fontSize:'1.2rem', color:'#6b7280' }}>
      Chargement...
    </div>
  );
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/*" element={
        <PrivateRoute>
          <Layout>
            <Routes>
              <Route path="/"             element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/budgets"      element={<BudgetsPage />} />
              <Route path="/debts"        element={<DebtsPage />} />
              <Route path="/budgets" element={<BudgetsPage />} />
              <Route path="/debts"   element={<DebtsPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/reports" element={<ReportsPage />} />


            </Routes>
          </Layout>
        </PrivateRoute>
      } />
    </Routes>
  );
}