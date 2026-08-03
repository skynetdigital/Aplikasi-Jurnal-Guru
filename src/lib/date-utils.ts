/**
 * Utility untuk Sinkronisasi Waktu Perangkat (WIB, WITA, WIT)
 */

export type IndonesianTimezone = "WIB" | "WITA" | "WIT" | string;

/**
 * Mendapatkan nama zona waktu lokal dari perangkat browser pengguna
 */
export function getClientTimezoneLabel(): IndonesianTimezone {
  if (typeof window === "undefined") return "WIB";

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offsetMinutes = new Date().getTimezoneOffset();
    const offsetHours = -offsetMinutes / 60;

    if (offsetHours === 7 || timeZone.includes("Jakarta") || timeZone.includes("Pontianak")) {
      return "WIB";
    } else if (offsetHours === 8 || timeZone.includes("Makassar") || timeZone.includes("Denpasar") || timeZone.includes("Ujung_Pandang")) {
      return "WITA";
    } else if (offsetHours === 9 || timeZone.includes("Jayapura") || timeZone.includes("Ambon")) {
      return "WIT";
    }

    return `UTC+${offsetHours}`;
  } catch {
    return "WIB";
  }
}

/**
 * Format Tanggal menurut waktu lokal perangkat dalam Bahasa Indonesia
 */
export function formatDateIndonesian(
  dateInput: Date | string | number,
  includeTime: boolean = false
): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "-";

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
  }

  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

/**
 * Format Jam Menurut Waktu Lokal Perangkat (HH:mm)
 */
export function formatTimeLocal(dateInput: Date | string | number): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "--:--";

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Menghitung rentang awal hari (00:00:00) dan akhir hari (23:59:59)
 * aman untuk query database terlepas dari zona waktu server
 */
export function getStartAndEndOfDay(dateInput: Date | string = new Date()) {
  const d = new Date(dateInput);
  const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  return { startOfDay, endOfDay };
}

/**
 * Mendapatkan string tanggal hari ini dalam format YYYY-MM-DD menurut waktu lokal perangkat (bukan UTC/Greenwich)
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Mengubah Date atau string menjadi format YYYY-MM-DD menurut waktu lokal perangkat
 */
export function toLocalDateString(dateInput?: Date | string | null): string {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
