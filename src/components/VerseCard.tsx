import type { LearningUnit } from '@/types/api'
import { Badge } from './ui/badge'
import { humanizeRuleName } from '@/lib/utils' // <-- TAMBAHKAN IMPORT INI

interface VerseCardProps {
  unit: LearningUnit
  activeFilters: string[] // <-- TERIMA PROP BARU INI
  onClick: () => void;
}

export default function VerseCard({ unit, activeFilters, onClick }: VerseCardProps) {
  // Buat Set untuk pencarian yang lebih cepat
  const activeFilterSet = new Set(activeFilters)

  return (
    <div className="border rounded-lg p-4 mb-4 bg-white shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer" onClick={onClick}>
      {/* --- NEW: Verse reference header --- */}
      <div className="mb-3 pb-2 border-b">
        <h4 className="font-semibold text-gray-800">
          {unit.surah_name} [{unit.surah_number}:{unit.verse_number}]
        </h4>
      </div>

      <p 
        className="text-2xl text-right font-serif leading-relaxed mb-4"
        dir="rtl"
        lang="ar"
      >
        {unit.text_snippet}
      </p>
      <div className="flex flex-wrap gap-2">
        {unit.rules.map((rule) => {
          // --- LOGIKA BARU UNTUK HIGHLIGHTING ---
          const isActive = activeFilterSet.has(rule) || 
                           unit.rules.some(r => activeFilterSet.has(r.split('_')[0])) // Highlight jika grupnya aktif (misal, "idghaam")

          return (
            <Badge 
              key={rule} 
              variant={isActive ? "default" : "secondary"} // <-- GANTI VARIANT SECARA KONDISIONAL
            >
              {humanizeRuleName(rule)} {/* <-- GUNAKAN FUNGSI HUMANIZER */}
            </Badge>
          )
        })}
      </div>
    </div>
  )
}