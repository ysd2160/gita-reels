# Gita Reels - simple professional update

## Kya badla
- Sirf 1 template: `pro` (Professional). Purane explainer / cinematic / anime / cartoon templates hata diye. Purane saved reels/settings apne aap `pro` par map ho jaate hain.
- Sirf 1 script type: `simple` (seedhi professional narration). Saare story types (modern_story, epic_story, dialogue, twist, mystery, rahasya, leela) hata diye.
- Visuals tumhari script se: visual director poori script + scene timing padh kar har scene ka picture prompt banata hai (clean, realistic look). Random stock footage nahi.
- Video par upar koi hook text, CTA, channel naam, progress bar, chapter card nahi. Sirf neeche normal chhote captions (sentence case, 5-6 words ek baar mein).
- Voice badli: Gemini `Orus` + professional narrator style, Sarvam `aditya`, Google `Orus`. (.env me GEMINI_TTS_VOICE / SARVAM_SPEAKER se kabhi bhi badal sakte ho)
- Music volume kam (0.14) taaki voice clear rahe.
- Own script ka CTA ab khaali hai.

## Kaise lagaye
1. Is zip ki files ko repo me same path par replace karo.
2. `DELETE_THESE.txt` wali 2 files delete karo.
3. Server `.env` me agar `GEMINI_TTS_VOICE=Charon` ya `SARVAM_SPEAKER=shubh` likha hai to hata do ya `Orus` / `aditya` kar do.
4. `npm run build:editor` aur `npm run typecheck`, phir restart.
5. Dashboard -> Settings -> Save ek baar. Purani video par "New look" dabao.
6. Ek video chala ke log me `template: pro`, `director:`, `visuals:` lines dekho.

## Dhyan do
- Sandbox me Node syntax check, formats/templates smoke test hua. Remotion render, MongoDB, real Gemini/voice/images yahan test nahi hue.
- Voice: Gemini image/voice key chahiye. Images ke liye Gemini image ya Cloudflare key honi chahiye, warna scene ki pichli image repeat hogi.
- Explainer/cartoon ka code (src/remotion/explainer, Toon.tsx, cartoon.js, Studio page) abhi file me hai par use nahi hota. Agar poora hatana ho to bolo, alag se safe cleanup bana dunga.
