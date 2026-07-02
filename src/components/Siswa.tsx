import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { db } from '../lib/firebase';
import { collection, getDocs, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Search, Plus, Filter, Download } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { Modal } from './ui/modal';
import toast from 'react-hot-toast';
import { useDensity } from '../lib/density-context';
import { logActivity } from '../lib/activity';

export function Siswa() {
  const { userData } = useAuth();
  const { density } = useDensity();
  const isCompact = density === 'compact';
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [filterUnit, setFilterUnit] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attendance, setAttendance] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'students'), orderBy('createdAt', 'desc'));
      const data = await getOptimizedCollection('students', [orderBy('createdAt', 'desc')]);
      setStudents(data);
    } catch (error) {
      console.error("Error fetching students", error);
    }
    setLoading(false);
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const name = formData.get('name') as string;
      invalidateCache('students');
      await addDoc(collection(db, 'students'), {
        name,
        nisn: formData.get('nisn'),
        nis: formData.get('nis') || formData.get('nisn'),
        unit: formData.get('unit'),
        status: 'aktif',
        angkatan: Number(formData.get('angkatan')),
        createdAt: serverTimestamp(), // Server-side timestamps would normally be preferred
        updatedAt: serverTimestamp()
      });
      await logActivity('Akademik', 'Tambah Siswa', `Menambahkan siswa baru: ${name}`, userData?.name);
      setIsAddOpen(false);
      fetchStudents();
      toast.success("Siswa berhasil ditambahkan");
    } catch (error) {
      console.error("Error adding student:", error);
      toast.error("Gagal menambahkan siswa");
    }
  };

  const handleExportCsv = () => {
    const filteredStudents = students.filter(student => {
      const matchesUnit = filterUnit === '' || student.unit === filterUnit;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = searchQuery === '' || 
                            student.name?.toLowerCase().includes(searchLower) || 
                            String(student.nisn || '').toLowerCase().includes(searchLower);
      return matchesUnit && matchesSearch;
    });

    if (filteredStudents.length === 0) {
      toast.error("Tidak ada data untuk diekspor");
      return;
    }

    const headers = ['Nama Siswa', 'NISN/NIS', 'Unit', 'Angkatan', 'Status Akademik'];
    const csvContent = [
      headers.join(','),
      ...filteredStudents.map(s => 
        `"${s.name}","${s.nisn}","${s.unit}","${s.angkatan}","${s.status}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `data_siswa_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Data berhasil diekspor ke CSV!");
  };

  const markAttendance = async (studentId: string, name: string, status: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
    toast.success(`Kehadiran ${name} ditandai: ${status}`);
    try {
      await addDoc(collection(db, 'attendance'), {
        studentId,
        studentName: name,
        status,
        date: new Date().toISOString().split('T')[0],
        timestamp: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Direktori Siswa / Santri</h1>
          <p className="text-slate-500">Kelola data siswa di seluruh unit yayasan.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCsv} className="border-blue-200 text-[#1E3A8A] hover:bg-blue-50">
            <Download className="w-4 h-4 mr-2" />
            Ekspor CSV
          </Button>
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Siswa Baru
          </Button>
        </div>
      </div>

      {isAddOpen && (
        <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
          <CardHeader>
            <CardTitle>Tambah Data Siswa</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Lengkap</label>
                  <Input name="name" required placeholder="Cth: Ahmad Rifqi" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">NISN</label>
                  <Input name="nisn" required placeholder="Cth: 004812345" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">NIS</label>
                  <Input name="nis" placeholder="Dibiarkan sama dg NISN bila kosong" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Unit Pendidikan</label>
                  <select name="unit" required className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900">
                    <option value="">Pilih Unit</option>
                    <option value="RA">RA (Raudhatul Athfal)</option>
                    <option value="MI">MI (Madrasah Ibtidaiyyah)</option>
                    <option value="DTA">DTA (Diniyyah Takmiliyah Awaliyah)</option>
                    <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                    <option value="MA">MA (Madrasah Aliyah)</option>
                    <option value="Ponpes">Pondok Pesantren</option>
                    <option value="BLKK">BLKK (Vokasi)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tahun Angkatan</label>
                  <Input name="angkatan" type="number" required defaultValue={new Date().getFullYear()} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" type="button" onClick={() => setIsAddOpen(false)}>Batal</Button>
                <Button type="submit">Simpan Data</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="bg-white/40 backdrop-blur-md border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
        <CardHeader className="bg-transparent p-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input 
                className="pl-9 bg-white" 
                placeholder="Cari nama atau NISN..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <select 
                className="flex h-10 w-full sm:w-auto rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900"
                value={filterUnit}
                onChange={(e) => setFilterUnit(e.target.value)}
              >
                <option value="">Semua Unit</option>
                <option value="RA">RA</option>
                <option value="MI">MI</option>
                <option value="DTA">DTA</option>
                <option value="MTs">MTs</option>
                <option value="MA">MA</option>
                <option value="Ponpes">Ponpes</option>
                <option value="BLKK">BLKK</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-separate [border-spacing:0_0.75rem]">
              <thead className="text-xs text-slate-500/70 uppercase bg-transparent">
                <tr>
                  <th className="px-6 py-4 font-medium">Nama Siswa</th>
                  <th className="px-6 py-4 font-medium">NISN/NIS</th>
                  <th className="px-6 py-4 font-medium">Unit</th>
                  <th className="px-6 py-4 font-medium">Angkatan</th>
                  <th className="px-6 py-4 font-medium">Status Akademik</th>
                  <th className="px-6 py-4 font-medium">Kehadiran (Hari Ini)</th>
                  <th className="px-6 py-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-transparent">
                {loading ? (
                   <tr>
                     <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                       <span className="flex items-center justify-center">
                         <div className="animate-spin w-5 h-5 border-2 border-[#1E3A8A] border-t-transparent rounded-full mr-2"></div>
                         Memuat data...
                       </span>
                     </td>
                   </tr>
                ) : (() => {
                  const filteredStudents = students.filter(student => {
                    const matchesUnit = filterUnit === '' || student.unit === filterUnit;
                    const searchLower = searchQuery.toLowerCase();
                    const matchesSearch = searchQuery === '' || 
                                          student.name?.toLowerCase().includes(searchLower) || 
                                          String(student.nisn || '').toLowerCase().includes(searchLower);
                    return matchesUnit && matchesSearch;
                  });

                  if (filteredStudents.length === 0) {
                    return (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                          Belum ada data siswa.
                        </td>
                      </tr>
                    );
                  }

                  return filteredStudents.map((student) => (
                    <tr key={student.id} className="bg-white/60 backdrop-blur-sm shadow-sm border-0 hover:ring-[#1E3A8A]/20 transition-all duration-300 hover:shadow-md hover:shadow-[#1E3A8A]/10 hover:-translate-y-0.5 rounded-xl group">
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-slate-900 rounded-l-xl`}>{student.name}</td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>{student.nisn} {student.nis && student.nis !== student.nisn ? `(${student.nis})` : ''}</td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-[#1e40af]">
                          {student.unit}
                        </span>
                      </td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>{student.angkatan}</td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>
                         <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                           student.status === 'aktif' ? 'bg-blue-100 text-[#1e40af]' : 'bg-slate-100 text-slate-800'
                         }`}>
                           {student.status}
                         </span>
                      </td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'}`}>
                        <div className="flex items-center gap-1">
                           {['Hadir', 'Sakit', 'Izin', 'Alpa'].map(status => (
                             <button
                               key={status}
                               onClick={() => markAttendance(student.id, student.name, status)}
                               className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${
                                 attendance[student.id] === status
                                   ? (status === 'Hadir' ? 'bg-blue-500 text-white' : status === 'Alpa' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white')
                                   : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                               }`}
                               title={`Tandai ${status}`}
                             >
                               {status.charAt(0)}
                             </button>
                           ))}
                        </div>
                      </td>
                      <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-right rounded-r-xl`}>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(student)} className="text-[#1E3A8A] hover:text-[#1e40af]">Detail</Button>
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Modal isOpen={!!selectedStudent} onClose={() => setSelectedStudent(null)} title="Detail Profil Siswa">
        {selectedStudent && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
              <div className="w-16 h-16 bg-blue-100 text-[#1E3A8A] flex items-center justify-center font-bold text-xl rounded-full">
                {selectedStudent.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-800">{selectedStudent.name}</h3>
                <p className="text-slate-500">NISN / NIS: {selectedStudent.nisn} {selectedStudent.nis && selectedStudent.nis !== selectedStudent.nisn ? `/ ${selectedStudent.nis}` : ''}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-500 font-medium mb-1">Unit Pendidikan</p>
                <p className="font-semibold text-slate-800">{selectedStudent.unit}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Tahun Angkatan</p>
                <p className="font-semibold text-slate-800">{selectedStudent.angkatan}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Status</p>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${selectedStudent.status === 'Aktif' ? 'bg-blue-100 text-[#1e40af]' : 'bg-rose-100 text-rose-800'}`}>
                  {selectedStudent.status || 'Aktif'}
                </span>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Terdaftar</p>
                <p className="text-slate-800">
                  {selectedStudent.createdAt ? new Date(selectedStudent.createdAt?.toMillis ? selectedStudent.createdAt.toMillis() : selectedStudent.createdAt).toLocaleDateString('id-ID') : 'Data lama'}
                </p>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 flex gap-2 w-full justify-end">
               <Button onClick={() => setSelectedStudent(null)} variant="outline">Tutup</Button>
               <Button onClick={() => {toast("Membuka form edit...", { icon: '📝'}); setSelectedStudent(null)}} className="bg-[#1E3A8A] text-white">Edit Siswa</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
