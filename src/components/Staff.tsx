import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Search, Plus, GraduationCap, Download } from 'lucide-react';
import { Button } from './ui/button';
import toast from 'react-hot-toast';
import { useDensity } from '../lib/density-context';
import { db } from '../lib/firebase';
import { collection, getDocs, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import { useAuth } from '../lib/auth-context';
import { logActivity } from '../lib/activity';
import { Modal } from './ui/modal';

export function Staff() {
  const { userData } = useAuth();
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUnit, setFilterUnit] = useState('');
  
  const { density } = useDensity();
  const isCompact = density === 'compact';

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'staff'), orderBy('createdAt', 'desc'));
      const data = await getOptimizedCollection('staff', [orderBy('createdAt', 'desc')]);
      setStaffList(data);
    } catch (error) {
      console.error("Error fetching staff:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const unit = formData.get('unit') as string;
    const role = formData.get('role') as string;
    
    try {
      invalidateCache('staff');
      await addDoc(collection(db, 'staff'), {
        name,
        unit,
        role,
        status: 'Aktif',
        createdAt: serverTimestamp()
      });
      await logActivity('Kepegawaian', 'Tambah Staff', `Menambahkan guru/staff baru: ${name}`, userData?.name);
      toast.success("Data berhasil ditambahkan!");
      setIsAddOpen(false);
      fetchStaff();
    } catch (error) {
      console.error("Error adding staff:", error);
      toast.error("Gagal menambahkan staff");
    }
  };

  const filteredStaff = staffList.filter(staff => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = searchQuery === '' || String(staff.name || '').toLowerCase().includes(searchLower) || String(staff.role || '').toLowerCase().includes(searchLower);
    const matchesUnit = filterUnit === '' || staff.unit === filterUnit;
    return matchesSearch && matchesUnit;
  });

  const handleExportCsv = () => {
    if (filteredStaff.length === 0) {
      toast.error("Tidak ada data untuk diekspor");
      return;
    }

    const headers = ['Nama Staff/Guru', 'Unit', 'Jabatan/Peran', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredStaff.map(s => 
        `"${s.name || ''}","${s.unit || ''}","${s.role || ''}","${s.status || ''}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `data_staff_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Data berhasil diekspor ke CSV!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Data Staff & Guru</h1>
          <p className="text-slate-500 text-sm">Direktori dan informasi pengajar / tenaga kependidikan.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCsv} className="border-blue-200 text-[#1E3A8A] hover:bg-blue-50">
            <Download className="w-4 h-4 mr-2" />
            Ekspor CSV
          </Button>
          <Button onClick={() => setIsAddOpen(true)} className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Staff/Guru
          </Button>
        </div>
      </div>

      <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50 border-b border-slate-100 p-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 pl-9 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900" 
                placeholder="Cari nama staff / guru..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <select 
                className="flex h-10 w-full sm:w-auto rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900"
                value={filterUnit}
                onChange={e => setFilterUnit(e.target.value)}
              >
                <option value="">Semua Unit</option>
                <option value="Yayasan">Yayasan</option>
                <option value="MA">MA</option>
                <option value="MTs">MTs</option>
                <option value="MI">MI</option>
                <option value="RA">RA</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
              <tr>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Nama Lengkap</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Unit</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Peran / Jabatan</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Status</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-right font-semibold`}>Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-transparent">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Memuat data...</td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Tidak ada data staff ditemukan.</td>
                </tr>
              ) : (
                filteredStaff.map((staff) => (
                  <tr key={staff.id} className="hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group">
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-slate-900 flex items-center gap-2`}>
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-[#1E3A8A] flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform">
                         {String(staff.name || '?').charAt(0).toUpperCase()}
                      </div>
                      {staff.name}
                    </td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-[#1e40af]">
                        {staff.unit}
                      </span>
                    </td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-600`}>{staff.role}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${staff.status === 'Aktif' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>
                        {staff.status}
                      </span>
                    </td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-right`}>
                      <Button onClick={() => setSelectedStaff(staff)} variant="ghost" size="sm" className="text-[#1E3A8A] hover:bg-blue-50 hover:text-[#1e40af]">Detail</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={!!selectedStaff} onClose={() => setSelectedStaff(null)} title="Detail Profil Guru & Staff">
        {selectedStaff && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
              <div className="w-16 h-16 bg-blue-100 text-[#1E3A8A] flex items-center justify-center font-bold text-xl rounded-full">
                {String(selectedStaff.name || '?').charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-800">{selectedStaff.name}</h3>
                <p className="text-slate-500">{selectedStaff.role}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-500 font-medium mb-1">Unit</p>
                <p className="font-semibold text-slate-800">{selectedStaff.unit}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Status</p>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${selectedStaff.status === 'Aktif' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>
                  {selectedStaff.status}
                </span>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 flex gap-2 w-full justify-end">
               <Button onClick={() => setSelectedStaff(null)} variant="outline">Tutup</Button>
               <Button onClick={() => {toast("Membuka form edit...", { icon: '📝'}); setSelectedStaff(null)}} className="bg-[#1E3A8A] text-white">Edit Profil</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Tambah Guru / Staff">
         <form className="space-y-4" onSubmit={handleAddSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Nama Lengkap</label>
              <input type="text" name="name" className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Unit Pendidikan</label>
              <select name="unit" className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" required>
                 <option value="">Pilih Unit...</option>
                 <option value="MA">MA (Madrasah Aliyah)</option>
                 <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                 <option value="MI">MI</option>
                 <option value="RA">RA</option>
                 <option value="Yayasan">Yayasan (Pusat)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Peran / Jabatan</label>
              <input type="text" name="role" className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600" required />
            </div>
            <div className="pt-4 flex justify-end gap-2">
               <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Batal</Button>
               <Button type="submit" className="bg-[#1E3A8A] text-white hover:bg-[#1e40af]">Simpan Data</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
}
