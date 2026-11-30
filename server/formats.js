// Reel FORMATS: every video is a STORY (character -> trouble -> turn -> result), told in 25-40 seconds (shorter loops and hooks hold viewers better).
// The different formats only change the kind of story, so videos stop looking the same.
// There is NO shlok / chant anywhere (shlok is always false). The Gita idea lives inside the story, in plain Hinglish.
//
// Speaking speed used for length maths: ~2.4 Hinglish words per second (TTS + natural pauses).
export const WORDS_PER_SEC = 2.4;
export const CHANT_SEC = 12.5; // chant + hold, average
export const MIN_SEC = 22;
export const MAX_SEC = 120; // a short can be up to 2 minutes (Settings -> Reel ki length)

export const FORMATS = [
  {
    id: 'modern_story', label: 'Aaj ki kahani', shlok: false, weight: 5,
    desc: 'Ek naam wala aam insaan, ek asli situation, ek mod aur ant mein ek seekh. Poori video ek kahani.',
    hooks: ['Usne 11 baar resume bheja. Ek bhi jawab nahi.', 'Raat ke 2 baje, Riya ka phone phir *vibrate* hua.', 'Papa ka call aaya. Rohan ne uthaya *nahi*.'],
    structure: `hook = the most tense moment of the story, dropped in the middle (max 8 words) -> WHO: a named ordinary person with ONE specific detail (age, job, city, an object) in 1-2 lines -> WHAT WENT WRONG: 2-3 SCENES with concrete details (a time, an object, a spoken line) -> the WORST moment (1 line, the lowest point) -> THE TURN around the middle (mini re-hook "Par tabhi..."): something small shifts: a memory, a sentence someone says, or a quiet thought that carries Krishna's idea in plain Hinglish (no Sanskrit, no verse) -> WHAT THEY DID DIFFERENTLY (2-3 lines, one concrete action) -> RESULT (1-2 lines, honest, no miracle) -> ONE short lesson line the viewer will screenshot -> last line leaves a question or loop`,
  },
  {
    id: 'epic_story', label: 'Mahabharat ki kahani', shlok: false, weight: 3,
    desc: 'Mahabharat / Krishna ka koi jaana-pehchana prasang ek rochak kahani ki tarah, ant mein aaj ki zindagi se jod.',
    hooks: ['Karn ko sab kuch mila... bas *ek cheez* nahi.', 'Arjun ne dhanush *neeche* rakh diya. Kyun?', 'Ekalavya ne guru ko *angootha* diya. Phir?'],
    structure: `hook (cliffhanger from the episode) -> the episode told as a gripping scene-by-scene story, present tense, 6-8 short lines, vivid details, rising tension; use ONLY well-known events, never invent facts -> the turning point -> what the character realised or lost -> "Aaj ki zindagi mein ye wahi pal hai jab..." connecting it to the viewer (2 lines) -> ONE short lesson line -> last line is an open question`,
  },
  {
    id: 'dialogue', label: 'Arjun–Krishna ki baat', shlok: false, weight: 2,
    desc: 'Arjun ka aaj ke zamane jaisa sawaal, Krishna ka seedha jawab. Ek chhoti kahani jo baatcheet se aage badhti hai.',
    hooks: ['Arjun: "Mujhse nahi hoga." Krishna: "Ye line tum roz bolte ho."', 'Agar Arjun aaj ke zamane mein hota, to Krishna se ye *poochta*...', 'Arjun ne poocha: "Sab chhod doon?" Krishna ka jawab *chubhne* wala tha.'],
    structure: `hook (a one-line exchange) -> a tiny story told through back-and-forth: Arjun says a modern doubt in modern words (overthinking, comparison, fear of failing), Krishna answers short and direct (each answer is ONE idea from the grounding teachings) -> Arjun's mood visibly changes (that is the turn) -> a line where the viewer realises "ye to mera sawaal hai" -> ONE short lesson line -> closing line. Mark who speaks by writing the name at the start of the line, e.g. "Arjun: ..." / "Krishna: ...".`,
  },
  {
    id: 'twist_story', label: 'Ant mein twist', shlok: false, weight: 3,
    desc: 'Kahani jiska aakhri hissa sab kuch palat deta hai. Log ant tak dekhte hain.',
    hooks: ['Sabko laga wo *haar* gaya. Par...', 'Us din uski sabse badi *galti* ne use bacha liya.', 'Ye kahani *ulti* hai. Ant tak dekho.'],
    structure: `hook sets up an expectation -> story told in 6-8 SCENE lines that lead the viewer to ONE obvious assumption -> around 70% a small hint that something is off (re-hook) -> THE TWIST: the last 2 story lines flip the meaning of everything (what they feared was what saved them / the person they blamed was ...) -> ONE short lesson line that only makes sense after the twist -> closing question`,
  },
  {
    id: 'mystery', label: 'Raaz ki kahani', shlok: false, weight: 1,
    desc: 'Gita, Kurukshetra ya Krishna ke baare mein kam suni baat, ek kahani ki tarah khulti hui.',
    hooks: ['Gita ki ye baat *kisi ne nahi batayi*.', 'Kurukshetra mein jo hua, wo ek *sawaal* aaj bhi khada hai.', 'Gita ka pehla shabd *dharm* nahi hai, ye pata hai?'],
    structure: `hook (a curious claim that creates an itch) -> reveal the secret as a story step by step in 5-7 lines, each line adds one new piece -> a second smaller surprise around 60% (re-hook) -> why it matters for the viewer's life (2 lines) -> ONE short lesson line -> last line with a question. USE ONLY the FACT BANK below or facts you are 100% sure about; if unsure say "kaha jaata hai" and never invent numbers, names or dates.`,
  },
  // ------------------------------------------------------------------ CARTOON formats (mascot + bright cartoon backgrounds + numbered stickers)
  // These two copy what works in the reference reel: ONE recurring cartoon character, a new picture every ~3 s, a number sticker for every point,
  // big Devanagari captions and a closing question. The writer returns extra fields per line: pose, scene (empty background), tag/item, badge.
  {
    id: 'rahasya', label: 'Rahasya list (cartoon)', shlok: false, cartoon: true, list: true, weight: 6, tagWord: 'रहस्य', sec: [28, 32], items: [3, 4], wps: 2.6,
    desc: 'Numbered raaz / facts (Krishna, Mahabharat, mandir, Gita) cartoon mascot ke saath: "7 rahasya" style, har point par number sticker.',
    topicStyle: 'a numbered list video about ONE famous thing (a temple, a Krishna leela, a Mahabharat character, a Gita idea): "<thing> ke 5/6/7 raaz" - curiosity, wonder, facts that make people say "arre ye to pata hi nahi tha"',
    hooks: ['Duniya ka sabse *mysterious* mandir.', 'Krishna ke 5 raaz jo school mein nahi bataye.', 'Karn ke 5 *dukh* jo koi nahi jaanta.'],
    voice: { style: 'Narrate in energetic, wonder-filled Hinglish, like a friendly elder brother telling amazing mythology facts to a curious child: bright, quick and punchy (a fast reel), only tiny pauses before each big fact, a smile in the voice. Not an announcer, not sleepy', pace: 1.18 },
    structure: `THIS IS A FAST 30-SECOND REEL: no filler, every line carries a fact. LINE 1 = the title line (what the video is about + the number: "महादेव के 3 रहस्य") -> then N items (N = 3 or 4; 3 is ideal), each item = EXACTLY 2 lines: line A = the shocking claim (max 9 words), line B = the one detail that makes it believable or amazing (max 10 words); every item carries its number: "item": 1..N (the sticker "रहस्य #k" is added automatically) -> the strongest item goes LAST (item N) -> final 2 lines = a short surprise / feeling line + the question that makes people comment ("तुम्हें कौन सा रहस्य सबसे *हैरान* कर गया? Number लिखो।"). Item 1 must already be a surprise (never start with the weakest fact). Use ONLY the FACT BANK below or facts you are 100% sure are widely known; for popular beliefs say "कहा जाता है" / "मान्यता है".`,
  },
  {
    id: 'leela', label: 'Krishna ki leela (cartoon)', shlok: false, cartoon: true, list: false, weight: 5, sec: [28, 32], wps: 2.6,
    desc: 'Krishna ki ek leela ya "Krishna ne ye kyun kiya?" sawaal ka jawab, cartoon mascot ke saath ek chhoti kahani.',
    topicStyle: 'ONE question about Krishna / Bal-Krishna / Mahabharat whose answer is a real, surprising reason (not a generic one): "Krishna ne makhan chori kyun ki?", "Krishna ne Govardhan ek ungli par kyun uthaya?", "Sudama ke chawal Krishna ko itne pyaare kyun the?"',
    hooks: ['Krishna ne makhan *chori* kyun ki?', 'Bhagwan ko *baandh* diya gaya. Kyun?', 'Sudama ke 2 *mutthi* chawal. Phir kya hua?'],
    voice: { style: 'Narrate in warm, playful, wonder-filled Hinglish, like a loving elder telling a mythology story to a child, but lively and quick (a fast reel): clear emotions, soft smile in the voice, tiny pause before the twist. Not an announcer', pace: 1.15 },
    structure: `THIS IS A FAST 30-SECOND REEL (8-10 lines in total, no filler). LINE 1 = the question as a hook (max 8 words, the answer is NOT given yet) -> 1-2 scene lines that set the picture (who, where, one concrete object) -> the first WRONG / obvious answer people believe ("लोग कहते हैं... पर असली वजह कुछ और है") -> 2-3 lines that reveal the REAL reason step by step, with the emotional peak around 70% -> ONE short line with the meaning for us today (simple words, not a sermon) -> last line = a question or a loop that makes people comment. Use ONLY well-known Bhagavatam / Mahabharat episodes; if a detail is a belief say "कहा जाता है".`,
  },
];

/** safe facts about Mahadev for the cartoon formats ([M] = popular belief: say "kaha jaata hai") */
export const CARTOON_FACTS_SHIVA = [
  'Mahadev ko Shiv, Shankar, Bholenath, Neelkanth aur Mahakal bhi kehte hain.',
  'Samudra manthan mein nikle halahal vish ko Mahadev ne pi liya aur unka kanth neela ho gaya, isiliye ve Neelkanth kehlaye.',
  '[M] Kaha jaata hai ki Mata Parvati ne vish ko unke gale mein hi rok diya.',
  'Raja Bhagirath ki tapasya par Ganga dharti par aayi; unka tez vegh sambhalne ke liye Mahadev ne use apni jataon mein dharan kiya.',
  'Mahadev ke mastak par ardhachandra hai, isiliye unhe Chandrashekhar kehte hain; unke haath mein trishul aur damru, gale mein naag rehta hai.',
  'Nandi (bail) Mahadev ke vahan hain aur har Shiv mandir ke bahar mukh ki taraf baithe milte hain. Kailash parvat ko unka nivas maana jaata hai.',
  'Shiv Puran ke anusaar Mahadev ki tapasya bhang karne aaye Kamadeva ko unki teesri aankh ki jwala ne bhasm kar diya.',
  'Parvati ne Mahadev ko pati roop mein paane ke liye kathin tapasya ki; unka vivah Shiv-Parvati vivah ke roop mein jaana jaata hai.',
  'Ganesh ji ki katha: Parvati ne ek balak banaya, krodh mein Mahadev se uska sir alag ho gaya, phir hathi ka sir lagakar use jeevan mila.',
  'Bharat mein 12 jyotirlinga maane jaate hain: Somnath, Mallikarjun, Mahakaleshwar, Omkareshwar, Kedarnath, Bhimashankar, Kashi Vishwanath, Trimbakeshwar, Vaidyanath, Nageshwar, Rameshwaram, Grishneshwar.',
  'Mahashivratri Mahadev ko samarpit parv hai; shivling par jal aur belpatra chadhane ki parampara hai.',
  'Mahadev ka Ardhanarishwar roop Shiv aur Shakti ko ek hi sharir mein dikhata hai; Nataraja roop unke tandav ka roop hai.',
  '[M] Bhasma ko sansaar ki naswarta ka prateek maana jaata hai.',
];
/** facts for the main deity of a video */
export const cartoonFacts = (deity) => (deity === 'shiva' ? CARTOON_FACTS_SHIVA : deity === 'krishna' ? CARTOON_FACTS : [...CARTOON_FACTS, ...CARTOON_FACTS_SHIVA]);

export const isCartoonFormat = (id) => !!formatById(id)?.cartoon;

// old format ids (saved plans, old reels) are mapped to a story format, so nothing breaks
const LEGACY = { story: 'modern_story', classic: 'modern_story', decode: 'epic_story', story_shlok: 'epic_story', deep_truth: 'twist_story', myth: 'twist_story', challenge: 'modern_story' };
export const formatById = (id) => FORMATS.find((f) => f.id === id) || FORMATS.find((f) => f.id === LEGACY[id]) || null;
export const SHLOK_FORMATS = [];

/** Safe, widely-known facts for the 'mystery' format (keeps the AI away from invented trivia). */
export const FACT_BANK = [
  'Gita Mahabharat ke Bhishma Parva mein aati hai; ye Kurukshetra yuddh shuru hone se theek pehle Krishna aur Arjun ke beech ka samvad hai.',
  'Gita mein 18 adhyay hain aur lagbhag 700 shlok (aam taur par 700 maane jaate hain).',
  'Gita ka pehla shlok "dharmakshetre kurukshetre..." Dhritarashtra ke sawaal se shuru hota hai, Krishna ke nahi.',
  'Ye samvad Dhritarashtra ko Sanjaya ne sunaya, jinhe Vyas ji se divya drishti mili thi (parampara ke anusaar).',
  'Krishna ne yuddh mein hathiyaar na uthane ka vachan liya tha aur Arjun ke saarthi bane.',
  'Arjun ke rath ke dhwaj par Hanuman ji the (Mahabharat mein aisa varnan milta hai).',
  'Arjun ka naam "Gudakesh" bhi hai, jiska ek arth hai neend par vijay paane wala.',
  'Gita ke shuruaat mein Arjun yuddh se mana karke dhanush chhod deta hai; Krishna ka upadesh uske baad shuru hota hai.',
  'Gita mein Krishna "karm" par sabse zyada zor dete hain: karm, gyaan aur bhakti, teeno raaste batate hain.',
  'Kurukshetra ka yuddh 18 din chala (Mahabharat ke anusaar).',
  'Gita ko "Gitopanishad" bhi kehte hain, kyunki ise upanishadon ka saar maana jaata hai.',
  'Ek adhyay ke ant mein "iti shrimad bhagavadgitasu upanishatsu..." jaisi pushpika aati hai jisme adhyay ka naam yog ke roop mein diya hota hai (jaise Sankhya Yog, Karm Yog).',
];

/** Safe, widely-known facts for the cartoon 'rahasya' / 'leela' formats (keeps the AI away from invented trivia). [M] = popular belief: say "kaha jaata hai". */
export const CARTOON_FACTS = [
  'Krishna ka janm Mathura ki jail mein hua; Vasudev ji unhe raat ko Yamuna paar karke Gokul le gaye aur Nand-Yashoda ke paas chhod aaye.',
  'Bachpan mein Krishna ko makhan bahut pyaara tha; gopiyon ke ghar se makhan chura kar dosto aur bandaron ko khilane ki leelayein prasiddh hain. Isiliye unhe "Makhan Chor" kehte hain.',
  'Ek baar Yashoda maiya ne Krishna ko okhli (ukhal) se rassi se baandhne ki koshish ki, rassi chhoti padti rahi; isi se naam "Damodar" (dam = rassi, udar = pet) pada.',
  'Bhagavat Purana ke anusaar Krishna ne mitti khayi to Yashoda ne munh kholne ko kaha aur munh mein poora brahmand dikha.',
  'Krishna ne Indra ka ghamand todne ke liye Govardhan parvat ko ek ungli par uthaya, Gokul walon ne uske neeche sharan li (7 din ki kahani prasiddh hai).',
  'Krishna ne Yamuna ke Kaliya naag ke phan par naachkar usse Yamuna chhodne par majboor kiya.',
  'Sudama Krishna ke bachpan ke mitra the; ve garibi mein bhent ke roop mein thode se poha (chiwda) lekar gaye aur Krishna ne bade prem se khaya.',
  'Mahabharat mein Krishna ne hathiyaar na uthane ka vachan liya aur Arjun ke saarthi bane.',
  'Krishna ke mukut par morpankh (peacock feather) aur haath mein bansuri unki pehchaan hain.',
  'Puri ka Jagannath mandir Char Dham mein se ek hai (Badrinath, Dwarka, Rameswaram, Puri).',
  'Jagannath Rath Yatra har saal Ashadha shukla dwitiya ko hoti hai; teen rath nikalte hain: Jagannath, Balabhadra aur Subhadra ke; ye Gundicha mandir tak jaate hain, jise log "mausi ka ghar" kehte hain.',
  'Jagannath, Balabhadra aur Subhadra ki murtiyan neem ki lakdi ki hoti hain aur kuch saalon mein Nabakalebara utsav mein nayi banayi jaati hain.',
  '[M] Mahaprasad mitti ke bartanon mein lakdi ki aag par bante hain, aur kaha jaata hai ki sabse upar rakha bartan pehle pakta hai.',
  '[M] Kaha jaata hai ki Puri mandir ke shikhar ka dhwaj (jhanda) roz badla jaata hai, aur use badalne wale sevak shikhar par chadhte hain.',
  '[M] Maanyata hai ki mandir ke Singhdwar se andar aane par samudra ki lehron ki awaaz sunai nahi deti.',
];

/** target seconds -> how many words / lines the narrator can say */
export function lengthPlan(targetSec, hasShlok, wps = WORDS_PER_SEC) {
  let T = Math.round(Number(targetSec) || 45);
  T = Math.min(MAX_SEC, Math.max(hasShlok ? 40 : MIN_SEC, T));
  const speechSec = Math.max(14, T - 2 - (hasShlok ? CHANT_SEC : 0));
  const target = Math.round(speechSec * wps);
  const lines = Math.max(7, Math.round(target / 7.5)); // ~7.5 words a line = a new picture every 2-4 seconds
  return { sec: T, target, min: Math.round(target * 0.88), max: Math.round(target * 1.12), lines, minLines: Math.max(6, lines - 3), maxLines: lines + 4 };
}

export function randomTargetSec() {
  return 28 + Math.floor(Math.random() * 13); // 28..40 s (short videos loop and hold viewers better)
}

// ---------------------------------------------------------------- 3 content pillars (the whole channel talks about ONLY these)
export const PILLARS = [
  {
    id: 'overthinking', label: 'Overthinking aur anxiety',
    desc: 'raat ki overthinking, future ka dar, "log kya kahenge", akelapan, neend na aana, khud se ladai',
    angles: ['raat ke 2 baje wale khayal', 'kal ke exam / result ka dar', 'purani galti jo yaad aati rehti hai', 'sab theek dikhte hain par andar se thake hue', 'phone mein last seen dekhte rehna'],
  },
  {
    id: 'career', label: 'Career, job aur "main peeche reh gaya"',
    desc: 'resume aur interview, rejection, dost ki salary / success se tulna, ghar ka pressure, padhai ka dar, kuch na kar paane ka ehsaas',
    angles: ['resume bheja par jawab nahi aaya', 'dost ki offer letter dekhi', 'ghar mein "beta kya kar raha hai?" wala sawaal', 'result tumhare haath mein nahi, koshish hai', 'start-up ya naukri chhodne ka dar'],
  },
  {
    id: 'relationships', label: 'Pyaar, breakup aur rishte',
    desc: 'breakup, block kar diya jaana, ghosting, dhokha, parivaar se doori, dost jo badal gaye, kisi ko bhoolna',
    angles: ['usne block kar diya', 'purani chat baar-baar padhna', 'dost jo ab call nahi karta', 'maa-papa se baat na kar paana', 'kisi ko maaf karne ki koshish'],
  },
];
export const pillarById = (id) => PILLARS.find((p) => p.id === id) || null;

/** the pillar that was used least recently (recent = newest first) */
export function pickPillar(recent = []) {
  const score = (p) => { const i = recent.indexOf(p.id); return i === -1 ? 99 : i; };
  const best = Math.max(...PILLARS.map(score));
  const pool = PILLARS.filter((p) => score(p) === best);
  return pool[Math.floor(Math.random() * pool.length)].id;
}

// ---------------------------------------------------------------- hook styles (rotated + saved on every video so we can see which one works)
export const HOOK_STYLES = [
  { id: 'mid_scene', label: 'dropped into the tensest moment of the story', ex: 'Usne 11 baar resume bheja. Ek bhi jawab nahi.' },
  { id: 'number', label: 'a specific number that hurts or surprises', ex: '3 saal. 400 applications. Zero offer.' },
  { id: 'contradiction', label: 'a contradiction: what everyone thinks vs. what was true', ex: 'Sab kehte the wo jeet gaya. Wo andar se *toot* chuka tha.' },
  { id: 'you_call', label: 'speaking directly to the viewer about a secret habit of theirs', ex: 'Tum raat 2 baje yahi to kar rahe ho.' },
  { id: 'question', label: 'a question the viewer must know the answer to', ex: 'Usne block kyun kiya? Wajah ye nahi thi.' },
];
export const hookStyleById = (id) => HOOK_STYLES.find((h) => h.id === id) || null;
export function pickHookStyle(recent = []) {
  const pool = HOOK_STYLES.filter((h) => !recent.slice(0, 3).includes(h.id));
  const list = pool.length ? pool : HOOK_STYLES;
  return list[Math.floor(Math.random() * list.length)].id;
}

/** weighted pick that avoids the last few formats and (optionally) formats already used the same day.
 *  mode: 'mix' (story + cartoon formats) | 'cartoon' (only the cartoon formats) | 'story' (only the old story formats) */
export function pickFormat({ recent = [], sameDay = [], mode = 'mix' } = {}) { // shlok is gone: only story / cartoon formats
  const pool = FORMATS.filter((f) => (mode === 'cartoon' ? f.cartoon : mode === 'story' ? !f.cartoon : true));
  const weights = pool.map((f) => {
    let w = f.weight;
    const idx = recent.indexOf(f.id);
    if (idx === 0) w *= 0.05; else if (idx > 0 && idx < 3) w *= 0.3; else if (idx >= 3 && idx < 6) w *= 0.7;
    if (sameDay.includes(f.id)) w *= 0.05;
    return w;
  });
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i].id; }
  return pool[0].id;
}

/** seconds a cartoon format should run when Settings -> Reel ki length is 'auto' (a list needs more time than a 30 s story) */
export const cartoonTargetSec = (fmt) => { const [a, b] = fmt?.sec || [40, 55]; return a + Math.floor(Math.random() * (b - a + 1)); };
