import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { db } from '../lib/firebase';
import { collection, getDocs, addDoc, serverTimestamp, query, orderBy, limit, where } from 'firebase/firestore';
import { Search, Plus, TrendingUp, TrendingDown, Wallet, Filter, Download } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import toast from 'react-hot-toast';
import { useDensity } from '../lib/density-context';
import { logActivity } from '../lib/activity';

export function Keuangan() {
  const { userData } = useAuth();
  const { density } = useDensity();
  const isCompact = density === 'compact';
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [typeToggle, setTypeToggle] = useState<'pemasukan' | 'pengeluaran'>('pemasukan');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [selectedTransactionForAudit, setSelectedTransactionForAudit] = useState<any>(null);
  const [categoryInput, setCategoryInput] = useState('');
  const [txDateInput, setTxDateInput] = useState(new Date().toISOString().split('T')[0]);
  const [amountInput, setAmountInput] = useState('');
  
  // Filters
  const [filterUnit, setFilterUnit] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      let data = await getOptimizedCollection('transactions', [orderBy('createdAt', 'desc'), limit(100)], 'transactions_100');
      setTransactions(data);
    } catch (error) {
      console.error("Error fetching transactions", error);
    }
    setLoading(false);
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const amt = Number(amountInput);
      if (amt < 0) {
        toast.error('Nominal transaksi tidak boleh negatif!');
        return;
      }
      if (!txDateInput) {
        toast.error('Tanggal transaksi harus diisi!');
        return;
      }
      const data = {
        type: typeToggle,
        unit: formData.get('unit'),
        amount: amt,
        category: categoryInput,
        description: formData.get('description'),
        bankName: formData.get('bankName') || '',
        bankAccount: formData.get('bankAccount') || '',
        createdBy: userData?.name || 'System',
        createdAt: new Date(txDateInput), // Saving as manual date
        timestamp: serverTimestamp() // Still keeping the actual server timestamp for audit trail
      };
      invalidateCache('transactions');
      await addDoc(collection(db, 'transactions'), data);
      await logActivity('Keuangan', 'Tambah Transaksi', `Mencatat ${typeToggle} sejumlah Rp ${amt.toLocaleString('id-ID')} untuk unit ${data.unit}`, userData?.name);
      setIsAddOpen(false);
      setCategoryInput('');
      setAmountInput('');
      setTxDateInput(new Date().toISOString().split('T')[0]);
      fetchTransactions();
      toast.success('Berhasil mencatat transaksi!');
      if (amt >= 10000000) {
        toast('Perhatian: Transaksi dengan nominal besar telah ditambahkan!', {
          icon: '⚠️',
          duration: 6000,
          style: {
            borderRadius: '10px',
            background: '#fff3cd',
            color: '#856404',
          },
        });
      }
    } catch (error) {
      console.error("Error adding transaction:", error);
      toast.error('Gagal mencatat transaksi.');
    }
  };

  let filteredTransactions = transactions;
  if (filterUnit) {
    filteredTransactions = filteredTransactions.filter(t => t.unit === filterUnit);
  }
  if (filterType) {
    filteredTransactions = filteredTransactions.filter(t => t.type === filterType);
  }
  if (filterStartDate) {
    const start = new Date(filterStartDate).getTime();
    filteredTransactions = filteredTransactions.filter(t => {
      const tTime = t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now();
      return tTime >= start;
    });
  }
  if (filterEndDate) {
    const end = new Date(filterEndDate);
    end.setHours(23, 59, 59, 999);
    const endT = end.getTime();
    filteredTransactions = filteredTransactions.filter(t => {
      const tTime = t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now();
      return tTime <= endT;
    });
  }


  const exportToCSV = () => {
    if (filteredTransactions.length === 0) {
      toast.error('Tidak ada data untuk diekspor');
      return;
    }
    const headers = ['Tanggal', 'Tipe', 'Unit', 'Kategori', 'Keterangan', 'Bank', 'Rekening', 'Nominal'];
    const csvRows = [headers.join(',')];
    filteredTransactions.forEach(t => {
      const date = new Date(t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now()).toLocaleDateString('id-ID');
      const row = [
        date,
        t.type,
        `"${t.unit || ''}"`,
        `"${t.category || ''}"`,
        `"${t.description || ''}"`,
        `"${t.bankName || ''}"`,
        `"${t.bankAccount || ''}"`,
        t.amount
      ];
      csvRows.push(row.join(','));
    });
    
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "laporan_keuangan.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalIn = filteredTransactions.filter(t => t.type === 'pemasukan').reduce((sum, t) => sum + t.amount, 0);
  const totalOut = filteredTransactions.filter(t => t.type === 'pengeluaran').reduce((sum, t) => sum + t.amount, 0);

  const formatter = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

  // Prepare chart data grouping by unit
  const chartData = useMemo(() => {
     let aggregated: Record<string, {name: string, Pemasukan: number, Pengeluaran: number}> = {};
     filteredTransactions.forEach(t => {
        const u = t.unit || 'Lainnya';
        if (!aggregated[u]) {
           aggregated[u] = { name: u, Pemasukan: 0, Pengeluaran: 0 };
        }
        if (t.type === 'pemasukan') aggregated[u].Pemasukan += t.amount;
        else if (t.type === 'pengeluaran') aggregated[u].Pengeluaran += t.amount;
     });
     return Object.values(aggregated);
  }, [filteredTransactions]);

  // Prepare chart data grouping by month
  const chartDataMonthly = useMemo(() => {
     let aggregated: Record<string, {name: string, Pemasukan: number, Pengeluaran: number}> = {};
     filteredTransactions.forEach(t => {
        const d = new Date(t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now());
        const monthYear = d.toLocaleString('id-ID', { month: 'short', year: 'numeric' });
        if (!aggregated[monthYear]) {
           aggregated[monthYear] = { name: monthYear, Pemasukan: 0, Pengeluaran: 0 };
        }
        if (t.type === 'pemasukan') aggregated[monthYear].Pemasukan += t.amount;
        else if (t.type === 'pengeluaran') aggregated[monthYear].Pengeluaran += t.amount;
     });
     // Sort by date could be tricky since keys are 'Jan 2026', but assume it's in order or simple map
     return Object.values(aggregated);
  }, [filteredTransactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manajemen Keuangan</h1>
          <p className="text-slate-500">Tracking mutasi kas yayasan terpusat.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToCSV} className="bg-white/50 backdrop-blur-sm">
            <Download className="w-4 h-4 mr-2" />
            Ekspor CSV
          </Button>
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Catat Transaksi Baru
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <Card className="bg-blue-50/50 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 text-blue-600 mb-2">
                 <Wallet className="w-4 h-4" />
                 <span className="text-sm font-medium">Totaal Saldo Terdata</span>
              </div>
              <h2 className="text-rxl font-bold text-[#1E3A8A]">{formatter.format(totalIn - totalOut)}</h2>
            </CardContent>
         </Card>
         <Card className="bg-blue-50/50 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 text-blue-600 mb-2">
                 <TrendingUp className="w-4 h-4" />
                 <span className="text-sm font-medium">Total Pemasukan</span>
              </div>
              <h2 className="text-rxl font-bold text-blue-900">{formatter.format(totalIn)}</h2>
            </CardContent>
         </Card>
         <Card className="bg-red-50/50 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <CardContent className="p-6">
              <div className="flex items-center space-x-2 text-red-600 mb-2">
                 <TrendingDown className="w-4 h-4" />
                 <span className="text-sm font-medium">Total Pengeluaran</span>
              </div>
              <h2 className="text-2xl font-bold text-red-900">{formatter.format(totalOut)}</h2>
            </CardContent>
         </Card>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Grafik Ringkasan Berdasarkan Unit</h3>
            <div className="h-[310px] w-full as-z-10">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(val) => 'Rp ' + (val/1000000) + 'M'} />
                  <Tooltip formatter={(value) => formatter.format(value as number)} />
                  <Legend />
                  <Bar dataKey="Pemasukan" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Grafik Arus Kas Bulanan</h3>
            <div className="h-[310px] w-full as-z-10">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartDataMonthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(val) => 'Rp ' + (val/1000000) + 'M'} />
                  <Tooltip formatter={(value) => formatter.format(value as number)} />
                  <Legend />
                  <Bar dataKey="Pemasukan" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pengeluaran" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>


      {isAddOpen && (
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
          <CardHeader>
            <CardTitle>Catat Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="flex gap-2 mb-4">
                 <Button 
                    type="button" 
                    variant={typeToggle === 'pemasukan' ? 'default' : 'outline'} 
                    className={typeToggle === 'pemasukan' ? 'bg-[#1E3A8A] hover:bg-[#1e40af]' : ''}
                    onClick={() => setTypeToggle('pemasukan')}
                 >
                    Pemasukan
                 </Button>
                 <Button 
                    type="button" 
                    variant={typeToggle === 'pengeluaran' ? 'default' : 'outline'} 
                    className={typeToggle === 'pengeluaran' ? 'bg-red-600 hover:bg-red-700 text-white' : 'text-red-600 hover:bg-red-50 hover:text-red-700'}
                    onClick={() => setTypeToggle('pengeluaran')}
                 >
                    Pengeluaran
                 </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nominal (Rp) *</label>
                  <Input type="number" min="0" value={amountInput} onChange={e => setAmountInput(e.target.value)} required placeholder="Cth: 500000" />
                  {Number(amountInput) < 0 && <p className="text-xs text-red-500">Nominal tidak boleh negatif!</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tanggal Transaksi *</label>
                  <Input type="date" value={txDateInput} onChange={e => setTxDateInput(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Unit *</label>
                  <select name="unit" required className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900">
                    <option value="">Pilih Unit Terkait</option>
                    <option value="Yayasan">Yayasan Pusat</option>
                    <option value="RA">RA</option>
                    <option value="MI">MI</option>
                    <option value="DTA">DTA</option>
                    <option value="MTs">MTs</option>
                    <option value="MA">MA</option>
                    <option value="Ponpes">Pondok Pesantren</option>
                    <option value="BLKK">BLMK (Vokasi)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                     <label className="text-sm font-medium">Kategori *</label>
                     <div className="flex gap-1">
                        {['SPP', 'Gaji', 'Listrik', 'Operasional'].map(cat => (
                           <span key={cat} onClick={() => setCategoryInput(cat)} className="text-[10px] bg-slate-100/80 hover:bg-slate-200 cursor-pointer text-slate-600 px-2 py-0.5 rounded-full border border-slate-200 transition-colors">
                              {cat}
                           </span>
                        ))}
                     </div>
                  </div>
                  <Input value={categoryInput} onChange={e => setCategoryInput(e.target.value)} required placeholder={typeToggle === 'pemasukan' ? "Cth: SPP Bulanan" : "Cth: Operasional ATK"} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Keterangan *</label>
                  <Input name="description" required placeholder="Detail transaksi..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Bank <span className="text-slate-400 font-normal">(Opsional)</span></label>
                  <Input name="bankName" placeholder="Cth: BSI / Mandiri" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID Rekening / Tujuan <span className="text-slate-400 font-normal">(Opsional)</span></label>
                  <Input name="bankAccount" placeholder="Cth: 712398xxxx" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" type="button" onClick={() => setIsAddOpen(false)}>Batal</Button>
                <Button type="submit">Simpan Transaksi</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
        <div className="p-4 flex flex-col sm:flex-row gap-4 justify-between items-center bg-transparent border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex-shrink-0">Riwayat Transaksi</h3>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
               <div className="flex items-center space-x-2 bg-white/50 px-3 py-1.5 rounded-md border border-slate-200">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select className="bg-transparent text-sm focus:outline-none" value={filterUnit} onChange={e => setFilterUnit(e.target.value)}>
                    <option value="">Semua Unit</option>
                    <option value="Yayasan">Yayasan</option>
                    <option value="RA">RA</option>
                    <option value="MI">MI</option>
                    <option value="DTA">DTA</option>
                    <option value="MTs">MTs</option>
                    <option value="MA">MA</option>
                    <option value="Ponpes">Ponpes</option>
                    <option value="BLKK">BLKK</option>
                  </select>
               </div>
               <div className="flex items-center space-x-2 bg-white/50 px-3 py-1.5 rounded-md border border-slate-200">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select className="bg-transparent text-sm focus:outline-none" value={filterType} onChange={e => setFilterType(e.target.value)}>
                    <option value="">Semua Tipe</option>
                    <option value="pemasukan">Pemasukan</option>
                    <option value="pengeluaran">Pengeluaran</option>
                  </select>
               </div>
               <Input type="date" className="text-sm h-10 bg-white/50" value={filterStartDate} onChange={e => setFilterStartDate(e.target.value)} />
               <div className="flex items-center sm:hidden text-slate-400 justify-center">sampai</div>
               <span className="text-slate-400 items-center hidden sm:flex">-</span>
               <Input type="date" className="text-sm h-10 bg-white/50" value={filterEndDate} onChange={e => setFilterEndDate(e.target.value)} />
            </div>
        </div>
        <CardContent className="p-4 space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-separate [border-spacing:0_0.75rem]">
              <thead className="text-xs text-slate-500/70 uppercase bg-transparent">
                <tr>
                  <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium`}>Tanggal</th>
                  <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium`}>Unit & Rekening</th>
                  <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium`}>Kategori</th>
                  <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium`}>Keterangan</th>
                  <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-right`}>Nominal</th>
                  <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-center`}>Log Audit</th>
                </tr>
              </thead>
              <tbody className="bg-transparent">
                {loading ? (
                   <tr>
                     <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                       Memuat data...
                     </td>
                   </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      Belum ada transaksi sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((t) => (
                    <tr key={t.id} className="bg-white/60 backdrop-blur-sm shadow-sm border-0 hover:ring-[#1E3A8A]/20 transition-all duration-300 hover:shadow-md hover:shadow-[#1E3A8A]/10 hover:-translate-y-0.5 rounded-xl group cursor-default">
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-500 rounded-l-xl`}>{new Date(t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year:'numeric'})}</td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium`}>
                        <div>{t.unit}</div>
                        {(t.bankName || t.bankAccount) && <div className="text-xs font-normal text-slate-400">{t.bankName} - {t.bankAccount}</div>}
                      </td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>{t.category}</td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>{t.description}</td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold text-right ${t.type === 'pemasukan' ? 'text-blue-600' : 'text-red-500'}`}>
                        {t.type === 'pemasukan' ? '+' : '-'}{formatter.format(t.amount)}
                      </td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-center rounded-r-xl`}>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-7 text-xs bg-white text-slate-600 border-slate-200" 
                          onClick={() => {
                            setSelectedTransactionForAudit(t);
                            setIsAuditModalOpen(true);
                          }}
                        >
                          Riwayat
                        </Button>
                      </td>
                    </tr>
                  )))}</tbody>
              {filteredTransactions.length > 0 && (
                <tfoot className="bg-slate-50/80 backdrop-blur-sm rounded-xl">
                  <tr>
                    <td colSpan={4} className="px-6 py-4 font-bold text-right text-slate-700 rounded-l-xl">Total Akumulasi Filter:</td>
                    <td className="px-6 py-4 font-bold text-right rounded-r-xl text-[#1E3A8A]">
                      {formatter.format(totalIn - totalOut)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </CardContent>
      </Card>
      {isAuditModalOpen && selectedTransactionForAudit && (
        <Card className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md z-50 bg-white/90 backdrop-blur-xl border border-slate-200 shadow-2xl rounded-2xl">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
            <CardTitle className="text-lg">Riwayat Aktivitas (Audit Log)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
             <div className="space-y-2">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-sm text-slate-500">ID Transaksi</span>
                   <span className="text-sm font-medium font-mono text-slate-700">{selectedTransactionForAudit.id}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-sm text-slate-500">Dicatat Oleh</span>
                   <span className="text-sm font-medium text-slate-700">{selectedTransactionForAudit.createdBy || 'Unknown'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-sm text-slate-500">Waktu Pencatatan Sistem</span>
                   <span className="text-sm font-medium text-slate-700">
                     {selectedTransactionForAudit.timestamp ? 
                        new Date(selectedTransactionForAudit.timestamp.toMillis ? selectedTransactionForAudit.timestamp.toMillis() : selectedTransactionForAudit.timestamp).toLocaleString('id-ID') : 
                        new Date(selectedTransactionForAudit.createdAt?.toMillis ? selectedTransactionForAudit.createdAt.toMillis() : selectedTransactionForAudit.createdAt || Date.now()).toLocaleString('id-ID')}
                   </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-sm text-slate-500">Tanggal Trx (Form)</span>
                   <span className="text-sm font-medium text-slate-700">
                     {new Date(selectedTransactionForAudit.createdAt?.toMillis ? selectedTransactionForAudit.createdAt.toMillis() : selectedTransactionForAudit.createdAt || Date.now()).toLocaleDateString('id-ID')}
                   </span>
                </div>
             </div>
             <div className="flex justify-end pt-2">
                <Button onClick={() => setIsAuditModalOpen(false)}>Tutup Riwayat</Button>
             </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
