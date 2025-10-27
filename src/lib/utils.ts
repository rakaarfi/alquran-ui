import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// --- NEW: Custom Rule Name Mapping Dictionary ---
const ruleNameMap = new Map<string, string>([
  // Hukum Ra'
  ['ra_tafkhim_fathah_dhammah', "Ra Tafkhim: رَ / رُ"],
  ['ra_tafkhim_sukun_qbl_fathah_dhammah', "Ra Tafkhim: رْ ← ـَـ / ـُـ"],
  ['ra_tafkhim_sukun_qbl_hamzatul_wasal', "Ra Tafkhim: رْ ← ٱ"],
  ['ra_tafkhim_sukun_qbl_kasrah_ba_istila', "Ra Tafkhim: Huruf Isti'la ← رْ ← ـِـ"],
  ['ra_tafkhim_waqaf_potential', "Ra Tafkhim (Waqaf): رْ ← ـَـ / ـُـ / ـْـ"],
  ['ra_tarqiq_kasrah', "Ra Tarqiq: رِ"],
  ['ra_tarqiq_sukun_qbl_kasrah', "Ra Tarqiq: (bukan Isti'la) ← رْ ← ـِـ"],
  ['ra_tarqiq_sukun_qbl_ya_sukun', "Ra Tarqiq: رْ ← يْ"],
  ['ra_tarqiq_waqaf_potential', "Ra Tarqiq (Waqaf): رْ ← ـِـ"],
  ['ra_jawazul_wajhain', "Ra Jawazul Wajhain"],

  // Hukum Nun Sukun & Tanwin
  ['ghunnah_mushaddadah', "Ghunnah: نّ / مّ"],
  ['idghaam_bilaa_ghunnah', "Idgham Bilaa Ghunnah"],
  ['idghaam_kamil_bighunnah', "Idgham Kamil Bighunnah"],
  ['idghaam_naqis_bighunnah', "Idgham Naqis Bighunnah"],

  // Lain-lain
  ['harf_lin', "Huruf Lin: ـَـوْ / ـَـيْ"],
  ['madd_aridh_lissukun_potential', "Mad 'Aridh Lissukun (Waqaf)"],
  ['madd_lin_potential', "Mad Lin (Waqaf)"],
  ['qalqalah_kubra_potential', "Qalqalah Kubra (Waqaf)"],
  ['madd_tabii_harfi', "Mad Thabi'i Harfi"],
  ['madd_lazim_harfi_mutsaqqal', "Mad Lazim Harfi Mutsaqqal"],
  ['madd_lazim_harfi_mukhaffaf', "Mad Lazim Harfi Mukhaffaf"],
  ['madd_lazim_kalimi_mutsaqqal', "Mad Lazim Kalimi Mutsaqqal"],
  ['madd_lazim_kalimi_mukhaffaf', "Mad Lazim Kalimi Mukhaffaf"],
])

// --- UPDATED: Humanizer function now uses the dictionary ---
export function humanizeRuleName(snakeCase: string): string {
  if (!snakeCase) return ''

  // 1. Check for a custom mapping first
  if (ruleNameMap.has(snakeCase)) {
    return ruleNameMap.get(snakeCase)!
  }

  // 2. Fallback to the default snake_case to Title Case conversion
  return snakeCase
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
