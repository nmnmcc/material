/**
 * The date pickers' words that no official source translates, in this
 * library's own translations: Clear, Previous year, Next year and Open
 * calendar (Compose and MDC have no such buttons), and the actions MDC leaves
 * in English in Assamese and Odia. Every locale of `datePickerStrings.ts` has
 * a row; `labels` overrides any word.
 */

/** Words a locale adds to, or puts in place of, its official ones. */
export interface Words {
  readonly clear: string
  readonly previousYear: string
  readonly nextYear: string
  readonly openCalendar: string
  readonly cancel?: string
  readonly save?: string
  readonly close?: string
}

const row = (clear: string, previousYear: string, nextYear: string, openCalendar: string): Words => ({
  clear,
  previousYear,
  nextYear,
  openCalendar
})

/** By BCP 47 tag, as in `datePickerStrings.ts`. */
export const words: { readonly [tag: string]: Words } = {
  af: row("Vee uit", "Vorige jaar", "Volgende jaar", "Maak kalender oop"),
  am: row("አጽዳ", "ቀዳሚ ዓመት", "ቀጣይ ዓመት", "የቀን መቁጠሪያን ክፈት"),
  ar: row("محو", "السنة السابقة", "السنة التالية", "فتح التقويم"),
  as: {
    ...row("মচক", "পূৰ্বৱৰ্তী বছৰ", "পৰৱৰ্তী বছৰ", "কেলেণ্ডাৰ খোলক"),
    cancel: "বাতিল কৰক",
    save: "ছেভ কৰক",
    close: "বন্ধ কৰক"
  },
  az: row("Silin", "Keçən il", "Gələn il", "Təqvimi açın"),
  be: row("Ачысціць", "Папярэдні год", "Наступны год", "Адкрыць каляндар"),
  bg: row("Изчистване", "Предишната година", "Следващата година", "Отваряне на календара"),
  bn: row("মুছুন", "আগের বছর", "পরের বছর", "ক্যালেন্ডার খুলুন"),
  bs: row("Obriši", "Prethodna godina", "Sljedeća godina", "Otvori kalendar"),
  ca: row("Esborra", "Any anterior", "Any següent", "Obre el calendari"),
  cs: row("Vymazat", "Předchozí rok", "Příští rok", "Otevřít kalendář"),
  da: row("Ryd", "Forrige år", "Næste år", "Åbn kalender"),
  de: row("Löschen", "Vorheriges Jahr", "Nächstes Jahr", "Kalender öffnen"),
  el: row("Διαγραφή", "Προηγούμενο έτος", "Επόμενο έτος", "Άνοιγμα ημερολογίου"),
  es: row("Borrar", "Año anterior", "Año siguiente", "Abrir calendario"),
  "es-419": row("Borrar", "Año anterior", "Año siguiente", "Abrir calendario"),
  "es-US": row("Borrar", "Año anterior", "Año siguiente", "Abrir calendario"),
  et: row("Tühjenda", "Eelmine aasta", "Järgmine aasta", "Ava kalender"),
  eu: row("Garbitu", "Aurreko urtea", "Hurrengo urtea", "Ireki egutegia"),
  fa: row("پاک کردن", "سال قبل", "سال آینده", "باز کردن تقویم"),
  fi: row("Tyhjennä", "Edellinen vuosi", "Seuraava vuosi", "Avaa kalenteri"),
  fil: row("I-clear", "Nakaraang taon", "Susunod na taon", "Buksan ang kalendaryo"),
  fr: row("Effacer", "Année précédente", "Année suivante", "Ouvrir l'agenda"),
  "fr-CA": row("Effacer", "Année précédente", "Année suivante", "Ouvrir l'agenda"),
  gl: row("Borrar", "Ano anterior", "Ano seguinte", "Abrir calendario"),
  gu: row("સાફ કરો", "પાછલું વર્ષ", "આગલું વર્ષ", "કૅલેન્ડર ખોલો"),
  he: row("ניקוי", "השנה הקודמת", "השנה הבאה", "פתיחת היומן"),
  hi: row("हटाएं", "पिछला साल", "अगला साल", "कैलेंडर खोलें"),
  hr: row("Izbriši", "Prethodna godina", "Sljedeća godina", "Otvori kalendar"),
  hu: row("Törlés", "Előző év", "Következő év", "Naptár megnyitása"),
  hy: row("Մաքրել", "Նախորդ տարի", "Հաջորդ տարի", "Բացել օրացույցը"),
  id: row("Hapus", "Tahun sebelumnya", "Tahun berikutnya", "Buka kalender"),
  is: row("Hreinsa", "Fyrra ár", "Næsta ár", "Opna dagatal"),
  it: row("Cancella", "Anno precedente", "Anno successivo", "Apri calendario"),
  ja: row("クリア", "前年", "翌年", "カレンダーを開く"),
  ka: row("გასუფთავება", "წინა წელი", "შემდეგი წელი", "კალენდრის გახსნა"),
  kk: row("Тазалау", "Алдыңғы жыл", "Келесі жыл", "Күнтізбені ашу"),
  km: row("សម្អាត", "ឆ្នាំមុន", "ឆ្នាំបន្ទាប់", "បើកប្រតិទិន"),
  kn: row("ತೆರವುಗೊಳಿಸಿ", "ಹಿಂದಿನ ವರ್ಷ", "ಮುಂದಿನ ವರ್ಷ", "ಕ್ಯಾಲೆಂಡರ್ ತೆರೆಯಿರಿ"),
  ko: row("지우기", "이전 연도", "다음 연도", "캘린더 열기"),
  ky: row("Тазалоо", "Мурунку жыл", "Кийинки жыл", "Жылнааманы ачуу"),
  lo: row("ລຶບລ້າງ", "ປີກ່ອນ", "ປີຕໍ່ໄປ", "ເປີດປະຕິທິນ"),
  lt: row("Išvalyti", "Ankstesni metai", "Kiti metai", "Atidaryti kalendorių"),
  lv: row("Notīrīt", "Iepriekšējais gads", "Nākamais gads", "Atvērt kalendāru"),
  mk: row("Исчисти", "Претходна година", "Следна година", "Отвори го календарот"),
  ml: row("മായ്ക്കുക", "മുമ്പത്തെ വർഷം", "അടുത്ത വർഷം", "കലണ്ടർ തുറക്കുക"),
  mn: row("Арилгах", "Өмнөх жил", "Дараагийн жил", "Календарь нээх"),
  mr: row("साफ करा", "मागील वर्ष", "पुढील वर्ष", "कॅलेंडर उघडा"),
  ms: row("Kosongkan", "Tahun sebelumnya", "Tahun seterusnya", "Buka kalendar"),
  my: row("ရှင်းရန်", "ယခင်နှစ်", "နောက်နှစ်", "ပြက္ခဒိန် ဖွင့်ရန်"),
  nb: row("Tøm", "Forrige år", "Neste år", "Åpne kalenderen"),
  ne: row("खाली गर्नुहोस्", "अघिल्लो वर्ष", "अर्को वर्ष", "पात्रो खोल्नुहोस्"),
  nl: row("Wissen", "Vorig jaar", "Volgend jaar", "Agenda openen"),
  or: {
    ...row("ଖାଲି କରନ୍ତୁ", "ପୂର୍ବବର୍ତ୍ତୀ ବର୍ଷ", "ପରବର୍ତ୍ତୀ ବର୍ଷ", "କେଲେଣ୍ଡର ଖୋଲନ୍ତୁ"),
    cancel: "ବାତିଲ କରନ୍ତୁ",
    save: "ସେଭ କରନ୍ତୁ",
    close: "ବନ୍ଦ କରନ୍ତୁ"
  },
  pa: row("ਕਲੀਅਰ ਕਰੋ", "ਪਿਛਲਾ ਸਾਲ", "ਅਗਲਾ ਸਾਲ", "ਕੈਲੰਡਰ ਖੋਲ੍ਹੋ"),
  pl: row("Wyczyść", "Poprzedni rok", "Następny rok", "Otwórz kalendarz"),
  pt: row("Limpar", "Ano anterior", "Próximo ano", "Abrir calendário"),
  "pt-BR": row("Limpar", "Ano anterior", "Próximo ano", "Abrir calendário"),
  "pt-PT": row("Limpar", "Ano anterior", "Ano seguinte", "Abrir calendário"),
  ro: row("Ștergeți", "Anul anterior", "Anul următor", "Deschideți calendarul"),
  ru: row("Очистить", "Предыдущий год", "Следующий год", "Открыть календарь"),
  si: row("හිස් කරන්න", "පෙර වසර", "මීළඟ වසර", "දිනදර්ශනය විවෘත කරන්න"),
  sk: row("Vymazať", "Predchádzajúci rok", "Nasledujúci rok", "Otvoriť kalendár"),
  sl: row("Počisti", "Prejšnje leto", "Naslednje leto", "Odpri koledar"),
  sq: row("Pastro", "Viti i mëparshëm", "Viti i ardhshëm", "Hap kalendarin"),
  sr: row("Обриши", "Претходна година", "Следећа година", "Отвори календар"),
  "sr-Latn": row("Obriši", "Prethodna godina", "Sledeća godina", "Otvori kalendar"),
  sv: row("Rensa", "Föregående år", "Nästa år", "Öppna kalendern"),
  sw: row("Futa", "Mwaka uliopita", "Mwaka ujao", "Fungua kalenda"),
  ta: row("அழி", "முந்தைய ஆண்டு", "அடுத்த ஆண்டு", "கேலெண்டரைத் திற"),
  te: row("క్లియర్ చేయండి", "మునుపటి సంవత్సరం", "తర్వాతి సంవత్సరం", "క్యాలెండర్‌ను తెరవండి"),
  th: row("ล้าง", "ปีก่อนหน้า", "ปีถัดไป", "เปิดปฏิทิน"),
  tr: row("Temizle", "Önceki yıl", "Sonraki yıl", "Takvimi aç"),
  uk: row("Очистити", "Попередній рік", "Наступний рік", "Відкрити календар"),
  ur: row("صاف کریں", "گزشتہ سال", "اگلا سال", "کیلنڈر کھولیں"),
  uz: row("Tozalash", "Avvalgi yil", "Keyingi yil", "Taqvimni ochish"),
  vi: row("Xóa", "Năm trước", "Năm tiếp theo", "Mở lịch"),
  "zh-CN": row("清除", "上一年", "下一年", "打开日历"),
  "zh-HK": row("清除", "上一年", "下一年", "開啟日曆"),
  "zh-TW": row("清除", "上一年", "下一年", "開啟日曆"),
  zu: row("Sula", "Unyaka odlule", "Unyaka olandelayo", "Vula ikhalenda")
}
