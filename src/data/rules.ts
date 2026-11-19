export interface RuleInfo {
  slug: string;
  label: string;
  group: string;
  short: string;
  detail: string;
}

export const rules: RuleInfo[] = [
  {
    slug: "izhar_halqi",
    label: "Izhar Halqi",
    group: "Nun Sukun & Tanwin",
    short: "Nun sukun atau tanwin bertemu huruf halqi, dibaca jelas tanpa dengung.",
    detail:
      "Bila nun sukun atau tanwin bertemu salah satu dari enam huruf halqi (ء هـ ع ح غ خ), nun dibaca jelas tanpa melebur dan tanpa dengung. Disebut halqi karena keenam hurufnya keluar dari tenggorokan.",
  },
  {
    slug: "idgham_bighunnah",
    label: "Idgham Bighunnah",
    group: "Nun Sukun & Tanwin",
    short: "Nun sukun atau tanwin bertemu ي م ن و, melebur dengan dengung.",
    detail:
      "Bila nun sukun atau tanwin bertemu salah satu huruf يَنْمُو (ya, nun, mim, wawu), nun hilang dan huruf berikutnya dibaca beridgham (melebur) disertai dengung sekitar dua harakat.",
  },
  {
    slug: "idgham_bilaghunnah",
    label: "Idgham Bilaghunnah",
    group: "Nun Sukun & Tanwin",
    short: "Nun sukun atau tanwin bertemu ل atau ر, melebur tanpa dengung.",
    detail:
      "Bila nun sukun atau tanwin bertemu lam atau ra, nun hilang dan huruf berikutnya melebur tanpa dengung. Terdapat empat tempat dalam Al-Qur'an di mana idgham ini tidak dilakukan saat dibaca menyambung (mis. الدنيا dan بُنْيَان).",
  },
  {
    slug: "idgham_mutajanisain",
    label: "Idgham Mutajanisain",
    group: "Nun Sukun & Tanwin",
    short: "Dua huruf semakhraj bertemu, huruf pertama sukun, dibaca melebur.",
    detail:
      "Bila huruf sukun bertemu huruf sesudahnya yang makhrajnya sama (mutajanis) — seperti dal bertemu dal pada قَدْ دَخَلُوا — huruf pertama melebur ke huruf kedua. Berlaku antar kata maupun dalam satu kata.",
  },
  {
    slug: "idgham_mutaqaribain",
    label: "Idgham Mutaqaribain",
    group: "Nun Sukun & Tanwin",
    short: "Dua huruf yang makhraj dan sifatnya berdekatan bertemu, dibaca melebur.",
    detail:
      "Bila huruf sukun bertemu huruf yang makhrajnya berdekatan dan sifatnya hampir sama (mutaqarib) — seperti ta bertemu tha pada قَالَتْ طَائِفَة — huruf pertama melebur ke huruf kedua.",
  },
  {
    slug: "iqlab",
    label: "Iqlab",
    group: "Nun Sukun & Tanwin",
    short: "Nun sukun atau tanwin bertemu ب, dibaca seperti mim berdengung.",
    detail:
      "Bila nun sukun atau tanwin bertemu huruf ba, nun berubah (iqlab) menjadi bunyi mim yang dibaca samar dengan dengung sekitar dua harakat, ditandai kebiasaan mushaf dengan mim kecil di atas nun.",
  },
  {
    slug: "ikhfa_haqiqi",
    label: "Ikhfa Haqiqi",
    group: "Nun Sukun & Tanwin",
    short: "Nun sukun atau tanwin bertemu 15 huruf ikhfa, dibaca samar berdengung.",
    detail:
      "Bila nun sukun atau tanwin bertemu salah satu dari lima belas huruf ikhfa (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك), nun dibaca samar — antara izhar dan idgham — disertai dengung, dengan lisan tidak sempurna menempel di langit-langit.",
  },
  {
    slug: "izhar_syafawi",
    label: "Izhar Syafawi",
    group: "Mim Sukun",
    short: "Mim sukun bertemu huruf selain ب dan م, dibaca jelas.",
    detail:
      "Bila mim sukun bertemu huruf apa pun selain ba dan mim, mim dibaca jelas dengan bibir tertutup, tanpa dengung tambahan.",
  },
  {
    slug: "idgham_syafawi",
    label: "Idgham Syafawi",
    group: "Mim Sukun",
    short: "Mim sukun bertemu م, melebur dengan dengung.",
    detail:
      "Bila mim sukun bertemu mim (biasanya mim bertasydid), mim pertama melebur ke mim kedua disertai dengung sekitar dua harakat.",
  },
  {
    slug: "ikhfa_syafawi",
    label: "Ikhfa Syafawi",
    group: "Mim Sukun",
    short: "Mim sukun bertemu ب, dibaca samar dengan dengung.",
    detail:
      "Bila mim sukun bertemu ba, mim dibaca samar — bibir tidak menempel penuh — disertai dengung. Disamarkan karena mim dan ba sama-sama keluar dari dua bibir (syafawi).",
  },
  {
    slug: "mad_tabii",
    label: "Mad Tabii",
    group: "Mad",
    short: "Mad alami dua harakat, tanpa sebab hamzah atau sukun.",
    detail:
      "Huruf mad (alif, wawu, ya) dibaca panjang dua harakat secara alami tanpa bertemu hamzah atau sukun — misalnya قَالَ وَقُولَ قِيلَ. Panjangnya tidak boleh kurang atau lebih.",
  },
  {
    slug: "mad_wajib_muttashil",
    label: "Mad Wajib Muttashil",
    group: "Mad",
    short: "Huruf mad bertemu hamzah dalam satu kata, wajib 4-5 harakat.",
    detail:
      "Bila huruf mad bertemu hamzah dalam satu kata — seperti السَّمَاءِ dan جَاءَ — mad dibaca panjang empat sampai lima harakat. Wajib menurut seluruh qari karena beratnya dibaca pendek.",
  },
  {
    slug: "mad_jaiz_munfashil",
    label: "Mad Jaiz Munfashil",
    group: "Mad",
    short: "Huruf mad di akhir kata bertemu hamzah di awal kata berikutnya.",
    detail:
      "Bila huruf mad berada di akhir kata dan hamzah di awal kata sesudahnya — seperti يَٰٓأَيُّهَا dan بِمَآ أُنزِلَ — menurut riwayat Hafs dari Syathibiyah dibaca empat sampai lima harakat (tawassut). Termasuk pula mad pada kata seru يَا dan هَٰٓ yang ditulis menyambung.",
  },
  {
    slug: "mad_aridh_lissukun",
    label: "Mad Aridh Lissukun",
    group: "Mad",
    short: "Mad sebelum huruf terakhir ayat saat berhenti, boleh 2, 4, atau 6 harakat.",
    detail:
      "Bila berhenti (waqf) pada kata yang sebelum huruf terakhirnya ada huruf mad atau huruf lin — seperti الرَّحِيمِ dan خَوْف — panjangnya boleh dua, empat, atau enam harakat. Saat dibaca menyambung, kembali mad tabii atau lin biasa.",
  },
  {
    slug: "mad_lazim",
    label: "Mad Lazim",
    group: "Mad",
    short: "Huruf mad bertemu sukun asli, dibaca enam harakat.",
    detail:
      "Bila huruf mad bertemu sukun asli — huruf bertasydid atau sukun tetap, dalam satu kata (mis. الضَّآلِّينَ) maupun huruf pembuka surah (mis. الٓمٓ) — mad dibaca enam harakat penuh, baik saat sambung maupun berhenti.",
  },
  {
    slug: "lam_qamariyyah",
    label: "Lam Qamariyyah",
    group: "Lam",
    short: "Alif-lam diikuti huruf qamariyah, lam dibaca jelas.",
    detail:
      "Bila lam pada alif-lam (al) diikuti salah satu huruf qamariyah — ا ب ج ح خ ع غ ف ق ك م هـ و ي — lam dibaca jelas dengan lisan menempel langit-langit, seperti الْحَمْدُ dan الْكِتَابُ.",
  },
  {
    slug: "lam_syamsiyyah",
    label: "Lam Syamsiyyah",
    group: "Lam",
    short: "Alif-lam diikuti huruf syamsiyah, lam melebur ke huruf berikutnya.",
    detail:
      "Bila lam pada alif-lam diikuti salah satu dari empat belas huruf syamsiyah yang biasanya bertasydid — seperti الشَّمْسُ dan الرَّحْمَٰنُ — lam tidak dibaca, melebur ke huruf sesudahnya.",
  },
  {
    slug: "lam_syamsiyyah_geminate",
    label: "Lam Syamsiyah (لّ)",
    group: "Lam",
    short: "Alif-lam bertemu kata yang berawal lam, dua lam melebur bertasydid.",
    detail:
      "Bila alif-lam bertemu kata yang berawalan lam — seperti اللَّهُ dan الَّذِينَ — dua lam bertemu dan melebur menjadi lam tunggal bertasydid. Pada lafaz Allah, lam dibaca tafkhim (tebal) kecuali setelah kasrah dibaca tarqiq.",
  },
  {
    slug: "qalqalah_sughra",
    label: "Qalqalah Shughra",
    group: "Qalqalah",
    short: "Huruf qalqalah sukun di tengah kata, memantul ringan.",
    detail:
      "Bila salah satu huruf qalqalah (ق ط ب ج د) bersekun di tengah kata — seperti يَجْعَلُونَ — bunyinya memantul ringan satu kali tanpa harakat tambahan.",
  },
  {
    slug: "qalqalah_kubra",
    label: "Qalqalah Kubra",
    group: "Qalqalah",
    short: "Huruf qalqalah saat berhenti (waqf), memantul lebih kuat.",
    detail:
      "Bila berhenti pada kata yang huruf terakhirnya salah satu huruf qalqalah — seperti ٱلْفَلَقِ dan أَحَدٌ — bunyi pantulannya lebih kuat dan jelas dibanding qalqalah shughra.",
  },
  {
    slug: "ghunnah",
    label: "Ghunnah",
    group: "Lainnya",
    short: "Nun atau mim bertasydid, dibaca berdengung dua harakat.",
    detail:
      "Bila nun atau mim bertasydid — seperti إِنَّ dan ثُمَّ — dibaca dengan dengung dari rongga hidung sekitar dua harakat, wajib pada setiap pertemuan.",
  },
  {
    slug: "hamzat_wasl",
    label: "Hamzat Washl",
    group: "Lainnya",
    short: "Hamzah wasl tidak dibaca saat kata disambung dari kata sebelumnya.",
    detail:
      "Hamzah wasl — hamzah pada al dan awal sebagian kata kerja — hanya dibaca saat berdiri sendiri di awal bacaan; saat disambung dari kata sebelumnya, hamzahnya gugur dan dibaca lebur, seperti فِي ٱلْأَرْضِ dibaca fil-ardhi.",
  },
];

export const ruleBySlug = new Map(rules.map((r) => [r.slug, r]));
