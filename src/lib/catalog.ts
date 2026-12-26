/**
 * የኮርሶች ካታሎግ (server-side)። slug = የ frontend ገጽ id።
 * price: ETB። price > 0 ከሆነ ምዝገባ የክፍያ ስርዓት ይጠይቃል (ገና አልተገነባም)።
 * ነፃ ኮርስ ለማድረግ price: 0 ያድርጉ።
 */
export type CatalogCourse = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  price: number;
};

export const CATALOG: Record<string, CatalogCourse> = {
  "eyoslingua-grammar": {
    slug: "eyoslingua-grammar",
    title: "English Grammar Essentials",
    subtitle: "ከ Beginner እስከ Advanced — 33 የሰዋስው ክፍሎች በአማርኛ ማብራሪያ",
    description: "የቃል ክፍሎች፣ Tenses፣ Conditionals፣ Passive Voice እና ሌሎች ዋና ዋና የእንግሊዝኛ ሰዋስው ርዕሶች በምሳሌና ጥያቄ።",
    category: "English Lessons",
    price: 0,
  },
  "eyoslingua-vocabulary": {
    slug: "eyoslingua-vocabulary",
    title: "Core English Vocabulary Builder",
    subtitle: "90 አስፈላጊ የእንግሊዝኛ ቃላት በአማርኛ ትርጉምና ምሳሌ",
    description: "በየዕለቱ ጥቅም ላይ የሚውሉ ቃላትን በምድብና በደረጃ (A2–C1) ተማር፤ ከእያንዳንዱ ቃል ጋር ምሳሌ አረፍተ ነገር ተካትቷል።",
    category: "English Lessons",
    price: 0,
  },
  "eyoslingua-lessons": {
    slug: "eyoslingua-lessons",
    title: "Everyday English Lessons",
    subtitle: "83 የትምህርት ክፍሎች — ከሰላምታ እስከ የሥራ ቦታ እንግሊዝኛ",
    description: "ለጀማሪ፣ መካከለኛና ከፍተኛ ደረጃ የተዘጋጁ ትምህርቶች፤ እያንዳንዱ ክፍል የቃላት ዝርዝርና አጭር ሰዋስው አለው።",
    category: "English Lessons",
    price: 0,
  },
  "flutter-mobile-mastery": {
    slug: "flutter-mobile-mastery",
    title: "Full-Stack Flutter & Supabase Mobile App Development",
    subtitle: "ከስልክህ ላይ ሆነህ ፕሮፌሽናል ሞባይል አፕሊኬሽኖችን መገንባት ተማር",
    description: "በአንድ ስማርት ስልክ ብቻ Flutter እና Supabaseን በመጠቀም የራስህን አፕሊኬሽኖች ገንብተህ Vercel እና App Stores ላይ የመልቀቅ ሙሉ ሂደት።",
    category: "Mobile Development",
    price: 0, // ለጊዜው ነፃ (ውሳኔ)
  },
  "ai-prompt-engineering": {
    slug: "ai-prompt-engineering",
    title: "Advanced Prompt Engineering & AI Automation",
    subtitle: "የ AI ኤጀንቶች እና Prompt Engineering ጥበብን በመማር በየዕለቱ የምትሰራቸውን ስራዎች አውቶሜት አድርግ",
    description: "System Prompts፣ Chain-of-Thought እና Few-Shot Prompting የላቁ ስልቶችን በመማር ከ AI ሞዴሎች ከፍተኛ ጥራት ያለው ውጤት ማግኘት።",
    category: "AI & Tech",
    price: 0,
  },
  "aviation-logistics-pro": {
    slug: "aviation-logistics-pro",
    title: "Aviation Logistics, Cargo & Ground Operations",
    subtitle: "የአየር መንገድ የካርጎ አሰራር፣ የ ULD አያያዝ፣ የበረራ ጭነት እና Ground Equipment (GSE) ኦፕሬሽን ጥልቅ ሙያዊ ስልጠና",
    description: "የአየር መንገድ የካርጎ ፍሰት፣ Air Waybill (AWB) እና Manifest ሰነዶች አሰራር፣ ULDs፣ Weight & Balance እና HAZMAT ደንቦች።",
    category: "Aviation & Logistics",
    price: 0, // ለጊዜው ነፃ (ውሳኔ)
  },
};
