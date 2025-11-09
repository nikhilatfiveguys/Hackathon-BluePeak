import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { ProposalPage } from './pages/ProposalPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { FloatingChatWidget } from './components/chat/FloatingChatWidget';
import { auth } from './services/auth';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return auth.isAuthenticated() ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
              <FloatingChatWidget />
            </PrivateRoute>
          }
        />
        <Route
          path="/discovery"
          element={
            <PrivateRoute>
              <DiscoveryPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/proposal"
          element={
            <PrivateRoute>
              <ProposalPage />
              <FloatingChatWidget />
            </PrivateRoute>
          }
        />
        <Route
          path="/checklist"
          element={
            <PrivateRoute>
              <ChecklistPage />
              <FloatingChatWidget />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
