import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, GraduationCap, Clock, Building2, TrendingUp, TrendingDown, BellRing, ChevronRight, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { getOptimizedCollection } from '../lib/db-service';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

export function Dashboard() {
  const [stats, setStats] = useState({
    students: 0,
    staff: 0,
    enrollments: 0,
    income: 0,
    expense: 0
  });

  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [financeData, setFinanceData] = useState<any[]>([]);
  const [assetData, setAssetData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [students, staff, enrollments, transactions, attendance, assets] = await Promise.all([
          getOptimizedCollection('students'),
          getOptimizedCollection('staff'),
          getOptimizedCollection('enrollments'),
          getOptimizedCollection('transactions'),
          getOptimizedCollection('attendance_daily'),
          getOptimizedCollection('assets')
        ]);

        let income = 0;
        let expense = 0;
        
        // Process financials (Group by month)
        const finByMonth: Record<string, { month: string, Pemasukan: number, Pengeluaran: number }> = {};
        transactions.forEach(t => {
          if (t.type === 'pemasukan') income += Number(t.amount) || 0;
          if (t.type === 'pengeluaran') expense += Number(t.amount) || 0;
          
          const date = new Date(t.createdAt?.toMillis ? t.createdAt.toMillis() : t.createdAt || Date.now());
          const month = date.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
          if (!finByMonth[month]) finByMonth[month] = { month, Pemasukan: 0, Pengeluaran: 0 };
          
          if (t.type === 'pemasukan') finByMonth[month].Pemasukan += Number(t.amount) || 0;
          if (t.type === 'pengeluaran') finByMonth[month].Pengeluaran += Number(t.amount) || 0;
        });

        // Process Attendance
        const attByDate: Record<string, { date: string, Hadir: number, Absen: number }> = {};
        attendance.forEach(a => {
          const dateStr = a.date || new Date().toISOString().split('T')[0];
          if (!attByDate[dateStr]) attByDate[dateStr] = { date: dateStr, Hadir: 0, Absen: 0 };
          if (a.status === 'Hadir') attByDate[dateStr].Hadir += 1;
          else attByDate[dateStr].Absen += 1;
        });

        // Process Assets
        const astByCategory: Record<string, number> = {};
        assets.forEach(a => {
          const cat = a.category || 'Lainnya';
          astByCategory[cat] = (astByCategory[cat] || 0) + 1;
        });

        setStats({
          students: students.length,
          staff: staff.length,
          enrollments: enrollments.filter((e: any) => e.status === 'pending').length,
          income,
          expense
        });

        setFinanceData(Object.values(finByMonth).slice(-6)); // Last 6 months
        setAttendanceData(Object.values(attByDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-7)); // Last 7 days
        setAssetData(Object.keys(astByCategory).map(key => ({ name: key, value: astByCategory[key] })));

      } catch (e) {
        console.error('Failed to load dashboard data', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const COLORS = ['#1E3A8A', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];

  const formatter = new Intl.NumberFormat('id-ID');

  return (
    <div className="space-y-8 pb-10">
      {/* Running Text */}
      <div className="bg-gradient-to-r from-[#1E3A8A] to-blue-600 text-white py-2.5 px-4 rounded-xl shadow-md flex items-center overflow-hidden border border-blue-400/30">
        <div className="font-bold text-[11px] uppercase bg-amber-500 text-amber-950 px-3 py-1 rounded shadow-sm shrink-0 mr-4 z-10 flex items-center tracking-wider">
          <BellRing className="w-3 h-3 mr-1.5 animate-pulse" />
          INFO PSB
        </div>
        <div className="flex-1 overflow-hidden whitespace-nowrap relative">
          <div className="animate-marquee inline-block text-sm font-medium tracking-wide">
             <span className="text-amber-200">✨ BREAKING:</span> Penerimaan Siswa/Santri Baru (PSB) Yayasan Madrasah Tanwiriyyah Gelombang 1 Telah Dibuka! | Kuota Terbatas untuk MA dan MTs | Segera lengkapi berkas pendaftaran melalui menu PSB Online.
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm">Ringkasan sistem manajemen Yayasan Madrasah Tanwiriyyah.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/siswa">
            <Button className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white hidden sm:flex">Kelola Siswa</Button>
          </Link>
          <Link to="/keuangan">
            <Button variant="outline" className="border-[#1E3A8A] text-[#1E3A8A] hover:bg-slate-50">Catat Transaksi</Button>
          </Link>
        </div>
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-all group relative">
          <div className="absolute inset-x-0 top-0 h-1 bg-blue-500"></div>
          <CardContent className="p-6 flex flex-col justify-center h-full">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-blue-50/80 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <Activity className="w-5 h-5 text-slate-300" />
            </div>
            <div>
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">{loading ? '-' : stats.students}</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Total Siswa Terdaftar</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-all group relative">
          <div className="absolute inset-x-0 top-0 h-1 bg-blue-500"></div>
          <CardContent className="p-6 flex flex-col justify-center h-full">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-blue-50/80 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-5 h-5 text-blue-600" />
              </div>
              <Activity className="w-5 h-5 text-slate-300" />
            </div>
            <div>
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">{loading ? '-' : stats.staff}</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Total Guru & Staff</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-all group relative">
          <div className="absolute inset-x-0 top-0 h-1 bg-amber-500"></div>
          <CardContent className="p-6 flex flex-col justify-center h-full relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-amber-50 rounded-full blur-xl opacity-70"></div>
            <div className="flex items-center justify-between mb-4 relative">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <Link to="/psb" className="text-amber-600 hover:text-amber-700 font-bold text-xs flex items-center">
                Review <ChevronRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
            <div className="relative">
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">{loading ? '-' : stats.enrollments}</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Pendaftar PSB (Pending)</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-all group relative">
          <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500"></div>
          <CardContent className="p-6 flex flex-col justify-center h-full relative overflow-hidden">
             <div className="flex items-center justify-between mb-4 relative">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
            <div className="relative">
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Rp {loading ? '-' : formatter.format(stats.income - stats.expense)}</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Saldo Bersih Yayasan</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        
        {/* Attendance Trends */}
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl col-span-1 lg:col-span-2">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
            <CardTitle className="text-lg font-bold text-slate-800">Tren Kehadiran (7 Hari Terakhir)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 h-[300px]">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">Memuat grafik...</div>
            ) : attendanceData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">Data belum cukup.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                  <Line type="monotone" dataKey="Hadir" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Absen" stroke="#EF4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Asset Distribution */}
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl col-span-1">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
            <CardTitle className="text-lg font-bold text-slate-800">Distribusi Aset</CardTitle>
          </CardHeader>
          <CardContent className="p-6 h-[300px] flex flex-col">
            {loading ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">Memuat grafik...</div>
            ) : assetData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">Tidak ada data aset.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={assetData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {assetData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Financial Inflows/Outflows */}
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-sm rounded-2xl col-span-1 lg:col-span-3">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
            <CardTitle className="text-lg font-bold text-slate-800">Arus Kas Keuangan (Per Bulan)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 h-[350px]">
             {loading ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">Memuat grafik...</div>
            ) : financeData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">Belum ada transaksi.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financeData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#64748B' }} 
                    tickFormatter={(value) => `Rp ${(value / 1000000).toFixed(0)}M`}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => [`Rp ${formatter.format(Number(value))}`, '']}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                  <Bar dataKey="Pemasukan" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  <Bar dataKey="Pengeluaran" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
