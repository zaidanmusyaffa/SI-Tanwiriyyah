import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth-context';
import { DensityProvider } from './lib/density-context';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Siswa } from './components/Siswa';
import { Keuangan } from './components/Keuangan';
import { PSB } from './components/PSB';
import { Administrasi } from './components/Administrasi';
import { Alumni } from './components/Alumni';
import { UnitPendidikan } from './components/UnitPendidikan';
import { Staff } from './components/Staff';
import { Akademik } from './components/Akademik';
import { Aset } from './components/Aset';
import { Laporan } from './components/Laporan';
import { Settings } from './components/Settings';
import { Pengumuman } from './components/Pengumuman';
import { LoadingScreen } from './components/LoadingScreen';
import { ActivityLog } from './components/ActivityLog';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function MainRoutes() {
  const { user, loading } = useAuth();
  
  if (loading) {
     return <LoadingScreen />;
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="siswa" element={<Siswa />} />
        <Route path="staff" element={<Staff />} />
        <Route path="keuangan" element={<Keuangan />} />
        <Route path="psb" element={<PSB />} />
        <Route path="administrasi" element={<Administrasi />} />
        <Route path="alumni" element={<Alumni />} />
        <Route path="unit-pendidikan" element={<UnitPendidikan />} />
        <Route path="pengumuman" element={<Pengumuman />} />
        <Route path="akademik" element={<Akademik />} />
        <Route path="aset" element={<Aset />} />
        <Route path="laporan" element={<Laporan />} />
        <Route path="activity-log" element={<ActivityLog />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <DensityProvider>
        <AuthProvider>
          <MainRoutes />
        </AuthProvider>
      </DensityProvider>
    </BrowserRouter>
  );
}
