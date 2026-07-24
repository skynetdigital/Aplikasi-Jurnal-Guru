export type ModuleActionPermissions = {
  kbm: { read: boolean; manage: boolean; import: boolean };
  piket: { read: boolean; manage: boolean; dispensasi: boolean };
  bk: { read: boolean; manage: boolean; panggilanOrtu: boolean };
  pelanggaran: { read: boolean; report: boolean; manage: boolean };
  absensi: { read: boolean; write: boolean };
  jurnal: { read: boolean; write: boolean };
  nilai: { read: boolean; write: boolean };
  ekstra: { read: boolean; manage: boolean; nilai: boolean };
};

export const DEFAULT_ROLE_PERMISSIONS: Record<string, ModuleActionPermissions> = {
  ADMIN: {
    kbm: { read: true, manage: true, import: true },
    piket: { read: true, manage: true, dispensasi: true },
    bk: { read: true, manage: true, panggilanOrtu: true },
    pelanggaran: { read: true, report: true, manage: true },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: true, nilai: true },
  },
  KEPALA_SEKOLAH: {
    kbm: { read: true, manage: true, import: true },
    piket: { read: true, manage: true, dispensasi: true },
    bk: { read: true, manage: true, panggilanOrtu: true },
    pelanggaran: { read: true, report: true, manage: true },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: true, nilai: true },
  },
  WAKA_KURIKULUM: {
    kbm: { read: true, manage: true, import: true },
    piket: { read: true, manage: true, dispensasi: true },
    bk: { read: true, manage: false, panggilanOrtu: false },
    pelanggaran: { read: true, report: true, manage: false },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: true, nilai: true },
  },
  WAKA_KESISWAAN: {
    kbm: { read: true, manage: false, import: false },
    piket: { read: true, manage: false, dispensasi: true },
    bk: { read: true, manage: true, panggilanOrtu: true },
    pelanggaran: { read: true, report: true, manage: true },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: true, nilai: true },
  },
  WAKIL_KEPALA_SEKOLAH: {
    kbm: { read: true, manage: true, import: true },
    piket: { read: true, manage: true, dispensasi: true },
    bk: { read: true, manage: true, panggilanOrtu: true },
    pelanggaran: { read: true, report: true, manage: true },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: true, nilai: true },
  },
  GURU_BK: {
    kbm: { read: true, manage: false, import: false },
    piket: { read: true, manage: false, dispensasi: false },
    bk: { read: true, manage: true, panggilanOrtu: true },
    pelanggaran: { read: true, report: true, manage: true },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: false, nilai: false },
  },
  WALI_KELAS: {
    kbm: { read: true, manage: false, import: false },
    piket: { read: true, manage: false, dispensasi: false },
    bk: { read: true, manage: false, panggilanOrtu: false },
    pelanggaran: { read: true, report: true, manage: false },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: false, nilai: false },
  },
  GURU_MAPEL: {
    kbm: { read: true, manage: false, import: false },
    piket: { read: true, manage: false, dispensasi: false },
    bk: { read: true, manage: false, panggilanOrtu: false },
    pelanggaran: { read: true, report: true, manage: false },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: false, nilai: false },
  },
  GURU_PIKET: {
    kbm: { read: true, manage: false, import: false },
    piket: { read: true, manage: false, dispensasi: true },
    bk: { read: true, manage: false, panggilanOrtu: false },
    pelanggaran: { read: true, report: true, manage: false },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: false, nilai: false },
  },
  PEMBINA_EKSTRA: {
    kbm: { read: true, manage: false, import: false },
    piket: { read: true, manage: false, dispensasi: false },
    bk: { read: true, manage: false, panggilanOrtu: false },
    pelanggaran: { read: true, report: true, manage: false },
    absensi: { read: true, write: true },
    jurnal: { read: true, write: true },
    nilai: { read: true, write: true },
    ekstra: { read: true, manage: false, nilai: true },
  },
};
