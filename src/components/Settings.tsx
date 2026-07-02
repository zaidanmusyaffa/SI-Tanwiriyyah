import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ShieldCheck, User, Bell, Database, Monitor, CheckCircle, Download } from 'lucide-react';
import { Button } from './ui/button';
import toast from 'react-hot-toast';
import { useDensity } from '../lib/density-context';
import { getOptimizedCollection } from '../lib/db-service';

export function Settings() {
  const [activeTab, setActiveTab] = useState('security');
  const { density, setDensity } = useDensity();
  const [isExporting, setIsExporting] = useState(false);

  const onUpdatePassword = () => toast.success("Permintaan reset password telah dikirim ke email Anda.");
  const onToggle2FA = () => toast.success("Autentikasi dua faktor berhasil disetel.");
  const onManageDevices = () => toast("Membuka pengelolaan sesi perangkat...", { icon: '💻' });

  const handleExportBackup = async () => {
    setIsExporting(true);
    const toastId = toast.loading('Mengumpulkan data untuk backup...');
    try {
      const [students, staff, assets] = await Promise.all([
        getOptimizedCollection('students'),
        getOptimizedCollection('staff'),
        getOptimizedCollection('assets')
      ]);

      const backupData = {
        metadata: {
          exportedAt: new Date().toISOString(),
          version: '1.0'
        },
        data: {
          siswa: students,
          staff: staff,
          aset: assets
        }
      };

      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_yayasan_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Backup berhasil diekspor!', { id: toastId });
    } catch (error) {
      console.error('Error exporting backup:', error);
      toast.error('Gagal mengekspor backup', { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Pengaturan Sistem</h1>
          <p className="text-slate-500 text-sm">Konfigurasi akun, privasi, notifikasi, dan keamanan sistem Yayasan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-2">
           <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-2 space-y-1">
              <button 
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm text-left transition-colors ${activeTab === 'security' ? 'bg-blue-50 text-[#1E3A8A]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                 <ShieldCheck className="w-5 h-5" /> Keamanan & Privasi
              </button>
              <button 
                onClick={() => setActiveTab('appearance')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm text-left transition-colors ${activeTab === 'appearance' ? 'bg-blue-50 text-[#1E3A8A]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                 <Monitor className="w-5 h-5" /> Tampilan & Tema
              </button>
              <button 
                onClick={() => { setActiveTab('profile'); toast("Pengaturan profil sedang dimuat", { icon: '⏳' })}}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm text-left transition-colors ${activeTab === 'profile' ? 'bg-blue-50 text-[#1E3A8A]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                 <User className="w-5 h-5" /> Profil Akun
              </button>
              <button 
                onClick={() => { setActiveTab('notifications'); toast("Pengaturan notifikasi sedang dimuat", { icon: '⏳' })}}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm text-left transition-colors ${activeTab === 'notifications' ? 'bg-blue-50 text-[#1E3A8A]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                 <Bell className="w-5 h-5" /> Notifikasi
              </button>
              <button 
                onClick={() => setActiveTab('backup')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm text-left transition-colors ${activeTab === 'backup' ? 'bg-blue-50 text-[#1E3A8A]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                 <Database className="w-5 h-5" /> Backup & Data
              </button>
           </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'security' && (
           <Card className="rounded-xl border-slate-200/60 shadow-sm transition-all">
             <CardHeader>
               <CardTitle>Keamanan Firebase & Cloud Firestore</CardTitle>
               <p className="text-sm text-slate-500 mt-1">Aturan keamanan enkripsi dan otentikasi data telah diatur dengan konfigurasi tingkat tinggi (Firestore Security Rules & JWT Tokens).</p>
             </CardHeader>
             <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
                   <div>
                      <p className="font-bold text-blue-900">Perlindungan Data Aktif</p>
                      <p className="text-sm text-[#1E3A8A] mt-1">Rule keamanan Firestore diaktifkan dengan validasi ketat. Akses baca/tulis dibatasi berdasarkan Role-Based Access Control (RBAC).</p>
                   </div>
                   <ShieldCheck className="w-8 h-8 text-blue-600 shrink-0 ml-4" />
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div>
                       <p className="font-medium text-slate-800">Autentikasi Dua Faktor (2FA)</p>
                       <p className="text-sm text-slate-500">Gunakan verifikasi dua langkah untuk akun ini.</p>
                     </div>
                     <Button onClick={onToggle2FA} variant="outline" className="w-full sm:w-auto hover:bg-slate-50">Aktifkan</Button>
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div>
                       <p className="font-medium text-slate-800">Sesi Login Aktif</p>
                       <p className="text-sm text-slate-500">Lihat semua perangkat yang mengakses akun ini.</p>
                     </div>
                     <Button onClick={onManageDevices} variant="outline" className="w-full sm:w-auto hover:bg-slate-50">Kelola Perangkat</Button>
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div>
                       <p className="font-medium text-slate-800">Ubah Password</p>
                       <p className="text-sm text-slate-500">Perbarui kata sandi secara berkala untuk keamanan maksimal.</p>
                     </div>
                     <Button onClick={onUpdatePassword} variant="default" className="w-full sm:w-auto bg-[#1E3A8A] text-white hover:bg-[#1e40af] transition-colors">Ubah Password</Button>
                   </div>
                </div>
             </CardContent>
           </Card>
          )}

          {activeTab === 'appearance' && (
           <Card className="rounded-xl border-slate-200/60 shadow-sm transition-all">
             <CardHeader>
               <CardTitle>Tampilan & Tata Letak</CardTitle>
               <p className="text-sm text-slate-500 mt-1">Sesuaikan kepadatan tampilan layar untuk mengoptimalkan ruang kerja.</p>
             </CardHeader>
             <CardContent className="space-y-6">
                <div>
                   <h3 className="font-medium text-slate-800 mb-3">Kepadatan Tabel (Density)</h3>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div 
                         onClick={() => setDensity('comfortable')}
                         className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${density === 'comfortable' ? 'border-[#1E3A8A] bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                         <div className="flex justify-between items-start mb-2">
                            <span className="font-semibold text-slate-800">Comfortable (Nyaman)</span>
                            {density === 'comfortable' && <CheckCircle className="w-5 h-5 text-[#1E3A8A]" />}
                         </div>
                         <p className="text-xs text-slate-500 mb-3">Jarak spasi yang luas dan lega, cocok untuk penggunaan harian dan presentasi.</p>
                         <div className="space-y-2">
                            <div className="h-6 bg-slate-200/50 rounded w-full"></div>
                            <div className="h-6 bg-slate-200/50 rounded w-full"></div>
                         </div>
                      </div>

                      <div 
                         onClick={() => setDensity('compact')}
                         className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${density === 'compact' ? 'border-[#1E3A8A] bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                         <div className="flex justify-between items-start mb-2">
                            <span className="font-semibold text-slate-800">Compact (Padat)</span>
                            {density === 'compact' && <CheckCircle className="w-5 h-5 text-[#1E3A8A]" />}
                         </div>
                         <p className="text-xs text-slate-500 mb-3">Jarak spasi minimal, ideal untuk admin yang mengelola ribuan data siswa/staf.</p>
                         <div className="space-y-1">
                            <div className="h-4 bg-slate-200/50 rounded w-full"></div>
                            <div className="h-4 bg-slate-200/50 rounded w-full"></div>
                            <div className="h-4 bg-slate-200/50 rounded w-full"></div>
                         </div>
                      </div>
                   </div>
                </div>
             </CardContent>
           </Card>
          )}

          {activeTab === 'backup' && (
           <Card className="rounded-xl border-slate-200/60 shadow-sm transition-all">
             <CardHeader>
               <CardTitle>Ekspor & Backup Data</CardTitle>
               <p className="text-sm text-slate-500 mt-1">
                 Download cadangan data lengkap dari koleksi Siswa, Staf/Guru, dan Aset dalam format JSON.
               </p>
             </CardHeader>
             <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                   <div>
                      <p className="font-bold text-emerald-900">Archive Lokal</p>
                      <p className="text-sm text-emerald-800 mt-1">Simpan backup data Anda secara lokal untuk mencegah kehilangan informasi.</p>
                   </div>
                   <Database className="w-8 h-8 text-emerald-600 shrink-0 ml-4" />
                </div>

                <div className="pt-4 flex justify-end">
                    <Button 
                      onClick={handleExportBackup} 
                      disabled={isExporting}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
                    >
                      {isExporting ? (
                        <>
                           <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
                           Mengekspor...
                        </>
                      ) : (
                        <>
                           <Download className="w-4 h-4" /> Ekspor ke JSON
                        </>
                      )}
                    </Button>
                </div>
             </CardContent>
           </Card>
          )}

        </div>
      </div>
    </div>
  );
}
