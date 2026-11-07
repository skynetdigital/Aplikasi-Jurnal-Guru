"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Loader2, School } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Terjadi kesalahan sistem.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Decorative ambient background shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none" />
      
      <div className="w-full max-w-sm sm:max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-white/10 dark:bg-slate-900/40 backdrop-blur-2xl border border-white/20 dark:border-slate-800 rounded-[28px] shadow-2xl p-6 sm:p-8 transition-all">
          
          {/* Header Brand */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <School size={28} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">SIMAS</h1>
            <p className="text-blue-200/80 text-xs sm:text-sm mt-1">Sistem Informasi Manajemen Sekolah</p>
          </div>

          {error && (
            <div className="bg-rose-500/20 border border-rose-500/40 text-rose-100 px-4 py-3 rounded-2xl mb-5 text-xs sm:text-sm backdrop-blur-md animate-in fade-in duration-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <div className="space-y-1.5">
              <label className="text-blue-100/90 text-xs font-semibold ml-1">Username / NIP</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-200/60">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-4 h-12 border border-white/20 dark:border-slate-700 rounded-2xl bg-white/10 dark:bg-slate-900/60 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm transition-all"
                  placeholder="Masukkan username atau NIP"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-blue-100/90 text-xs font-semibold ml-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-200/60">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-4 h-12 border border-white/20 dark:border-slate-700 rounded-2xl bg-white/10 dark:bg-slate-900/60 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm transition-all"
                  placeholder="Masukkan password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 h-12 px-5 rounded-full shadow-lg text-sm font-bold text-blue-900 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] mt-2 select-none"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin text-blue-900" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Masuk ke Dashboard</span>
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-white/40 text-[11px] leading-relaxed">
              &copy; {new Date().getFullYear()} Hak Cipta Dilindungi.<br />
              Sistem Informasi Manajemen Sekolah
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
