import { getOptimizedCollection, invalidateCache } from '../lib/db-service';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { CalendarDays, Clock, MapPin, Users, CheckCircle, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import toast from 'react-hot-toast';
import { db } from '../lib/firebase';
import { collection, getDocs, addDoc, serverTimestamp, query, orderBy, where, doc, updateDoc } from 'firebase/firestore';

export function Akademik() {
  const [activeTab, setActiveTab] = useState<'jadwal' | 'absensi_siswa' | 'absensi_staf'>('jadwal');
  
  const [students, setStudents] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const todayDate = new Date().toISOString().split('T')[0];

  const dummyJadwal = [
    { id: 1, mataPelajaran: 'Fiqih', guru: 'Ust. H. Abdul Somad, Lc.', kelas: 'Kelas 7A - MTs', waktu: '07:30 - 09:00', ruangan: 'Ruang 101' },
    { id: 2, mataPelajaran: 'Matematika', guru: 'Siti Aminah, S.Pd', kelas: 'Kelas 10 MIPA - MA', waktu: '09:00 - 10:30', ruangan: 'Ruang 204' },
    { id: 3, mataPelajaran: 'Bahasa Arab', guru: 'Ahmad Fauzi, M.Pd', kelas: 'Kelas 8B - MTs', waktu: '10:45 - 12:15', ruangan: 'Ruang 105' },
    { id: 4, mataPelajaran: 'Akidah Akhlak', guru: 'Nurul Hidayah, S.Ag', kelas: 'Kelas 6A - MI', waktu: '07:30 - 09:00', ruangan: 'Ruang 301' },
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      const stuData = await getOptimizedCollection('students', [orderBy('createdAt', 'desc')]);
      setStudents(stuData);
      
      const staffData = await getOptimizedCollection('staff');
      if (staffData.length === 0) {
        setStaffList([
          { id: 'STF-1', name: 'Ust. H. Abdul Somad, Lc.', unit: 'Yayasan' },
          { id: 'STF-2', name: 'Siti Aminah, S.Pd', unit: 'MTs' },
          { id: 'STF-3', name: 'Ahmad Fauzi, M.Pd', unit: 'MA' },
        ]);
      } else {
        setStaffList(staffData);
      }

      const attData = await getOptimizedCollection('attendance_daily_today', [where('date', '==', todayDate)], 'attendance_daily_today');
      setAttendanceRecords(attData);
    } catch (e) {
      console.error(e);
      toast.error('Gagal memuat data absensi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== 'jadwal') {
      fetchData();
    }
  }, [activeTab]);

  const handleAbsen = (matpel: string) => {
    toast.success(`Absensi untuk ${matpel} berhasil dicatat.`);
  };

  const markAttendance = async (personId: string, name: string, type: 'siswa' | 'staf', status: string) => {
    try {
      const existing = attendanceRecords.find(a => a.personId === personId && a.type === type && a.date === todayDate);
      if (existing) {
        await updateDoc(doc(db, 'attendance_daily', existing.id), { status, timestamp: serverTimestamp() });
        toast.success(`Kehadiran ${name} diubah: ${status}`);
      } else {
        await addDoc(collection(db, 'attendance_daily'), {
          personId,
          name,
          type,
          status,
          date: todayDate,
          timestamp: serverTimestamp()
        });
        toast.success(`Kehadiran ${name} ditandai: ${status}`);
      }
      fetchData();
    } catch (e) {
      console.error(e);
      toast.error('Gagal mencatat absensi');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Jadwal & Absensi</h1>
          <p className="text-slate-500 text-sm">Pemantauan kegiatan akademik dan absensi harian.</p>
        </div>
      </div>

      <div className="flex bg-white/60 p-1 rounded-xl w-max shadow-sm border border-slate-200/60 mb-6">
         <button onClick={() => setActiveTab('jadwal')} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'jadwal' ? 'bg-[#1E3A8A] text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}>Jadwal Mengajar</button>
         <button onClick={() => setActiveTab('absensi_siswa')} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'absensi_siswa' ? 'bg-[#1E3A8A] text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}>Absensi Siswa</button>
         <button onClick={() => setActiveTab('absensi_staf')} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === 'absensi_staf' ? 'bg-[#1E3A8A] text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}>Absensi Staf</button>
      </div>

      {activeTab === 'jadwal' && (
      <div className="grid gap-6">
        <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50 border-b border-slate-100 p-4 flex justify-between flex-row items-center">
            <CardTitle className="text-lg">Jadwal Mengajar Hari Ini</CardTitle>
            <div className="flex gap-2">
               <Button onClick={() => toast.success("Jadwal sedang diunduh...", { icon: '🖨️'})} variant="outline" size="sm" className="bg-white hover:bg-slate-50 transition-colors">Cetak Jadwal</Button>
            </div>
          </CardHeader>
          <div className="p-0">
             <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Waktu</th>
                    <th className="px-6 py-3 font-semibold">Mata Pelajaran</th>
                    <th className="px-6 py-3 font-semibold">Kelas</th>
                    <th className="px-6 py-3 font-semibold">Guru Pengampu</th>
                    <th className="px-6 py-3 text-right font-semibold">Kehadiran</th>
                  </tr>
                </thead>
                <tbody className="bg-transparent">
                  {dummyJadwal.map((jadwal) => (
                    <tr key={jadwal.id} className="even:bg-slate-50 hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group">
                      <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                         <div className="flex items-center text-[#1E3A8A] bg-blue-50 px-2 py-1 rounded w-max text-xs">
                            <Clock className="w-3 h-3 mr-1" /> {jadwal.waktu}
                         </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">{jadwal.mataPelajaran}</p>
                        <p className="text-xs text-slate-500 flex items-center mt-0.5">
                           <MapPin className="w-3 h-3 mr-1" /> {jadwal.ruangan}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{jadwal.kelas}</td>
                      <td className="px-6 py-4 text-slate-600 flex items-center gap-2">
                        <Users className="w-4 h-4 text-slate-400" /> {jadwal.guru}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button onClick={() => handleAbsen(jadwal.mataPelajaran)} size="sm" className="bg-amber-500 hover:bg-amber-600 text-white text-xs h-8 shadow-sm font-bold transition-all">Isi Absen</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
      )}

      {activeTab === 'absensi_siswa' && (
         <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100 p-4">
               <CardTitle className="text-lg">Absensi Harian Siswa ({new Date().toLocaleDateString('id-ID')})</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
               <table className="w-full text-sm text-left border-collapse">
                  <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
                     <tr>
                        <th className="px-6 py-4 font-semibold">Nama Siswa</th>
                        <th className="px-6 py-4 font-semibold">Unit</th>
                        <th className="px-6 py-4 font-semibold">Status Saat Ini</th>
                        <th className="px-6 py-4 font-semibold text-right">Tandai Kehadiran</th>
                     </tr>
                  </thead>
                  <tbody>
                     {loading ? <tr><td colSpan={4} className="text-center py-4 text-slate-500">Memuat data...</td></tr> : 
                     students.length === 0 ? <tr><td colSpan={4} className="text-center py-4 text-slate-500">Tidak ada data siswa.</td></tr> :
                     students.map(siswa => {
                        const att = attendanceRecords.find(a => a.personId === siswa.id && a.type === 'siswa');
                        return (
                           <tr key={siswa.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/20 transition-colors">
                              <td className="px-6 py-4 font-medium text-slate-800">{siswa.name}</td>
                              <td className="px-6 py-4 text-slate-600">{siswa.unit}</td>
                              <td className="px-6 py-4 font-bold text-slate-700">
                                 {att ? (
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                       att.status === 'Hadir' ? 'bg-green-100 text-green-800' :
                                       att.status === 'Sakit' ? 'bg-yellow-100 text-yellow-800' :
                                       'bg-red-100 text-red-800'
                                    }`}>
                                       {att.status}
                                    </span>
                                 ) : <span className="text-slate-400 italic font-normal">Belum dicatat</span>}
                              </td>
                              <td className="px-6 py-4 text-right flex justify-end gap-2">
                                 <Button size="sm" onClick={() => markAttendance(siswa.id, siswa.name, 'siswa', 'Hadir')} className="h-8 text-xs bg-green-500 hover:bg-green-600 text-white">Hadir</Button>
                                 <Button size="sm" onClick={() => markAttendance(siswa.id, siswa.name, 'siswa', 'Sakit')} className="h-8 text-xs bg-yellow-500 hover:bg-yellow-600 text-white">Sakit</Button>
                                 <Button size="sm" onClick={() => markAttendance(siswa.id, siswa.name, 'siswa', 'Alpa')} className="h-8 text-xs bg-red-500 hover:bg-red-600 text-white">Alpa</Button>
                              </td>
                           </tr>
                        )
                     })}
                  </tbody>
               </table>
            </div>
         </Card>
      )}

      {activeTab === 'absensi_staf' && (
         <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100 p-4">
               <CardTitle className="text-lg">Absensi Harian Staf & Guru ({new Date().toLocaleDateString('id-ID')})</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
               <table className="w-full text-sm text-left border-collapse">
                  <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
                     <tr>
                        <th className="px-6 py-4 font-semibold">Nama Staf / Guru</th>
                        <th className="px-6 py-4 font-semibold">Unit</th>
                        <th className="px-6 py-4 font-semibold">Status Saat Ini</th>
                        <th className="px-6 py-4 font-semibold text-right">Tandai Kehadiran</th>
                     </tr>
                  </thead>
                  <tbody>
                     {loading ? <tr><td colSpan={4} className="text-center py-4 text-slate-500">Memuat data...</td></tr> : 
                     staffList.length === 0 ? <tr><td colSpan={4} className="text-center py-4 text-slate-500">Tidak ada data staf.</td></tr> :
                     staffList.map(staf => {
                        const att = attendanceRecords.find(a => a.personId === staf.id && a.type === 'staf');
                        return (
                           <tr key={staf.id} className="border-b border-slate-50 last:border-0 hover:bg-blue-50/20 transition-colors">
                              <td className="px-6 py-4 font-medium text-slate-800">{staf.name}</td>
                              <td className="px-6 py-4 text-slate-600">{staf.unit}</td>
                              <td className="px-6 py-4 font-bold text-slate-700">
                                 {att ? (
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                       att.status === 'Hadir' ? 'bg-green-100 text-green-800' :
                                       att.status === 'Sakit' ? 'bg-yellow-100 text-yellow-800' :
                                       'bg-blue-100 text-blue-800'
                                    }`}>
                                       {att.status}
                                    </span>
                                 ) : <span className="text-slate-400 italic font-normal">Belum dicatat</span>}
                              </td>
                              <td className="px-6 py-4 text-right flex justify-end gap-2">
                                 <Button size="sm" onClick={() => markAttendance(staf.id, staf.name, 'staf', 'Hadir')} className="h-8 text-xs bg-green-500 hover:bg-green-600 text-white">Hadir</Button>
                                 <Button size="sm" onClick={() => markAttendance(staf.id, staf.name, 'staf', 'Sakit')} className="h-8 text-xs bg-yellow-500 hover:bg-yellow-600 text-white">Sakit</Button>
                                 <Button size="sm" onClick={() => markAttendance(staf.id, staf.name, 'staf', 'Izin')} className="h-8 text-xs bg-blue-500 hover:bg-blue-600 text-white">Izin</Button>
                              </td>
                           </tr>
                        )
                     })}
                  </tbody>
               </table>
            </div>
         </Card>
      )}

    </div>
  );
}
