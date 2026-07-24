import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth";
import { prisma } from "./prisma";
import { DEFAULT_ROLE_PERMISSIONS } from "./permissions";

/**
 * Memverifikasi sesi login yang aktif.
 * Throw error jika tidak ada sesi, sehingga actions bisa menangkap
 * dalam try-catch dan mengembalikan { error: "..." }.
 */
export async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    throw new Error("Sesi tidak valid atau telah berakhir. Silakan login kembali.");
  }
  return session;
}

type ModuleKey = keyof (typeof DEFAULT_ROLE_PERMISSIONS)["ADMIN"];
type ActionKey =
  | "read"
  | "write"
  | "manage"
  | "import"
  | "report"
  | "dispensasi"
  | "panggilanOrtu"
  | "nilai";

/**
 * Memverifikasi role user memiliki izin aksi tertentu pada modul tertentu.
 * Admin selalu mendapat akses penuh tanpa cek DB.
 * Fallback ke DEFAULT_ROLE_PERMISSIONS jika belum ada konfigurasi di DB.
 */
export async function requireRole(module: ModuleKey, action: ActionKey) {
  const session = await requireAuth();
  const role = session.user.role as string;

  // Admin selalu full access
  if (role === "ADMIN") return session;

  let hasAccess = false;

  try {
    const dbRole = await prisma.hakAksesRole.findUnique({
      where: { role: role as any },
    });

    if (dbRole && dbRole.permissions) {
      const perms = dbRole.permissions as Record<string, Record<string, boolean>>;
      hasAccess = !!perms[module as string]?.[action as string];
    } else {
      const fallback =
        DEFAULT_ROLE_PERMISSIONS[role as keyof typeof DEFAULT_ROLE_PERMISSIONS];
      if (fallback) {
        hasAccess = !!(fallback as any)[module as string]?.[action as string];
      }
    }
  } catch {
    // Jika query DB gagal, fallback ke default permissions
    const fallback =
      DEFAULT_ROLE_PERMISSIONS[role as keyof typeof DEFAULT_ROLE_PERMISSIONS];
    if (fallback) {
      hasAccess = !!(fallback as any)[module as string]?.[action as string];
    }
  }

  if (!hasAccess) {
    throw new Error(
      `Akses ditolak! Anda tidak memiliki izin untuk melakukan aksi ini.`
    );
  }

  return session;
}
