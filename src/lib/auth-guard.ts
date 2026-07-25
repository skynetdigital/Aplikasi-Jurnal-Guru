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
 * Helper to fetch resolved permissions matrix for a role
 */
export async function getUserPermissions(role: string): Promise<Record<string, Record<string, boolean>>> {
  // Admin always has full access (we simulate full truth map)
  if (role === "ADMIN") {
    return DEFAULT_ROLE_PERMISSIONS["ADMIN"] as Record<string, Record<string, boolean>>;
  }

  try {
    const dbRole = await prisma.hakAksesRole.findUnique({
      where: { role: role as any },
    });

    if (dbRole && dbRole.permissions) {
      return dbRole.permissions as Record<string, Record<string, boolean>>;
    }
  } catch (err) {
    console.error("Failed to fetch permissions from DB", err);
  }

  // Fallback
  const fallback = DEFAULT_ROLE_PERMISSIONS[role as keyof typeof DEFAULT_ROLE_PERMISSIONS];
  return (fallback || {}) as Record<string, Record<string, boolean>>;
}

/**
 * Memverifikasi role user memiliki izin aksi tertentu pada modul tertentu.
 * Admin selalu mendapat akses penuh tanpa cek DB.
 * Fallback ke DEFAULT_ROLE_PERMISSIONS jika belum ada konfigurasi di DB.
 */
export async function requireRole(module: ModuleKey, action: ActionKey) {
  const session = await requireAuth();
  const role = session.user.role as string;

  if (role === "ADMIN") return session;

  const perms = await getUserPermissions(role);
  const hasAccess = !!perms[module as string]?.[action as string];

  if (!hasAccess) {
    throw new Error(
      `Akses ditolak! Anda tidak memiliki izin untuk melakukan aksi ini.`
    );
  }

  return session;
}
