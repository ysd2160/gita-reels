# GUIDE: Cartoon reels (Level-1 jaisi videos) + views badhane ka plan

## 1. Problem kya thi (frames dekhkar)
- Purani Krishna video mein **Krishna dikhte hi nahi the**: pipeline ka rule tha "no faces, sirf silhouette". Isliye visuals generic the (modern ladki, stock jaisi images).
- **Koi ek character nahi** tha, isliye video yaad nahi rehti.
- Caption **Roman Hinglish, ek-ek word** tha. Padhna thakata hai.
- Script mein **hook aur payoff** weak tha ("makhan chori kyun?" bahut common sawal).
- Reference video (Jagannath) ka formula: **ek mascot + har point par naya cartoon scene + number sticker + bade Hindi caption + end mein comment sawal.**

## 2. Kya naya bana (sab zip mein hai)
| Cheez | Kya karta hai |
|---|---|
| 2 naye formats | `rahasya` = "X ke 6 raaz" numbered list, `leela` = "Krishna ne ye kyun kiya?" ka jawab |
| Mascot | Built-in cartoon Bal Krishna (8 poses: idle, happy, shock, think, point, pray, sad, laugh). Palkein jhapakti hain, bolte waqt munh hilta hai. Chaho to apne PNG laga sakte ho |
| Toon layout | Upar title, "रहस्य #3" sticker, badge ("18 साल बंद!"), niche caption strip, end mein number bubbles wala question |
| Scenes | **Har line ek poori cartoon painting**: Krishna, Yashoda maiya, Mahadev, Ganesha jaise characters kaam karte dikhte hain (AI image provider se). Har character ka fixed look (character bible) har prompt mein jata hai taaki chehra scenes mein milta-julta rahe |
| Mascot | Ab sirf **fallback**: agar kisi scene ki picture na ban paye (limit khatam) to built-in vector background + mascot dikhta hai. Hamesha chahiye to `.env` mein `CARTOON_MASCOT=always`, bilkul nahi chahiye to `never` |
| Script writer | Naya prompt: har line = 1 fact = 1 picture, hook, re-hook, ending question, fact bank, "kaha jaata hai" rule. Lint check: pose variety, scene mein log nahi, items 5-7, Devanagari |
| Captions | Devanagari, 3-4 word, key word peela (Settings mein Roman bhi chun sakte ho) |
| Sound effects | Pop / whoosh / bell, khud synthesize hote hain (koi file download nahi) |
| Voice | Cartoon format ke liye alag narrator style + thodi tez pace. ElevenLabs settings `.env` se. `npm run voice-lab` se alag-alag voices sunke chuno |
| Settings | Dashboard -> Settings mein 2 naye select: **content mode** (mix / cartoon / story) aur **cartoon captions** |

## 3. Setup (5 minute)
1. Zip ki files apne project mein copy karo (same paths, replace). Naya npm package nahi chahiye.
2. `npm start` (ye khud `build:editor` chalata hai).
3. Dashboard -> **Settings**: *Kaun si videos banani hain* = **Sirf cartoon**, *Cartoon captions* = **Hindi**. Save.
4. Image provider zaroori hai: Cloudflare (free) ya Gemini image `.env` mein. Bina AI image ke backgrounds sirf gradient honge.
5. Pehle **ek hi video** banao (Plan -> topic -> script padho -> generate). Log mein `storyboard`, `visuals`, `voice ok` dekho. Tab automation on karo.

## 4. Topic kaise do (yahi sabse bada lever hai)
Achhe topic: **ek famous cheez + number ya sawal**.
- Jagannath Puri ke 6 raaz / Dwarka ke 5 raaz / Govardhan ke 5 raaz
- Krishna ne Govardhan ek ungli par kyun uthaya? / Sudama ke chawal itne pyaare kyun?
- Karn ke 5 dukh / Hanuman ji ke 5 raaz (jo Arjun ke rath se jude hain)

Bure topic: "motivation", "life lesson", "overthinking" jaise abstract. Wo purane story formats ke liye hain.
**Facts:** writer ko `CARTOON_FACTS` (server/formats.js) diye gaye hain. Naye facts jodne ho to wahin line add karo; popular belief ke aage `[M]` lagao. Dharmik content mein galat fact se trust jaata hai, isliye video post karne se pehle script ek baar khud padho (Studio mein script dikhti hai).

## 5. Apna mascot lagana (optional, baad mein)
1. Gemini / Flow / kisi bhi tool se ek Bal Krishna character banao, **transparent background PNG**, seedha samne dekhta hua, ~800 px lamba.
2. `assets/mascot/` mein save karo: `idle.png happy.png shock.png think.png point.png pray.png sad.png laugh.png`.
3. Jo pose nahi banaya uski jagah `idle.png` use hoga. Sirf `idle.png` bhi chalega. PNG hone par palak/munh ka animation nahi hota, bas bounce aur pop hota hai.
4. Tip: ek hi chat mein 8 poses banwao taaki chehra same rahe.

## 6. Voice (script ke baad doosra lever)
- Script **Devanagari** mein hai (writer isi mein likhta hai). Roman Hindi TTS ko kharab padhti hai.
- `npm run voice-lab` ek hi paragraph ko kai voices / settings mein `storage/voice-lab/` mein bana deta hai. Sunke chuno, phir `.env`/Settings mein wahi rakho.
  - Sarvam: `LAB_SARVAM=shubh,ritu,aditya npm run voice-lab` (speakers ke naam Sarvam dashboard se confirm karo)
  - ElevenLabs: lab 3 stability/style combos banata hai; best wali `.env` mein `ELEVENLABS_STABILITY` / `ELEVENLABS_STYLE` mein daalo
  - Gemini: `LAB_GEMINI=Charon,Puck,Kore,Orus`
- Cartoon voice energetic aur "bachhe ko kahani sunate bade bhai" jaisi honi chahiye, sleepy announcer jaisi nahi.

## 7. 6-10 views ka sach (editing se zyada ye dekho)
6-10 views ka matlab aksar ye hota hai ki **video test hi nahi ho rahi**, sirf "video buri hai" nahi.
1. **Analytics mein impressions dekho.** 100-200 se kam = distribution problem (channel naya, topic, title, posting). Impressions achhe par "stayed to watch" kam = hook/script problem.
2. **Pehle 2 hafte volume + consistency:** roz 1-2 video, ek hi niche (Krishna / mandir raaz). Har 5 video baad dekho kaun si zyada chali, wahi format double karo. Dashboard mein har video par format/pillar/hook tag save hota hai, uska use karo.
3. **Pehle 3 second:** title card + pehli line = sawal ya number. Ab ye automatic hai, par hook khud padhkar dekho: kya ek ajnabi ruk jayega?
4. **Series banao:** "Raaz #1, #2..." ya "Krishna ki leelayein Part 1-10". Series se log profile par aate hain.
5. **Comment bait:** end card "kaun sa raaz? number likho" pehle se hai. Pehle 1 ghante mein khud 2-3 comments ka reply do.
6. **YouTube ki "mass-produced / repetitive content" policy** se savdhan raho: bilkul ek jaisi automated videos ki monetization par asar pad sakta hai. Har video mein topic, facts aur script alag ho (isiliye fact bank aur topic variety zaroori hai). Policy ka latest text YouTube Help par padh lo.
7. Instagram: pehle 2-3 hafte sirf organic post, hashtags 5-8, cover frame wahi title card.
8. Ek video ka 6-10 view average **kuch bhi decide karne ke liye kam data hai**. 20-30 videos ke baad hi decision lo.

## 8. Kya test hua aur kya nahi (honest)
**Test hua (sandbox mein):** TypeScript check, editor bundle build, asli Remotion render (test images ke saath, frames dekhe), script generation + lint + scene/overlay/sfx planning (Gemini ko mock karke).
**Test NAHI hua:** asli Gemini ka output quality, asli image providers, MongoDB/queue ka poora run, asli voice audio, Google Fonts (Baloo 2) ka final look (sandbox mein internet nahi tha, aapke PC par font load hota hai).
Isliye pehli video ke baad: backgrounds mein log to nahi aa rahe? mascot sahi side par? caption saaf? Kuch bura lage to batao, adjust kar denge.

## 9. Common dikkatein
- **Scene mein character ka chehra alag lag raha hai:** image AI scenes ke beech chehra poori tarah yaad nahi rakhta. Character bible (`CHARACTERS` in server/services/cartoon.js) usse kaafi sambhalta hai; apna look wahan badal sakte ho.
- **Purani imported scripts mein khali-jagah wale scenes hain:** unhe Plan se hata kar dobara import karo (naya structure naye prompt se banega).
- **Mascot nahi dikha:** video `variant: toon` hai? Project JSON mein `style.variant` dekho. Purani videos (jo pehle bani thi) cartoon nahi hongi.
- **Caption mein khali dibbe:** Google Fonts load nahi hue (internet). Render machine par net chahiye.
- **Cartoon nahi aa raha:** Settings -> content mode "Sirf cartoon" karo ya plan item mein format "Rahasya list (cartoon)" chuno.

## 10. Security (zaroori)
- Aapke zip mein `storage/.session_secret` thi (git-ignored hai, theek). Zip ya project kisi ko bhejo to ye file aur `.env` hata do. Ye secret badalne par sabko dobara login + YouTube/Instagram reconnect karna padega.
- CLAUDE_CONTEXT.md ke hisaab se `gita-key.pem` / `gita-2.pem` pehle GitHub par gaye the. Unhe compromised maano, naye keys banao (SETUP.md section 0).

## 11. Test chalana
- `npm run test:cartoon` : offline test (Gemini mock, koi key/DB/internet nahi chahiye), 14 checks + TypeScript.
- `npm run test:cartoon -- --fast` : TypeScript check chhod do.
- `npm run test:cartoon -- --live` : apni Gemini key se ek asli cartoon script bhi likhwata hai aur lint karta hai (2-3 API calls).
- Code badalne ke baad ye pehle chalao; sab "ok" aaye tabhi video render karo.

## 12. Apni khud ki script se video (abhi test ke liye)
**Steps**
1. `examples/own-scripts-cartoon.txt` kholo aur poora text copy karo (2 videos hain: 28 aur 29 Nov; apni date likh do).
2. Dashboard -> **Plan** -> **Apni scripts paste karo** mein paste karo -> **Plan mein daalo**.
3. Thodi der mein script Plan item mein ready dikhegi (AI sirf structure jodta hai, aapke words nahi badalta).
4. Us din ke item par **Video banao** dabao. Log mein `storyboard -> visuals -> voice` dekho.

**Text ka format (aise hi likho)**
```
2026-11-28                          <- date (ya "Din 1")
Reel: Topic | rahasya               <- format: rahasya (list) ya leela (kahani)
Script:
pehli line (title / hook)
...
aakhri line (sawaal)
```
Ek file mein kai din / kai reels daal sakte ho, bas har ek ke upar `Reel:` line aur date.

**Script ka structure**
- `rahasya` (list), 13 lines: **1 title line** + **5 rahasya x 2 lines** + **2 closing lines**.
  - Title: "X ke 5 *rahasya*": sawaal ya number, max 8-9 words.
  - Har rahasya = line A (chaunkane wali baat) + line B (wo detail jo hairan kare). Sabse mazboot rahasya **aakhri** rakho.
  - Closing: ek feeling line + sawaal ("kaun sa rahasya sabse *hairan* kar gaya? Number likho").
- `leela` (kahani), 12-13 lines: **sawaal wali hook** -> 2-3 lines jagah/cheez (matka, rassi, parvat) -> **galat jawab** ("log kehte hain shararat thi") -> **re-hook** ("par kahani kuch aur hai...") -> 3 lines asli wajah -> 1 line matlab -> **comment wala sawaal**.
- **Har line = 1 fact = 1 picture**, 5-12 words. Poori script **80-130 words** (~35-55 sec).
- **Devanagari** mein likho (English words Latin mein). Har line mein **ek hi `*word*`** star mein (wo peela dikhega).
- Facts sirf pakke wale. Popular baat ho to "kaha jaata hai / maanyata hai" likho.

**Kya mat likho**
- "रहस्य 1:" / "Mystery 2" jaise label alag line mein (wo bol diye jayenge; sticker automatic lagta hai).
- Pose, scene ya background ka description (AI khud jodta hai).
- Roman Hindi, shlok / Sanskrit, "like follow subscribe" (wo end card par apne aap aata hai).

## 13. 30 second fast reels + sahi deity ke visuals
- **Cartoon reels ab 28-32 sec ki hain, aur fast:** script ~70-85 words, `rahasya` mein 3 (ya 4) points, voice pace tez (Sarvam 1.18, ElevenLabs speed khud set), har ~2 sec par nayi picture, title 2.6 sec mein hat jata hai.
- **Deity detect hoti hai:** topic / script mein Mahadev, Shiv, Neelkanth, Kailash jaise shabd zyada hon to video "Mahadev wali" maani jati hai (aur Krishna, Kanha, Gokul jaise zyada hon to Krishna wali). Us video ke har scene ke prompt mein usi ka fixed look jata hai. Mahadev wali video mein Krishna ka look hata diya jata hai aur prompt mein likha jata hai "Lord Shiva has no peacock feather and no flute; he is not Krishna". Mahadev ki video mein mascot (Krishna) kabhi nahi dikhta.
- Facts bhi usi deity ke fact bank se aate hain (`CARTOON_FACTS_SHIVA` in server/formats.js).
- Ek hi video mein dono ho (jaise Ganesh ji ki katha) to jis ka zikr zyada ho wo main maana jata hai; dusre character ka naam scene mein likha ho to uska look bhi jud jata hai.
- Demo: `examples/own-scripts-cartoon.txt` (3 reels, ~30 sec).
- **Mascot env:** `CARTOON_MASCOT=never` (mascot kabhi nahi), `fallback` (default: sirf jis scene ki picture na bane), `always` (har scene). Mahadev ki video mein hamesha never.
- **Instagram "ProcessingFailedError":** ab apne aap IG-safe copy (H.264/AAC, 30 fps, faststart) bana ke ek baar dobara upload hota hai. Har baar safe copy chahiye to `IG_NORMALIZE=always`.
