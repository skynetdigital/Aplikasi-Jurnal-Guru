"use client";

import { useState } from "react";
import { updateProfilSaya } from "@/app/actions/profil";
import { User, Lock, Save, Loader2, CheckCircle2, ShieldCheck, BadgeCheck } from "lucide-react";

interface ProfilClientProps {
  user: any;
}

export function ProfilClient({ user }: ProfilClientProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: user?.name || "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("password", form.password);

    const res = await updateProfilSaya(formData);
    setLoading(false);

    if (res?.error) {
      setError(res.error);
    } else {
      setMessage("Profil dan password Anda berhasil diperbarui!");
      setForm((prev) => ({ ...prev, password: "" }));
      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Profil Saya</h1>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Kelola data pribadi, informasi akun, dan kata sandi Anda.</p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top">
          <CheckCircle2 size={20} className="shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-2xl text-xs sm:text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Profile Card (M3 Elevated Container) */}
      <div className="bg-white dark:bg-slate-900 rounded-[24px] shadow-xs border border-slate-200/80 dark:border-slate-800 p-5 sm:p-8 space-y-6 transition-colors">
        <div className="flex items-center gap-4 sm:gap-5 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl sm:text-2xl shadow-md shrink-0">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
              {user?.name}
              <BadgeCheck size={18} className="text-blue-600 dark:text-blue-400 shrink-0" />
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 truncate">
              Username: <span className="text-slate-800 dark:text-slate-200 font-semibold">{user?.username}</span>
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 text-[11px] font-bold rounded-lg">
              <ShieldCheck size={12} />
              Role: {user?.role?.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 text-slate-400" size={18} />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-10 pr-4 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="Masukkan nama lengkap..."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Password Baru <span className="text-[11px] text-slate-400 font-normal">(Kosongkan jika tidak ingin mengubah)</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={18} />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-4 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all shadow-md shadow-blue-500/20 text-xs sm:text-sm font-bold disabled:opacity-50 active:scale-95 select-none"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              <span>Simpan Profil</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
