import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { FileText, Printer, FileBadge, ArrowDownToLine, Signature, Archive } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from './ui/modal';

export function Administrasi() {
  const [selectedSurat, setSelectedSurat] = useState<string | null>(null);
  const adminDocs = [
    { title: 'Surat Keterangan Aktif Belajar', type: 'Siswa', desc: 'Pembuatan surat aktif sekolah untuk siswa.', icon: FileBadge, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Surat Keterangan Lulus (SKL)', type: 'Kelulusan', desc: 'Pembuatan SKL sementara sebelum ijazah.', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Surat Mutasi / Pindah', type: 'Siswa', desc: 'Administrasi siswa pindah sekolah/mutasi.', icon: Archive, color: 'text-amber-600', bg: 'bg-amber-100' },
    { title: 'Legalisir Dokumen', type: 'Umum', desc: 'Pencatatan legalisir Ijazah & Rapot.', icon: Signature, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  const handleAction = (title: string) => {
    setSelectedSurat(title);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Administrasi & Surat</h1>
          <p className="text-slate-500 text-sm">Pusat pelayanan administrasi Tata Usaha (TU) dan persuratan.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => toast.success("Membuka Log Surat...")} variant="outline" className="bg-white">
            <Archive className="w-4 h-4 mr-2" /> Log Surat
          </Button>
          <Button onClick={() => toast.success("Buat Surat Baru")} className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white">
            <FileText className="w-4 h-4 mr-2" /> Buat Draft Baru
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        {adminDocs.map((doc, idx) => (
           <Card key={idx} className="rounded-xl border-slate-200/60 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <doc.icon className={`w-24 h-24 ${doc.color}`} />
              </div>
              <CardContent className="p-6 relative z-10">
                 <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${doc.bg} ${doc.color}`}>
                       <doc.icon className="w-6 h-6" />
                    </div>
                    <span className="px-2 py-1 bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase rounded shadow-sm">
                      {doc.type}
                    </span>
                 </div>
                 <h3 className="font-bold text-lg text-slate-800 leading-tight mb-2">{doc.title}</h3>
                 <p className="text-sm text-slate-500 mb-6 line-clamp-2">{doc.desc}</p>
                 
                 <div className="flex gap-2">
                   <Button onClick={() => handleAction(doc.title)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors">
                      Kelola
                   </Button>
                 </div>
              </CardContent>
           </Card>
        ))}
      </div>

      <Card className="rounded-xl border-slate-200/60 shadow-sm mt-8">
        <CardHeader className="bg-slate-50 border-b border-slate-100 p-4">
          <div className="flex items-center justify-between">
             <CardTitle className="text-lg">Riwayat Persuratan Terbaru</CardTitle>
             <Button variant="ghost" size="sm" className="text-blue-600 hover:text-[#1e40af] hover:bg-blue-50">Lihat Semua</Button>
          </div>
        </CardHeader>
        <div className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-4 font-medium">No. Surat</th>
                <th className="px-6 py-4 font-medium">Jenis Surat</th>
                <th className="px-6 py-4 font-medium">Pemohon</th>
                <th className="px-6 py-4 font-medium">Tanggal</th>
                <th className="px-6 py-4 font-medium">Status / Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-transparent">
              <tr className="hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group cursor-default">
                <td className="px-6 py-4 font-medium text-slate-600">421.3/001/MTs-T/2026</td>
                <td className="px-6 py-4 text-slate-800 font-medium">Surat Keterangan Aktif</td>
                <td className="px-6 py-4 text-slate-600">Ahmad Rizky (Kelas 8A)</td>
                <td className="px-6 py-4 text-slate-500">18 Mei 2026</td>
                <td className="px-6 py-4">
                  <Button variant="outline" size="sm" className="text-blue-600 hover:bg-blue-50" onClick={() => toast("Cetak Surat: Keterangan Aktif...", {icon: '🖨️'})}>
                    <Printer className="w-3 h-3 mr-1" /> Cetak
                  </Button>
                </td>
              </tr>
              <tr className="hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group cursor-default">
                <td className="px-6 py-4 font-medium text-slate-600">421.3/002/MA-T/2026</td>
                <td className="px-6 py-4 text-slate-800 font-medium">Surat Mutasi Keluar</td>
                <td className="px-6 py-4 text-slate-600">M. Ilham Rafif (Kelas 11 IPA)</td>
                <td className="px-6 py-4 text-slate-500">16 Mei 2026</td>
                <td className="px-6 py-4">
                  <Button variant="outline" size="sm" className="text-blue-600 hover:bg-blue-50" onClick={() => toast("Cetak Surat: Mutasi Keluar...", {icon: '🖨️'})}>
                    <Printer className="w-3 h-3 mr-1" /> Cetak
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={!!selectedSurat} onClose={() => setSelectedSurat(null)} title={`Form Pelayanan: ${selectedSurat}`}>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success(`${selectedSurat} berhasil dibuat!`); setSelectedSurat(null); }}>
          <div className="space-y-2">
            <label className="text-sm font-medium">Nama Lengkap Pemohon (Siswa/Alumni)</label>
            <input type="text" className="w-full h-10 rounded-md border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-blue-600" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Nomor Induk / NISN</label>
            <input type="text" className="w-full h-10 rounded-md border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-blue-600" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Keperluan / Keterangan Tambahan</label>
            <textarea className="w-full rounded-md border border-slate-300 p-3 text-sm focus:ring-2 focus:ring-blue-600 min-h-[100px]"></textarea>
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setSelectedSurat(null)}>Batal</Button>
            <Button type="submit" className="bg-[#1E3A8A] text-white">Generate Surat</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
