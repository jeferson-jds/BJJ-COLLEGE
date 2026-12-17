import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { BottomNavigation } from './components/BottomNavigation';
import { Footer } from './components/Footer';
import { AdminRoute, AlunoRoute, AuthenticatedRoute } from './components/ProtectedRoute';
import { SplashScreen } from './components/SplashScreen';
import { FuturisticWatermark } from './components/FuturisticWatermark';
import { useAuth } from './hooks/useAuth';

// Pages
import { Login } from './pages/Login';
import { PrimeiroAcesso } from './pages/PrimeiroAcesso';
import { RecuperarSenha } from './pages/RecuperarSenha';
import { ResetPassword } from './pages/ResetPassword';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminAlunosList } from './pages/AdminAlunosList';
import { AdminAlunoNovo } from './pages/AdminAlunoNovo';
import { AdminAlunoDetalhes } from './pages/AdminAlunoDetalhes';
import { AdminPagamentos } from './pages/AdminPagamentos';
import { AdminAvisos } from './pages/AdminAvisos';
import { AdminConfiguracoes } from './pages/AdminConfiguracoes';
import { AlunoDashboard } from './pages/AlunoDashboard';
import { AlunoPerfil } from './pages/AlunoPerfil';
import { AlunoApostila } from './pages/AlunoApostila';
import { MontanhaGraduacao } from './pages/MontanhaGraduacao';
import { HistoriaGaleria } from './pages/HistoriaGaleria';

const RootRedirect: React.FC = () => {
  const { user, isAdmin, isLoading, isPasswordRecovery } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={isAdmin ? '/admin' : '/aluno'} replace />;
};

const AppContent: React.FC = () => {
  const { user, profile, alunoData, isAdmin, isLoading, isPasswordRecovery } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPasswordRecovery && location.pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  if (isLoading) {
    return <SplashScreen />;
  }

  const showChrome = Boolean(user) && !isPasswordRecovery && location.pathname !== '/reset-password';

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-neutral-100 selection:bg-red-600 selection:text-white font-sans relative overflow-x-hidden">
      {/* Marca D'Água Futurista Dark Mode - Família Gorillaz */}
      <FuturisticWatermark />

      {/* Cabeçalho */}
      {showChrome && (
        <div className="relative z-20">
          <AppHeader
            userName={profile?.nome_completo || user?.nome_completo}
            userFaixa={alunoData?.faixa_atual}
            isAdmin={isAdmin}
          />
        </div>
      )}

      {/* Conteúdo Principal com Container Amplo */}
      <main className="flex-1 relative z-10 w-full">
        <Routes>
          {/* Redirecionamento Inicial */}
          <Route path="/" element={<RootRedirect />} />

          {/* Rotas Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/primeiro-acesso" element={<PrimeiroAcesso />} />
          <Route path="/recuperar-senha" element={<RecuperarSenha />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Rotas Protegidas do Prof. Rogério (Admin) */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/alunos" element={<AdminAlunosList />} />
            <Route path="/admin/alunos/novo" element={<AdminAlunoNovo />} />
            <Route path="/admin/alunos/:id" element={<AdminAlunoDetalhes />} />
            <Route path="/admin/pagamentos" element={<AdminPagamentos />} />
            <Route path="/admin/avisos" element={<AdminAvisos />} />
            <Route path="/admin/configuracoes" element={<AdminConfiguracoes />} />
          </Route>

          {/* Rotas Protegidas do Aluno */}
          <Route element={<AlunoRoute />}>
            <Route path="/aluno" element={<AlunoDashboard />} />
            <Route path="/aluno/perfil" element={<AlunoPerfil />} />
          </Route>

          {/* Rotas Compartilhadas (Aluno & Professor): Montanha, Apostila & História */}
          <Route element={<AuthenticatedRoute />}>
            <Route path="/montanha" element={<MontanhaGraduacao />} />
            <Route path="/admin/montanha" element={<MontanhaGraduacao />} />
            <Route path="/aluno/montanha" element={<MontanhaGraduacao />} />
            <Route path="/aluno/apostila" element={<AlunoApostila />} />
            <Route path="/historia" element={<HistoriaGaleria />} />
            <Route path="/aluno/historia" element={<HistoriaGaleria />} />
            <Route path="/admin/historia" element={<HistoriaGaleria />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Rodapé Institucional Oficial */}
      <Footer />

      {/* Barra de Navegação Mobile */}
      {showChrome && (
        <div className="relative z-30">
          <BottomNavigation />
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
