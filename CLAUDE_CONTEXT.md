# CLAUDE_CONTEXT - Gita Reels Studio (paste/upload this first in a new Claude account)

## How to work with this user
- The user writes **Hinglish** (Hindi in Roman letters + English). Reply in Hinglish.
- For code changes they want the **complete updated file**, never small patch snippets.
- Deliver **only the changed or new files** in a zip, not the whole project.
- Do not commit or print secrets. `.env` and `*.pem` stay out of git.

## What the project is
Automated faceless Bhagavad-Gita reels: Gemini writes the script -> TTS voice -> AI images (animated) or videos -> Remotion render -> dashboard to edit/approve -> auto-upload to YouTube + Instagram. Node 20+/22, Express, MongoDB (mongoose), Remotion 4.0.543, React 18, esbuild for the editor bundle. Plain ESM (`"type": "module"`).
Daily plan: 3 reels (+ optional 1 long ~5 min video). Everything is a **story** (no shlok/chant in the current version). All files of a reel are deleted `KEEP_HOURS` (24) after generation, the DB record stays.
**Multi-user (since 2026-11-27):** one deployment serves many users. Each user signs up (email+password), connects ONE YouTube channel + ONE Instagram account, and has fully separate plan/reels/topics/settings. Read `MULTIUSER.md` first. (Before this, one repo + EC2 + MongoDB per YouTube channel.)

## Layout of the repo
- `server/index.js` (startup, per-user cron via `eachUser`), `server/app.js` - Express app, all `/api/*` routes, login gate, per-user OAuth, admin routes
- `server/context.js` (AsyncLocalStorage: who is running), `server/tenancy.js` (mongoose plugin: adds `userId` + scopes every query to the current user), `server/auth.js` (scrypt passwords, signed cookie, register/login), `server/crypto.js` (session secret, AES-GCM for stored tokens)
- **RULE for new code:** DB code inside a request/job is automatically scoped to the current user. Code that must see ALL users (startup, orphan cleanup) runs in `runAs(null, ...)` or uses `.setOptions({ allUsers: true })`. Never read another user's data in a request. Never put a query in a place with no user context by accident (it would then be unscoped).
- `server/services/` - `pipeline.js` (script -> voice -> visuals -> music -> project -> render), `gemini.js`, `scriptwriter.js`, `storyboard.js` (one image prompt per scene), `tts.js`/`voice.js`, `images.js`, `render.js`, `planner.js` (daily/weekly plan), `queue.js` (one video at a time, pause/resume), `publisher.js` + `uploaders/` (YouTube, Instagram), `keypool.js` (API-key rotation), `retention.js` (24h cleanup), `flowprompts.js` (NEW)
- `src/remotion/` - `Reel.tsx` (the one composition; also used by the editor Player), `templates.ts` (palette), `Background.tsx`, `fonts.ts`
- `src/editor/main.tsx` - the video editor (React, bundled by `scripts/build-editor.mjs` into `public/editor.js`)
- `public/index.html` - dashboard (Home, Calendar, Reels, Uploads, Assistant, Plan, Settings); `public/editor.html` - editor shell + CSS
- `deploy/` - `setup-ec2.sh`, `update.sh`, `nginx.conf`, `gita-reels.service`; service expects the app in `~/automation-claude`
- `README.md` (features), `SETUP.md` (current setup: new EC2 + GitHub + GoDaddy)

## The editable "project" (Mongo `Reel.project`, edited by the editor, rendered by Remotion)
`ReelProps` in `src/remotion/Reel.tsx`: `format` ('short' 1080x1920 | 'long' 1920x1080), `durationSec`, `style`, `layout`, `hook`, `lines[{start,end,words[{text,emph,start,end}]}]`, `audio[{url,start,duration,rate}]`, `scenes[{type:'video'|'image'|'none',url,start,end,trim,motion}]`, `shloks`, `chapters`, `cta`, `musicUrl/Volume/On`, `channel`, `seed`.
Scenes in a saved project also carry extra fields the type does not list: `prompt` (image prompt from storyboard.js), `line`, `last`, `part`, `vid`, and since this session `flow` (Google Flow prompt). The editor spreads scenes on every update, so extra fields survive autosave.
URLs are stored absolute (`config.baseUrl`) in Mongo and made same-origin (`rel()`/`abs()` in `app.js`) for the browser.
Editor API: `GET/PUT /api/reels/:id/project`, `POST /api/reels/:id/render`, `POST /api/reels/:id/upload?ext=` (raw body, 300 MB, images/video/audio), `POST /api/reels/:id/scene-image`, `POST /api/reels/:id/flow-prompts` (NEW).

## What changed in this session
1. **Editor redesign** (`src/editor/main.tsx`, `public/editor.html`) in the style of a pro NLE (Avid/Premiere): Project bin (scene cards, drag-drop), Program monitor (own transport, timecode, mute; on-canvas handles for hook/captions/shlok/CTA kept), Inspector (tabs SCENE / TEXT / CAPS / STYLE / AUDIO via a strip on the right edge), multi-track timeline (ruler, V1 visuals with draggable cut handles, T1 captions, S1 shlok, A1 voice, A2 music, zoom, click/drag playhead, auto-follow), resizable bottom pane, shortcuts (Space, S, arrows, Home). All previous editing features were kept (split/merge, motion, transition, trim, AI image, own image/video, caption retime, style, audio).
2. **Google Flow workflow:** every scene has a Flow prompt (8 s clip, 9:16 or 16:9). `server/services/flowprompts.js` asks Gemini once for all scenes (never throws; falls back to a template built from the scene's `prompt` + camera motion; the same fallback exists client-side). Editor: Copy prompt, Open Flow, Copy all, download .txt, Rewrite all. Videos generated in Flow are uploaded onto scenes: per scene, drop on a card, or **bulk import** (files sorted by natural file name -> scene N, N+1, ...). A video scene longer than 8 s is flagged; `trim` is the start offset.
3. `.gitignore` now ignores `*.pem` and `*.key`. `SETUP.md` added.

## What changed in the multi-user session (2026-11-27)
1. Accounts: `User` model, `/login` page, cookie session, first user = admin (or `ADMIN_EMAIL`), `ALLOW_SIGNUP` / `SIGNUP_CODE`. Old basic-auth removed.
2. Isolation: `userId` on Reel/Plan/Topic/Setting via `tenantPlugin`; Setting and Topic uniqueness is now per user (old indexes dropped by `migrateIndexes()`); old data is claimed by the admin (`claimLegacyData`).
3. Per-user publishing: YouTube refresh token + Instagram {userId, token} stored encrypted per user (`getSecret/setSecret`); `/oauth/youtube` uses a signed `state`; `POST/DELETE /api/integrations/instagram`, `DELETE /api/integrations/youtube`.
4. Queue: still ONE video at a time for the whole machine, but jobs run as their owner (own settings/voice/tokens) and users alternate (round-robin). Voice overrides are reset to .env values before each job.
5. Cron (`index.js`): tick / plan / prewrite run per user (only users with `automation` on for plan + prewrite); orphan-file sweep runs once as system. Retention clock is per user.
6. Dashboard Settings: "Mera account", "Mere YouTube + Instagram account", admin "Users" panel. Landing/privacy/terms rewritten for multi-user.
7. Security fixes while here: reel ids are validated before being used in file paths; upload/scene-image check ownership; `/media/<reelId>` only for the owner.

## Not verified (no node_modules / MongoDB / network in the sandbox where this was written)
- **Multi-user code was only syntax-checked (`node --check`) and the crypto helpers were tested alone.** Run the checklist at the bottom of `MULTIUSER.md` on a real server before inviting users. Most likely trouble spots: `tenancy.js` hooks on your Mongoose version, `claimLegacyData` + index migration on the real DB, the OAuth callback behind nginx.
- The editor was only syntax-checked with `tsc` (no React types) - **run `npm run build:editor` and `npm run typecheck`** and open an editor page once.
- `flow-prompts` was not run against live Gemini. Flow URL `https://labs.google/fx/tools/flow` was written from memory - check it opens.
- Flow clips are not auto-downloaded; the user does that by hand in Flow's UI.

## Security debt (must be handled)
`gita-key.pem` and `gita-2.pem` were committed to git and pushed to GitHub. Treat them as compromised: private repo, new key pairs, delete the old ones (see SETUP.md section 0).

## CURRENT VIDEO LOOK: ONE template only - "explainer" = flat vector cartoon (sessions 2026-12-15 / 12-17)
The cinematic / anime / cartoon / explainer templates, the Studio page (`/studio`), the vector deity renderer, the mascot and the cartoon script formats were all REMOVED on purpose. FINAL reference = Video-12638 (Vishnu avatars: flat vector cartoon devta, bold colours, gradient backgrounds, 1-3 word caption at the BOTTOM, spoken word yellow). The OLD hand-drawn Remotion explainer (fixed devta catalog) is NOT used any more: the same look is now GENERATED per scene by Cloudflare FLUX.2, so any character from the script can be drawn.
1. **Template** (`server/services/templates.js`): only `explainer` (prefix/suffix/director in templates.js describe the flat vector cartoon look). `normalizeTemplate()` maps every old saved value to it. Settings no longer has `visualTemplate` / `explainerSubtitles`; `contentMode` is always `story`. Scenes are 1.8-3.2 s (a new picture every ~2-3 s).
2. **Visual director** (`storyboard.js`, unchanged logic): reads the whole story, makes a story bible (one fixed look per character) and one prompt per scene. Writer prompts now say "show the NAMED CHARACTER clearly" (old rule "no close-up faces / silhouettes only" is gone).
3. **Images** (`images.js`): Cloudflare is FIRST (user has many credits). Default model `@cf/black-forest-labs/flux-2-dev` (`CLOUDFLARE_IMAGE_MODEL`, `CLOUDFLARE_STEPS`=28), multipart request, the first picture with a character is downscaled with ffmpeg (<512 px) and sent as `input_image_0` reference to every other scene (same face / costume). If FLUX.2 fails (not for key/limit errors) it falls back to `flux-1-schnell`. Gemini image (with reference) -> Together -> Pollinations stay as backups. Stock footage stays OFF (`ALLOW_STOCK=1` to enable).
4. **Remotion** (`src/remotion/Reel.tsx`, rewritten, ~190 lines): scenes with a calm Ken-Burns camera + 9-frame cross-fade, a soft shade behind the caption, ONE caption (1-3 words at a time, Anton, white with black outline, spoken word yellow `#ffd84d`, pop-in, `capY` 0.76 = bottom like the reference). No hook, CTA, shlok card, chapters, progress bar, grain or dust are drawn (the fields still exist in `ReelProps`/`Layout` so old projects load). Optional small channel watermark if `CHANNEL_NAME` is set. Palette `dusk` only.
5. **Captions** are Roman Hinglish by default like the reference (`captionScript` setting, dashboard Settings "Video ke captions"; Devanagari optional); `pipeline.prepareReel` sets `script.capScript`.
6. **Voice**: new defaults Gemini `Fenrir` (was Charon), `VOICE_SPEED` 1.12, Sarvam speaker `aditya` pace 1.2, ElevenLabs speed 1.1, Google `hi-IN-Chirp3-HD-Fenrir`; the Gemini TTS style prompt is now an energetic documentary storyteller. A saved dashboard voice of exactly `Charon` is treated as "not chosen" (`getSettings`).
7. **Files**: new `server/services/ownScript.js` (`splitScript`, `ownScriptLocal` moved out of the deleted `explainer.js`; used by the month packs / planner). Deleted: `explainer.js`, `cartoon.js`, `src/remotion/explainer/`, `Toon*.tsx`, `mascotArt.ts`, `src/editor/studio.tsx`, `public/studio.*`, test scripts, the two GUIDE_*.md files, `assets/mascot`, `examples/`. `scripts/build-editor.mjs` builds only the editor. Removed from `formats.js`: `rahasya`, `leela`, cartoon facts; `scriptwriter.js` / `gemini.js` lost every cartoon branch.
8. **Tested in the sandbox (no MongoDB, no Chrome, no real API keys):** `tsc --noEmit`, editor bundle, Remotion webpack bundle, import of every server module, `planScenes`, `ownScriptLocal`, `captionLine`, the Cloudflare FLUX.2 request (multipart, reference downscale, fallback to schnell) against a mocked fetch. **NOT tested:** a real render (no Chrome in the sandbox), real Cloudflare output quality, real Gemini director / voice, MongoDB, the editor in a browser. Run ONE reel on the server and read the log lines `template:`, `director:`, `visuals:`, `voice ok via`.
9. Next ideas: if FLUX.2 [dev] is too slow / costly use `flux-2-klein-9b`; if faces still drift raise `CLOUDFLARE_STEPS` or add a second reference; Cloudflare flux-2 accepts up to 4 reference images (only 1 is used now).

## Work log (every Claude that works on this project: add a line here)
- 2026-12-15 - Claude: ONE template (explainer, flat vector cartoon like Video-12638): FLUX.2 on Cloudflare with reference image, simple top caption only (no hook/CTA), faster pace, new voice defaults, removed cinematic/anime/cartoon/explainer + Studio. Files: see the CURRENT VIDEO LOOK section.
- 2026-12-13 - Claude: 30-day pack `docs/MONTH_PACK_30_DIN.txt` (60 Devanagari explainer scripts, own-script format), `GET /api/plan/month-pack` + Plan page button; `ownScriptLocal` (explainer.js): own scripts become a script with NO AI call (exact words; used by prewrite when template = explainer and as fallback in `runPlanItem` so a failed AI step never replaces the creator's words with an AI script). Not run against real Mongo.
- 2026-12-13 - Claude: per-account packs `docs/packs/mahadev-30.txt` + `docs/packs/krishna-30.txt` (90 scripts each, 3 per Din; built by `docs/packs/build.py` from `docs/packs/src/*.txt` + matching mix-pack scripts). `GET /api/plan/month-pack?name=mahadev|krishna|mix`; Plan page pack select. Each user account imports its own pack (Shorts per day = 3). Validated with parseOwnScripts (90/30/0 warnings) + ownScriptLocal.
- 2026-12-13 - Claude: explainer reels (vector deity cartoon like the viral reference), Studio page for own scripts, dashboard routes, cleanup. Files: src/remotion/explainer/*, server/services/explainer.js, pipeline.js, templates.js, settings.js, shape.js, app.js, src/editor/studio.tsx, public/studio.html, public/index.html, scripts/test-explainer.mjs, GUIDE_EXPLAINER.md.
- 2026-11-27 - Claude: multi-user (accounts, per-user data/plan/settings, per-user YouTube+Instagram, queue fairness, admin panel). Files: see `MULTIUSER.md`. Not run against a real DB yet.
- 2026-11-28 - Claude: cartoon reels (rahasya / leela formats, mascot, toon layout, Devanagari captions, SFX, voice lab). Files: see GUIDE_CARTOON_REELS.md.
- 2026-12-09 - Claude: 3 templates (cinematic/anime/cartoon) in Settings, visual director, reference-image consistency, stock footage off. Files: templates.js (new), storyboard.js, images.js, pipeline.js, settings.js, flowprompts.js, public/index.html.
- 2026-12-01 - Claude: upload fixes (Instagram fallback chain, non-blocking publisher + cron, Edit button on Today). Files: instagram.js, publisher.js, index.js, app.js, youtube.js, retention.js, public/index.html. Phase 2 (Telegram) noted above.

## What changed in the upload-fix session (2026-12-01)
Problems reported: Instagram upload `400 ProcessingFailedError` (rupload step) on one account, a user's videos not uploading on their own at the scheduled time, Edit button on the Today page always says "script nahi hai".
1. **Root causes found:** (a) `index.js` ran ONE global tick, users one after another, and `publishDue` awaited the whole upload (IG polling up to 5 min x2, no fetch timeouts) -> one slow/hung upload froze planning + uploads of every other user. (b) `/api/plan` did not send `editable`/`script` for a reel, so the Today "Edit video" button always went to `editRebuild`, which looked in the (empty) Videos-tab array -> "script nahi hai". (c) publish had no per-reel lock: clicking "Dobara upload karo" twice ran two uploads and burned tries; `publish.busy` could get stuck; thrown errors had no delay between retries; tries stopped silently after 5.
2. **Instagram (`uploaders/instagram.js`, rewritten):** every call has a timeout; methods tried in order `resumable` -> `resumable-safe` (ffmpeg copy) -> `url-safe` (Meta downloads the safe copy from `PUBLIC_URL/pub/<id>/s/<exp>/<sig>/video.mp4`, signed, 2 h, route in app.js BEFORE the login gate); last working method is remembered (`secret:instagram_method`). On a rupload failure the container status is read (Meta puts the real 2207xxx reason there). Fatal errors (token 190, permission 10/200, blocked 368) stop immediately with a plain hint. When all fail, the error includes `content_publishing_limit` health. `GET /api/integrations/instagram/check`. Env: `IG_UPLOAD_MODE=auto|resumable|url`.
3. **Publisher (`services/publisher.js`):** per-reel lock + `busyAt` (stale after 25 min), YouTube and Instagram upload in parallel, uploads run in the BACKGROUND (`startPublish` for the buttons, `publishDue` only starts them, max 2 at once), back-off 10/20/40/90/180/360 min up to 6 tries, fatal errors are not auto-retried (YouTube `invalid_grant` is fatal too), platform status shows "uploading" while busy.
4. **Cron (`index.js`):** per-user, per-job guards (`kick`) with a 15 min watchdog; tick and publish are separate lanes.
5. Safe copy `<id>.ig.mp4` is deleted after the upload; retention also removes leftovers. YouTube fetches got timeouts.
6. Not run against real Meta/Mongo (mock-tested the fallback chain only).

## PHASE 2 (user asked to do LATER, not yet started)
Telegram notifications: a bot message to the owner (per user: own chat id in Settings) when a video is uploaded (YouTube/Instagram link) and when an upload/generation fails (with the plain reason). Hook points: end of `publishReel` (per platform result) and the `failed` branch in `planner.tick`. Also a daily summary after the last slot.

## Ideas not done yet
Multi-user next: "Login with Instagram" OAuth (needs Meta App Review), per-user API keys / daily quota per user, email password reset, second render worker, delete-my-account button, usage/cost per user.
Undo/redo in the editor, per-scene clip speed/length stretching, audio waveforms, auto-split of a scene longer than 8 s, Phase 3 auto-upload tuning, drag to reorder scenes.
