# Explainer reels (vector devta cartoon) - kaise use karein

Ye wahi style hai jo viral mythology reels mein dikhta hai: flat vector devta (Ram, Lakshmi, Ganesh, Vishnu Sheshnag pe, Shiv, Krishna ...),
raat ka taaron wala aasman / mandir / mahal / Ksheersagar / Kailash background, diye, aur upar ek chhota Hindi keyword caption.
Saari drawing Remotion khud karta hai (`src/remotion/explainer/`), isliye **image AI ki zaroorat nahi** - video jaldi aur free banti hai,
aur har video mein characters ek jaise dikhte hain.

## Apni script se video (sabse aasaan)
1. Dashboard mein left side **Studio** (gold button) dabao (ya seedha `https://reel.codwebx.in/studio`).
2. Title + script paste karo (Hindi Devanagari best; Hinglish bhi chalega). Har sentence = ek scene. 8-25 sentences = 30-90 sec.
3. **AI se scenes banao** dabao. Har line ke liye background, devta, pose, mood, props aur caption ban jaata hai.
4. Koi bhi scene badlo (dropdowns), right side preview mein turant dikhta hai. Card par click = preview wahan pahunchega.
5. **Video banao** dabao. Voice -> scenes voice ke time par -> render. Video "Videos" page par aa jaayegi aur
   Settings ke hisaab se YouTube + Instagram par time par upload hogi.

Bani hui video ke scenes baad mein badalne ho: Videos page -> **Edit** (explainer videos Studio mein khulti hain, asli voice ke saath) -> **Save + Render**.

## Achhi script ke tips
- Pehli line hook / sawaal: "क्या आपने कभी सोचा है कि ... ?"
- Naam aur jagah saaf likho (राम, लक्ष्मी, गणेश, विष्णु, शिव, अयोध्या, क्षीरसागर, कैलाश, मंदिर) - AI usi se scene chunta hai.
- Chhote sentences, ek idea per sentence. Aakhri line mein comment karwane wala sawaal.

## Settings
- **Video template = Explainer** (default). Roz ki automatic videos bhi isi style mein banengi (long 5-min videos cinematic hi rahengi).
- **Explainer: neeche poori line ke subtitles bhi** - off = sirf upar keyword caption (reference jaisa).

## Developer notes
- Art: `characters.tsx` (ek puppet rig, 25 characters, poses, moods, Sheshnag), `scenery.tsx` (15 backgrounds, 31 props),
  `Explainer.tsx` (scenes, camera, transitions, caption), `catalog.json` (saare ids - server + studio dono yahi padhte hain).
- Server: `server/services/explainer.js` (script split, Gemini director + keyword fallback, timing), pipeline branch in `pipeline.js`
  (`tpl.id === 'explainer'`), routes `/api/explainer/plan`, `/api/explainer/create`, page `/studio`.
- Naya character / prop: `characters.tsx` SPECS / `scenery.tsx` Prop mein jodo + `catalog.json` mein id. Director apne aap use karega.
- Art check bina DB ke: `npm run test:explainer -- storage/test-explainer --video`

## 30 din ke ready packs - ek mahine tak kuch karna nahi
| Pack | File | Reels | Kis account ke liye |
|---|---|---|---|
| 🔱 Mahadev | `docs/packs/mahadev-30.txt` | 90 (roz 3) | Shiv / Mahadev wala account: Neelkanth, Kaal Bhairav, 12 jyotirlinga, Markandeya, Ravan aur Kailash, Kannappa, Nataraj ... |
| 🦚 Krishna | `docs/packs/krishna-30.txt` | 90 (roz 3) | Krishna wala account: janm, makhan chor, Kaliya, Gita gyan, Mahabharat, Meera, Nidhivan, Vishnu avatar ... |
| 🕉 Mix | `docs/MONTH_PACK_30_DIN.txt` | 60 (roz 2) | Sab devta mix |

Har script ~35-50 sec, hook sawaal se shuru, aakhir mein comment wala sawaal. Ek pack mein koi kahani do baar nahi.

Har user account ka plan, settings aur YouTube/Instagram alag hain, isliye **har account mein alag se login karke** apna pack daalo:

1. **Settings** (har account mein): Video template = **Explainer**, **Roz khud videos banao** = on, **Auto-approve** = on,
   **Time par khud post karo** = on, **Shorts per day = 3** (Mix ke liye 2), publish times jaise `07:30, 13:00, 20:30`,
   **Long videos per day = 0**. YouTube + Instagram dono connected hon.
2. **Plan** page -> "30 din ka ready pack" -> pack chuno (Mahadev / Krishna) -> Din 1 ki date -> **30 din ka pack plan mein daalo**.
3. Bas. Roz Generation time par 3 videos banengi aur us account ke YouTube + Instagram par time par post hongi.

Packs dobara banane ho (src mein script badli ho): `python3 docs/packs/build.py` (`docs/packs/src/*.txt` + Mix pack ki matching
scripts -> 90 scripts, 3 per Din).

Explainer template mein aapki script ke shabd **bilkul waise hi** bole jaate hain (koi AI rewrite nahi), AI sirf scenes chunta hai.
Gemini kuch der band ho tab bhi script wahi rahti hai.
