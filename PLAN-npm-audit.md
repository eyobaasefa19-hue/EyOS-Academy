# npm audit — ዕቅድ (ዲሴምበር 2026)

**ሁኔታ:** 6 ተጋላጭነቶች (1 መካከለኛ፣ 5 ከፍተኛ) — ከ`npm install` ውጤት (Termux)። ከቴስቱ **አይመጡም**።

## ደንቦች
- ❌ `npm audit fix --force` **በፍጹም አይጠቀሙ** (major ለውጦች ይሰብራሉ)።
- ✅ ለእያንዳንዱ ተጋላጭነት ከ**ትክክለኛ ሪፖርት** በኋላ ብቻ ይወሰናል።
- ✅ ለውጥ = `npm install <pkg>@<ver>` **አንድ በአንድ**፣ ከዚያ `typecheck` + `build` + `test`።

## ደረጃዎች
1. `npm-audit-report.py` ያሂዱ (ምንም አይቀይርም) → `audit-summary.txt`
2. ውጤቱን ላኩ
3. እኔ ለእያንዳንዱ፦ **direct/transitive**፣ **fix ይጠይቃል major?**፣ **በእኛ ኮድ ላይ ይነካል?** ብዬ እመድባለሁ
4. ደህና ጥገኖች በአንድ PR፣ major ለውጦች ለየብቻ (አደጋ ያላቸው)

## የውሳኔ ቀመር
| ሁኔታ | ውሳኔ |
|---|---|
| transitive + minor fix | ✅ አንድ PR |
| direct + minor fix | ✅ አንድ PR፣ ቴስት |
| major fix ያስፈልጋል | ⏸ ለየብቻ ፈቃድ |
| fix የለም | 📝 ምክንያት ተመዝግቦ ይቆያል |
