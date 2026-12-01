import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DisasterProvider, useDisaster } from './context/DisasterContext';
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DisasterMonitoringPage from './pages/DisasterMonitoringPage';
import PredictionPage from './pages/PredictionPage';
import ExplainableAIPage from './pages/ExplainableAIPage';
import ResourceAllocationPage from './pages/ResourceAllocationPage';
import EmergencyTeamsPage from './pages/EmergencyTeamsPage';
import ReportsPage from './pages/ReportsPage';
import AlertsPage from './pages/AlertsPage';

// Protected Layout
const MainLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const { isLiveTelemetry } = useDisaster();
  const location = useLocation();

  if (!isAuthenticated && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased">
      <Sidebar
        isOpen={isSidebarOpen}
        closeSidebar={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col lg:pl-72 transition-all duration-300">
        <Navbar
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="py-4 px-6 border-t border-slate-200/80 bg-white/70 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 max-w-7xl w-full mx-auto">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">AEGIS-AI</span>
            <span>• Disaster Severity & Dynamic Resource Management System</span>
          </div>
          <div className="flex items-center gap-3">
            <span>Model: TreeSHAP / RF-Hydro-v2.4</span>
            <span>•</span>
            <span className={`font-mono font-medium ${isLiveTelemetry ? 'text-emerald-600' : 'text-amber-500'}`}>
              ● {isLiveTelemetry ? 'Telemetry Stream Online' : 'Standby / Local Cache'}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <DisasterProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <MainLayout>
                <DashboardPage />
              </MainLayout>
            }
          />
          <Route
            path="/monitoring"
            element={
              <MainLayout>
                <DisasterMonitoringPage />
              </MainLayout>
            }
          />
          <Route
            path="/predict"
            element={
              <MainLayout>
                <PredictionPage />
              </MainLayout>
            }
          />
          <Route
            path="/xai"
            element={
              <MainLayout>
                <ExplainableAIPage />
              </MainLayout>
            }
          />
          <Route
            path="/resources"
            element={
              <MainLayout>
                <ResourceAllocationPage />
              </MainLayout>
            }
          />
          <Route
            path="/teams"
            element={
              <MainLayout>
                <EmergencyTeamsPage />
              </MainLayout>
            }
          />
          <Route
            path="/reports"
            element={
              <MainLayout>
                <ReportsPage />
              </MainLayout>
            }
          />
          <Route
            path="/alerts"
            element={
              <MainLayout>
                <AlertsPage />
              </MainLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DisasterProvider>
    </AuthProvider>
  );
}

export default App;

