import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { db } from '../lib/firebase';
import { collection, getDocs, addDoc, updateDoc, doc, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { Plus, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../lib/auth-context';

export function PSB() {
  const { userData } = useAuth();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const data = await getOptimizedCollection('enrollments', [orderBy('createdAt', 'desc'), limit(50)], 'enrollments_50');
      setEnrollments(data);
    } catch (error) {
      console.error("Error fetching enrollments", error);
    }
    setLoading(false);
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      invalidateCache('enrollments');
      await addDoc(collection(db, 'enrollments'), {
        studentName: formData.get('studentName'),
        parentName: formData.get('parentName'),
        phone: formData.get('phone'),
        unit: formData.get('unit'),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setIsAddOpen(false);
      fetchEnrollments();
    } catch (error) {
      console.error("Error adding enrollment:", error);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'enrollments', id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      fetchEnrollments();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pendaftaran PSB Online</h1>
          <p className="text-slate-500">Kelola pendaftaran siswa baru secara terpusat.</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Input Pendaftar Baru
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-slate-500 mb-1">Total Menunggu Validasi</p>
              <h2 className="text-3xl font-bold text-amber-500">{enrollments.filter(e => e.status === 'pending').length}</h2>
            </CardContent>
         </Card>
         <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-slate-500 mb-1">Diterima Tahun Ini</p>
              <h2 className="text-3xl font-bold text-blue-600">{enrollments.filter(e => e.status === 'diterima').length}</h2>
            </CardContent>
         </Card>
         <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-slate-500 mb-1">Ditolak / Batal</p>
              <h2 className="text-3xl font-bold text-red-500">{enrollments.filter(e => e.status === 'ditolak').length}</h2>
            </CardContent>
         </Card>
      </div>

      {isAddOpen && (
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
          <CardHeader>
            <CardTitle>Form Pendaftar Manual</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Calon Siswa</label>
                  <Input name="studentName" required placeholder="Cth: Sarah Amelia" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Wali Siswa</label>
                  <Input name="parentName" required placeholder="Cth: Bpk/Ibu Fulan" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">No Handphone / WA</label>
                  <Input name="phone" required placeholder="Cth: 0812xxxxxx" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Daftar Unit</label>
                  <select name="unit" required className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900">
                    <option value="">Pilih Unit Pendaftaran</option>
                    <option value="RA">RA</option>
                    <option value="MI">MI</option>
                    <option value="DTA">DTA</option>
                    <option value="MTs">MTs</option>
                    <option value="MA">MA</option>
                    <option value="Ponpes">Pondok Pesantren</option>
                    <option value="BLKK">BLKK (Vokasi)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" type="button" onClick={() => setIsAddOpen(false)}>Batal</Button>
                <Button type="submit">Simpan & Proses</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-separate [border-spacing:0_0.75rem]">
              <thead className="text-xs text-slate-500/70 uppercase bg-transparent">
                <tr>
                  <th className="px-6 py-4 font-medium">Calon Siswa</th>
                  <th className="px-6 py-4 font-medium">Unit Pilihan</th>
                  <th className="px-6 py-4 font-medium">Data Wali</th>
                  <th className="px-6 py-4 font-medium">Tanggal Daftar</th>
                  <th className="px-6 py-4 font-medium">Status & Validasi</th>
                </tr>
              </thead>
              <tbody className="bg-transparent">
                {loading ? (
                   <tr>
                     <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                       Memuat data...
                     </td>
                   </tr>
                ) : enrollments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      Belum ada pendaftar.
                    </td>
                  </tr>
                ) : (
                  enrollments.map((e) => (
                    <tr key={e.id} className="bg-white/60 backdrop-blur-sm shadow-sm border-0 hover:ring-[#1E3A8A]/20 transition-all duration-300 hover:shadow-md hover:shadow-[#1E3A8A]/10 hover:-translate-y-0.5 rounded-xl group">
                      <td className="px-6 py-4 font-medium text-slate-900 rounded-l-xl">{e.studentName}</td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-[#1E3A8A]">{e.unit}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-800">{e.parentName}</p>
                        <p className="text-xs text-slate-500">{e.phone}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{new Date(e.createdAt?.toMillis ? e.createdAt.toMillis() : e.createdAt || Date.now()).toLocaleDateString('id-ID')}</td>
                      <td className="px-6 py-4 rounded-r-xl">
                        <div className="flex items-center gap-2">
                           <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize flex-1 justify-center ${
                             e.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                             e.status === 'diterima' ? 'bg-blue-100 text-[#1e40af]' : 'bg-red-100 text-red-800'
                           }`}>
                             {e.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                             {e.status === 'diterima' && <CheckCircle className="w-3 h-3 mr-1" />}
                             {e.status === 'ditolak' && <XCircle className="w-3 h-3 mr-1" />}
                             {e.status}
                           </span>

                           {e.status === 'pending' && (
                             <div className="flex gap-1 ml-2">
                               <Button size="icon" variant="outline" className="w-7 h-7 text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-[#1E3A8A]" onClick={() => updateStatus(e.id, 'diterima')} title="Terima">
                                 <CheckCircle className="w-4 h-4" />
                               </Button>
                               <Button size="icon" variant="outline" className="w-7 h-7 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" onClick={() => updateStatus(e.id, 'ditolak')} title="Tolak">
                                 <XCircle className="w-4 h-4" />
                               </Button>
                             </div>
                           )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
