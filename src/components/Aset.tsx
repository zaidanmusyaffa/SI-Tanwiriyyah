import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Building2, Search, Plus, ShieldCheck, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import toast from 'react-hot-toast';
import { Modal } from './ui/modal';
import { db } from '../lib/firebase';
import { collection, getDocs, addDoc, updateDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import { useDensity } from '../lib/density-context';
import { logActivity } from '../lib/activity';
import { useAuth } from '../lib/auth-context';

export function Aset() {
  const { userData } = useAuth();
  const { density } = useDensity();
  const isCompact = density === 'compact';
  const [selectedAset, setSelectedAset] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<any>(null);
  
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const data = await getOptimizedCollection('assets', [orderBy('createdAt', 'desc')]);
      setAssets(data);
    } catch (error) {
      console.error("Error fetching assets:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const data = {
      name,
      category: formData.get('category'),
      status: formData.get('status'),
      location: formData.get('location'),
    };

    try {
      if (editFormData) {
        invalidateCache('assets');
        await updateDoc(doc(db, 'assets', editFormData.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
        await logActivity('Inventaris Aset', 'Update Aset', `Memperbarui aset: ${name}`, userData?.name);
        toast.success("Aset berhasil diperbarui!");
      } else {
        invalidateCache('assets');
        await addDoc(collection(db, 'assets'), {
          ...data,
          lastCheck: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
          createdAt: serverTimestamp(),
        });
        await logActivity('Inventaris Aset', 'Tambah Aset', `Menambahkan aset baru: ${name}`, userData?.name);
        toast.success("Aset berhasil didaftarkan!");
      }
      setIsAddOpen(false);
      setEditFormData(null);
      fetchAssets();
    } catch (error) {
      console.error("Error saving asset:", error);
      toast.error("Gagal menyimpan aset.");
    }
  };

  const filteredAssets = assets.filter(asset => {
    const matchName = asset.name?.toLowerCase().includes(filterQuery.toLowerCase()) || asset.id.toLowerCase().includes(filterQuery.toLowerCase());
    const matchCategory = filterCategory ? asset.category === filterCategory : true;
    return matchName && matchCategory;
  });

  const countBaik = assets.filter(a => a.status === 'Baik').length;
  const countPerbaikan = assets.filter(a => a.status === 'Perlu Perbaikan' || a.status === 'Rusak' || a.status === 'Kurang Baik').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Inventaris Aset</h1>
          <p className="text-slate-500 text-sm">Kelola seluruh aset, bangunan, dan properti Yayasan.</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white">
          <Plus className="w-4 h-4 mr-2" /> Tambah Aset
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-xl border-slate-200/60 shadow-sm border-l-4 border-l-blue-500">
           <CardContent className="p-6">
              <p className="text-sm text-slate-500 font-medium mb-1">Total Aset Terdata</p>
              <h2 className="text-3xl font-black text-slate-800">{assets.length}</h2>
           </CardContent>
        </Card>
        <Card className="rounded-xl border-slate-200/60 shadow-sm border-l-4 border-l-blue-500">
           <CardContent className="p-6">
              <p className="text-sm text-slate-500 font-medium mb-1">Kondisi Baik</p>
              <h2 className="text-3xl font-black text-slate-800">{countBaik}</h2>
           </CardContent>
        </Card>
        <Card className="rounded-xl border-slate-200/60 shadow-sm border-l-4 border-l-amber-500">
           <CardContent className="p-6">
              <p className="text-sm text-slate-500 font-medium mb-1">Perlu Maintenance</p>
              <h2 className="text-3xl font-black text-slate-800">{countPerbaikan}</h2>
           </CardContent>
        </Card>
      </div>

      <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50 border-b border-slate-100 p-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 pl-9 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900" 
                placeholder="Cari aset..." 
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <select 
                className="flex h-10 w-full sm:w-auto rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="">Semua Kategori</option>
                <option value="Bangunan">Bangunan</option>
                <option value="Kendaraan">Kendaraan</option>
                <option value="Elektronik">Elektronik</option>
                <option value="Fasilitas Pendidikan">Fasilitas Pendidikan</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
              <tr>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>ID Aset</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Nama Aset</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Kategori</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Lokasi</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Status</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-right font-semibold`}>Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-transparent">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-500">Memuat data...</td></tr>
              ) : filteredAssets.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-500">Tidak ada data.</td></tr>
              ) : (
                filteredAssets.map((aset) => (
                  <tr key={aset.id} className="hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group">
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-slate-500 font-mono text-xs`}>{aset.id.substring(0, 8)}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-bold text-slate-800`}>{aset.name}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-600`}>{aset.category}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-600`}>{aset.location}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${aset.status === 'Baik' ? 'bg-blue-100 text-[#1e40af]' : 'bg-amber-100 text-amber-800'}`}>
                        {aset.status === 'Baik' ? <ShieldCheck className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                        {aset.status}
                      </span>
                    </td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-right`}>
                      <Button onClick={() => setSelectedAset(aset)} variant="ghost" size="sm" className="text-[#1E3A8A] hover:bg-blue-50 hover:text-[#1e40af]">Detail</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={!!selectedAset} onClose={() => setSelectedAset(null)} title="Detail Aset & Inventaris">
        {selectedAset && (
          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-xl text-slate-800">{selectedAset.name}</h3>
                <p className="text-slate-500 text-base font-mono text-xs mt-1">{selectedAset.id}</p>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                selectedAset.status === 'Baik' ? 'bg-blue-100 text-[#1e40af]' : 'bg-amber-100 text-amber-800'
              }`}>
                {selectedAset.status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <p className="text-slate-500 font-medium mb-1">Kategori</p>
                <p className="font-semibold text-slate-800">{selectedAset.category}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Lokasi</p>
                <p className="font-semibold text-slate-800">{selectedAset.location}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Pengecekan Terakhir</p>
                <p className="font-semibold text-slate-800">{selectedAset.lastCheck || 'Belum ada'}</p>
              </div>
            </div>
            <div className="pt-6 border-t border-slate-100 flex gap-2 justify-end">
               <Button onClick={() => setSelectedAset(null)} variant="outline">Tutup</Button>
               <Button onClick={() => {
                 setEditFormData(selectedAset);
                 setIsAddOpen(true);
                 setSelectedAset(null);
               }} className="bg-[#1E3A8A] text-white">Edit Aset</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isAddOpen} onClose={() => {setIsAddOpen(false); setEditFormData(null);}} title={editFormData ? "Edit Data Aset" : "Register Aset Baru"}>
         <form className="space-y-4 text-sm" onSubmit={handleSave}>
            <div className="space-y-2">
              <label className="font-medium text-slate-700">Nama Aset / Barang</label>
              <input type="text" name="name" defaultValue={editFormData?.name} className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-medium text-slate-700">Kategori</label>
                <select name="category" defaultValue={editFormData?.category} className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 focus:outline-none focus:ring-2 focus:ring-blue-600" required>
                   <option value="">Pilih...</option>
                   <option value="Bangunan">Bangunan</option>
                   <option value="Elektronik">Elektronik</option>
                   <option value="Kendaraan">Kendaraan</option>
                   <option value="Fasilitas Pendidikan">Fasilitas Pendidikan</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="font-medium text-slate-700">Kondisi Saat Ini</label>
                <select name="status" defaultValue={editFormData?.status} className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 focus:outline-none focus:ring-2 focus:ring-blue-600" required>
                   <option value="Baik">Baik</option>
                   <option value="Kurang Baik">Kurang Baik</option>
                   <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                   <option value="Rusak">Rusak</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="font-medium text-slate-700">Lokasi Penempatan</label>
              <input type="text" name="location" defaultValue={editFormData?.location} className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600" required />
            </div>
            <div className="pt-4 flex justify-end gap-2">
               <Button type="button" variant="outline" onClick={() => {setIsAddOpen(false); setEditFormData(null);}}>Batal</Button>
               <Button type="submit" className="bg-[#1E3A8A] text-white hover:bg-[#1e40af]">{editFormData ? "Simpan Perubahan" : "Simpan Data"}</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
}
