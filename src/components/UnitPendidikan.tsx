import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Building2, Edit2, Users, GraduationCap } from 'lucide-react';
import { Button } from './ui/button';

export function UnitPendidikan() {
  const units = [
    { name: 'MTs', fullName: 'Madrasah Tsanawiyah', activeSiswa: 154, teachers: 24, status: 'Aktif' },
    { name: 'MA', fullName: 'Madrasah Aliyah', activeSiswa: 186, teachers: 28, status: 'Aktif' },
    { name: 'RA', fullName: 'Raudhatul Athfal', activeSiswa: 42, teachers: 6, status: 'Aktif' },
    { name: 'MI', fullName: 'Madrasah Ibtidaiyyah', activeSiswa: 120, teachers: 15, status: 'Aktif' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Unit Pendidikan</h1>
          <p className="text-slate-500 text-sm">Manajemen instansi dan unit pendidikan di bawah naungan Yayasan.</p>
        </div>
        <Button className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white">Tambah Unit</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {units.map((unit, idx) => (
          <Card key={idx} className="rounded-2xl border-slate-200/60 shadow-sm overflow-hidden flex flex-col">
            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
               <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-[#1E3A8A]">
                       <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-slate-800">{unit.name}</CardTitle>
                      <p className="text-xs text-slate-500">{unit.fullName}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-blue-100 text-[#1e40af] text-[10px] font-bold uppercase rounded">
                    {unit.status}
                  </span>
               </div>
            </CardHeader>
            <CardContent className="p-6 flex-1">
              <div className="space-y-4">
                 <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Users className="w-4 h-4" />
                      <span className="text-sm font-medium">Siswa Aktif</span>
                    </div>
                    <span className="text-lg font-bold text-slate-800">{unit.activeSiswa}</span>
                 </div>
                 <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 text-slate-600">
                      <GraduationCap className="w-4 h-4" />
                      <span className="text-sm font-medium">Dewan Guru</span>
                    </div>
                    <span className="text-lg font-bold text-slate-800">{unit.teachers}</span>
                 </div>
              </div>
            </CardContent>
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
               <Button variant="outline" size="sm" className="text-slate-600 hover:text-slate-900 border-slate-200">
                  <Edit2 className="w-4 h-4 mr-2" /> Kelola Detail
               </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
