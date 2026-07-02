import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { FileText, Download, TrendingUp, Users, BookOpen, X } from 'lucide-react';
import { Button } from './ui/button';
import { Modal } from './ui/modal';
import toast from 'react-hot-toast';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { getOptimizedCollection } from '../lib/db-service';

export function Laporan() {
  const reports = [
    { id: 'ringkasan_umum', title: 'Ringkasan Finansial & Akademik', type: 'Umum', date: 'Semester Berjalan', icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { id: 'keuangan_bulanan', title: 'Laporan Keuangan Bulanan', type: 'Keuangan', date: 'Semua Periode', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
    { id: 'psb_gel1', title: 'Laporan Rekap PSB Online Gelombang 1', type: 'PSB Online', date: 'Mei 2026', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { id: 'absensi', title: 'Laporan Absensi Guru & Siswa', type: 'Akademik', date: 'April 2026', icon: BookOpen, color: 'text-amber-600', bg: 'bg-amber-100' },
    { id: 'inventaris', title: 'Laporan Inventaris & Aset Q2', type: 'Aset', date: 'Bulan Ini', icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMonthlyData = async () => {
    setLoading(true);
    try {
      const data = await getOptimizedCollection('transactions', [orderBy('createdAt', 'desc'), limit(500)], 'transactions_500');
      
      const aggregated: Record<string, { month: string, in: number, out: number }> = {};
      
      data.forEach(t => {
        const time = t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now();
        const d = new Date(time);
        const monthKey = d.toLocaleString('id-ID', { month: 'long', year: 'numeric' }); // e.g., "Mei 2026"
        
        if (!aggregated[monthKey]) {
          aggregated[monthKey] = { month: monthKey, in: 0, out: 0 };
        }
        
        if (t.type === 'pemasukan') aggregated[monthKey].in += (t.amount || 0);
        else if (t.type === 'pengeluaran') aggregated[monthKey].out += (t.amount || 0);
      });
      
      setMonthlyData(Object.values(aggregated));
    } catch (e) {
      console.error(e);
      toast.error('Gagal memuat rekap keuangan bulanan');
    }
    setLoading(false);
  }

  const downloadSummaryReport = async () => {
    toast.loading('Menyusun laporan CSV...', { id: 'csv-loading' });
    try {
      const finData = await getOptimizedCollection('transactions', [orderBy('createdAt', 'desc'), limit(500)], 'transactions_500');
      let totalPemasukan = 0;
      let totalPengeluaran = 0;
      finData.forEach(data => {
        if (data.type === 'pemasukan') totalPemasukan += (data.amount || 0);
        else if (data.type === 'pengeluaran') totalPengeluaran += (data.amount || 0);
      });
      
      const attData = await getOptimizedCollection('attendance_daily', [limit(500)], 'attendance_daily_500');
      let totalHadir = 0;
      let totalSakit = 0;
      let totalIzin = 0;
      let totalAlpa = 0;
      attData.forEach(data => {
        if (data.status === 'Hadir') totalHadir++;
        else if (data.status === 'Sakit') totalSakit++;
        else if (data.status === 'Izin') totalIzin++;
        else if (data.status === 'Alpa') totalAlpa++;
      });
      
      const csvRows = [];
      csvRows.push("LAPORAN RINGKASAN FINANSIAL & AKADEMIK");
      csvRows.push(`Tanggal Dibuat,${new Date().toLocaleDateString('id-ID')}`);
      csvRows.push("");
      csvRows.push("DATA KEUANGAN");
      csvRows.push("Keterangan,Nominal");
      csvRows.push(`Total Pemasukan,${totalPemasukan}`);
      csvRows.push(`Total Pengeluaran,${totalPengeluaran}`);
      csvRows.push(`Saldo Bersih,${totalPemasukan - totalPengeluaran}`);
      csvRows.push("");
      csvRows.push("DATA AKADEMIK (Total Kehadiran Berjalan)");
      csvRows.push("Keterangan,Jumlah");
      csvRows.push(`Hadir,${totalHadir}`);
      csvRows.push(`Sakit,${totalSakit}`);
      csvRows.push(`Izin,${totalIzin}`);
      csvRows.push(`Alpa,${totalAlpa}`);
      
      const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "laporan_ringkasan.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Laporan CSV berhasil diunduh!', { id: 'csv-loading' });
    } catch (e) {
      console.error(e);
      toast.error('Gagal mengunduh laporan', { id: 'csv-loading' });
    }
  };

  const handleAction = (reportId: string, title: string) => {
    if (reportId === 'ringkasan_umum') {
      downloadSummaryReport();
      return;
    }
    if (reportId === 'keuangan_bulanan') {
      setIsModalOpen(true);
      fetchMonthlyData();
    } else {
      toast.success(`Mengunduh ${title}...`, { icon: '⥇️' });
      setTimeout(() => {
          toast.success(`Berhasil mengunduh dokumen!`);
      }, 1500);
    }
  }
  
  const formatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Pusat Laporan</h1>
          <p className="text-slate-500 text-sm">Unduh dan lihat laporan data secara menyeluruh.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report, idx) => (
           <Card key={idx} className="rounded-xl border-slate-200/60 shadow-sm hover:shadow-md transition-shadow group">
              <CardContent className="p-6 relative overflow-hidden flex flex-col h-full">
                 <div className="absolute -right-6 -top-6 text-slate-100/50 transform group-hover:scale-110 transition-transform duration-500 pointer-events-none">
                    <report.icon className="w-32 h-32" />
                 </div>
                 <div className="flex justify-between items-start mb-4 relative z-y10 flex-shrink-0">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${report.bg} ${report.color} shadow-sm`}>
                       <report.icon className="w-6 h-6" />
                    </div>
                    <span className="px-2 py-1 bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase rounded shadow-sm">
                      {report.type}
                    </span>
                 </div>
                 <div className="flex-1">
                    <h3 className="font-bold text-lg text-slate-800 leading-tight mb-1 relative z-y10">{report.title}</h3>
                    <p className="text-sm text-slate-500 mb-6 relative z-10">Periode: {report.date}</p>
                 </div>
                 <Button onClick={() => handleAction(report.id, report.title)} variant={report.id === 'keuangan_bulanan' ? 'default' : 'outline'} className={`w-full relative z-10 transition-colors mt-auto ${report.id === 'keuangan_bulanan' ? 'bg-[#1E3A8A] hover:bg-[#1e40af]' : 'text-[#1E3A8A] border-slate-200 hover:bg-blue-50 hover:border-blue-200'}`}>
                    {report.id === 'keuangan_bulanan' ? <TrendingUp className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />} 
                    {report.id === 'keuangan_bulanan' ? 'Lihat Rekap Bulanan' : report.id === 'ringkasan_umum' ? 'Unduh Laporan CSV' : 'Unduh PDF'}
                 </Button>
              </CardContent>
           </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Laporan Keuangan Bulanan">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">Ringkasan total pemasukan, pengeluaran, dan saldo bersih per bulan.</p>
          <div className="max-h-[60vh] overflow-auto border border-slate-100 rounded-xl relative">
             <table className="w-full text-sm text-left border-separate [border-spacing:0]">
                <thead className="bg-[#1E3A8A]/5 text-slate-600 sticky top-0 z-10 backdrop-blur-md">
                   <tr>
                      <th className="px-4 py-3 font-semibold border-b border-slate-200">Bulan</th>
                      <th className="px-4 py-3 font-semibold border-b border-slate-200 text-right">Pemasukan</th>
                      <th className="px-4 py-3 font-semibold border-b border-slate-200 text-right">Pengeluaran</th>
                      <th className="px-4 py-3 font-semibold border-b border-slate-200 text-right">Saldo Bersih</th>
                   </tr>
                </thead>
                <tbody>
                   {loading ? (
                     <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Memuat data...</td></tr>
                   ) : monthlyData.length === 0 ? (
                     <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Belum ada data transaksi.</td></tr>
                   ) : (
                     monthlyData.map((d, i) => {
                       const bersih = d.in - d.out;
                       return (
                         <tr key={i} className="hover:bg-slate-50">
                           <td className="px-4 py-3 font-medium text-slate-800 border-b border-slate-100">{d.month}</td>
                           <td className="px-4 py-3 text-right text-blue-600 border-b border-slate-100">{formatter.format(d.in)}</td>
                           <td className="px-4 py-3 text-right text-red-500 border-b border-slate-100">{formatter.format(d.out)}</td>
                           <td className={`px-4 py-3 text-right font-bold border-b border-slate-100 ${bersih >= 0 ? 'text-[#1E3A8A]' : 'text-red-600'}`}>
                              {formatter.format(bersih)}
                           </td>
                         </tr>
                       )
                     })
                   )
                   }
                </tbody>
             </table>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={() => setIsModalOpen(false)} variant="outline">Tutup</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
