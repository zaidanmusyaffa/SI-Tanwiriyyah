import React, { useState } from 'react';
import { loginWithGoogle, loginWithEmail, registerWithEmail, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from './ui/button';
import { BookOpen, Eye, EyeOff, Mail, Lock, User, Phone, Briefcase, Building, ShieldCheck } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

export function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [unit, setUnit] = useState('');
  const [role, setRole] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Password Strength
  const evaluatePassword = (pass: string) => {
    let score = 0;
    if (pass.length > 7) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score; // 0 to 4
  };

  const passScore = evaluatePassword(password);
  let passStrengthLabel = 'Sangat Lemah';
  let passStrengthColor = 'bg-red-500';
  if (passScore === 2) { passStrengthLabel = 'Sedang'; passStrengthColor = 'bg-amber-500'; }
  if (passScore === 3) { passStrengthLabel = 'Kuat'; passStrengthColor = 'bg-blue-400'; }
  if (passScore === 4) { passStrengthLabel = 'Sangat Kuat'; passStrengthColor = 'bg-[#1E3A8A]'; }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        if (!email || !password) throw new Error("Mohon isi email dan password.");
        await loginWithEmail(email, password);
        toast.success("Berhasil masuk!");
      } else {
        if (!fullName || !email || !phone || !unit || !role || !password) {
          throw new Error("Mohon lengkapi seluruh field pendaftaran.");
        }
        if (password.length < 8) {
          throw new Error("Password harus minimal 8 karakter.");
        }
        if (password !== confirmPassword) {
          throw new Error("Konfirmasi password tidak cocok.");
        }
        if (!agreeTerms) {
          throw new Error("Anda harus menyetujui syarat & kebijakan privasi.");
        }

        const cred = await registerWithEmail(email, password);
        
        // Save user data
        await setDoc(doc(db, 'users', cred.user.uid), {
          name: fullName,
          email: email,
          phone: phone,
          unit: unit,
          role: role,
          createdAt: new Date().toISOString()
        });

        toast.success("Pendaftaran berhasil, selamat datang!");
      }
    } catch (err: any) {
      console.error(err);
      let msg = "Terjadi kesalahan. Silakan coba lagi.";
      if (err.message) msg = err.message;
      if (err.code === 'auth/email-already-in-use') msg = "Email sudah terdaftar.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') msg = "Email atau password salah.";
      if (err.code === 'auth/too-many-requests') msg = "Terlalu banyak percobaan. Silakan tunggu beberapa saat.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setPassword('');
    setConfirmPassword('');
    setEmail('');
    setFullName('');
    setPhone('');
    setUnit('');
    setRole('');
    setShowPassword(false);
    setAgreeTerms(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 font-sans text-slate-800 relative overflow-hidden bg-slate-50/50 backdrop-blur-[2px]">
      {/* Background Emerald Islamic pattern glassmorphism */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
              }}></div>
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-600/10 pointer-events-none"></div>
      
      <Toaster position="top-center" />
      
      {/* Decorative background blobs - Animated and Futuristic */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#1E3A8A]/15 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] bg-amber-400/10 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '3s' }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`w-full ${isLogin ? 'max-w-md' : 'max-w-2xl'} bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border border-white overflow-hidden relative z-10 transition-all duration-500 ease-in-out`}
      >
        <div className="flex flex-col md:flex-row h-full">
          {/* Form Section */}
          <div className="flex-1 p-8 sm:p-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-[#1e40af] flex items-center justify-center text-white shadow-md">
                 <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-blue-900 leading-tight">Tanwiriyyah</h2>
                <p className="text-[10px] text-amber-600 uppercase tracking-widest font-bold">App Management</p>
              </div>
            </div>

            <div className="mb-8">
               <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
                 {isLogin ? "Selamat Datang Kembali" : "Buat Akun Baru"}
               </h1>
               <p className="text-slate-500 text-sm">
                 {isLogin ? "Silakan masuk untuk mengakses sistem manajemen yayasan." : "Lengkapi formulir di bawah untuk mendaftar ke dalam sistem."}
               </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              <AnimatePresence mode="popLayout">
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2"
                  >
                    <div className="space-y-1.5 col-span-2">
                      <label className="text-sm font-medium text-slate-700">Nama Lengkap</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                        <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm" placeholder="Nama lengkap Anda..." />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Nomor HP</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                        <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm" placeholder="08xxx..." />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700">Unit Pendidikan</label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                        <select required value={unit} onChange={e => setUnit(e.target.value)} className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm appearance-none cursor-pointer">
                          <option value="" disabled>Pilih Unit...</option>
                          <option value="RA">RA (Raudhatul Athfal)</option>
                          <option value="MI">MI (Madrasah Ibtidaiyyah)</option>
                          <option value="DTA">DTA</option>
                          <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                          <option value="MA">MA (Madrasah Aliyah)</option>
                          <option value="Ponpes">Pondok Pesantren</option>
                          <option value="BLKK">BLKK</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 col-span-2">
                      <label className="text-sm font-medium text-slate-700">Peran Pengguna</label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                        <select required value={role} onChange={e => setRole(e.target.value)} className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm appearance-none cursor-pointer">
                          <option value="" disabled>Pilih Peran...</option>
                          <option value="Admin/Staff">Admin / Staff / Tata Usaha</option>
                          <option value="Guru/Asatidz">Guru / Asatidz</option>
                          <option value="Wali Murid">Wali Murid</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">{isLogin ? 'Email / Username' : 'Email Aktif'}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm" placeholder="anda@email.com" />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                   <label className="text-sm font-medium text-slate-700">Password</label>
                   {isLogin && <a href="#" className="text-xs font-semibold text-blue-600 hover:text-[#1E3A8A] transition-colors">Lupa Password?</a>}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                  <input type={showPassword ? "text" : "password"} required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 focus:outline-none p-1 rounded transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {!isLogin && password && (
                  <div className="pt-1">
                    <div className="flex justify-between items-center mb-1 text-[10px] font-medium text-slate-500">
                      <span>Kekuatan Password: {passStrengthLabel}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-1">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className={`h-full flex-1 rounded-full transition-all duration-300 ${i < (passScore || 1) ? passStrengthColor : 'bg-transparent'}`} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-1.5 pt-2"
                >
                  <label className="text-sm font-medium text-slate-700">Konfirmasi Password</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600/60" />
                    <input type={showConfirmPassword ? "text" : "password"} required minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm" placeholder="••••••••" />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 focus:outline-none p-1 rounded transition-colors">
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </motion.div>
              )}

              {isLogin ? (
                <div className="py-2 flex items-center gap-2">
                   <input type="checkbox" id="remember" className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500/30 accent-blue-600 cursor-pointer" />
                   <label htmlFor="remember" className="text-sm text-slate-600 cursor-pointer select-none">Ingat Saya</label>
                </div>
              ) : (
                <div className="py-2 flex items-start gap-2">
                   <input type="checkbox" required id="terms" checked={agreeTerms} onChange={e => setAgreeTerms(e.target.checked)} className="w-4 h-4 mt-1 rounded text-blue-600 border-slate-300 focus:ring-blue-500/30 accent-blue-600 cursor-pointer flex-shrink-0" />
                   <label htmlFor="terms" className="text-xs text-slate-600 cursor-pointer select-none leading-relaxed">
                     Saya menyetujui syarat & kebijakan privasi yang berlaku di lingkungan sistem manajemen Yayasan Tanwiriyyah.
                   </label>
                </div>
              )}

              <Button disabled={loading} type="submit" className="w-full h-11 sm:h-12 text-sm sm:text-base font-bold bg-[#1E3A8A] hover:bg-[#1e40af] text-white rounded-xl shadow-lg shadow-blue-900/20 hover:shadow-blue-900/30 transition-all mt-4">
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    Memproses...
                  </div>
                ) : (
                  isLogin ? "Log In ke Sistem" : "Daftar Sekarang"
                )}
              </Button>
            </form>

            <div className="mt-8">
              <div className="relative flex items-center justify-center my-6">
                 <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                 <span className="relative bg-white px-3 text-xs font-semibold text-slate-400 uppercase tracking-widest">atau</span>
              </div>
              
              <Button type="button" onClick={async () => {
                setLoading(true);
                try {
                  await loginWithGoogle();
                  toast.success("Berhasil masuk dengan Google!");
                } catch(e: any) {
                  toast.error("Gagal masuk dengan Google.");
                } finally {
                  setLoading(false);
                }
              }} variant="outline" className="w-full h-11 sm:h-12 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm">
                <svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0112 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115z" /> <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 01-6.723-4.823l-4.04 3.067A11.966 11.966 0 0012 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987z" /> <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21z" /> <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 014.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 000 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067z" /></svg>
                Lanjutkan dengan Google
              </Button>
            </div>

            <p className="mt-8 text-center text-sm text-slate-600 font-medium">
              {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
              <button type="button" onClick={toggleMode} className="text-blue-600 hover:text-[#1e40af] font-bold hover:underline underline-offset-4 transition-all">
                {isLogin ? "Daftar di sini" : "Log In"}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

