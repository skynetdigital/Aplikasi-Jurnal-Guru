import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-500">
      <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
      <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Memuat Data...</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">Mohon tunggu sebentar</p>
    </div>
  );
}
