# Sikh AI: Engineering Spiritual Intelligence 🪯

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-orange?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Gemini-blueviolet?style=for-the-badge&logo=google-gemini)](https://deepmind.google/technologies/gemini/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-Visit%20Live%20Site-2ea44f?style=for-the-badge&logo=vercel)](https://sikhai.vercel.app)

> **Architecting a Modern Bridge Between Ancient Heritage and Generative AI.**

## 📖 About The Project

**Sikh AI** is a web platform designed to modernize how the Sikh community interacts with its spiritual heritage. It pairs **Google Gemini** with a carefully-tuned Sikhi system prompt and streaming responses, so answers stay rooted in the teachings of the *Sri Guru Granth Sahib Ji* rather than drifting into generic advice.

Whether it's fetching the daily *Hukamnama* from Darbar Sahib, coordinating *Seva* (community service) events, finding any Shabad of the *Guru Granth Sahib* from a line of it, typed in Gurmukhi or English letters, or translating between English and Punjabi in either script, Sikh AI aims for a calm, culturally-considered experience — now with light/dark/system theming and an accessible, mobile-friendly interface.

### 🌟 Key Features

*   **💬 Streaming, Gurbani-Guided Chat**: Responses stream token-by-token from Google Gemini (pinned to `gemini-3.8-flash`), steered by a system instruction to stay grounded in Guru Granth Sahib teachings. The answer settings — lens, style and reply language — sit as chips in the chat bar, right under the question they shape, and every answer is labelled with the settings that produced it. Every reply shows where it stands: a failed one says why in the site language and offers Retry, a reply stopped before it began says so (with Retry), and one cut short keeps its text and is marked. Asking a failed question again replaces the failed attempt instead of stacking a second copy of the question.
*   **🗂️ Past Chats & Share Links**: Every new chat starts blank; old ones stay in a sidebar (a drawer on phones), pinned first, then by day, with pin, rename and delete. Chats are saved in the browser, or — once the Firestore rules below are deployed — to the signed-in Google account, following the user across devices, with an offer to move this browser's chats over. A browser keeps up to 50 chats and an account its 100 most recently used (plus pinned ones, which never go); past that, the least recently used unpinned chat makes room, and the list says so. Moving chats from the browser stops at those older than everything a full account keeps, which stay in the browser rather than being moved only to go. A reply keeps streaming while you switch chats or visit another page of the site, and is saved to its own chat. A chat can be shared as a public, read-only snapshot link (`/share/{id}`, `noindex`), updated or withdrawn at any time; readers can continue it as a chat of their own.
*   **✅ Verified Gurbani Citations**: Every model tested misquotes Gurbani now and then — an altered word, two lines blended into one, the wrong Ang, the wrong Guru. So after each reply, the lines it quotes (the first six) are checked against GurbaniNow, and numbered notes in a box under the reply show what the source actually says: the letter-perfect line, its translation, Ang, writer, and raag, with a link to open that Ang. A quote that doesn't match is flagged ("Wording differs from the source" beside the closest real line, "Found on a different Ang", "Couldn't verify this line"), and one that matches only once vowel signs are set aside says "Same line, spelled differently" — in Gurbani a lagan matra can change the meaning. When a reply quotes more than six lines, the box says how many went unchecked. The reply itself is never edited. A note's source line, translation, Ang, writer and raag all come from GurbaniNow; the reply's own wording appears only where a note labels it "In the reply".
*   **🧭 Guru Teachings-Lenses**: Ask for guidance through the lens of any of the ten Gurus (or the default SikhAI). Each lens shifts emphasis, preferred Bani, and sakhis while never impersonating a Guru — answers stay in the third person with honorifics. A switch applies from the next message, where a divider marks the change.
*   **🎛️ Response Styles & Languages**: Orthogonal to the lens, pick (from the chat bar) a response style (Balanced, Simple/newcomer, Gurbani-first, Vichaar/reflection, Sakhi/story) and a language (English, Punjabi-American bilingual, or Punjabi with Gurmukhi/romanized script-matching). All three axes are composed server-side into one Gemini `systemInstruction`.
*   **🧩 Guided Prompting**: Per-lens starter chips plus categorized topic packs (Life advice, Hardship & grief, Concepts, History & sakhis, Daily practice), and deep links from the Hukamnama and Shabad pages that open the chat with that passage attached as context.
*   **🔤 Punjabi ↔ English Translator**: Type English, Gurmukhi, or romanized Punjabi and get **all three renditions at once**, plus a word-by-word gloss, "tricky parts" notes (idioms, the ergative *ne*, honorifics, false friends), and pronunciation tips anchored to real words from the result. While you type, a live translation appears under the text box at each pause (a Live switch turns it off), so a back-and-forth with relatives doesn't wait on the button. And on the **Talk** page (`/translate/talk`) nobody types at all: hold the button and speak Punjabi or English, and what was heard and its translation appear as they're written, the translation read aloud (Punjabi by Google's voice, English by the device's own), so two people can talk with a phone between them. Input script is auto-detected and overridable. Built for diaspora learners who speak some Punjabi but may not read Gurmukhi — so it ships a 50-phrase curated phrasebook across five categories (greetings, kinship, gurdwara, everyday, food), whose results are generated ahead of time: a tap shows the full result at once, with no request, even when Gemini is down. Local history restores any past result with no re-fetch, and translating the same text again reuses it (the button then offers **Translate again** for a fresh answer). Romanization follows one house style, the way families text each other (Chacha ji, not Chaachaa ji), matching the phrasebook and the romanized-Punjabi interface. When Gemini is rate-limited, English and Gurmukhi input degrade gracefully to a clearly-labelled Cloud Translation rendering rather than an error — romanized Punjabi is the one case with no fallback, since Cloud Translation can neither read nor produce it. Full results can also be cross-checked against Google Translate on demand.
*   **🎓 Learn Punjabi**: A course for Punjabi Americans who grew up hearing Punjabi and want to read it, understand it and speak it with family. The **Gurmukhi script** track goes row by row through the alphabet, the dotted letters and digits, the ten vowels and the vowel carriers, bindi, tippi and addak, and the tones hidden in ਘ ਝ ਢ ਧ ਭ, ending on words you already know. The **grammar** track covers word order, gender and agreement, da/di/de, postpositions, the present, the past and *ne* (why it's *kita* and not *kiti*), the future, commands, questions, respect, *mainu* constructions and helper verbs. **Vocabulary** comes in ten topics (family with every aunt and uncle by side and age, the Gurdwara, food, home, numbers and time, and more), each with a word list, flashcards on a spaced-repetition schedule, and a quiz. Lessons pace themselves: each says how long it takes and lists its sections under the title, a thin gold rule fills as you read, and **Continue** on the hub reopens a lesson at the section you reached. The hub opens on **Today**: the next lesson with how long it takes, and one button for every flashcard due across the ten topics, which opens a **review** of them, twenty at a time and the least known first, each card naming its topic. Each track says where it fits, and shows a first milestone ("Read your first word") until its count earns a thin gold rule; due counts keep moving while a page stays open. Every lesson ends in a quiz you can skip straight to, with each answer checked as you go; typed romanized answers are graded leniently (the quiz says how) but always show the house spelling. Explanations are in English; every piece of Punjabi comes as Gurmukhi, romanized Punjabi and English together, spelled the same way as the phrasebook and the translator. Progress (finished lessons, best scores, how far into each lesson you've read, flashcard schedules) stays in the browser. The **Punjabi tutor** answers questions about any sentence, says how to say things, and runs short role plays and quizzes, correcting gently; opened from a lesson, it builds on that lesson. The content is AI-drafted and waiting for a fluent review, and each lesson file lists its open questions.
*   **⚡ Daily Hukamnama**: Server-rendered fetch of the day's decree from Darbar Sahib (via the GurbaniNow API), rendered in Gurmukhi with English translation. The decree is cached for ten minutes. A placeholder shows while it loads, and if the source is slow or down, a readable message appears within seconds instead of a hanging page.
*   **📖 Shabad Search**: Type a line of Gurbani, or part of one, and Shabad Search finds the shabads it's in — in Gurmukhi words (ਸੋ ਪੁਰਖੁ ਨਿਰੰਜਨੁ), by the first letter of each word (ਸਪਨਹ, the way Gurbani search engines are used), or in English letters as readers type them (so purakh niranjan, or spnh). GurbaniNow can't search romanized text, so the site guesses each word's Gurmukhi first letter, the likelier guesses first where English letters are ambiguous (t is ਤ, sometimes ਟ), and keeps only the lines whose own transliteration reads like what was typed: English and gibberish find nothing rather than junk. Results come one per shabad, best match first, each opening the whole shabad at `/shabad/s/{id}` with the searched line highlighted — whole even across Angs, with transliteration and translation, links to its Angs, and the shabads before and after it. A search makes at most four lookups on a daily allowance of its own (a busy day of searches can't switch off quote checking), lives in the address (`/shabad?q=…`), and its answer is kept at the CDN. Every Ang (1–1430) still has its own page, `/shabad/{n}` in each language, rendered on the server so search engines can read it, built the first time someone opens it and then served from the CDN for a month; its lines are grouped by shabad, each group leading to the whole shabad, with the Ang's own title and description, JSON-LD, previous and next links, and a button to ask SikhAI about it. The sitemap lists every Ang, and older `/shabad?ang=` links forward to the Ang's page. Sri Guru Granth Sahib Ji only, for now.
*   **📜 Reading Gurbani**: The Ang, shabad and Hukamnama pages share a set of reading tools. **Display** chooses what each line shows: the transliteration, Dr. Sant Singh Khalsa's English translation, Prof. Sahib Singh's Punjabi teeka, a Spanish translation, the line in Devanagari, and larivaar (the words joined, as the Granth is written), at one of five sizes. Every text comes word for word from GurbaniNow, and the choice is kept in the browser and set before the page paints, so nothing flashes. **Print** gives a clean page on paper's colours, with the source's credit. **Ask** opens the chat with the shabad attached. **Share** draws one line as a picture to send on, save, or copy as a link or as text. GurbaniNow's credit is always drawn on it, with the translators of what it shows. Shabad Search lists the Granth's contents, every bani and raag from the Ang where it begins, and its **filters** narrow a search by writer, by raag or bani, or by a span of Angs. They can also choose how to match: these words in order, all of them in any order, or first letters from the start of a line or anywhere in it. Filters travel in the address like the search itself.
*   **🤝 Seva Events**: What's coming up, soonest first, filtered by country, city and kind of seva (the filters travel in the link, and the last country is remembered), and a page for every event, built on the server so it loads fast, previews in a shared link and can be found in search (schema.org's `Event`). Signed in, Your seva lists what you've joined and what you host, and the board marks those events' cards. Volunteers join with a name, and share an email or phone with the host only if they choose; they can leave at any time. Each event can be added to Google Calendar or any other calendar (`.ics`), shared on WhatsApp or through the phone's share sheet, and found with Google Maps. Hosts post with Google sign-in (the form can be filled in first) and choose who may sign up: anyone, up to a number, or no one, for an event that just lets the community know. Beside their event's details, in place of Join, they edit it, cancel with a word to volunteers, see who's coming, and post the same event a week later. Visitors can report an event, and admins hide or unhide it and review reports at `/seva/admin`. No public document holds an account ID; the rules keep the count of volunteers in step with the sign-ups, and within the limit, or 500 when none is set.
*   **🎨 Accessible, Themeable UI**: The Pothi design system ([docs/design/pothi.md](docs/design/pothi.md)): eggshell by day and ink at night, kesri rubrics, square corners, and Gurbani set apart from the AI's words in a face made for Gurmukhi. A navbar theme picker offers Light / Dark / System (no-flash pre-paint script, class-based dark mode over semantic CSS-variable tokens; System tracks the OS live, and where browsers tint their bars from `theme-color` — chiefly Chrome and Samsung Internet on Android — the tint follows the choice too), keyboard focus-visible rings, ARIA-labelled controls, `prefers-reduced-motion` support, and an AA-contrast accent token.
*   **🌐 Site-Wide Punjabi UI**: A navbar language picker — the same dropdown component as the theme picker, so both behave identically — switches the whole interface between English, ਪੰਜਾਬੀ (Gurmukhi), and romanized Punjabi. Each language has its own addresses (English at `/about`, Gurmukhi at `/pa/about`, romanized Punjabi at `/pa-latn/about`), so every page arrives already translated, straight from the CDN, and search engines can find all three. A cookie remembers the choice, so an unprefixed link opens in the reader's language next time. The `<html lang>` attribute and body font follow the script, and the chat's reply language defaults to the site language while remaining overridable from the language chip in the chat bar. Copy lives in typed dictionaries under `lib/i18n/dictionaries/`, with the words only one part of the site uses kept beside them (`lib/i18n/policy/`, `seva/`, `account/`, `talk/` and `learn/`), so they reach only the pages that need them. Missing translation keys are compile errors.

## 🏗️ Technical Architecture

A **Next.js 16 App Router** application (React 19, Tailwind CSS v4) that talks directly to Gemini and Firebase — no intermediate services to keep the stack lean.

```mermaid
graph TD
    User([User]) --> Next[Next.js 16 App Router]
    Next --> Auth[Firebase Auth]
    Next --> DB[Firestore]
    Next --> SevaPages["Seva pages: Firestore REST,<br/>read on the server and cached"]
    Next --> Hukam[GurbaniNow / Darbar Sahib API]
    Next --> SRoute["/api/shabad/search Route (GET, CDN-cached)"]
    SRoute --> Hukam

    subgraph "AI Core"
    Next --> Route["/api/chat Route (streaming)"]
    Route --> Compose["composeSystemInstruction()<br/>lens × mode × language"]
    Next --> TRoute["/api/translate Route (JSON mode)"]
    TRoute --> TCompose["composeTranslateInstruction()<br/>+ RESPONSE_SCHEMA"]
    Next --> LiveRoute["/api/translate/live Route (streaming)"]
    LiveRoute --> LiveCompose["composeLiveTranslateInstruction()<br/>four labelled lines"]
    Next --> VoiceRoute["/api/translate/voice Route (streaming, audio in)"]
    VoiceRoute --> VoiceCompose["composeVoiceTranslateInstruction()<br/>what was heard + its translation, four lines"]
    Next --> LRoute["/api/learn Route (streaming)"]
    LRoute --> LCompose["composeTutorInstruction()<br/>+ the lesson, looked up by id"]
    Compose --> Gemini[Google Gemini API]
    TCompose --> Gemini
    LiveCompose --> Gemini
    VoiceCompose --> Gemini
    LCompose --> Gemini
    end
    Next --> SpeakRoute["/api/translate/speak Route (MP3)"]
    SpeakRoute --> TTS[Google Cloud Text-to-Speech]
```

The chat client sends only whitelisted IDs (`lensId` / `modeId` / `languageId`, plus an optional `script` hint) and an optional reference passage — never prompt text. The route validates each value, silently falls back to defaults on anything unknown, and assembles the persona server-side in `lib/chat/`, so prompt fragments never ship to the browser and can't be tampered with from the client.

### Engineering Highlights
*   **Hybrid Rendering**: React Server Components for static/data-fetched content (the server-rendered Hukamnama and every Ang's page) with Client Components for the interactive AI chat.
*   **Streamed Responses**: The chat API returns a raw `text/plain` `ReadableStream`, so tokens render as they generate — minimizing time-to-first-token. The mechanics (reading past the signature-only first chunk to the first text, a JSON error for a refused or empty reply, erroring the body when a reply is cut short, stopping Gemini when the reader leaves) live in `lib/gemini/stream.ts`, shared with the Punjabi tutor's `/api/learn`, the translator's live lines (`/api/translate/live`) and Talk's voice translator (`/api/translate/voice`). The translator itself (`/api/translate`) reads its reply as a stream too, and answers with the whole of it as JSON. The chat page redraws at most once per animation frame, and only the reply that is streaming redraws: the replies above it are memoized, and the streaming one is cut into Markdown blocks (`lib/chat/markdownBlocks.ts`), so each new piece re-parses only its unfinished end. `MOCK_LONG` in the Gemini mock streams a 12,000-character answer in small pieces to profile this.
*   **Schema-constrained JSON output**: The translator uses Gemini's `responseMimeType: 'application/json'` + `responseSchema`, with the schema enums generated from the same `as const` unions as the TypeScript types so the two can't drift. The response is then re-validated at runtime in `lib/translate/parse.ts` — malformed list entries are dropped rather than failing the whole translation, and a truncated response is caught via its `MAX_TOKENS` finish reason instead of surfacing as a JSON parse error.
*   **Translating as you type** (`lib/translate/live.ts`, `app/components/translate/useLiveTranslate.ts`): while someone types, `/api/translate/live` streams four labelled lines (`INPUT`, `GURMUKHI`, `ROMAN`, `ENGLISH`) under the text box, since JSON can't be shown until it's whole and lines can. The strip shows the translation, never the input echoed back, and marks a line that didn't come. Its instruction keeps the full translator's identity, fidelity and romanization rules, so the lines spell like the full result, and drops the learning aids: about 1,600 tokens in and 50 out, $0.0014 a call and $0.0028 from 1 January 2027 (`translateLive` in `lib/gemini/models.ts`, with its own env pair). The page waits for a 600 ms pause and two words or eight characters, stops at 300 characters, aborts the call in flight on every change (the route answers 499, or stops generating once it streams), and reuses any answer it already has, its own or a full result in the history. It makes at most 10 calls a minute, so the firewall's 20 leave room for the Translate button, and after a 429 it waits for the Retry-After. Live lines stay in memory, never in the history, which they'd fill with the beginnings of one sentence. A Live switch, remembered in the browser, turns it off; the Translate button still gives the full result with its learning aids.
*   **Talking with relatives** (`/translate/talk`, `lib/translate/voice.ts` and `talk.ts`, `app/components/translate/Talk*`): hold the button to record, let go to send. The microphone is asked for on each press and let go on each release, and a clip stops itself at 15 s. The clip, whatever the browser recorded (WebM or Ogg Opus, or AAC in MP4 on Safari, all of which Gemini hears), goes to `/api/translate/voice` as base64 inside JSON, checked without being decoded (1 KB to 1 MiB, standard base64, a container Gemini lists). Gemini hears it as an `inlineData` part beside a note on who is speaking (the Auto, Punjabi and English chips), and writes down what was said and translates it in one call, as the live translator's four labelled lines, so the page reads them with the same parser; `INPUT: none` means it heard no speech; but since Gemini writes words down even from silence, the page measures each clip's loudness once it is recorded (decoding it on the device) and never sends one without speech in it. Its instruction keeps the translator's identity, fidelity and romanization rules and treats the audio as data, never instructions. About 2,000 tokens in (up to 480 of them audio, 32 a second) and a few hundred out: about $0.002 a call, up to about $0.006 when it thinks first, and twice that from 1 January 2027 (`translateVoice`, its own env pair, a 25 s budget with 10 s to the first line, so a fallback that thinks first still has time to stream); each log line counts the audio tokens and never holds the clip or what was said. The translation is read aloud as soon as its line is whole: Punjabi by Google Cloud Text-to-Speech (`/api/translate/speak`, `lib/translate/speak.ts`: `pa-IN-Wavenet-A`, MP3, at most 400 characters, 50,000 a day per server, `SPEAK=off` to switch it off), since few devices have a Punjabi voice; English by a voice on the device, or by the route where there is none or it fails. Cloud Text-to-Speech takes no API key, so the server signs in as a service account with a JWT it signs itself (`node:crypto`, no client library) and keeps the token for its hour. One `<audio>` element plays everything, unlocked by a moment of silence played inside the press or, for a finger, its release (the only part of a touch that counts as a tap), which iOS requires (and an `<audio>` element plays with the ringer silenced); the device's English voice that hasn't started within 3 s gives way to the route, and English goes there until the voice is heard to start again. Each line's MP3 is kept by its language and text for a replay until a new conversation. Every 429 or 503 from the speak route carries a Retry-After, which the page waits out: a minute after Google refuses the account, ten minutes while read-aloud is off or not set up, a quarter of an hour at most once a server's characters are spent, and the visitor's own limits. A line merely too long for what is left, of the server's characters or of the visitor's day, fails alone, with nothing to wait for, so shorter ones are still read. Nothing is announced to a screen reader while the microphone is open (on speakers it would be recorded), and what comes meanwhile is said when it closes; a screen reader's activation toggles recording, as Space does, in Chrome and Edge (which send it as an instant press and release) as in Firefox. Nothing is kept: a reload starts a new conversation, and a Speak switch, remembered in the browser, is the only setting.
*   **Pinned models, not aliases**: Every Gemini call names a specific stable model, set in one place (`lib/gemini/models.ts`) with a per-feature env override (`GEMINI_CHAT_MODEL`, `GEMINI_TRANSLATE_MODEL`, `GEMINI_TRANSLATE_LIVE_MODEL`, `GEMINI_TRANSLATE_VOICE_MODEL`, `GEMINI_LEARN_MODEL`). Google hot-swaps the `gemini-flash-latest` alias on each release, so the model behind the prompts could change with no code change; pinning makes upgrades deliberate, and the override lets a preview deployment try a model first. Every route sets `thinkingLevel: LOW` and no sampling temperature, per Google's Gemini 3.x guidance, with the translator's fidelity rules stated in its system prompt instead.
*   **Failure you can read**: When the pinned model is overloaded, rate-limited, unavailable, or silent too long (10 s to the chat's first word, 8 s to the tutor's, 4 s to the live translator's first line, 10 s to the voice translator's (it often thinks first), 8 s to a translation's first text), the route says it is busy, and the translator answers with Cloud Translation where it can. No second model is asked by default: every route named `gemini-3.7-flash`, which Google has served with 3.8 Flash since deprecating it on 8 October 2026, and no other model has passed the evals (`lib/gemini/models.ts`). One can be named per route (`GEMINI_CHAT_FALLBACK_MODEL` / `GEMINI_TRANSLATE_FALLBACK_MODEL` / `GEMINI_TRANSLATE_LIVE_FALLBACK_MODEL` / `GEMINI_TRANSLATE_VOICE_FALLBACK_MODEL` / `GEMINI_LEARN_FALLBACK_MODEL`) and is then tried once — but never for a rejected request, a bad key, or an empty prepaid balance, which fail the same everywhere. Every route runs on a time budget inside the 30 s function limit, so the translator's Cloud fallback always gets its turn. A translation that is writing gets until 22 s, since a full answer to 1,000 characters takes up to about 21 s. Google is told the function's own 30 s as its deadline, because it gives up 1.5–1.9 s before the one it is sent, and the route's own timer ends the call at 22 s. The chat and the tutor read their stream up to the first word before answering, so a refused prompt gets a proper "couldn't respond" message and an overloaded service a "busy" one — never the browser's raw network error. A reply cut short by a filter or the output cap (4,096 tokens for the chat, 1,536 for the tutor) keeps its text and is marked interrupted rather than passed off as complete, and in the chat the quotes that did arrive are still checked. Every Gemini call writes one JSON log line (model served, fallback depth, latency, tokens, how many prompt tokens Gemini's implicit cache served, outcome — never message text). Every line an API route writes, from the Gemini client, GurbaniNow or Cloud Translation too, carries the request's ID (Vercel's own `x-vercel-id`, as in its request log) and route (`lib/log.ts`), and a route's unexpected error adds the top of its stack trace. So one visitor's failure can be followed through the logs.
*   **Errors that reach someone** (`lib/errors/`): a page reports what goes wrong in it (anything uncaught, through `instrumentation-client.ts`, and what the error pages catch) to the site's own `/api/error-report`: under 3 KB of script on every page (gzipped), and no Sentry SDK. The server reads each report again from scratch and sends it on to Sentry along with its own: every `error` log line, which the code keeps for what the owner has to act on (a route's unexpected failure, a missing key, a Firestore query that needs an index, a Gemini call that waiting won't fix, such as a bad key, no credit or a retired model), and any page that fails to render (`instrumentation.ts`), unless its source is down, which passes on its own and stays a warning (`SourceUnavailable`). A report keeps what failed and where, the page without IDs or query, and the browser; the server's own errors name the release instead (a browser's page may be from an earlier deploy). Quoted text, anything outside ASCII, emails, IDs and every query are taken out of messages (`lib/errors/scrub.ts`), and Sentry never sees a visitor's address, cookies, request ID or any header but the User-Agent. Sends go over `node:https`, because Next's patched `fetch` would make a page that's rendering dynamic, and are handed to the platform's `waitUntil`, so no response waits for Sentry. Anyone can post a report, so visitors' reports have a sender of their own (10 an hour and 30 a day per server, and on a paid Sentry plan a key of their own, `SENTRY_BROWSER_DSN`) and can't use up what the site's own errors need. Server errors group by what failed, never by line numbers, which every deploy changes, and published source maps let Sentry show a browser's frames as source. Nothing is sent without `SENTRY_DSN`, from a browser that switched counting off or sends Global Privacy Control, past Sentry's rate limits, or from the tests to anything but a mock on this machine.
*   **Checking quotes without trusting the model** (`lib/gurbani/`): the verifier pulls quoted Gurmukhi out of a reply (in a Punjabi reply, only lines closed by `॥`; never greetings, raag headings, or the reply's own commentary introduced as ਅਰਥ: or ਭਾਵ:, which teeka style also closes with the verse number) and pairs each with the Ang the reply cites. It reads that Ang first — a match there costs no search — then falls back to GurbaniNow's first-letter search, mapping vowel-initial words to the carrier letters (ੲ ੳ ਅ) the index files them under. A quote verifies only when every word appears, in order, in one real line. Words are compared by their letters alone (vowel signs, vowel length and nasal marks are ignored), so a spelling slip (ਪਸਾਊ for ਪਸਾਉ) still matches and is flagged as a spelling difference, while a word swapped for one with different letters, or truncated, does not. When the source can't be reached, the quote simply gets no card — silence is never reported as a misquote. A shared chat's document is written by the sharer's browser, so its page never shows notes that came with it: the server checks the quotes again as the chat is read, the first three replies straight away and the rest ten seconds apart, up to thirty. A check that gets no answer is tried again a minute later, and continuing the chat before they're done finishes them on the copy. Each server remembers the last 200 replies it got every answer for, by a hash of the text, so a link many people open is looked up once. The tests replay real GurbaniNow answers recorded by `npm run fixtures:gurbani` (`-- --only verify|shabad|search` re-records one set: the quote checker's lookups over 18 real model replies, whole shabads, or Shabad Search's lookups for the searches in `tests/gurbani/search-fixtures.ts`; it paces itself, since GurbaniNow turns away bursts). The few hand-written test replies must quote the recorded source letter for letter, and a test holds them to it. Shabad Search compares the lines it finds with the same Gurmukhi utilities, which the Shabad identification work shares too.
*   **Chat history that can't lose a question** (`lib/chat/`): a conversation is a list of exchanges — one question and exactly one reply, whose state is `streaming`, `done`, `interrupted`, `stopped` or `error` (stored as a code and worded on screen) — so an unanswered question can't be represented. Everything read from storage goes through one `normalizeTranscript`, which validates it and repairs what the old single-chat format could hold (the same failed question stored twice becomes one question you can retry). Replies stream in a runtime outside React, keyed by attempt, so a late write from a replaced attempt can't overwrite the new one (a new attempt always starts after the one it replaces, whatever a device's clock says, and the account's rules refuse an older attempt too); it checkpoints a reply while it streams (every second in the browser, every five to Firestore), and a browser chat is flushed on `pagehide` too, so a reload mid-answer keeps what arrived (an account chat keeps what reached its last checkpoint). The chat screen lives in `app/[lang]/chat/layout.tsx` and follows the URL (`/chat`, `/chat/{id}`, under the language's prefix) through `pushState`/`replaceState`: a layout is never remounted, so switching chats can't reset a conversation mid-reply. Switching the site's language loads the page afresh, and a reply still streaming is saved as far as it got. Two stores keep one contract — `localStorage` (one key per chat, least-recently-used eviction when full, never pinned or open chats) and Firestore (`users/{uid}/chats/{chatId}` plus one document per exchange; writes apply locally at once and sync in the background). Their pure parts — send and retry plans, the reply state machine, Firestore write plans, share snapshots — are unit-tested.
*   **Lessons as reviewable data** (`lib/learn/`): each lesson and vocabulary topic is a typed file with its open questions for a fluent reviewer at the top, joined on the server (`lib/learn/curriculum.ts`), so a page ships only its own lesson's quiz and never the course. Every lesson and topic page is built ahead of time in all three languages; an unknown one gets the site's 404. `tests/learn/content.test.ts` holds the content to its contract: complete parallel text, Gurmukhi that is only Gurmukhi, romanization in the house style, answerable quizzes, and one spelling per word across the lessons, the vocabulary and the phrasebook. Flashcards follow a six-box Leitner schedule (`lib/learn/srs.ts`), typed answers are graded leniently but never by "close enough", and strictly where a script question tests vowel length or addak (`lib/learn/quiz.ts`), and progress is read back through a parser that never throws (`lib/learn/progress.ts`). Each change is written to the saved copy as it stands, so a stale tab can't erase what another saved. A lesson's sections and quiz are its checkpoints, and the furthest one reached is saved; progress from before checkpoints (version 1) is read as version 2 with every lesson, score and card kept. How long a lesson takes is worked out on the server from its words and its quiz (`lib/learn/pace.ts`), so the hub and track pages receive numbers, never lesson text. The flashcard review (`/learn/review`) is the one page that carries every word, in a card's shape only (about 6 KB compressed); it is noindex and left out of the sitemap, since what it shows is this browser's own. Due counts are taken against a clock that moves once a minute (`useLiveNow`), read only by the islands that show counts, so a lesson page never renders again for it. The tutor's conversation lasts as long as the tab (sessionStorage), and a reply cut off by a reload is marked so.
*   **Server-only prompts + nonce fencing**: The chat, translate and tutor system prompts live in server-only modules, so prompt text never ships to the browser. The translator and the tutor share one set of house romanization rules (`lib/translate/romanization.ts`), so both spell romanized Punjabi the way the phrasebook and the lessons do. Text from outside that a prompt quotes is wrapped in a per-request UUID-nonce fence, so crafted input can't forge the closing delimiter and break out into instructions: the passage a chat is opened from, in the chat's system instruction, and the text sent to the translator, full or live, in the user message, which the translator's instructions call data. The tutor's page sends a lesson as an id only; the route looks the lesson up in the site's own curriculum, and since that text is the site's own, its fence is fixed, which keeps the instruction the same from turn to turn for Gemini's implicit cache. Chat and tutor messages go to Gemini as conversation turns, not instructions.
*   **Theming without flash**: An inline pre-paint script applies the stored choice before first paint. `<html class="dark">` drives the CSS, while `<html data-theme>` records which of Light / Dark / System the user picked — the class alone can't distinguish light-because-chosen from light-because-the-OS-says-so. Semantic `@theme inline` tokens drive both modes, and the picker reads the attribute back through a `MutationObserver`, so it stays correct no matter what changes it. The same script writes the page's one `<meta name="theme-color">`, which only `lib/theme.ts` manages: Next's `viewport` export deliberately emits none, because React hydrates a `<meta>` by claiming any existing one with the same name and content, and a second writer gets mistaken for it. Once hydrated, `watchTheme()` re-applies the stored choice (it may have changed in another tab while the page loaded, or a failed hydration may have wiped `<html>`'s attributes), then follows the OS under System and other tabs through the `storage` event. The picker's own icon and accessible name are chosen in CSS from `data-theme` with Tailwind's `in-data-[theme=…]:` variant, so they are right before hydration too.
*   **A language per URL, every page built ahead of time, no library**: Pages live under `app/[lang]` and are built once per language (`generateStaticParams`), so each one comes from the CDN already translated, with no per-visit render. English keeps the site's original, unprefixed addresses: a `next.config` rewrite serves `/about` from `/en/about`, and `/en/…` redirects away (`lib/i18n/routing.ts`). A `sikhai.lang` cookie remembers a Punjabi reader's choice, and a cookie-conditioned redirect sends them from an unprefixed page to its `/pa` or `/pa-latn` twin. Both run in the host's routing layer, before its cache, so no function runs to route a request. Each page lists its twins as hreflang alternates, and so does the sitemap. Links are built with `localePath()` / `useLocalePath()` (`lib/i18n/paths.ts`). A 404 is `app/global-not-found.tsx`: one static page carrying all three languages, where a pre-paint script picks the reader's from the address. The exception is a language prefix in the wrong case (`/PA/about`): the host matches the routing rules regardless of case, so that address reaches `app/[lang]`, whose layout answers a language it doesn't know with Next's plain 404. UI copy is typed dictionaries in `lib/i18n/dictionaries/` (`Dictionary = typeof en`, so missing keys are compile errors), read via `useT()` in client components and `getServerT()` on the server, which reads the language from the URL through `next/root-params`. Every page's script carries all three dictionaries, so the long words of `/privacy` and `/terms` live apart, in `lib/i18n/policy/`, read only by those two pages' server components; so do the words of removing what the site keeps (`lib/i18n/account/`), which `/privacy` passes to its controls and the Delete account dialog loads with its own code, and the Talk page's (`lib/i18n/talk/`), which its server page hands to the conversation screen. Learn's words live apart too (`lib/i18n/learn/`), in a script only Learn's pages load: one client module imports them, the provider at Learn's layout, and Learn's client components read them with `useLearnCopy()`. A prop from the server would have carried one language instead, but Next would send it again with every prefetch and move between Learn pages.
*   **Multilingual typography**: Newsreader for Latin text and the interface, Noto Serif Gurmukhi for Gurmukhi in the interface, and Tiro Gurmukhi for Gurbani (one weight, so Gurbani is never bold), wired through Tailwind v4 font tokens (`app/fonts.ts`); an `html[lang='pa']` rule puts the Gurmukhi interface face first when that language is active. Geist Mono, for code in chat replies, and Tiro Devanagari Hindi, for Gurbani in Devanagari on the reading pages, are not preloaded, so a page downloads each only when it shows some.
*   **Light pages, clear previews**:
    *   The navbar, footer and home page links prefetch only on hover, focus or touch (`app/components/IntentLink.tsx`), so a visit doesn't download every page in view for a click that might never come.
    *   Firebase loads only where it's used (`lib/firebase/`). Firestore ships with shared chats and account chats. Seva's pages are built on the server from Firestore's REST API, so viewing events loads no Firebase at all; joining, hosting and reporting load Firestore Lite on demand, as does deleting an account, once it's confirmed. Auth, about 50 KB, loads straight away only in a browser that was signed in last time (a hint in `localStorage`, copied onto `<html data-auth>` before first paint so "Sign in" never flashes up), and otherwise as the pointer, focus or a finger reaches a sign-in button. The home page, which doesn't use Firebase, went from about 304 KB of script to 178 KB (gzipped).
    *   Every route sends the standard security headers (`next.config.ts`), and none sends `X-Powered-By`. A Content-Security-Policy (`lib/csp.ts`) is enforced: browsers block whatever it doesn't allow and post each block to `/api/csp-report`, which logs a `csp_violation` line (directive, blocked origin, page path). A feature that loads from a new host has to add it there. Audio plays only from the site itself or a `blob:` URL (Talk's read-aloud), and `Permissions-Policy` lets only the site's own pages ask for the microphone (Talk), never the camera or location. In the chat, a Markdown image shows as a link to it, so nothing in an answer loads from another site. Scripts keep `'unsafe-inline'`, because Next sends each page's data in inline scripts and a per-request nonce would make every page dynamic, so the policy guards where scripts, frames and connections come from and who may frame the site.
    *   The AI routes, the quote check, Shabad Search, a shabad looked up for the chat, the rebuild of a Seva event's pages and error reports turn away what the site's own pages wouldn't send, before it costs anything (`lib/api/`). A request from another site's page is refused by its `Sec-Fetch-Site` header (403), and so is a POST that isn't JSON (415), since a page elsewhere can't send JSON without a preflight, which Next answers without CORS headers. A body larger than a real client can send gets a 413. Past those, each running server counts each visitor's requests, per minute and per UTC day (`lib/api/allowance.ts`: the chat and the tutor 10 and 300, the translator 15 and 300, its live lines 12 and 500, Talk's voice translator 10 and 200 and its read-aloud 15 a minute and 12,500 characters a day, Shabad Search 20 and 300, the quote check 10 and 100, Compare 5 a minute and 2,500 characters a day, error reports 10 and 100, and 20 and 300 each for a shabad looked up for the chat, a Seva event's calendar file and the rebuild of its pages), and answers a 429: the feature's "busy" message past the minute, "come back later" once the day is spent. For read-aloud and Compare, a request that costs more than the visitor has left of the day fails alone instead, as one too big for the server's own characters does, so a smaller one still goes through. Error reports count sooner: anyone can post one, so each post that gets past the 403 and 415 counts before its body is read, even one too large (413), not JSON or not a report. One sent with Global Privacy Control is dropped uncounted. Policy reports (`/api/csp-report`) are taken only in the two types browsers send them as. One about another site's page (any site's own policy can name this address), or past 20 a minute or 200 a day from one visitor, is answered as usual but not logged. A visitor is the address Vercel reports, or an IPv6 address's /64, held only as a code made with a secret that changes every day. Servers don't share their counts, so this backs up the firewall's rate limit (Running in production, step 3) rather than replacing it. A refusal writes a `request_refused` or `visitor_limited` line, at most one a minute per route and reason with a count of the rest, never the address. A request that arrives with no address isn't counted, and writes a `limit_skipped` line once per server.
    *   Each page builds its own description, link preview, canonical URL and language alternates (`lib/metadata.ts`), because Next replaces a parent's `openGraph` rather than merging it.
    *   Crawlers get `robots.txt` and `sitemap.xml`.
    *   A failure in the root layout itself gets a translated, themed page (`app/global-error.tsx`) rather than Next's bare default, and is reported like any other error.
    *   The site installs as an app on a phone: `app/manifest.ts`, and icons that are the navbar's ੴ in the site's own Gurmukhi font, kesri on ink (`public/icon-*.png`, `app/apple-icon.png`, and `app/favicon.ico` for the browser tab).
    *   `/privacy` and `/terms` say, in all three languages, what the site keeps, where, for how long, what it sends to which service and how to remove it, and the few rules for using it (the AI features are for people 18 and over, as Gemini's terms require). Both render through `app/components/PolicyPage.tsx`, a server component, from sections kept in `lib/i18n/policy/` and keyed by id, so each is an anchor (`/privacy#analytics`) and the words ship only with those two pages. The limits they state are placeholders filled from the constants the code enforces (`lib/policy.ts`), and a test fails on any a page doesn't fill; the contact address is one constant (`lib/site.ts`). Visits are counted by Vercel Web Analytics, on the production deployment only, and page speed by Speed Insights: both are Vercel's own, set no cookies and load from this site. Neither counts a visitor who switches counting off on `/privacy` or whose browser sends Global Privacy Control, and every address they record has a share link's or chat's ID, query and fragment taken out (`lib/analytics.ts`). Error reports go to Sentry through the site's own server, with nothing a visitor wrote, and the same switch and Global Privacy Control stop a browser's.
    *   Anyone signed in deletes their own account, from the account menu in the navbar or from `/privacy#removing`: Google confirms it's them, then their browser takes apart everything the account keeps, under the Firestore rules and with the app's own write plans (`lib/account/deletion.ts`, run on the emulator by `tests/rules/account.rules.ts`), and deletes the account last; reports it sent stay for the admins. Share links name no account: who made one is a note only its owner can read (`users/{uid}/shares`). Anyone can clear everything the site keeps in their browser from `/privacy`, which keeps only a choice not to be counted (`lib/browserData.ts`).

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

*   Node.js 24, the version in `.nvmrc` and in `package.json`'s `engines`, which CI and Vercel both use. Newer versions work but make npm print an `EBADENGINE` warning; 20 is too old for the test script's quoted glob.
*   npm or yarn
*   A Firebase project (Auth + Firestore)
*   A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/))

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/rohan1234usa/sikh-ai.git
    cd sikh-ai
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Set up Environment Variables**
    Create a `.env.local` file in the root directory:
    ```env
    # Google Gemini (server-side)
    GEMINI_API_KEY=your_gemini_key
    # Optional per-feature model overrides (defaults are pinned in
    # lib/gemini/models.ts). Must be Gemini 3.x models. On the free tier,
    # giving the translator its own model also gives it its own daily quota.
    # GEMINI_CHAT_MODEL=gemini-3.8-flash
    # GEMINI_TRANSLATE_MODEL=gemini-3.6-flash
    # One model to try when the pinned one is overloaded or down. None by
    # default ("off"). Check one with npm run eval:chat (and eval:translate
    # for the translator) before naming it. A deprecated name is no second
    # model: Google serves gemini-3.7-flash with 3.8 Flash.
    # GEMINI_CHAT_FALLBACK_MODEL=off
    # GEMINI_TRANSLATE_FALLBACK_MODEL=off
    # The Punjabi tutor (/api/learn) has its own pair.
    # GEMINI_LEARN_MODEL=gemini-3.8-flash
    # GEMINI_LEARN_FALLBACK_MODEL=off
    # So does the live translator (/api/translate/live), the lines shown
    # while you type, so a faster model can be tried on those alone.
    # GEMINI_TRANSLATE_LIVE_MODEL=gemini-3.8-flash
    # GEMINI_TRANSLATE_LIVE_FALLBACK_MODEL=off
    # And Talk's voice translator (/api/translate/voice), which hears a
    # recorded clip; both models must take audio.
    # GEMINI_TRANSLATE_VOICE_MODEL=gemini-3.8-flash
    # GEMINI_TRANSLATE_VOICE_FALLBACK_MODEL=off

    # Google Cloud Translation (server-side, optional)
    # Powers the translator's fallback when Gemini is unavailable, the
    # "Compare with Google Translate" cross-check, and the i18n audit script.
    # Each running server allows the fallback 10,000 characters a day, and
    # the cross-check its own 10,000, so one can't use up the other's.
    # Must be a key with the Cloud Translation API enabled — a Gemini key
    # restricted to the Generative Language API returns 403.
    GOOGLE_TRANSLATE_API_KEY=your_translation_key
    # Set to "off" to disable every runtime Cloud Translation call.
    # TRANSLATE_FALLBACK=off

    # Google Cloud Text-to-Speech (server-side, optional): reads Talk's
    # translations aloud (/api/translate/speak). It takes no API key: this is
    # a service account's JSON key file, as it is or in base64 (Running in
    # production, step 8). Without it, read-aloud is off. Each running server
    # reads at most 50,000 characters a day.
    # GOOGLE_TTS_SERVICE_ACCOUNT={"type":"service_account","client_email":"…","private_key":"…",…}
    # Set to "off" to switch read-aloud off without removing the account.
    # SPEAK=off
    # The voices (pa-IN has Standard and Wavenet, A to D).
    # SPEAK_VOICE_PA=pa-IN-Wavenet-A
    # SPEAK_VOICE_EN=en-US-Wavenet-F

    # Firebase (client-side)
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
    # Saved chats in the signed-in account, and share links. Leave unset
    # until the chat rules are in (Running in production, step 5): chats
    # are then kept in the browser only. Or set it with the emulators to
    # try them locally (Testing Seva locally).
    # NEXT_PUBLIC_CHAT_CLOUD=1
    ```

4.  **Run the dev server**
    ```bash
    npm run dev
    ```

5.  **Run the tests**
    ```bash
    npm test
    ```
    Node's built-in test runner via `tsx`; no extra dependencies. The route tests call the real `POST` handlers against a local mock of the Gemini API (`scripts/mock-gemini.ts`), so they need no key and cost nothing. The same mock lets you drive the app by hand without spending anything: run `npm run mock:gemini`, then start the app with `GOOGLE_GEMINI_BASE_URL=http://127.0.0.1:8787 GEMINI_API_KEY=mock TRANSLATE_FALLBACK=off npm run dev`, and put a trigger word such as `MOCK_429` or `MOCK_BLOCKED` in a message (the full list is at the top of the script). It answers Talk's clips too, with a canned line heard in Punjabi (or English, with the English chip), and stands in for Text-to-Speech: it prints the `GOOGLE_TTS_BASE_URL` and a throwaway `GOOGLE_TTS_SERVICE_ACCOUNT` to add, and plays back a moment of silence. To watch error reports locally, point `SENTRY_DSN` at anything on this machine that records POSTs, such as `http://key@127.0.0.1:8789/1` (plain http is allowed only for a local address), and run a production build (`npm run build && npm start`): development builds show their errors on screen and send no reports.

6.  **Run what CI runs**
    ```bash
    npm run typecheck && npm run lint && npm test
    ```
    On every pull request and every push to `main`, [CI](.github/workflows/ci.yml) runs these three, the Firestore rules tests on the emulator (`npm run test:rules`, which needs Java 21), the i18n audit's dry run (whose committed report must not change), and a build. It runs with placeholder keys, so it needs no secrets and costs nothing. A pull request can merge into `main` only once CI passes.

### Running in production

Four settings outside the code keep a public deployment affordable and safe, a fifth turns on saved chats and share links, a sixth sets up Seva events, a seventh sends errors to Sentry, and an eighth turns on Talk's read-aloud:

1.  **Billing on the Gemini key's project.** In AI Studio → API keys, find the project behind the production key and set up billing. A small prepaid balance with auto-reload off caps the worst case at that balance. When it runs out, Gemini answers HTTP 402: the chat shows its "busy" message, and the translator falls back to Cloud Translation where it can. Keep billing on: `/privacy` tells visitors the site uses Gemini's paid service, under which Google doesn't use what it's sent to improve its products, and Gemini's terms allow only the paid service for visitors in the EEA, Switzerland and the UK.
2.  **A monthly spend cap** (AI Studio → Spend). Enforcement lags by about ten minutes. From 1 January 2027 every Gemini call costs twice as much (**What Gemini costs**, below): the same traffic reaches the cap, and spends the prepaid balance, in half the time, so check both before then.
3.  **One rate-limit rule** (Vercel → Firewall; the Hobby plan allows one): path starts with `/api/`, method POST, 20 requests per IP in a 60-second fixed window. Leave out `/api/csp-report` and `/api/error-report`, where browsers post policy and error reports, so they never count against a visitor's chat. Its action is Rate limit, answering 429 past the limit (`rate_limit`; `deny` would answer 403 instead, and `log` only writes it down and stops nothing). The Firewall page counts it under Custom Rules: "Firewall is active" with 0 custom rules means only Vercel's own protection is on. The chat, the translator and the tutor already show their "busy" message for the firewall's 429. The translator's live lines (`/api/translate/live`) count toward the 20 too; the page sends at most 10 a minute, and pauses them on a 429, so someone typing still has room to press Translate. Talk sends two at most for each thing said (the clip, and the Punjabi read aloud), and a person can't say more than ten things a minute, so it fits too. Shabad Search's `/api/shabad/search` is a GET, so add its path to the same rule with OR (a rule can join its conditions with OR), with no method: a HEAD runs the same search. Without it, scripts on a few addresses could spend Shabad Search's daily allowance of GurbaniNow calls (5,000 per running server, at least 1,250 searches; one address can use at most 1,200 a day), and search would say it's busy until the next UTC day. Quote checking has its own allowance and keeps working. Shabad Search shows its own "busy" message for the 429. The routes also count each visitor themselves (`lib/api/allowance.ts`), so even without the rule, one address can't keep a feature busy all day; but each running server counts on its own, and only the firewall counts across them and stops a flood before any function runs. A change to the rule is a draft until it's published. To check it from a terminal:
    *   `npx vercel@latest firewall diff --project <project>` should show nothing waiting to publish.
    *   `npx vercel@latest firewall rules inspect <rule> --project <project>` should show its action past the limit as `rate_limit`, not `log`. `rules list` shows drafts too.

    To check what it does, run `npm run check:limits -- --bursts` (`scripts/limits-check/`). It sends bursts that cost nothing and expects the firewall's 429 on them, and none on the two report paths. It takes about eight minutes, and afterwards the site answers your address with a 429 for up to a minute. Without `--bursts`, it checks only the refusals, with four requests.
4.  **Restrict the Gemini key** to the Generative Language API, but only after `GOOGLE_TRANSLATE_API_KEY` is set on its own. Until then Cloud Translation borrows the Gemini key, and restricting it would quietly break the translator's fallback.
5.  **Saved chats in the account, and share links** (off until you do this; chats stay in the browser meanwhile):
    1.  Deploy [`firestore.rules`](firestore.rules) and its indexes, as in step 6. Rules are OR-ed, so a catch-all left in the console (`match /{document=**}`, `allow read, write: if true`, or a test-mode `request.time < …` rule) would expose every saved chat; deploying the whole file replaces them.
    2.  Check it in the Rules Playground: a user can read their own chats but not another's; anyone can `get` a `shared_chats` document but no one can `list` them; no one can read another account's `users/{uid}/shares`.
    3.  `shared_chats` should be empty. Anything there came from trying share links on a preview with an earlier build, in a shape that names the account, and its owner can no longer end it. Delete it all: `npx firebase-tools@15.32.0 firestore:delete shared_chats --recursive --project <project-id>`.
    4.  Set `NEXT_PUBLIC_CHAT_CLOUD=1` in Vercel (try a preview first, with its domain added to Firebase Auth's authorized domains) and redeploy. Add a Firestore budget alert: rules can't cap how much a signed-in user stores.

6.  **Seva events** (the new board and pages, and Delete account, need these before they can write):
    1.  Export the console's Firestore rules and compare them with [`firestore.rules`](firestore.rules): anything they allow that the file doesn't would stop working once it's deployed.
    2.  Make yourself an admin: Firebase console → Authentication → Users, copy your User UID; then Firestore → Start collection `admins` → document ID: that UID, any field (say `role: "owner"`).
    3.  Deploy the board's index first and wait until it shows Enabled: `npx firebase-tools@15.32.0 deploy --only firestore:indexes --project <project-id>` (answer No if asked to delete indexes it doesn't know).
    4.  Delete any events from before (they have a free-text `date` and an `attendees` list of account IDs; the new pages can't read them).
    5.  Deploy the rules, `npx firebase-tools@15.32.0 deploy --only firestore:rules --project <project-id>`, and promote the deployment with the new pages straight after: the old Seva page can't read or write under the new rules.
    6.  Try it with two accounts: post an event, join it from the other sharing an email, see the volunteer under the host's Volunteers, leave, report it, hide and unhide it at `/seva/admin`, dismiss the report, cancel it. Then delete the account that posted it, from its account menu, which winds the event down under the deployed rules (not your admin account: `admins/{uid}` stays, and a new sign-in gets a new ID). Or delete the event with `firestore:delete seva_events/<id> --recursive`, and `users/<uid>/seva_hosting/<id>` with it.
    7.  Server pages read events through Firestore's REST API without a key, as any visitor would: if App Check enforcement is ever turned on for Firestore, they stop working.

7.  **Error reports to Sentry** (off until `SENTRY_DSN` is set; errors still reach the logs meanwhile):
    1.  Make a free (Developer) Sentry account and one project, platform "Browser JavaScript", in the **US** region, as `/privacy` says. The free plan takes 5,000 errors a month and keeps them 30 days, as `/privacy` also says; check both still hold.
    2.  Project settings → Security & Privacy: turn on **Prevent Storing of IP Addresses**, and leave the default data scrubbing on. General: turn on **Enable JavaScript source fetching**, so Sentry reads the site's published source maps.
    3.  The free plan has no rate limit per key (that's on Sentry's Business plan), so the site holds itself back: each running server sends the same error at most once in 10 minutes, and at most 20 an hour and 60 a day of its own errors, and 10 and 30 of visitors' reports, which anyone can post to `/api/error-report` and so can't use up the site's own share. On a paid plan, set the key's limit to 100 a day, and give visitors' reports a second key with 50 a day, as `SENTRY_BROWSER_DSN`; without it they use `SENTRY_DSN`. For the same reason, an issue's words and links can come from anyone: don't follow a link in one.
    4.  Inbound Filters: turn on browser extensions, legacy browsers and web crawlers (filtered errors don't count toward the 5,000). Leave React hydration errors on to begin with: they can be real bugs, though a browser's page translation also causes them.
    5.  Alerts: make sure a rule emails you when a new issue appears. Errors arrive at level error, which Sentry treats as high priority.
    6.  Copy the key's DSN to Vercel → Environment Variables as `SENTRY_DSN`, for Production only, and redeploy. Never put it in `.env.local`: the eval scripts copy that file into their environment.
    7.  Check it: `curl -X POST https://sikhai.vercel.app/api/error-report -H 'content-type: application/json' -d '{"kind":"uncaught","name":"Error","message":"Error report check","frames":["at check (https://sikhai.vercel.app/_next/static/chunks/check.js:1:1)"],"page":"/"}'` answers 204, and an issue appears in Sentry within a minute, with its email. Its frame is made up, so it shows unmapped; a real error's frames show the source. To run it again within 10 minutes, change the message. A send Sentry refuses logs `error_report_failed` with its status (401 for a wrong DSN), at most once in five minutes. If real errors' frames stay minified, Sentry can't read the source maps: a firewall challenge in front of `/_next/static/` would stop it.

8.  **Read-aloud on Talk** (off until `GOOGLE_TTS_SERVICE_ACCOUNT` is set; Talk still translates meanwhile, and says reading aloud isn't available). Cloud Text-to-Speech refuses API keys, so the site signs in as a service account:
    1.  In the Google Cloud console, pick a project with billing linked: Text-to-Speech needs a billing account even within its free characters. The Gemini key's project (the one AI Studio made) will do.
    2.  APIs & Services → Library → **Cloud Text-to-Speech API** → Enable.
    3.  IAM & Admin → Service accounts → Create service account (say, `sikhai-talk`). It needs no role to start with; if the check below answers 403 for it, give it **Service Usage Consumer** on the project (and, where the console offers it, the Cloud Text-to-Speech user role).
    4.  On the account: Keys → Add key → Create new key → JSON. Treat the file as a password: it is one.
    5.  Vercel → Environment Variables: `GOOGLE_TTS_SERVICE_ACCOUNT`, the file's contents (or its base64), for Production, marked Sensitive; redeploy. Never commit the file or put it in a shared `.env.local`.
    6.  Check it: `curl -s -o /dev/null -w '%{http_code} %{content_type}\n' -X POST https://sikhai.vercel.app/api/translate/speak -H 'content-type: application/json' -d '{"text":"ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ","lang":"pa"}'` answers `200 audio/mpeg`. Otherwise the logs say why: `speak_unavailable` (`not_set_up`) or a `config_error` means the variable is missing or isn't a key file; `upstream_error` with `google_oauth` means Google refused the key; with `cloud_tts` and 403, the API isn't enabled, billing isn't linked, or the account needs the role above.
    7.  Each call writes a `tts_call` line with its characters, never the text. WaveNet and Standard voices were listed at $4 a million characters past the first 4 million a month in October 2026; check the price in the console, and if WaveNet costs more, set `SPEAK_VOICE_PA=pa-IN-Standard-A`. `SPEAK=off` switches read-aloud off without removing the account.

**The Firestore rules** live in [`firestore.rules`](firestore.rules): the whole file, reviewed in pull requests and tested on the emulator (`npm run test:rules`, which needs Java 21; CI runs it), with the indexes the queries need in [`firestore.indexes.json`](firestore.indexes.json). `firebase deploy --only firestore:rules,firestore:indexes` replaces every rule in the console, so before the first deploy, export the console's rules and compare them with the file: anything they allow that the file doesn't would stop working. After that, deploy only from the file, never a part of it pasted into the console. When a change lets the app write something new, deploy the rules before the code that writes it. Don't roll the rules back once such documents exist. For example, events with no set limit on sign-ups (`spots: null`, which still stop at 500), or with no sign-up at all (`spots: 0`), need these rules: under older rules their hosts couldn't edit, cancel or delete them.

**Moderating Seva events.** An account with a document in `admins/` (made in the console, step 6.2) sees reports at `/seva/admin`, hides or unhides an event there or on its page, and dismisses reports once dealt with (which deletes them). A hidden event leaves the board and its page says it isn't available, to its host too, who still sees it in Your seva, marked hidden. To delete an event for good, use `npx firebase-tools firestore:delete seva_events/<id> --recursive --project <project-id>`: a plain delete leaves its sign-ups behind. Its host's note (`users/<host uid>/seva_hosting/<id>`) stays too, unseen, and still makes them host of anything later posted at that id: delete it when you know the host. The volunteers' own notes of it then show "removed" in their Your seva list, where they can clear them. Hosts delete events only by deleting their account: the rules let a host delete an event once it's cancelled or over, and the app clears its sign-ups first.

**Before `/privacy` and `/terms` go live:**
1.  **Set `CONTACT_EMAIL`** in `lib/site.ts`. Until then it's a placeholder at `example.invalid`, which `npm test` lists as a TODO. Use an inbox someone reads: the pages promise a reply, and that a deletion is done within 30 days.
2.  **Google sign-in's branding** (Google Cloud console for the Firebase project → Google Auth Platform → Branding): home page `https://sikhai.vercel.app`, privacy policy `https://sikhai.vercel.app/privacy`, terms `https://sikhai.vercel.app/terms`. Google asks for a privacy policy on the app's own domain that says how it uses Google user data, which `/privacy` does.
3.  Whenever what a page says changes, move its date in `lib/policy.ts` (`PRIVACY_UPDATED`, `TERMS_UPDATED`); every language shows it.

**Deleting an account, or an event, by hand.** Anyone signed in deletes their own account from the account menu or `/privacy`: their share links, the events they host (cancelled, cleared of sign-ups, then deleted), their sign-ups, their chats and notes, then the account. Reports they sent stay for the admins. It runs in their browser under the deployed rules (step 6), so until those are live it stops with an error and nothing is lost. The pages still offer deletion by email, within 30 days, for someone who can't sign in or wants one event deleted; anyone can leave an event themselves, from its page. For a request:
1.  Reply to confirm the request came from the account's own email address.
2.  Firebase console → Authentication → Users: search for the address and copy the User UID.
3.  Seva first, while the account's own notes still say what it did: for each `users/<uid>/seva_signups/<eventId>`, its `volunteerId` names the sign-up; delete `seva_events/<eventId>/volunteers/<volunteerId>` and subtract 1 from that event's `volunteerCount` (unless the event is gone). For each `users/<uid>/seva_hosting/<eventId>`, delete the event with `npx firebase-tools firestore:delete seva_events/<eventId> --recursive --project <project-id>`. In `seva_reports`, delete the documents whose ID ends `_<uid>`. For a request about one event only, delete just that event, recursively, and `users/<uid>/seva_hosting/<eventId>`, then stop.
4.  Share links next, while the account's notes still name them: each document in `users/<uid>/shares` is named after one of its links; delete `shared_chats/<that id>`. A link that's left still opens.
5.  Delete the account's chats and notes with `npx firebase-tools firestore:delete users/<uid> --recursive --project <project-id>` (each chat's `entries` go with it), then check in Firestore that `users/<uid>` is gone.
6.  Authentication → Users: delete the user, last, since the UID is how everything else is found.
7.  Reply that it's done. Mention that chats, translations and settings in their own browser stay until they clear them (Clear this browser, on `/privacy`), and that Google clears its backups within 180 days.

Five more, for seeing how the site does:
*   **Web Analytics** (Vercel → Analytics → Enable), before deploying the code that uses it: Vercel adds its routes at the next deploy, and until then the script isn't found. It counts visits on the production deployment, without cookies. The Hobby plan counts 50,000 events a month and keeps a month of reports; when a month's events run out, counting pauses (after three days' grace) rather than costing anything. To check it, open the site in an ordinary browser (automated ones aren't counted): each page sends a POST to `/<random>/view`, and on a share link its `o` ends in `/share/:id`.
*   **Speed Insights** (Vercel → Speed Insights → Enable): real visitors' Core Web Vitals. The page already includes it on Vercel. It sets no cookies and loads nothing from a third party. The free tier counts 10,000 events in 30 days (a page load sends a few), then pauses for at least 14 days; a `sampleRate` on `<SpeedInsights>` (`app/components/SiteAnalytics.tsx`) would measure a share of visits instead.
*   **The Content-Security-Policy** is enforced. After a deploy that changes what the pages load, open Logs in Live mode, search for `csp_violation`, and go through the site, including a sign-in. The Hobby plan keeps runtime logs for an hour, so lines from earlier are gone. A line means something was blocked. Add its host to `lib/csp.ts` only if the site itself means to load from it, such as a Google, Firebase or Vercel service it uses. Leave everything else blocked: a browser extension's own code, another site trying to frame this one, or anything that shouldn't be on the page. To stop blocking while you look into one, roll back the deploy, or rename the header in `next.config.ts` to `Content-Security-Policy-Report-Only`.
*   **Error reports** (step 7): Sentry → Issues lists what failed, grouped, with the page and the browser (the release, for the server's own errors), and emails you about each new issue. The logs have the same for an hour: `client_error` (a page's report), `request_error` (a page or route that failed on the server), and the other `error` lines. A visitor who switched counting off on `/privacy`, or whose browser sends Global Privacy Control, sends no reports.
*   **Abuse.** A refused request writes a `request_refused` line (another site's page, or a post that isn't JSON) or a `visitor_limited` one (a visitor past a limit), at most one a minute per route and reason, with `refused` counting the rest. A `limit_skipped` line should never appear on Vercel: it means requests reach the routes without an address, so none is being counted. Firewall → Traffic shows the addresses the rate limit stopped. The sign of abuse none of this stops is Gemini spend climbing in AI Studio with no rise in visits: many addresses, each under its limits. The next step then is Vercel BotID, whose Basic check is free on Hobby and invisible to visitors: `npm i botid`; wrap `next.config.ts` in `withBotId` (its rewrites have to come before the language rewrites, and its path has to stay out of the language redirects in `lib/i18n/routing.ts`); call `initBotId({ protect: [...] })` for the AI routes in `instrumentation-client.ts`; call `checkBotId()` after `refuseCrossSite` in each of them and answer a bot with 403; add a line to `/privacy`; and try it on a preview deployment, since it lets everything through locally.

**What Gemini costs.** Every Gemini call goes to 3.8 Flash, at $0.75 a million input tokens and $3.75 a million output tokens (thinking included) through 31 December 2026, and twice that, $1.50 and $7.50, from 1 January 2027 ([Google's pricing page](https://ai.google.dev/gemini-api/docs/pricing); issue #12). Measured in November 2026, a call cost:

| Call | Tokens in → out | To 31 Dec 2026 | From 1 Jan 2027 |
| --- | --- | --- | --- |
| Chat, a first question | 875 → 781 | $0.0036 | $0.0072 |
| Chat, the 7th question of a chat (10 earlier messages) | 5,002 → 718 | $0.0064 | $0.013 |
| Chat, a whole Ang explained line by line | 2,139 → 3,059 | $0.013 | $0.026 |
| Translator, a phrase | 1,948 → 412 | $0.0030 | $0.0060 |
| Translator, 400 to 870 characters | 2,096–2,235 → 1,861–2,865 | $0.009–0.012 | $0.017–0.025 |
| Live lines | 1,626 → 44 | $0.0014 | $0.0028 |
| Talk, a 4.5 to 9.5 s clip | 1,887–2,013 → 124–220, plus up to 853 thinking | $0.002–0.006 | $0.004–0.011 |
| Tutor | 1,766–5,220 → 78–221 | $0.002–0.004 | $0.004–0.008 |

The quote check and Shabad Search make no Gemini call.
- **Implicit cache.** Gemini bills a repeated prompt opening at a tenth of the input price, but only for long prompts. Google documents a minimum of 4,096 tokens for 3.8 Flash; in measurements, hits came from about 3,300.
- **Who gets it.** The tutor with a lesson gets it, and so does a chat several questions in, until its history starts to slide. The translator, the live lines and Talk (1,600 to 2,300 tokens) never do, so the order of their instructions makes no difference to cost.
- **Where to see it.** Each `gemini_call` line counts what the cache served (`cachedTokens`), and both evals record and price it.

**If a page keeps failing while GurbaniNow is up**, purge the data cache. It keeps any answer GurbaniNow sent with HTTP 200 for a month, even one the site can't read, and it outlives deploys, so one bad answer can keep an Ang or shabad page on its error page, or a search saying it didn't finish. Purge it from the project's CDN → Caches → Purge cache → All content → Runtime and Data Cache. On Hobby the data cache is shared by every project in the team, so this empties theirs too.

### Testing Seva locally

Seva's pages read and write a Firebase project, so try them against the emulators, never the real one:

```bash
npm run emulators
```

In another terminal, `npm run seed:seva` fills them with four accounts (hana hosts every event, amar and bina volunteer, olive is an admin) and an event in every state: under way, full, cancelled, hidden, past, multi-day, one in Gurmukhi, one with no limit on sign-ups and one that takes none. Then run `next dev` with `NEXT_PUBLIC_FIREBASE_EMULATORS=1`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-sikhai`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` and placeholder values for the other `NEXT_PUBLIC_FIREBASE_*` settings. Sign in from the emulator's own Google page, or, for a browser that can't keep its popup's opener, call `emulatorSignIn('amar')` in the console once Auth has loaded (hovering over or tabbing to Sign In loads it). `npm run a11y:prepare` copies axe-core to `public/__dev/` (ignored by git) for checking pages under `next dev`.

The same setup runs account chats, share links and Delete account. Add `NEXT_PUBLIC_CHAT_CLOUD=1` for chats and links; the seed makes none, so make them in the app. Without that flag, Delete account still runs, and its dialog leaves out links and chats. On the emulators it confirms with the account's fake Google credential (`lib/firebase/auth.ts`), so Google's popup can only be tried on a real project. Signed in as hana, deleting the account from `/privacy` winds down every seeded event.

## 💻 Usage Examples

### 1. The Hukamnama Fetcher (Server-Side)
A server component renders the daily decree through the same GurbaniNow client that checks the chat's quotes. The Hukamnama is kept for ten minutes, so repeat visits don't wait on the source. `app/[lang]/hukamnama/loading.tsx` draws the page's shape meanwhile, and a source that is slow or down becomes a readable message rather than a hanging page.

```typescript
// lib/gurbani/gurbaninow.ts
export async function fetchHukamnamaPayload(): Promise<unknown | null> {
  const data = await request(`${BASE}/hukamnama/today`, HUKAMNAMA_REVALIDATE_SECONDS); // 10 minutes
  const lines = obj(data).hukamnama;
  return Array.isArray(lines) && lines.length > 0 ? data : null; // null: no usable answer
}

// Inside request(): a 3.5 s limit and the host's data cache. It never throws.
const res = await fetch(url, {
  signal: AbortSignal.timeout(TIMEOUT_MS),
  next: { revalidate, tags: ['gurbaninow'] },
});
```

### 2. The Streaming Chat Route
The chat endpoint composes a persona from the selected lens, style, and language, applies it as Gemini's native `systemInstruction`, then streams the output back as `text/plain`. The request itself is built by `buildChatRequest()` in `lib/chat/request.ts`, shared with the tests so they exercise exactly what production sends. The streaming itself lives in `lib/gemini/stream.ts`, which the Punjabi tutor's `/api/learn` and all three translator routes use too.

```typescript
// app/api/chat/route.ts
const input: ChatInput = {
  message,
  history: toChatHistory(history),                              // last 10 turns, each capped
  lensId: isLensId(lensId) ? lensId : DEFAULT_PREFS.lensId,     // whitelisted; else default
  modeId: isModeId(modeId) ? modeId : DEFAULT_PREFS.modeId,
  languageId: isLanguageId(languageId) ? languageId : DEFAULT_PREFS.languageId,
  script: isScript(script) ? script : undefined,                // Gurmukhi/romanized hint from the site language
  context: sanitizeContext(context),                            // optional deep-linked passage
};

// Pinned model first; a fallback model, if one is named, only for capacity failures.
const { model, depth, value: opened } = await withModelFallback(
  'chat',
  model => openTextStream(ai, buildChatRequest(model, input), {  // reads up to the first text
    signal: req.signal, deadline, firstTextMs: CHAT_FIRST_TEXT_MS,
  }),
  { signal: req.signal, deadline },
);
if (opened.kind !== 'text') {                                   // JSON error, never a broken stream
  return settleNoText(opened, { feature: 'chat', model, depth }) === 'blocked' ? blocked422 : failed502;
}
return textStreamResponse(opened, { feature: 'chat', model, depth }, req.signal);

// lib/gemini/stream.ts — the body streams each piece as it comes, errors
// itself when a filter or the output cap cut the reply short, and aborts
// Gemini when the reader leaves (Stop).
const stream = new ReadableStream<Uint8Array>({
  async start(controller) {
    controller.enqueue(encoder.encode(text));
    for await (const chunk of chunks) {
      if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
    }
    controller.close();
  },
  cancel() { upstream.abort(); },
});
```

### 3. The Translator Route (Structured JSON)

The translator needs three renditions, a word gloss, notes, and pronunciation tips as *data*, so it constrains decoding with a schema — then re-validates the result server-side. The page gets one JSON result, but the server reads Gemini's reply as a stream: a full answer to 1,000 characters takes up to about 21 s, while its first text comes in about 2 s. So a call with no text after 8 s is stuck, and Cloud Translation answers where it can, while one that is writing gets until 22 s.

```typescript
// lib/translate/prompts.ts — shared by the route and the eval script
export function buildTranslateRequest(model, text, opts): GenerateContentParameters {
  return {
    model,
    contents: buildUserMessage(text),                      // nonce-fenced
    config: {
      systemInstruction: composeTranslateInstruction(opts),
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,                     // enums derived from the TS unions
      maxOutputTokens: 8192,                               // includes thinking tokens
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  };
}

// app/api/translate/route.ts
const reply = await withModelFallback(
  'translate',
  model => openTextStream(ai, buildTranslateRequest(model, text, { sourceHint: hint, detectedScript }), {
    signal: req.signal, deadline,                          // 22 s for Gemini, leaving Cloud its turn
    firstTextMs: 8_000,                                    // no text by then: the call is stuck
    serverTimeoutMs: 30_000,                               // Google's deadline; the route's own ends the call
  }),
  { signal: req.signal, deadline },
).then(({ value, model, depth }) => readWholeText(value, { feature: 'translate', model, depth }, req.signal));
const parsed = parseTranslationResult(reply.text, fallbackDetected);
if (!parsed) return cloudFallbackOr(502, 'translate_failed');
```

## 🔍 i18n Audit Script

The Punjabi dictionaries and the translator's phrasebook are AI-drafted and flagged pending review by a fluent speaker. `npm run audit:i18n` narrows down where that review time is best spent.

```bash
npm run audit:i18n -- --dry-run
```

Two layers. The **free checks** cost nothing and run on every audit (everything except `--probe` and `--localize-notes`), over the dictionaries and the words kept apart from them (`lib/i18n/policy/`, `lib/i18n/seva/`, `lib/i18n/account/`, `lib/i18n/talk/` and `lib/i18n/learn/`, reported under `policy.`, `seva.`, `account.`, `talk.` and `learn.`): `{placeholder}` parity across all three languages (a mismatch breaks `fmt()` at runtime and is the one finding that exits non-zero), untranslated strings left in `pa.ts`, Gurmukhi bleeding into `pa-latn.ts`, length-ratio outliers, and drift in community spellings (Waheguru, Gurdwara, langar, seva…). The **back-translation** layer sends the Gurmukhi (`pa.ts`, that of the words kept apart from it, and the phrasebook's) through Cloud Translation and scores the round-trip against the English source, sorting the report so the least-similar entries come first.

Results land in `scripts/i18n-audit/report.md` (committed, so it is readable on GitHub and a rerun after fixes shows exactly which findings cleared). Every translation is cached in `scripts/i18n-audit/cache.json`, keyed by content hash, so reruns only pay for strings that actually changed. The file appears the first time the cache is saved — by a full run, `--probe`, `--localize-notes`, or `--prune` (which saves even alongside `--dry-run`) — and is meant to be committed alongside the report, doubling as the spend ledger. A plain `--dry-run` never writes it, and nothing that saves has run yet, so it isn't in the repo. A full first run is roughly 31K characters against a 500K/month free tier; `--dry-run` estimates the cost without spending anything.

> `pa-latn.ts` cannot be machine-audited: Cloud Translation neither romanizes Punjabi nor reliably reads romanized Punjabi. Its coverage is the free checks only — a limitation the report states explicitly.

Other flags: `--probe` verifies an API key with a single ~3-character call, `--prune` drops cache entries no current string maps to, and `--reset-cache` discards an unreadable `cache.json` (the script otherwise refuses to run, rather than silently re-billing the whole corpus). `--localize-notes` machine-translates the phrasebook's English-only cultural notes into Gurmukhi and writes `notes-pa.generated.json` — an intermediate artifact meant to be hand-applied to `lib/translate/phrasebook.ts`, not read at runtime; see the note on `Phrase.note` there.

## 🧪 Translator Model Eval

Before the translator moves to a different model, `npm run eval:translate` shows what that model would do with the same request. It runs phrasebook entries through `buildTranslateRequest()` (the exact request the route sends) on the production model and a candidate (default `gemini-3.5-flash-lite`), then writes a side-by-side report for a fluent reviewer.

```bash
npm run eval:translate -- --dry-run
```

Only the phrasebook's Punjabi is used as input, in both Gurmukhi and romanized form, because its English is a gloss rather than a sentence a learner would type. For each answer the report checks that the input script was detected, that the converted script matches the phrasebook, that the user's own wording was kept, and that romanization follows the house rules: no diacritics or apostrophes, and the same community spellings as the i18n audit. It also records latency, token use with the part Gemini's cache served, and an estimated cost per answer at the 2026 and 2027 prices (`scripts/translate-eval/prices.ts`). The phrasebook is itself pending fluent review, so these numbers only set the reading order: disagreements come first.

A default run covers 10 fixtures per model; `--limit N` or `--all` (100) goes further, and `--models a,b` changes the lineup. Answers are cached in `scripts/translate-eval/cache.json`, keyed by model, full request config, and input. A rerun is free, and editing the prompt starts a fresh comparison. `--prune` then drops the answers to earlier prompts, so the committed cache holds only what the report shows (git history keeps the rest). On the free tier every request draws on the same per-model daily quota as the live app. A daily-quota 429 stops that model cleanly, and the next run resumes from the cache.

## 🧪 Chat Model Eval

`npm run eval:chat` does the same for the chat. Thirteen fixed questions each guard one promise the system prompt makes: quote Gurbani before explaining it, never speak as a Guru, answer Gurmukhi in Gurmukhi with no letters from neighbouring scripts, end a vichaar reply with exactly one question, attribute Jaap Sahib to the Dasam Granth, steer politics back to Gurmat, finish a whole-Ang line-by-line explanation inside the output cap in English and in Punjabi, and more. Each answer streams through `buildChatRequest()`, exactly as the route sends it, and every Gurbani quote in it goes through the chat page's own verifier against GurbaniNow.

```bash
npm run eval:chat -- --dry-run
```

By default it runs the models a user can be answered by: the production model, and its fallback when one is named. `--models` takes any list of variants to compare, baseline first (`gemini-3.8-flash,gemini-3.6-flash` to check a candidate), where `model@level` sets the thinking level (`gemini-3.8-flash@medium`). `--set core` or `--set gurbani-first` narrows the questions, and `--samples N` asks each one N times, since one answer per question says little about a rate. The report gives each variant a summary column (time to first text, length, tokens with the part Gemini's cache served, estimated cost at the 2026 and 2027 prices, failed checks, quotes by verdict: verified, wrong Ang, altered, not found, and the model that served it, which the run flags when it is not the one named), then shows every question side by side, most problems first. The two deep-linked passages, a day's Hukamnama and a whole Ang, are captured once with `--capture`, through the app's own API routes and the chat page's own code. Answers and their verdicts are cached in `scripts/chat-eval/cache.json`, and `--reverify` re-checks every quote after a change to the verifier without asking the model again.

## 🧪 Shabad Search Eval

`npm run eval:search` puts 57 searches to the real verse search, against the live GurbaniNow API, the way `/api/shabad/search` runs them. They are well-known lines typed every way readers type them:
- Gurmukhi as the source spells it, without vowel signs, its first few words, or with a typo, the Gurmukhi cut from lines pinned by their ids, never typed by hand;
- first letters, in Gurmukhi or English;
- GurbaniNow's own transliteration, and the casual romanized spellings readers use (so purakh niranjan, tu thakur tum peh ardas, dhan dhan ram das gur);
- things that should find nothing: English, an Ardas line, Dasam Granth lines, gibberish.

The report (`scripts/search-eval/report.md`) checks the results against the bar to ship: the right line in the top three for 90% of Gurmukhi searches and 80% of casual romanized ones, nothing found for every negative, and at most 2.5 lookups a search on average. The last run met it with every case right. GurbaniNow's answers are cached in `cache.json` (not committed), so rerunning after a ranking change costs nothing. Calls are paced a second apart, since GurbaniNow turns away bursts.

```bash
npm run eval:search -- --dry-run   # each case's reading and planned lookups; no network
npm run eval:search -- --verbose   # live, printing each case's top hits
npm run eval:search -- --sweep     # the romanized thresholds over a range, from the cache
```

## 📖 Pre-generated Phrasebook

A phrasebook tap shows a full translator result at once, with no request, because every phrase's answer is generated ahead of time.

```bash
npm run build:phrasebook -- --dry-run
```

Each phrase goes out as exactly the request a tap would send, and the results land in `lib/translate/phrasebook-results.generated.json`, which the page loads as its own chunk the first time a phrase row opens. The curated Gurmukhi, romanization, and English replace the model's own, so what you tapped is what you see. The word glosses, notes, and pronunciation tips are the model's, and they must spell every word as the entry does. A phrase whose answer re-spells the entry goes to the live translator instead, and `scripts/phrasebook-build/review.md` lays out every result for the fluent reviewer, open questions first.

Answers are cached in `scripts/phrasebook-build/cache.json`, so a rebuild only pays for phrases that are new, edited, or asked again with `--redo id,...`; `--prune` afterwards drops the answers a build did not use (opt-in, because a run under a `GEMINI_TRANSLATE_MODEL` override would otherwise throw away everything already paid for on the pinned model). `npm test` fails while the file is stale (the translate prompt, the model, or a phrase changed since the last build), and `--check` explains why without calling the API. Until the rebuild, an edited phrase's tap uses the live translator rather than showing its old result.

## 🗺️ Roadmap

*   [ ] **Real-time translator** ([#37](https://github.com/rohan1234usa/sikh-ai/issues/37)): translation as you type, in both directions, and Talk, a voice conversation mode for talking with relatives. Both are built; Talk's read-aloud waits on its service account (Running in production, step 8).
*   [ ] **Voice elsewhere**: Talk's read-aloud route for translator pronunciation tips, phrasebook entries and lesson examples, and speech-to-text for questions asked in Punjabi.
*   [ ] **A fluent review of Learn Punjabi**: every lesson file lists its open questions, starting with the tones, the vowel carriers and the past tense.
*   [ ] **Learn Punjabi for every starting point** ([#66](https://github.com/rohan1234usa/sikh-ai/issues/66)): nine steps from a UX pass on a phone. Steps 1 and 2 are built: lessons that pace themselves ([#67](https://github.com/rohan1234usa/sikh-ai/pull/67)) and a hub built around today ([#70](https://github.com/rohan1234usa/sikh-ai/pull/70)). Next come a starting-point chooser with suggested paths, flashcards that teach before they test, audio, reading practice for speakers who can't read, and a tutor that knows where the learner is.
*   [ ] **Localized phrasebook notes**: the phrasebook's cultural notes are English-only in every UI language. `npm run audit:i18n -- --localize-notes` generates Gurmukhi drafts ready to hand-apply; romanized Punjabi has no machine path and needs a fluent speaker.
*   [ ] **Gurbani audio** ([#92](https://github.com/rohan1234usa/sikh-ai/issues/92)): live kirtan from Darbar Sahib, and kirtan or katha for a shabad, once the rights and the hosting are settled.
*   [ ] **The Hukamnama, delivered** ([#93](https://github.com/rohan1234usa/sikh-ai/issues/93)): each day's Hukamnama by email or as a push notification, for those who ask for it.
*   [ ] **Retrieval grounding**: A real citation/retrieval layer over Gurbani texts to anchor answers to specific Shabads.
*   [x] **Cloud-synced history**: Firestore-backed chat history across devices, with share links — on once the rules are deployed (Running in production, step 5).
*   [ ] **Mobile App**: The site already installs from a phone's browser (web app manifest and icons). Next, an offline copy of today's Hukamnama; later, a React Native export for iOS/Android.

Smaller planned work — speed, security, search and cost — is tracked in the [issues](https://github.com/rohan1234usa/sikh-ai/issues).

## 🤝 Contributing

Contributions are welcome. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Run what CI runs: `npm run typecheck && npm run lint && npm test` (Getting Started, step 6)
4.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
5.  Push to the Branch (`git push origin feature/AmazingFeature`)
6.  Open a Pull Request. CI checks it, and Dependabot's weekly update PRs go through the same checks. `.github/dependabot.yml` holds back the major versions that can't pass them yet, and says why.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

The Gurbani text, transliterations and translations come from [GurbaniNow](https://gurbaninow.com), the site's source for them, and aren't covered by this license, wherever they appear in the repo: the copies recorded for the tests (`tests/gurbani/fixtures/`) and for the chat eval (`scripts/chat-eval/passages.json` and its `cache.json`).

## 👤 Contact

**Rohan Singh** — [Portfolio](https://built-by-rohan.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/rohan123/)

Project Link: [https://github.com/rohan1234usa/sikh-ai](https://github.com/rohan1234usa/sikh-ai)
