import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function LoadingScreen() {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-50/50 backdrop-blur-[2px] overflow-hidden">
      {/* Background Emerald Islamic pattern glassmorphism */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
              }}></div>
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-600/10 pointer-events-none"></div>
      
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#1E3A8A]/15 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-400/10 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="absolute top-[40%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '0.5s' }}></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative mb-6">
          <motion.div 
            animate={{ 
              rotate: [0, 5, -5, 0],
              y: [0, -10, 0]
            }}
            transition={{ 
              repeat: Infinity,
              duration: 4,
              ease: "easeInOut"
            }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-[#1e40af] flex items-center justify-center text-white shadow-xl shadow-blue-900/30 relative z-10"
          >
             <BookOpen className="w-10 h-10" />
          </motion.div>
          {/* Ripple effects */}
          <div className="absolute inset-0 rounded-2xl border-4 border-blue-400 opacity-20 animate-ping" style={{ animationDuration: '2s' }}></div>
          <div className="absolute inset-[-10px] rounded-3xl border-2 border-blue-300 opacity-10 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}></div>
        </div>

        <motion.div
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.3 }}
           className="text-center"
        >
          <h2 className="text-2xl font-bold text-blue-900 leading-tight mb-2 tracking-tight">
            Sistem Manajemen Tanwiriyyah
          </h2>
          <div className="flex items-center justify-center gap-1">
             <div className="h-1.5 w-12 bg-slate-200 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-[#1E3A8A] rounded-full"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                />
             </div>
             <p className="text-sm text-slate-500 font-medium ml-2 min-w-[100px] text-left">
               Memuat data{dots}
             </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
