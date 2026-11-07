"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { changeInitialPassword } from "@/app/actions/auth";
import { Lock, Save, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { signOut } from "next-auth/react";

export default function UbahPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const res = await changeInitialPassword(formData);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      toast.success("Password berhasil diperbarui! Silakan login kembali dengan password baru.");
      
      // Force relogin to update the session with the new mustChangePassword flag
      setTimeout(() => {
        signOut({ callbackUrl: "/login" });
      }, 1500);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[28px] shadow-xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 animate-in fade-in duration-300">
        <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
          <div className="w-14 h-14 bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mb-3 shadow-xs">
            <ShieldAlert size={28} />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-1.5 tracking-tight">
            Pembaruan Keamanan
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
            Sebagai langkah keamanan, Anda diwajibkan untuk mengganti password bawaan sebelum dapat mengakses sistem.
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 p-3.5 rounded-2xl text-xs sm:text-sm mb-5 border border-rose-200 dark:border-rose-900/40 text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Password Baru
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock size={18} />
              </div>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-4 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock size={18} />
              </div>
              <input
                type="password"
                name="confirmPassword"
                required
                minLength={6}
                placeholder="Ketik ulang password baru"
                className="w-full pl-10 pr-4 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs sm:text-sm font-bold disabled:opacity-70 disabled:cursor-not-allowed mt-4 active:scale-95 select-none"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            <span>Simpan Password Baru</span>
          </button>
        </form>
      </div>
    </div>
  );
}
