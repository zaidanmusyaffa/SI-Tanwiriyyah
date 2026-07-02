import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Search, Filter, Plus, Award } from 'lucide-react';
import { Button } from './ui/button';
import toast from 'react-hot-toast';
import { Modal } from './ui/modal';

export function Alumni() {
  const [selectedAlumni, setSelectedAlumni] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const dummyAlumni = [
    { id: 1, name: 'Ahmad Fauzan', unit: 'MA', graduationYear: '2023', lastStatus: 'Kuliah - UIN Sunan Gunung Djati' },
    { id: 2, name: 'Siti Sarah', unit: 'MTs', graduationYear: '2022', lastStatus: 'Melanjutkan ke SMA Khadijah' },
    { id: 3, name: 'Budi Santoso', unit: 'MA', graduationYear: '2021', lastStatus: 'Bekerja' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Data Alumni</h1>
          <p className="text-slate-500 text-sm">Direktori dan informasi lulusan Yayasan Madrasah Tanwiriyyah.</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Alumni
        </Button>
      </div>

      <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50 border-b border-slate-100 p-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 pl-9 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900" 
                placeholder="Cari nama alumni..." 
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <select className="flex h-10 w-full sm:w-auto rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900">
                <option value="">Semua Tahun</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
              </select>
              <select className="flex h-10 w-full sm:w-auto rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900">
                <option value="">Semua Unit</option>
                <option value="MA">MA</option>
                <option value="MTs">MTs</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-4 font-semibold">Nama Lengkap</th>
                <th className="px-6 py-4 font-semibold">Unit Lulusan</th>
                <th className="px-6 py-4 font-semibold">Tahun Lulus</th>
                <th className="px-6 py-4 font-semibold">Status / Pekerjaan</th>
                <th className="px-6 py-4 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-transparent">
              {dummyAlumni.map((alumni) => (
                <tr key={alumni.id} className="hover:bg-blue-50/40 transition-all duration-300 hover:shadow-[0_2px_10px_-3px_rgba(59,130,246,0.1)] group">
                  <td className="px-6 py-4 font-medium text-slate-900">{alumni.name}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-[#1e40af]">
                      {alumni.unit}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium">{alumni.graduationYear}</td>
                  <td className="px-6 py-4 text-slate-600">{alumni.lastStatus}</td>
                  <td className="px-6 py-4 text-right">
                    <Button onClick={() => setSelectedAlumni(alumni)} variant="ghost" size="sm" className="text-[#1E3A8A] hover:bg-blue-50 hover:text-[#1e40af]">Detail</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={!!selectedAlumni} onClose={() => setSelectedAlumni(null)} title="Profil Detail Alumni">
        {selectedAlumni && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
              <div className="w-16 h-16 bg-blue-100 text-[#1E3A8A] flex items-center justify-center font-bold text-xl rounded-full">
                {selectedAlumni.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-800">{selectedAlumni.name}</h3>
                <p className="text-slate-500">Lulusan Tahun {selectedAlumni.graduationYear}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-500 font-medium mb-1">Unit Lulusan</p>
                <p className="font-semibold text-slate-800">{selectedAlumni.unit}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Status/Kegiatan Saat Ini</p>
                <p className="font-semibold text-slate-800">{selectedAlumni.lastStatus}</p>
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSelectedAlumni(null)}>Tutup</Button>
              <Button onClick={() => {toast.success("Membuka halaman edit profil..."); setSelectedAlumni(null)}} className="bg-[#1E3A8A] text-white">Edit Profil</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Tambah Data Alumni Baru">
         <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("Data alumni berhasil ditambahkan!"); setIsAddOpen(false); }}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Nama Lengkap Alumni</label>
              <input type="text" className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Lulusan Dari Unit</label>
                <select className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 focus:ring-2 focus:ring-blue-600 focus:outline-none" required>
                   <option value="">Pilih Unit...</option>
                   <option value="MA">MA (Madrasah Aliyah)</option>
                   <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tahun Kelulusan</label>
                <input type="number" className="w-full flex h-10 rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none" required defaultValue={new Date().getFullYear()} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status / Kegiatan Saat Ini</label>
              <textarea className="w-full rounded-md border border-slate-300 p-3 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none min-h-[80px]" placeholder="Contoh: Kuliah di UIN, Bekerja di PT XYZ, dll.."></textarea>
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
