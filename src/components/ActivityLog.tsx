import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { getOptimizedCollection } from '../lib/db-service';
import { Activity, Clock } from 'lucide-react';
import { useDensity } from '../lib/density-context';

export function ActivityLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { density } = useDensity();
  const isCompact = density === 'compact';

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await getOptimizedCollection('activity_logs', [orderBy('timestamp', 'desc'), limit(50)], 'activity_logs_50');
        setLogs(data);
      } catch (error) {
        console.error('Error fetching logs:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-1">Log Aktivitas</h1>
          <p className="text-slate-500 text-sm">Riwayat tindakan administratif pada sistem.</p>
        </div>
      </div>

      <Card className="rounded-xl border-slate-200/60 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50 border-b border-slate-100 p-4 flex flex-row items-center gap-2">
          <Activity className="w-5 h-5 text-slate-500" />
          <CardTitle className="text-lg">Riwayat Terbaru</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-500/70 uppercase bg-slate-50/30 backdrop-blur-sm">
              <tr>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Waktu</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Pengguna</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Modul</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Tindakan</th>
                <th className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-semibold`}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">Memuat riwayat...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">Belum ada aktivitas.</td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-600 flex items-center gap-2`}>
                      <Clock className="w-3 h-3 text-slate-400" />
                      {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleString('id-ID') : 'Baru saja'}
                    </td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-slate-800`}>{log.userName}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-600`}>
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs font-semibold text-slate-600">{log.module}</span>
                    </td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} font-medium text-slate-700`}>{log.action}</td>
                    <td className={`px-6 ${isCompact ? 'py-2' : 'py-4'} text-slate-500`}>{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
