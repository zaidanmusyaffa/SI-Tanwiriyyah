import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Bell, Calendar, Plus, Info, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';

export function Pengumuman() {
  const announcements = [
    { 
      id: 1, 
      title: 'Penerimaan Siswa Baru Gelombang 1 Dibuka', 
      date: '10 Mei 2026', 
      category: 'Info', 
      content: 'Penerimaan siswa baru untuk MA, MTs, dan RA resmi dibuka. Silakan koordinasi dengan panitia PSB Online terkait berkas yang masuk.',
      type: 'info'
    },
    { 
      id: 2, 
      title: 'Rapat Evaluasi Evaluasi Semester Ganjil', 
      date: '15 Mei 2026', 
      category: 'Guru & Staff', 
      content: 'Diingatkan kepada seluruh kepala madrasah dan guru untuk menghadiri rapat evaluasi akhir bulan.',
      type: 'warning'
    },
    { 
      id: 3, 
      title: 'Libur Idul Fitri', 
      date: '20 Mei 2026', 
      category: 'Umum', 
      content: 'Kegiatan belajar mengajar diliburkan mulai tanggal 20 Mei sampai 28 Mei.',
      type: 'info'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Pengumuman</h1>
          <p className="text-slate-500 text-sm">Papan informasi internal dan broadcast pengumuman.</p>
        </div>
        <Button className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white">
          <Plus className="w-4 h-4 mr-2" /> Buat Pengumuman
        </Button>
      </div>

      <div className="grid gap-4">
        {announcements.map((item) => (
          <Card key={item.id} className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <CardContent className="p-0 sm:flex">
              <div className={`sm:w-2 ${item.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
              <div className="p-6 flex-1">
                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded ${
                        item.type === 'warning' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-[#1e40af]'
                      }`}>
                        {item.category}
                      </span>
                      <span className="flex items-center text-xs text-slate-500">
                        <Calendar className="w-3 h-3 mr-1" /> {item.date}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">{item.title}</h3>
                  </div>
                  <div className="hidden sm:block">
                    {item.type === 'warning' ? (
                       <AlertCircle className="w-6 h-6 text-amber-400" />
                    ) : (
                       <Info className="w-6 h-6 text-blue-400" />
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.content}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
