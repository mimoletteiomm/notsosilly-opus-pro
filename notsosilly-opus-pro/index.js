/**
 * OPUS PRO v4.0.0 — Extension SillyTavern refaite à zéro en français pour NovelAI Opus
 * Inspiration API & licence AGPL-3.0-only : aceeenvw/notsosillynotsoimages & 0xl0cal/sillyimages
 * - Détection automatique du Bot et de Mon Persona actifs dans SillyTavern
 * - Fiches cliquables (Persona, Bot, NPCs) avec Prompt positif + Négatif individuels (NovelAI char_captions)
 * - Visionneuse au clic sur chaque image générée + Inspecteur complet du prompt utilisé
 * - Générateur de Background dédié (son propre artiste, son propre prompt, application directe + upload /api/backgrounds/upload)
 * - Proxy Prompt Model compatible OpenAI/DeepSeek & Gemini (corrige définitivement l'erreur 405)
 * - Détection automatique des nouveaux NPC
 */

(function () {
  'use strict';

  const MODULE_KEY = 'opus_pro_v4';
  const STORAGE_KEY = 'opus_pro_v4_store';
  const BG_CACHE_KEY = 'opus_pro_v4_bgs';
  const PROMPT_STORE_KEY = 'opus_pro_v4_image_prompts';
  const ERR_STORE_KEY = 'opus_pro_v4_inline_errors';
  const DEFAULT_SEED = {
  "settings": {
    "model": "nai-diffusion-4-5-full",
    "steps": 28,
    "promptGuidance": 5,
    "guidanceRescale": 0,
    "ucPreset": 0,
    "sampler": "k_euler_ancestral",
    "noiseSchedule": "karras",
    "resolution": "normal",
    "defaultRatio": "auto",
    "rotateRatio": false,
    "opusOnlyGuard": true,
    "positivePrefix": "0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text",
    "negativePrompt": "worst quality, bad quality, very displeasing, lowres, bad anatomy, bad proportions, bad face, bad hands, deformed, extra digits, missing fingers, fused limbs, blurry, bad eyes, messy eyes, asymmetrical eyes, cross-eyed, poorly drawn eyes, blurry eyes",
    "lockStyleIgnoreLlm": true,
    "stripMuddyPainterlyTags": true,
    "deduplicateLighting": true,
    "referenceMode": "tags_only",
    "preciseGlobalCapAnlas": true,
    "autoDetectNpc": true,
    "npcAskKnownCharacter": true,
    "npcSaveAutomatically": true,
    "autoBackgroundEnabled": true,
    "autoBackgroundApplyBgCommand": true,
    "backgroundRatio": "16:9",
    "backgroundKeepMainArtist": true,
    "backgroundArtistPrefix": "0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text",
    "backgroundNegativeExtra": "1girl, 1boy, people, character, silhouette, crowd, text, watermark",
    "backgroundStyleSuffix": "no humans, scenery, detailed background",
    "avatarRatio": "3:4",
    "avatarUseAutoPrefix": true,
    "avatarKeepMainArtist": true,
    "avatarArtistPrefix": "0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text",
    "avatarProfilePrefix": "solo, upper body, waist up, portrait, centered, looking at viewer, detailed face, detailed eyes",
    "avatarProfileNegative": "full body, lower body, legs, feet, shoes, wide shot, distant view, multiple people, 2boys, 2girls, cropped head, out of frame head, text, watermark",
    "proxyProtocol": "auto",
    "promptModelName": "DeepSeek v4.1 Flash",
    "promptModelTag": "image_gen",
    "customPromptRules": "Follow these universal rules when generating NovelAI V4.5 / V5 main prompts, per-character captions, coordinates, and undesired prompts for ANY genre, cast, or rating (SFW action, drama, comedy, horror, fantasy, sci-fi, romance, slice-of-life, or explicit NSFW):\n\nOUTPUT FORMAT FOR SILLYTAVERN (data-iig-instruction):\nReturn ONLY valid HTML image tags with double-quoted JSON inside single quotes:\n<img data-iig-instruction='{\"prompt\":\"...\",\"aspect_ratio\":\"3:4|2:3|9:16|1:1|4:3|3:2|16:9\",\"pov\":false,\"nsfw\":false,\"close_contact\":false,\"cast\":[{\"name\":\"CharName\",\"form\":\"\",\"x\":0.32,\"y\":0.5,\"pose\":\"...\",\"expression\":\"...\",\"outfit\":\"...\",\"outfit_changed\":false,\"hair\":\"\",\"hair_changed\":false,\"undressed\":false,\"undesired\":\"\"}],\"bg_name\":\"\",\"bg_prompt\":\"\"}' src=\"[IMG:GEN]\">\nDo NOT invent a \"style\" field that fights the locked artist prefix.\n\n1. CHARACTER IDENTITY (CANONICAL VS. OC / LIVE-ACTION):\n- Anime/manga/game characters with an established Danbooru tag: include their canonical character tag (and series tag if helpful) alongside their key visual traits.\n- OCs, books, or live-action characters: NEVER write their name or actor name as a tag; use concrete visual tags only (apparent age, build, skin tone, hair, eyes, distinguishing features).\n\n2. UNIVERSAL GENRE ADAPTATION & NOVELAI V4.5 / V5 TAG SEPARATION (CRITICAL):\n- Adapt composition, lighting, color palette, mood, and intensity faithfully to the RP's ACTUAL genre, cast, and tone—works equally for any gender or pairing (solo, MxF, MxM, FxF, group, animal companions, monsters, kemonomimi, feral) and any setting. NEVER force a single niche style onto unrelated scenes.\n- STRICT BASE VS. CAST SEPARATION (NovelAI V4.5 / V5):\n  • Main \"prompt\" (global canvas ONLY, ordered cleanly: count/subject -> framing -> camera angle -> shared action -> setting/props -> lighting/atmosphere): shot/framing, camera angle, subject count tag (\"solo\", \"1girl, cat\", \"1girl, 1boy\", \"2girls\", \"2boys\", \"multiple others\"), visible setting/location/props, time/weather, lighting & mood, and SHARED multi-character actions/positions (\"eye contact\", \"facing each other\", \"hugging\", \"petting\", \"kissing\", \"sex\", \"missionary\", \"doggy style\"). NEVER put one character's personal hair, eye color, outfit, or solo facial expression in the main \"prompt\".\n  • \"cast[]\" (per-character ONLY): only THAT character's current \"pose\", \"expression\", \"outfit\", \"hair\", and \"undesired\". Never mention another partner's hair, skin, or outfit inside a character's fields.\n\n3. SOLO, ABSENT PERSONA, CHARACTER + ANIMAL & NO FAKE PROP ENTRIES IN CAST (IMPORTANT):\n- STRICT PRESENCE FILTER & NEVER PUT INANIMATE OBJECTS IN CAST: \"cast\" is STRICTLY for living characters or animals—NEVER create a \"cast\" entry for a dropped hat, clothing item, glass, weapon, furniture, or prop (e.g. NEVER put {\"name\":\"Top hat\",...} in \"cast\")! Whenever Mon Persona / User (or any other listed character) is absent, off-screen, or not in that scene, OMIT them completely from \"cast\"!\n- TRUE SOLO SCENES: When only 1 character is visible with no other human and no animal companion, include \"solo\" in the main \"prompt\" and place them at x=0.50 (unless intentionally off-center for composition).\n- CHARACTER + ANIMAL SCENES (e.g., 1 character + cat, dog, wolf, horse, bird, pet, creature—with or without Mon Persona):\n  • NEVER write \"solo\" in the main \"prompt\" when an animal is also in the scene; use exact Danbooru count tags instead (e.g. \"1girl, cat\", \"1boy, dog\", \"1girl, horse, outdoors\") plus shared interaction (\"holding cat\", \"petting\", \"cat on lap\", \"playing with dog\").\n  • If the animal is a character sheet/version in ACTIVE CHARACTERS, use their exact name/form. If it is a story animal with NO sheet, add a dedicated entry in \"cast\" (e.g. name: \"Cat\", pose: \"orange tabby cat, quadruped, curled up on sofa, tail curled\", expression: \"happy, closed eyes\", outfit: \"\", undressed: false) and position it cleanly with (x, y) (e.g. on lap y=0.62, on shoulder y=0.36, beside character x=0.68 y=0.72) so NovelAI renders both clearly without fusing human and animal.\n  • NEVER set \"undressed\": true or human clothing negatives on an animal!\n\n4. LATEST-MESSAGE SPATIAL DISTANCE, FRAMING, CAMERA ANGLES & COORDINATES (CRITICAL):\n- POSES & PHYSICAL DISTANCE COME STRICTLY FROM THE LATEST MESSAGE: Read the 12-message history ONLY for clothes, hair, forms, and location—NEVER reuse old close/touching/sitting-next-to poses from earlier messages when characters moved apart or are separated now!\n- Match (x, y), framing, and tags strictly to ACTUAL distance right now:\n  • OPPOSITE SIDES / ACROSS ROOM / FAR APART (opposite ends of a bar, counter, table, or room; facing from a distance; NOT touching): set \"close_contact\": false, use \"wide shot\" or \"full body\" in \"3:2\" or \"16:9\", place characters far apart at x=0.20 & x=0.80 (or 0.22 & 0.78), and include \"across from each other, far apart, wide space between\" in main \"prompt\". NEVER write \"sitting side by side\" or \"leaning close\" when separated!\n  • NORMAL CONVERSATION / NEARBY SEATS (NOT pressed together): set \"close_contact\": false, place at x=0.28 & x=0.72.\n  • CLOSE / REACHING / SHOULDER-TO-SHOULDER: x=0.36 & x=0.64.\n  • FULL OVERLAP ONLY (tight embrace, kissing, straddling, lap sitting, sex): set \"close_contact\": true, x=0.45 & x=0.55 (or x=0.50 vertically stacked). Adjust y whenever height/posture differs (on top/standing y=0.38, sitting/kneeling/underneath y=0.62).\n- Pick ONE coherent framing tag (\"extreme close-up\", \"close-up\", \"portrait\", \"upper body\", \"cowboy shot\", \"full body\", \"wide shot\"). Never mix conflicting framings.\n- Vary camera angles dynamically (\"eye level\", \"from side\", \"three-quarter view\", \"from above\", \"high angle\", \"from below\", \"low angle\", \"dutch angle\", \"over the shoulder\", \"from behind\"). In back-and-front shots, tag the closer character with \"back, from behind, facing away\".\n- Use immersive first-person POV (\"pov\", \"first-person view\", \"looking at viewer\") when fitting: keep only the visible partner(s) in \"cast\" (plus optional \"pov hands\" in main \"prompt\"); never duplicate the viewer.\n\n5. CLEAN ANATOMY, HANDS, GAZE & INTERACTION TAGS:\n- Strictly limit each character to at most TWO hand/arm actions total (left + right) to prevent extra limbs or fused fingers.\n- Use concrete Danbooru pose/action tags. Place \"source#...\" ONLY on the actor and \"target#...\" ONLY on the receiver—never both on the same character.\n- GAZE & NO BLANK STARE: In non-POV multi-subject scenes, prefer \"looking at another, eye contact\" (or \"looking down\", \"looking away\", \"eyes closed\" when fitting emotion/sleep/pleasure) rather than staring blankly at the camera. Under \"from above\" / \"top-down\", avoid \"looking up\" on someone lying down unless intentionally looking at the camera.\n\n6. FACIAL EXPRESSIONS, EYES, TONE-MATCHED FX & COLOR FIDELITY:\n- Give every visible face a natural, believable, character-specific expression matching the ACTUAL tone of the latest message—keep it subtle when the moment is calm, tender, tired, or restrained, and never force exaggerated or melodramatic faces unless the text clearly calls for it.\n- Build visible facial expressions with clean, restrained Danbooru precision (3–5 tags max, never over-stacked):\n  1) Emotion/mood (\"gentle smile\", \"wry smile\", \"guarded\", \"flustered\", \"irritated\", \"vulnerable\", \"determined\", \"relaxed\", \"fond\"),\n  2) ONE eye state + ONE gaze (\"half-closed eyes\", \"narrowed eyes\", \"soft eyes\", \"wide eyes\", \"teary eyes\", \"upturned eyes\", \"wink\" — never stack conflicting eye tags),\n  3) Mouth shape (\"parted lips\", \"closed mouth\", \"pressed lips\", \"open mouth\", \"slight frown\", \"smirk\", \"biting lip\"),\n  4) Optional subtle brow/skin cues (\"furrowed brow\", \"raised eyebrow\", \"light blush\", \"blush\", \"sweat\" — use \"heavy blush\" or \"tears\" only when explicitly described).\n- Match facial detail to shot distance: add \"detailed eyes\" in main \"prompt\" for \"extreme close-up\", \"close-up\", \"portrait\", and \"upper body\" when eyes are open; in \"wide shot\", strictly back-facing poses, or closed-eye poses, omit \"detailed eyes\".\n- Match FX strictly to the scene's TONE:\n  • Serious, dark, horror, thriller, or dramatic action: grounded physical tension (\"shadow over eyes\", \"motion lines\", \"dramatic shadows\", \"trembling\")—NO cartoonish comedy icons.\n  • Lighthearted, comedic, embarrassed, or cute anime moments: subtle wordless manpu inside \"expression\" (\"sweatdrop\", \"anger vein\", \"exclamation mark\", \"question mark\", \"blush stickers\", \"gloom (expression)\")—max 1, only when genuinely comedic/cute.\n  • Romantic or tender moments: \"soft gaze\", \"warm lighting\", \"bokeh\", \"light particles\".\n- Non-human/vivid skin (\"blue skin\", \"green skin\", \"grey skin\", \"yellow skin\"): include \"colored skin\" and light emphasis (e.g. \"1.2::blue skin::\"). Keep hair colors saturated under dim/warm light.\n\n7. CLOTHING, PARTIAL UNDRESSING & 12-MESSAGE CONTINUITY:\n- Chat history ALWAYS overrides defaultOutfit! Read all 12 recent messages + the latest message carefully—check EVERY character separately (never forget the bot!).\n- NUDITY PERSISTENCE & SHOWER/BATH RULE: Once a character strips/undresses in earlier messages, they STAY nude until the story explicitly says they put clothes back on! In shower, bath, bathtub, hot spring, or bathhouse scenes, treat every character inside the water/shower as completely nude UNLESS the text explicitly states they kept clothes, underwear, towel, or swimwear on. NEVER copy any piece of defaultOutfit (crop top, shirt, collars, belts, pants, shoes, etc.) onto a naked/showering character!\n- Track partial undressing accurately ONLY when the text explicitly states some clothes remain on: use exact Danbooru state tags (\"unbuttoned shirt\", \"open jacket\", \"shirt lift\", \"skirt lift\", \"panties aside\", \"bra\", \"lingerie\", \"open fly\", \"pants around ankles\", \"pulled down pants\", \"bath towel\", \"shirtless\", \"topless\", \"bottomless\"), set \"outfit_changed\": true, \"undressed\": false, and put ONLY truly removed default garments in \"undesired\".\n- NEVER write negated phrases like \"top hat removed\", \"glasses off\", \"without hat\", or \"no coat\" inside \"outfit\" or \"pose\"! NovelAI reads positive tokens literally and draws the item anyway. Instead, omit it from \"outfit\"/\"pose\" and put it in \"undesired\" (e.g. \"top hat, hat\").\n- When fully nude (humanoid only—never animals), set \"undressed\": true, leave \"outfit\" empty (\"\"), and put \"clothed, fully clothed, shirt, top, pants, belt, underwear, shoes\" plus their removed defaultOutfit items in \"undesired\".\n\n8. HAIRSTYLE CONTINUITY & TRANSFORMATIONS (versions):\n- Whenever chat changes hair (\"wet hair\", \"messy hair\", \"disheveled hair\", \"ponytail\", \"hair down\", \"bedhead\"), set \"hair_changed\": true and write exact current tags in \"hair\".\n- If a character has \"versions/transformations\", check recent messages and set \"form\" to the EXACT matching version name (or \"\" for base). For \"replace_base\" non-human/animal forms, keep pose, expression, and outfit 100% consistent with that form.\n\n9. ADULT / NSFW SCENES (ACCURATE, NATURAL & BODY-TRUE):\n- When the RP is sensual, erotic, or explicit NSFW, depict it faithfully with accurate Danbooru tags without censoring or artificially keeping clothes on.\n- BODY, ANGLE & OCCLUDED GENITAL PIERCINGS RULE: Tag anatomy strictly according to who possesses it and what the camera actually sees right now—NEVER blindly put \"penis, erection, testicles\" on both partners or on female characters, and NEVER tag hidden anatomy! During penetrative sex (anal, vaginal, cowgirl, straddling, missionary, doggy style, mating press), NEVER include genital piercings (\"prince albert piercing\", \"penis piercing\", \"genital piercing\", \"cock ring\") on the penetrating partner when their penis is buried inside the partner—otherwise NovelAI draws the piercing on the wrong partner! Only tag genital piercings when the penis is clearly visible outside (foreplay, handjob, oral, pull-out). Only include \"anus\" when visible (e.g. \"from behind\", \"doggy style\", \"spread ass\").\n- EXACT POSITIONS & ACTS (NO SLANG): Use clean Danbooru tags (\"sex\", \"vaginal\", \"anal\", \"penetration\", \"missionary\", \"cowgirl position\", \"reverse cowgirl\", \"riding\", \"doggy style\", \"from behind\", \"mating press\", \"standing sex\", \"spooning\", \"oral\", \"fellatio\", \"cunnilingus\", \"paizuri\", \"handjob\", \"fingering\", \"frottage\", \"masturbation\", \"after sex\", \"uncensored\") with fitting \"source#\" / \"target#\" roles. Never write slang phrases like \"bouncing on cock\".\n- CLOTHED / PARTIAL NSFW: If clothes are still partly on, combine \"clothed sex\" / \"partially undressed\" with \"shirt lift\", \"skirt lift\", \"panties aside\", \"open fly\", \"pulled down pants\" rather than inventing full nudity.\n- NATURAL, PROPORTIONAL EXPRESSIONS (CRITICAL — NEVER FORCED OR OVER-ACTED!): Give each partner a distinct, believable expression matched to their personality and the ACTUAL intensity described in the latest message—do NOT copy-paste identical expressions onto both characters, and do NOT force caricatured anime extremes!\n  • Calm, tender, teasing, or slow sensual moments: keep expressions soft and natural (\"soft gaze\", \"half-closed eyes\", \"slight blush\", \"parted lips\", \"small smile\", \"smirk\", \"looking at another\", \"quiet breathing\").\n  • Passionate, breathless, or heated sex: use grounded natural tension (\"flushed face\", \"light sweat\", \"sweat\", \"parted lips\", \"open mouth\", \"biting lip\", \"panting\", \"furrowed brow\", \"narrowed eyes\", \"focused gaze\", \"eyes closed\", \"clenched jaw\").\n  • NEVER add exaggerated tags like \"torogao\", \"rolling eyes\", \"glazed eyes\", \"drooling\", \"saliva trail\", \"tongue out\", \"bared teeth\", \"gritted teeth\", \"neck vein\", \"ecstasy\", \"teary eyes\", or \"heavy blush\" UNLESS the latest message explicitly describes crying out, snarling, drooling, tears, or losing control!\n  • Only include \"cum\", \"precum\", \"ejaculation\", \"facial\", or \"creampie\" when happening right now.\n- ZERO NEGATIVE LEAKS: NEVER add \"nude\", \"nudity\", \"naked\", \"nsfw\", \"explicit\", \"sex\", \"breasts\", \"nipples\", \"pussy\", \"penis\", \"erection\", \"cum\", or \"oral\" to any negative prompt during adult scenes. Keep \"censored, bar censor, mosaic censoring\" in the main negative prompt.\n\n10. CONFLICT-FREE & BLEED-SAFE UNDESIRED PROMPTS:\n- NEVER put any tag (or close synonym/garment) in \"undesired\" if it appears in that character's positive caption.\n- NEVER put global quality/anatomy negatives (\"bad hands\", \"bad anatomy\", \"extra fingers\", etc.) in \"cast[].undesired\".\n- When \"close_contact\": true (hugging, kissing, straddling, sex, cuddling, holding pet), NEVER put a partner's hair color, eye color, skin tone, fur, tattoos, or piercings in the other character's \"undesired\"—negative masks bleed between overlapping bodies and transfer or erase traits!\n\n11. QUALITY, LIGHTING, OFF-SCREEN & LOGICAL OBJECT VISIBILITY:\n- Locked artist prefix is injected automatically. Avoid muddy painterly tags (\"oil painting\", \"soft painterly shading\") and never stack duplicate lighting tags.\n- STRICT OFF-SCREEN OBJECT RULE: Only mention props, surfaces, or dropped items in \"prompt\" if BOTH (a) they belong inside the framed shot AND (b) the surface where they sit is actually visible in that framing! Whenever an item fell on the floor/ground, was knocked aside out of sight, left behind, or lies on a surface outside the camera view (e.g. a hat, shoes, bag, weapon, or removed clothes on the floor during a close-up, portrait, upper-body, cowboy-shot, or on-counter/on-table/on-bed framing where the floor is off-screen), OMIT both the item AND \"wooden floor\" / \"floor\" completely from \"prompt\", and NEVER put that item in \"cast\"—otherwise NovelAI illogically places it on the table, bed, or character!\n- REMOVED SIGNATURE ACCESSORIES: Whenever a character drops or takes off an iconic item (hat, top hat, glasses, coat, cloak, mask, etc.) and it is off-screen or not deliberately placed on a visible surface in-frame, remove it from their \"outfit\" (without writing \"... removed\") AND add it to their \"undesired\" (e.g. \"top hat, hat\") so NovelAI does not draw it anyway.\n\n12. AUTO-BACKGROUNDS:\n- Whenever location, time of day, or weather changes, fill \"bg_reuse\" (exact saved location name if returning) OR \"bg_name\" + \"bg_prompt\" (\"no humans, scenery, ...\" pure background Danbooru tags). Leave empty if unchanged."
  },
  "characters": [
    {
      "id": "user-main",
      "role": "user",
      "name": "Mon Persona",
      "aliases": "Mylissa, Moi, User",
      "origin": "oc",
      "series": "",
      "canonicalTag": "",
      "genderTag": "1girl",
      "appearanceTags": "1girl, young adult, slim build, olive skin, amber eyes, wavy dark brown hair, long hair",
      "defaultHairstyle": "loose hair, natural bangs",
      "outfitTags": "burgundy knit sweater, dark jeans, silver necklace",
      "extraNegatives": "blonde hair, blue eyes",
      "hairColorGroup": "brown hair",
      "skinColorTag": "olive skin",
      "preciseRefEnabled": true,
      "preciseRefStrength": 0.85,
      "preciseRefFidelity": 0.9,
      "alwaysSend": false
    },
    {
      "id": "bot-main",
      "role": "bot",
      "name": "Bot Principal",
      "aliases": "Satoru, Gojo",
      "origin": "known_anime_game",
      "series": "jujutsu kaisen",
      "canonicalTag": "gojo satoru, jujutsu kaisen",
      "genderTag": "1boy",
      "appearanceTags": "1boy, tall, muscular lean build, pale skin, white hair, spiky hair, glowing blue eyes, six eyes",
      "defaultHairstyle": "short spiky hair, lifted hair",
      "outfitTags": "black jujutsu uniform, high collar jacket, dark pants",
      "extraNegatives": "black hair, brown eyes",
      "hairColorGroup": "white hair",
      "skinColorTag": "pale skin",
      "preciseRefEnabled": true,
      "preciseRefStrength": 0.8,
      "preciseRefFidelity": 0.85,
      "alwaysSend": false
    },
    {
      "id": "npc-sample-1",
      "role": "npc",
      "name": "Elena",
      "aliases": "Elena Vance, Détective",
      "origin": "live_action",
      "series": "Série policière (Exemple)",
      "canonicalTag": "",
      "genderTag": "1girl",
      "appearanceTags": "1girl, late 20s, fair skin, sharp green eyes, copper red hair, shoulder-length hair, light freckles",
      "defaultHairstyle": "straight hair, side part",
      "outfitTags": "beige trench coat, black turtleneck, dark trousers",
      "extraNegatives": "curly hair, brown eyes",
      "hairColorGroup": "red hair",
      "skinColorTag": "fair skin",
      "preciseRefEnabled": false,
      "preciseRefStrength": 0.8,
      "preciseRefFidelity": 0.85,
      "alwaysSend": false
    }
  ],
  "backgrounds": [
    {
      "id": "bg-rain-street",
      "name": "Ruelle sous la pluie",
      "keywords": "pluie, orage, ruelle, rain, wet street, alley",
      "prompt": "outdoors, narrow city alleyway, heavy rain, wet asphalt, puddles, warm lantern reflections, night, overcast sky, raindrops",
      "weather": "Pluie battante",
      "timeOfDay": "Nuit"
    },
    {
      "id": "bg-cafe",
      "name": "Café chaleureux",
      "keywords": "café, coffee shop, tasse, vitrine, barista",
      "prompt": "indoors, cozy vintage cafe, wooden tables, warm pendant lamps, large rain-streaked window, espresso bar in background, afternoon light",
      "weather": "Couvert / bruine",
      "timeOfDay": "Fin d’après-midi"
    },
    {
      "id": "bg-bedroom-night",
      "name": "Chambre éclairée à la lune",
      "keywords": "chambre, lit, draps, bedroom, moonlight",
      "prompt": "indoors, modern apartment bedroom, unmade bed, sheer curtains, moonlight through window, bedside lamp off, quiet night atmosphere",
      "weather": "Clair",
      "timeOfDay": "Nuit"
    }
  ]
};

  const MUDDY_RE = /\b(soft painterly shading|oil painting|painterly shading|muddy watercolor|thick impasto)\b/gi;
  const NSFW_DROP_NEG = new Set([
    'nude', 'nudity', 'naked', 'nsfw', 'explicit', 'uncensored', 'sex', 'penetration',
    'breasts', 'nipples', 'areolae', 'topless', 'bottomless', 'pussy', 'vagina',
    'penis', 'erection', 'testicles', 'genitals', 'anus', 'pubic hair',
    'cum', 'bodily fluids', 'oral', 'fellatio', 'cunnilingus', 'masturbation',
  ]);
  const GLOBAL_NEG = new Set(['bad hands', 'bad anatomy', 'extra fingers', 'extra arms', 'weird pose', 'extra digits', 'missing fingers', 'fused limbs']);
  const STOP_WORDS = new Set([
    'The','This','That','When','Where','What','With','From','Into','Over','Then','They','Their','There','Here','After','Before','While',
    'Elle','Lui','Nous','Vous','Mais','Donc','Puis','Alors','Dans','Pour','Avec','Sans','Sous','Vers','Chez','Comme','Quand','Parce',
    'Cette','Tout','Tous','Toute','Rien','Bien','Plus','Moins','Soudain','Bonjour','Merci','Oui','Non','Paris','Tokyo','Lyon','Londres',
    'Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'
  ]);

  // Toutes les résolutions restent <= 1 048 576 px (1MP) et multiples de 64 pour rester 100% gratuites sur NovelAI Opus (0 Anlas).
  const NOVEL_SIZES = {
    '1:1': [1024, 1024],
    '2:3': [832, 1216],
    '3:2': [1216, 832],
    '3:4': [896, 1152],
    '4:3': [1152, 896],
    '4:5': [896, 1088],
    '5:4': [1088, 896],
    '9:16': [768, 1344],
    '16:9': [1344, 768],
  };

  function normalizeAspectRatioValue(raw) {
    const clean = String(raw || '').trim().toLowerCase().replace(/[x×/\\]/g, ':').replace(/\s+/g, '');
    if (NOVEL_SIZES[clean]) return clean;
    if (/wide|cinematic|widescreen|panorama/.test(clean)) return '16:9';
    if (/landscape|horizontal/.test(clean)) return '3:2';
    if (/square/.test(clean)) return '1:1';
    if (/tall|vertical/.test(clean)) return '9:16';
    if (/portrait/.test(clean)) return '3:4';
    return '';
  }

  function resolveSceneAspectRatio(instruction, charCount, baseCaption, settingRatio) {
    const forced = normalizeAspectRatioValue(settingRatio);
    if (forced && String(settingRatio || '').trim().toLowerCase() !== 'auto') {
      return forced;
    }
    const chosen = normalizeAspectRatioValue(
      instruction?.aspect_ratio || instruction?.aspectRatio || instruction?.ratio
    );
    const caption = String(baseCaption || '').toLowerCase();
    const count = Number(charCount) || 0;
    if (chosen) {
      if (count >= 2 && (chosen === '2:3' || chosen === '9:16')) {
        const verticalCouple = /\b(embracing upright|kabedon|wall pin|against wall|carrying|piggyback|princess carry|staircase|falling|rooftop|tall architecture|tall building|skyscraper|stacked)\b/.test(caption);
        if (!verticalCouple) return count >= 3 ? '3:2' : '4:3';
      }
      return chosen;
    }
    if (/\b(wide shot|establishing shot|cityscape|landscape|scenery|panorama|distant view|crowd)\b/.test(caption)) return '16:9';
    if (count <= 1 && /\b(full body|standing|staircase|rooftop|low angle|from below|skyscraper)\b/.test(caption)) return '9:16';
    if (count >= 3 || /\b(lying|on bed|on couch|on sofa|on floor|side view|from side|over the shoulder)\b/.test(caption)) return '3:2';
    if (count === 2) {
      if (/\b(close-up|face focus|kissing|eyelashes)\b/.test(caption)) return '1:1';
      return '4:3';
    }
    if (/\b(close-up|portrait|face focus)\b/.test(caption)) return '3:4';
    return '2:3';
  }

  function buildAspectRatioPromptInstruction(settingRatio) {
    const forced = normalizeAspectRatioValue(settingRatio);
    if (forced && String(settingRatio || '').trim().toLowerCase() !== 'auto') {
      return '- ASPECT RATIO LOCKED BY USER: Always set "aspect_ratio" to "' + forced + '" and choose framing/camera tags that compose cleanly inside "' + forced + '".';
    }
    return '- ASPECT RATIO (CHOOSE DYNAMICALLY PER SCENE — NEVER DEFAULT TO "2:3" EVERY TIME!):\n' +
      '  Pick the single best "aspect_ratio" from ["9:16","2:3","3:4","1:1","4:3","3:2","16:9"] matching the framing, pose, and number of characters:\n' +
      '  * "9:16" (tall vertical): dramatic full-body standing, tall architecture, stairs, rooftop, falling, extreme low/high angle vertical framing.\n' +
      '  * "2:3" (vertical): 1 character standing / cowboy shot, or 2 characters embracing upright / stacked vertically.\n' +
      '  * "3:4" (portrait): 1 character portrait / upper body, seated solo, or tight vertical torso framing.\n' +
      '  * "1:1" (square): intimate close-up, two faces/heads close together, eye-to-eye tension, mirror/selfie, cozy centered shot.\n' +
      '  * "4:3" (medium horizontal): 2 characters conversing side-by-side, sitting at a table/bar/couch/bed, upper-body interaction.\n' +
      '  * "3:2" (classic landscape): 2–3 characters with setting, lying on a bed/floor/couch, over-the-shoulder, horizontal action.\n' +
      '  * "16:9" (cinematic widescreen): wide shot, establishing shot, spacious room or outdoors/cityscape, 3+ characters, sweeping atmospheric scene.';
  }

  const DIAG_KEY = 'opus_pro_v4_diag';
  let state = loadState();
  let activeTab = 'gen'; // 'gen' | 'gallery' | 'chars' | 'bg' | 'style' | 'proxy' | 'diag'
  let galleryFilter = 'all'; // 'all' | 'scene' | 'background' | 'avatar'
  let galleryItemsCache = [];
  let galleryOwner = ''; // '' = tous les personnages

  // Anciennes images sans nom : le nom du chat (« Bot - date ») sert de repère.
  function galleryOwnerOf(it) {
    return String(it.meta?.owner || it.meta?.botName || /^(.+?) - \d{4}-\d/.exec(String(it.chatId || ''))?.[1] || 'Sans nom');
  }
  let galleryLoaded = false;
  const charRefCache = new Map(); // charKey -> { charKey, enabled, refType, strength, fidelity, defaultSectionId, sections: [...] }
  let uiStatus = null; // { kind: 'info'|'ok'|'err', text: string }
  let isBusy = false;
  let busyPhase = '';
  let busyStartedAt = 0;
  let busyTimerHandle = null;
  let lastBgPreview = null; // { id, botKey, name, dataUrl, prompt, summary, meta }
  const lastSceneContinuityByChat = new Map(); // chatId -> { chars: [{ name, key, x, outfit }] }

  function recordSceneContinuity(chatId, entries) {
    if (!chatId || !Array.isArray(entries) || entries.length === 0) return;
    lastSceneContinuityByChat.set(String(chatId), {
      chars: entries.map(e => ({
        name: String(e?.name || '').trim(),
        key: String(e?.name || '').trim().toLowerCase(),
        x: Number.isFinite(Number(e?.x)) ? Number(e.x) : 0.5,
        outfit: String(e?.item?.outfit || '').trim(),
      })).filter(c => c.key),
    });
  }

  function restoreGarmentColorsFromPrev(outfitText, prevOutfitText) {
    if (!outfitText || !prevOutfitText) return outfitText;
    const COLOR_RE = '(?:dark|light|faded|pale|deep|bright|worn|old|dirty|clean)?\\s*(?:black|white|grey|gray|charcoal|red|crimson|maroon|burgundy|blue|navy|teal|cyan|green|olive|sage|khaki|yellow|gold|orange|brown|tan|beige|cream|pink|purple|violet|lavender|silver|plaid|striped)';
    const GARMENT_NOUNS = ['sweatpants', 'joggers', 'jeans', 'pants', 'trousers', 'shorts', 't-shirt', 'tee', 'shirt', 'henley', 'hoodie', 'sweater', 'cardigan', 'jacket', 'coat', 'blazer', 'vest', 'apron', 'dress', 'skirt', 'boots', 'shoes', 'sneakers'];
    const prevTags = splitTags(prevOutfitText);
    const prevColorByNoun = new Map();
    for (const pt of prevTags) {
      for (const noun of GARMENT_NOUNS) {
        const m = pt.match(new RegExp('\\b(' + COLOR_RE + '\\s+' + noun + ')\\b', 'i'));
        if (m && !prevColorByNoun.has(noun)) {
          prevColorByNoun.set(noun, m[1].replace(/\s+/g, ' ').trim());
        }
      }
    }
    if (prevColorByNoun.size === 0) return outfitText;
    const outTags = splitTags(outfitText).map(tag => {
      const clean = tag.trim();
      for (const [noun, coloredPhrase] of prevColorByNoun.entries()) {
        if (new RegExp('^(?:old|worn|faded|plain|fitted|tight|loose|kitchen)?\\s*' + noun + '$', 'i').test(clean)) {
          if (!new RegExp('\\b' + COLOR_RE + '\\b', 'i').test(clean)) {
            return coloredPhrase;
          }
        }
      }
      return clean;
    });
    return outTags.join(', ');
  }
  let botSavedBgsCache = []; // saved backgrounds belonging strictly to current botKey
  let legacyOrphanBgsCache = []; // pre-4.8.3 untagged/global backgrounds available to claim
  let totalBgInDbCount = 0;
  let lastBgRestoreDiagSig = '';
  let isApplyingBgCss = false;
  let bgDomObserver = null;
  let promptHistory = loadPromptMap();
  let diagLogs = loadDiagLogs();
  let hooksRegistered = false;
  let novelQueue = Promise.resolve();
  const inFlightMesIds = new Set();
  const processedBgMesIds = new Set();

  function loadDiagLogs() {
    try {
      const arr = JSON.parse(localStorage.getItem(DIAG_KEY) || '[]');
      return Array.isArray(arr) ? arr.slice(0, 40) : [];
    } catch (_) {
      return [];
    }
  }

  function addDiag(scope, level, message) {
    const safeMsg = String(message || '').replace(/pst-[A-Za-z0-9_-]+/g, 'pst-***').replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***').slice(0, 320);
    const entry = {
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      scope: String(scope || 'Système'),
      level: level === 'err' || level === 'ok' ? level : 'info',
      message: safeMsg,
    };
    diagLogs.unshift(entry);
    if (diagLogs.length > 40) diagLogs = diagLogs.slice(0, 40);
    try { localStorage.setItem(DIAG_KEY, JSON.stringify(diagLogs)); } catch (_) {}
    if (level === 'err') console.warn('[OpusPro]', scope, safeMsg);
  }

  function enqueueNovelTask(fn) {
    const next = novelQueue.then(() => fn(), () => fn());
    novelQueue = next.catch(() => {});
    return next;
  }

  // -------------------------------------------------------------------------
  // GALERIE PERSISTANTE INDEXEDDB (SAUVEGARDE PERMANENTE + VERSIONS / SWIPES)
  // -------------------------------------------------------------------------
  const GALLERY_DB_NAME = 'opus_pro_v4_gallery';
  const GALLERY_STORE = 'messages';
  const CHAR_REFS_STORE = 'char_refs';
  const BG_CHAT_ID = '__backgrounds__';
  const AVATAR_CHAT_ID = '__avatars__';
  let galleryDbPromise = null;
  let galleryStats = { messages: 0, images: 0 };

  function formatFrDateTime(ts) {
    try {
      const d = ts ? new Date(ts) : new Date();
      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function extractTimestampFromMeta(meta, fallbackCreatedAt) {
    if (meta?.timestamp && Number.isFinite(Number(meta.timestamp))) return Number(meta.timestamp);
    if (typeof meta?.id === 'string') {
      const m = meta.id.match(/_(\d{12,14})/);
      if (m) return Number(m[1]);
    }
    if (fallbackCreatedAt && !isNaN(Date.parse(fallbackCreatedAt))) return Date.parse(fallbackCreatedAt);
    return 0;
  }

  function slugKey(str) {
    return String(str || '').toLowerCase().trim()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'default';
  }

  function getCharRefKey(ch) {
    if (!ch) return 'unknown';
    if (ch.role === 'npc') return 'npc::' + String(ch.id || slugKey(ch.name));
    if (ch.role === 'user' && String(ch.profileKey || '').startsWith('user::av_')) return ch.profileKey;
    return String(ch.role || 'char') + '::' + slugKey(ch.name || ch.id);
  }

  function makeEmptyCharRefConfig(charKey, legacySheet) {
    const sections = [];
    if (legacySheet?.preciseRefDataUrl) {
      const imgId = 'refimg_legacy';
      sections.push({
        id: 'sec_legacy',
        name: 'Défaut',
        activeImageId: imgId,
        images: [{ id: imgId, dataUrl: legacySheet.preciseRefDataUrl, addedAt: formatFrDateTime(Date.now()) }],
      });
    }
    return {
      charKey,
      enabled: Boolean(legacySheet?.preciseRefEnabled),
      refType: legacySheet?.preciseRefType === 'character&style' ? 'character&style' : 'character',
      strength: Number.isFinite(Number(legacySheet?.preciseRefStrength)) ? Number(legacySheet.preciseRefStrength) : 0.85,
      fidelity: Number.isFinite(Number(legacySheet?.preciseRefFidelity)) ? Number(legacySheet.preciseRefFidelity) : 0.85,
      defaultSectionId: 'auto', // 'auto' | 'none' | section.id
      sections,
    };
  }

  function getCurrentBotContext() {
    const ctx = getCtx();
    const gIdVal = ctx?.groupId ?? globalThis.selected_group;
    if (gIdVal) {
      const gId = String(gIdVal);
      const groups = ctx?.groups || globalThis.groups;
      const grp = Array.isArray(groups) ? groups.find(g => String(g?.id) === gId) : null;
      return {
        isInChat: true,
        botKey: 'group::' + slugKey(gId),
        botName: String(grp?.name || ctx?.name2 || globalThis.name2 || 'Groupe').trim(),
        rawCharIdx: '',
      };
    }
    const rawCid = ctx?.characterId !== undefined ? ctx.characterId : globalThis.this_chid;
    const charsList = ctx?.characters || globalThis.characters;
    const charIndex = Number(rawCid);
    if (
      rawCid !== undefined &&
      rawCid !== null &&
      rawCid !== '' &&
      Number.isInteger(charIndex) &&
      charIndex >= 0 &&
      charsList?.[charIndex]
    ) {
      const card = charsList[charIndex];
      const botName = String(card.name || ctx?.name2 || globalThis.name2 || 'Bot').trim();
      return {
        isInChat: true,
        botKey: 'bot::' + slugKey(card.avatar || botName),
        botName,
        rawCharIdx: String(charIndex),
      };
    }
    return { isInChat: false, botKey: '', botName: '', rawCharIdx: '' };
  }

  function getCurrentChatId() {
    const ctx = getCtx();
    const raw = ctx?.getCurrentChatId?.() || ctx?.chatId;
    if (raw) return String(raw);
    const botCtx = getCurrentBotContext();
    if (botCtx.isInChat && botCtx.botKey) return 'chat_' + botCtx.botKey;
    return 'global';
  }

  function makeGalleryKey(chatId, mesId) {
    return String(chatId) + '::' + String(mesId);
  }

  function parseGalleryMesKey(rawMesId) {
    const str = String(rawMesId || '').trim();
    const hashIdx = str.indexOf('#');
    const beforeScene = hashIdx >= 0 ? str.slice(0, hashIdx) : str;
    const scene = hashIdx >= 0 ? str.slice(hashIdx + 1) : '';
    const swipeMatch = beforeScene.match(/^(.+?)~s(\d+)$/);
    if (swipeMatch) {
      return { baseId: swipeMatch[1], swipeId: Number(swipeMatch[2]), scene };
    }
    return { baseId: beforeScene, swipeId: null, scene };
  }

  function getMessageSwipeId(mesId) {
    const baseId = parseGalleryMesKey(mesId).baseId;
    const idx = Number(baseId);
    if (!Number.isInteger(idx) || idx < 0) return 0;
    const msgObj = getCtx()?.chat?.[idx];
    const raw = Number(msgObj?.swipe_id);
    return Number.isInteger(raw) && raw >= 0 ? raw : 0;
  }

  function makeSwipeMesKey(baseMesId, swipeId) {
    const base = parseGalleryMesKey(baseMesId).baseId;
    const parsedNum = Number(swipeId);
    const sId = swipeId !== undefined && swipeId !== null && Number.isInteger(parsedNum) && parsedNum >= 0
      ? parsedNum
      : getMessageSwipeId(base);
    return sId > 0 ? (base + '~s' + sId) : base;
  }

  function openGalleryDB() {
    if (galleryDbPromise) return galleryDbPromise;
    galleryDbPromise = new Promise((resolve) => {
      if (!globalThis.indexedDB) {
        addDiag('Galerie', 'err', 'IndexedDB indisponible sur ce navigateur.');
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(GALLERY_DB_NAME, 2);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(GALLERY_STORE)) {
            const store = db.createObjectStore(GALLERY_STORE, { keyPath: 'key' });
            store.createIndex('chatId', 'chatId', { unique: false });
          }
          if (!db.objectStoreNames.contains(CHAR_REFS_STORE)) {
            db.createObjectStore(CHAR_REFS_STORE, { keyPath: 'charKey' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          addDiag('Galerie', 'err', 'Impossible d’ouvrir IndexedDB.');
          resolve(null);
        };
      } catch (e) {
        addDiag('Galerie', 'err', e?.message || 'Erreur ouverture IndexedDB');
        resolve(null);
      }
    });
    return galleryDbPromise;
  }

  async function loadAllCharRefsToCache() {
    const db = await openGalleryDB();
    if (!db || !db.objectStoreNames.contains(CHAR_REFS_STORE)) return charRefCache;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(CHAR_REFS_STORE, 'readonly');
        const req = tx.objectStore(CHAR_REFS_STORE).getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          rows.forEach(r => {
            if (r && r.charKey) charRefCache.set(r.charKey, r);
          });
          resolve(charRefCache);
        };
        req.onerror = () => resolve(charRefCache);
      } catch (_) {
        resolve(charRefCache);
      }
    });
  }

  function getCharRefConfigSync(ch) {
    if (!ch) return makeEmptyCharRefConfig('unknown', null);
    const key = getCharRefKey(ch);
    const cached = charRefCache.get(key);
    if (cached) return cached;
    return makeEmptyCharRefConfig(key, ch);
  }

  async function loadCharRefConfig(ch) {
    const key = getCharRefKey(ch);
    const cached = charRefCache.get(key);
    if (cached) return structuredClone(cached);
    const db = await openGalleryDB();
    if (!db || !db.objectStoreNames.contains(CHAR_REFS_STORE)) {
      return makeEmptyCharRefConfig(key, ch);
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(CHAR_REFS_STORE, 'readonly');
        const req = tx.objectStore(CHAR_REFS_STORE).get(key);
        req.onsuccess = () => {
          const cfg = req.result || makeEmptyCharRefConfig(key, ch);
          charRefCache.set(key, cfg);
          resolve(structuredClone(cfg));
        };
        req.onerror = () => resolve(makeEmptyCharRefConfig(key, ch));
      } catch (_) {
        resolve(makeEmptyCharRefConfig(key, ch));
      }
    });
  }

  async function saveCharRefConfig(cfg) {
    if (!cfg || !cfg.charKey) return false;
    charRefCache.set(cfg.charKey, structuredClone(cfg));
    const db = await openGalleryDB();
    if (!db || !db.objectStoreNames.contains(CHAR_REFS_STORE)) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(CHAR_REFS_STORE, 'readwrite');
        tx.objectStore(CHAR_REFS_STORE).put(cfg);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => {
          addDiag('Références', 'err', 'Impossible de sauvegarder les références (stockage plein ?).');
          resolve(false);
        };
      } catch (e) {
        addDiag('Références', 'err', e?.message || 'Erreur sauvegarde références');
        resolve(false);
      }
    });
  }

  function countCharRefImages(cfg) {
    if (!cfg || !Array.isArray(cfg.sections)) return 0;
    return cfg.sections.reduce((acc, sec) => acc + (Array.isArray(sec.images) ? sec.images.length : 0), 0);
  }

  function getActiveRefImageForSection(sec) {
    if (!sec || !Array.isArray(sec.images) || sec.images.length === 0) return null;
    const found = sec.images.find(im => im.id === sec.activeImageId);
    return found || sec.images[0];
  }

  function findCharacterForm(sheet, requestedName) {
    const forms = Array.isArray(sheet?.forms) ? sheet.forms : [];
    const needle = String(requestedName || '').trim().toLowerCase();
    if (!needle || needle === 'base' || needle === 'default' || needle === 'normal' || needle === 'aucune' || needle === 'none' || needle === 'fiche de base') {
      return null;
    }
    return forms.find(f => String(f?.name || '').trim().toLowerCase() === needle) ||
      forms.find(f => {
        const fn = String(f?.name || '').trim().toLowerCase();
        return fn && (fn.includes(needle) || needle.includes(fn));
      }) || null;
  }

  function resolveSelectedRefForCharacter(sheet, castItem, activeForm = null) {
    if (!sheet) return null;
    if (state.settings.referenceMode === 'tags_only') return null;

    const cfg = getCharRefConfigSync(sheet);
    const sections = Array.isArray(cfg.sections) ? cfg.sections : [];
    const forms = Array.isArray(sheet.forms) ? sheet.forms : [];
    const formIdSet = new Set(forms.map(f => String(f?.id || '')).filter(Boolean));
    const formNameSet = new Set(forms.map(f => String(f?.name || '').trim().toLowerCase()).filter(Boolean));

    const findSectionForForm = (form) => {
      if (!form) return null;
      const fn = String(form.name || '').trim().toLowerCase();
      return sections.find(s => s && s.id === form.id) ||
        sections.find(s => s && fn && String(s.name || '').trim().toLowerCase() === fn) ||
        null;
    };

    // 1. If a specific Version/Transformation is active, strictly obey that version's image toggle
    if (activeForm) {
      if (!activeForm.useRefImage) return null;
      const sec = findSectionForForm(activeForm);
      const img = getActiveRefImageForSection(sec);
      if (!img || !img.dataUrl) return null;
      return {
        charName: sheet.name || '',
        sectionId: sec.id,
        sectionName: activeForm.name || sec.name || 'Version',
        refType: (sec.refType || cfg.refType) === 'character&style' ? 'character&style' : 'character',
        strength: Number.isFinite(Number(sec.strength)) ? Number(sec.strength) : (Number.isFinite(Number(cfg.strength)) ? Number(cfg.strength) : 0.85),
        fidelity: Number.isFinite(Number(sec.fidelity)) ? Number(sec.fidelity) : (Number.isFinite(Number(cfg.fidelity)) ? Number(cfg.fidelity) : 0.85),
        dataUrl: img.dataUrl,
      };
    }

    // 2. Otherwise base sheet: require base ref enabled and avoid leaking transformation-specific images onto base form
    if (!cfg.enabled) return null;
    const allUsable = sections
      .map(sec => ({ sec, img: getActiveRefImageForSection(sec) }))
      .filter(x => x.img && x.img.dataUrl);
    if (allUsable.length === 0) return null;

    const requestedName = String(castItem?.ref_section || '').trim().toLowerCase();
    if (requestedName === 'none' || requestedName === 'aucune' || requestedName === 'text') {
      return null;
    }

    let chosen = null;
    if (requestedName) {
      chosen = allUsable.find(x => String(x.sec.name || '').trim().toLowerCase() === requestedName) ||
        allUsable.find(x => {
          const sn = String(x.sec.name || '').trim().toLowerCase();
          return sn && (sn.includes(requestedName) || requestedName.includes(sn));
        }) || null;
    }

    const baseUsable = allUsable.filter(x => {
      const sn = String(x.sec.name || '').trim().toLowerCase();
      return !formIdSet.has(x.sec.id) && !formNameSet.has(sn);
    });

    if (!chosen && cfg.defaultSectionId && cfg.defaultSectionId !== 'auto') {
      if (cfg.defaultSectionId === 'none') return null;
      chosen = allUsable.find(x => x.sec.id === cfg.defaultSectionId) || null;
    }
    if (!chosen && !requestedName) {
      chosen = baseUsable.find(x => x.sec.id === 'sec_base' || x.sec.id === 'sec_legacy') || baseUsable[0] || null;
    }
    if (!chosen) return null;

    return {
      charName: sheet.name || '',
      sectionId: chosen.sec.id,
      sectionName: chosen.sec.name || 'Référence',
      refType: (chosen.sec.refType || cfg.refType) === 'character&style' ? 'character&style' : 'character',
      strength: Number.isFinite(Number(chosen.sec.strength)) ? Number(chosen.sec.strength) : (Number.isFinite(Number(cfg.strength)) ? Number(cfg.strength) : 0.85),
      fidelity: Number.isFinite(Number(chosen.sec.fidelity)) ? Number(chosen.sec.fidelity) : (Number.isFinite(Number(cfg.fidelity)) ? Number(cfg.fidelity) : 0.85),
      dataUrl: chosen.img.dataUrl,
    };
  }

  async function galleryGetRecord(chatId, mesId) {
    const db = await openGalleryDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).get(makeGalleryKey(chatId, mesId));
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function galleryPutRecord(rec) {
    const db = await openGalleryDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readwrite');
        tx.objectStore(GALLERY_STORE).put(rec);
        tx.oncomplete = () => {
          refreshGalleryStats().catch(() => {});
          resolve(true);
        };
        tx.onerror = () => {
          addDiag('Galerie', 'err', 'Échec sauvegarde image (stockage plein ?).');
          resolve(false);
        };
      } catch (e) {
        addDiag('Galerie', 'err', e?.message || 'Erreur sauvegarde galerie');
        resolve(false);
      }
    });
  }

  async function galleryDeleteRecord(chatId, mesId) {
    const db = await openGalleryDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readwrite');
        tx.objectStore(GALLERY_STORE).delete(makeGalleryKey(chatId, mesId));
        tx.oncomplete = () => {
          refreshGalleryStats().catch(() => {});
          resolve(true);
        };
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function galleryGetAllForChat(chatId) {
    const db = await openGalleryDB();
    if (!db) return [];
    const target = String(chatId);
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const store = tx.objectStore(GALLERY_STORE);
        const source = store.indexNames.contains('chatId') ? store.index('chatId') : store;
        const range = store.indexNames.contains('chatId') && typeof IDBKeyRange !== 'undefined'
          ? IDBKeyRange.only(target)
          : undefined;
        const req = source.openCursor(range);
        const out = [];
        req.onsuccess = (ev) => {
          const cursor = ev.target.result;
          if (!cursor) {
            resolve(out);
            return;
          }
          const r = cursor.value;
          if (r && r.chatId === target && Array.isArray(r.items) && r.items.length > 0) {
            out.push(r);
          }
          cursor.continue();
        };
        req.onerror = () => resolve(out);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function makeDisplayImageDataUrl(dataUrl, maxSize = 720, quality = 0.78) {
    const src = String(dataUrl || '');
    if (!src.startsWith('data:image/')) return src;
    try {
      if (typeof Image !== 'function' || typeof document?.createElement !== 'function') return src;
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load failed'));
        el.src = src;
      });
      const w = img.naturalWidth || img.width || maxSize;
      const h = img.naturalHeight || img.height || maxSize;
      if (!w || !h) return src;
      const scale = Math.min(1, maxSize / Math.max(w, h));
      const tw = Math.max(1, Math.round(w * scale));
      const th = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      if (!canvas || typeof canvas.getContext !== 'function') return src;
      canvas.width = tw;
      canvas.height = th;
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return src;
      ctx2d.drawImage(img, 0, 0, tw, th);
      let compact = '';
      try { compact = canvas.toDataURL('image/webp', quality); } catch (_) {}
      if (!compact || !compact.startsWith('data:image/webp')) {
        compact = canvas.toDataURL('image/jpeg', quality);
      }
      // Libère immédiatement le canvas pour ne pas retenir de pixels en RAM mobile.
      canvas.width = 0;
      canvas.height = 0;
      return (compact && compact.length < src.length * 0.9) ? compact : src;
    } catch (_) {
      return src;
    }
  }

  function isLightweightImagesEnabled() {
    return state.settings?.lightweightImages !== false;
  }

  const thumbBackfillQueue = [];
  const thumbBackfillSeen = new Set();
  let thumbBackfillRunning = false;

  async function processThumbBackfillQueue() {
    if (thumbBackfillRunning) return;
    thumbBackfillRunning = true;
    try {
      while (thumbBackfillQueue.length > 0) {
        const job = thumbBackfillQueue.shift();
        if (!job?.chatId || !job?.mesId || !job?.itemId || !job?.dataUrl) continue;
        const maxSize = job.chatId === BG_CHAT_ID ? 1280 : 720;
        const quality = job.chatId === BG_CHAT_ID ? 0.80 : 0.78;
        const compact = await makeDisplayImageDataUrl(job.dataUrl, maxSize, quality);
        if (compact && compact !== job.dataUrl) {
          try {
            const rec = await galleryGetRecord(job.chatId, job.mesId);
            if (rec && Array.isArray(rec.items)) {
              const target = rec.items.find(it => String(it?.id || it?.meta?.id || '') === String(job.itemId));
              if (target && !target.thumbUrl) {
                target.thumbUrl = compact;
                await galleryPutRecord(rec);
              }
            }
          } catch (_) {}
          try { job.onReady?.(compact); } catch (_) {}
        }
        await new Promise(r => setTimeout(r, 40));
      }
    } finally {
      thumbBackfillRunning = false;
    }
  }

  function queueThumbBackfill(chatId, mesId, item, onReady) {
    if (!isLightweightImagesEnabled()) return;
    if (!item || item.thumbUrl || !item.dataUrl || item.dataUrl.length < 180000) return;
    if (chatId === AVATAR_CHAT_ID) return;
    const itemId = String(item.id || item.meta?.id || '');
    if (!itemId) return;
    const sig = chatId + '|' + mesId + '|' + itemId;
    if (thumbBackfillSeen.has(sig)) return;
    thumbBackfillSeen.add(sig);
    thumbBackfillQueue.push({ chatId, mesId, itemId, dataUrl: item.dataUrl, onReady });
    processThumbBackfillQueue().catch(() => {});
  }

  async function optimizeAllStoredImages(onProgress) {
    const db = await openGalleryDB();
    if (!db) return { totalItems: 0, generated: 0, savedBytes: 0 };
    const keys = await new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const store = tx.objectStore(GALLERY_STORE);
        const req = typeof store.getAllKeys === 'function' ? store.getAllKeys() : store.openCursor();
        if (typeof store.getAllKeys === 'function') {
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        } else {
          const out = [];
          req.onsuccess = (ev) => {
            const c = ev.target.result;
            if (c) { out.push(c.primaryKey); c.continue(); }
            else resolve(out);
          };
          req.onerror = () => resolve(out);
        }
      } catch (_) {
        resolve([]);
      }
    });

    let totalItems = 0;
    let generated = 0;
    let savedBytes = 0;

    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const rec = await new Promise((resolve) => {
        try {
          const tx = db.transaction(GALLERY_STORE, 'readonly');
          const req = tx.objectStore(GALLERY_STORE).get(k);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
      if (!rec || !Array.isArray(rec.items) || rec.chatId === AVATAR_CHAT_ID) continue;
      let changed = false;
      const maxSize = rec.chatId === BG_CHAT_ID ? 1280 : 720;
      const quality = rec.chatId === BG_CHAT_ID ? 0.80 : 0.78;
      for (const it of rec.items) {
        if (!it || !it.dataUrl) continue;
        totalItems++;
        if (it.thumbUrl || it.dataUrl.length < 180000) continue;
        const compact = await makeDisplayImageDataUrl(it.dataUrl, maxSize, quality);
        if (compact && compact !== it.dataUrl && compact.length < it.dataUrl.length) {
          it.thumbUrl = compact;
          savedBytes += Math.round((it.dataUrl.length - compact.length) * 0.75);
          generated++;
          changed = true;
        }
      }
      if (changed) {
        await galleryPutRecord(rec);
      }
      if (typeof onProgress === 'function') {
        try { onProgress({ done: i + 1, total: keys.length, generated, savedBytes }); } catch (_) {}
      }
      await new Promise(r => setTimeout(r, 10));
    }
    return { totalItems, generated, savedBytes };
  }

  async function galleryGetRecordsForMessage(chatId, baseId) {
    const db = await openGalleryDB();
    if (!db) return [];
    const targetChat = String(chatId);
    const targetBase = String(baseId);
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const store = tx.objectStore(GALLERY_STORE);
        const source = store.indexNames.contains('chatId') ? store.index('chatId') : store;
        const range = store.indexNames.contains('chatId') && typeof IDBKeyRange !== 'undefined'
          ? IDBKeyRange.only(targetChat)
          : undefined;
        const req = source.openCursor(range);
        const out = [];
        req.onsuccess = (ev) => {
          const cursor = ev.target.result;
          if (!cursor) {
            resolve(out);
            return;
          }
          const r = cursor.value;
          if (r && r.chatId === targetChat && Array.isArray(r.items) && r.items.length > 0 && parseGalleryMesKey(r.mesId).baseId === targetBase) {
            out.push(r);
          }
          cursor.continue();
        };
        req.onerror = () => resolve(out);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function refreshGalleryStats() {
    const db = await openGalleryDB();
    if (!db) return galleryStats;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).openCursor();
        let messages = 0;
        let images = 0;
        req.onsuccess = (ev) => {
          const cursor = ev.target.result;
          if (!cursor) {
            galleryStats = { messages, images };
            resolve(galleryStats);
            return;
          }
          const r = cursor.value;
          messages++;
          if (r && Array.isArray(r.items)) images += r.items.length;
          cursor.continue();
        };
        req.onerror = () => resolve(galleryStats);
      } catch (_) {
        resolve(galleryStats);
      }
    });
  }

  async function galleryClearAll() {
    const db = await openGalleryDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readwrite');
        tx.objectStore(GALLERY_STORE).clear();
        tx.oncomplete = () => {
          galleryStats = { messages: 0, images: 0 };
          resolve(true);
        };
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function galleryAddImage(chatId, mesId, dataUrl, meta) {
    const cid = String(chatId);
    const mid = String(mesId);
    const existing = await galleryGetRecord(cid, mid);
    const items = existing && Array.isArray(existing.items) ? [...existing.items] : [];
    // Chaque image garde le nom de son personnage, pour la galerie « par bot ».
    if (cid !== '__backgrounds__' && !meta.owner) {
      meta.owner = items.find(x => x.meta?.owner)?.meta.owner || getCurrentBotContext().botName || '';
    }
    if (!meta.anchor) meta.anchor = items.find(x => x.meta?.anchor)?.meta.anchor || '';
    const isSpecialBucketForThumb = cid === BG_CHAT_ID || cid === AVATAR_CHAT_ID;
    let thumbUrl = '';
    if (cid !== AVATAR_CHAT_ID && dataUrl && dataUrl.length >= 180000) {
      const compact = await makeDisplayImageDataUrl(
        dataUrl,
        isSpecialBucketForThumb ? 1280 : 720,
        isSpecialBucketForThumb ? 0.80 : 0.78
      );
      if (compact && compact !== dataUrl) thumbUrl = compact;
    }
    items.push({
      id: meta.id,
      dataUrl,
      ...(thumbUrl ? { thumbUrl } : {}),
      meta,
      createdAt: meta.createdAt || new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    });
    const parsedKey = parseGalleryMesKey(mid);
    const explicitSwipe = Number(meta?.swipeId);
    const resolvedSwipeId = Number.isInteger(explicitSwipe) && explicitSwipe >= 0
      ? explicitSwipe
      : (parsedKey.swipeId !== null ? parsedKey.swipeId : undefined);
    const isSpecialBucket = cid === BG_CHAT_ID || cid === AVATAR_CHAT_ID;
    if (!isSpecialBucket && resolvedSwipeId !== undefined && meta && typeof meta === 'object') {
      meta.swipeId = resolvedSwipeId;
    }
    const rec = {
      key: makeGalleryKey(cid, mid),
      chatId: cid,
      mesId: mid,
      ...(!isSpecialBucket && resolvedSwipeId !== undefined ? { swipeId: resolvedSwipeId } : {}),
      activeIndex: items.length - 1,
      items,
    };
    await galleryPutRecord(rec);
    if (!isSpecialBucket) removePendingInlineError(cid, mid);
    return rec;
  }

  async function gallerySetActiveIndex(chatId, mesId, nextIndex) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items) || rec.items.length === 0) return null;
    rec.activeIndex = Math.max(0, Math.min(rec.items.length - 1, nextIndex));
    await galleryPutRecord(rec);
    return rec;
  }

  async function galleryUpdateItemMeta(chatId, mesId, itemIdOrIndex, nextMeta) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items) || rec.items.length === 0) return null;
    let idx = -1;
    if (typeof itemIdOrIndex === 'string' && itemIdOrIndex) {
      idx = rec.items.findIndex(it => String(it?.id || it?.meta?.id || '') === itemIdOrIndex);
    }
    if (idx < 0 && Number.isInteger(itemIdOrIndex) && itemIdOrIndex >= 0 && itemIdOrIndex < rec.items.length) {
      idx = itemIdOrIndex;
    }
    if (idx < 0) idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
    const curItem = rec.items[idx];
    if (!curItem) return null;
    curItem.meta = nextMeta;
    await galleryPutRecord(rec);
    await galleryGetAllImages().catch(() => {});
    return rec;
  }

  async function galleryDeleteActiveVersion(chatId, mesId) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items) || rec.items.length === 0) return null;
    const idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
    rec.items.splice(idx, 1);
    if (rec.items.length === 0) {
      await galleryDeleteRecord(chatId, mesId);
      return null;
    }
    rec.activeIndex = Math.max(0, Math.min(rec.items.length - 1, idx));
    await galleryPutRecord(rec);
    return rec;
  }

  async function galleryGetAllImages() {
    const db = await openGalleryDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).openCursor();
        const flat = [];
        req.onsuccess = (ev) => {
          const cursor = ev.target.result;
          if (!cursor) {
            flat.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
            galleryItemsCache = flat;
            galleryLoaded = true;
            resolve(flat);
            return;
          }
          const rec = cursor.value;
          if (rec && Array.isArray(rec.items)) {
            rec.items.forEach((item, idx) => {
              if (!item || !item.dataUrl) return;
              const ts = extractTimestampFromMeta(item.meta, item.createdAt);
              flat.push({
                key: rec.key,
                chatId: rec.chatId,
                mesId: rec.mesId,
                itemId: item.id || item.meta?.id || String(idx),
                dataUrl: item.dataUrl,
                thumbUrl: item.thumbUrl || '',
                meta: item.meta || {},
                createdAt: item.meta?.dateLabel || item.createdAt || item.meta?.createdAt || '',
                timestamp: ts,
                versionIndex: idx,
                versionTotal: rec.items.length,
              });
            });
          }
          cursor.continue();
        };
        req.onerror = () => resolve(galleryItemsCache);
      } catch (_) {
        resolve(galleryItemsCache);
      }
    });
  }

  async function galleryDeleteByItem(chatId, mesId, itemId) {
    const rec = await galleryGetRecord(chatId, mesId);
    if (!rec || !Array.isArray(rec.items)) return null;
    const nextItems = rec.items.filter((it, idx) => (it.id || it.meta?.id || String(idx)) !== String(itemId));
    if (String(chatId) === BG_CHAT_ID) {
      try {
        const cache = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}');
        if (cache && typeof cache === 'object') {
          if (cache.chats && typeof cache.chats === 'object') {
            Object.keys(cache.chats).forEach(ck => {
              if (cache.chats[ck]?.id === String(itemId)) delete cache.chats[ck];
            });
          }
          Object.keys(cache).forEach(ck => {
            if (ck !== 'chats' && cache[ck]?.id === String(itemId)) delete cache[ck];
          });
          localStorage.setItem(BG_CACHE_KEY, JSON.stringify(cache));
        }
      } catch (_) {}
      if (lastBgPreview?.id === String(itemId)) {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        clearChatBackgroundCss();
      }
    }
    if (nextItems.length === 0) {
      await galleryDeleteRecord(chatId, mesId);
      const wrap = document.querySelector('#chat .op4-inline-wrap[data-op4-key="' + rec.key + '"]');
      if (wrap) wrap.remove();
      await galleryGetAllImages();
      if (String(chatId) === BG_CHAT_ID) {
        const botCtx = getCurrentBotContext();
        botSavedBgsCache = botCtx.isInChat ? await getBotSavedBackgrounds(botCtx.botKey) : [];
      }
      return null;
    }
    rec.items = nextItems;
    rec.activeIndex = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
    await galleryPutRecord(rec);
    const wrap = document.querySelector('#chat .op4-inline-wrap[data-op4-key="' + rec.key + '"]');
    if (wrap) renderInlineImageCardFromRecord(rec, wrap);
    await galleryGetAllImages();
    if (String(chatId) === BG_CHAT_ID) {
      const botCtx = getCurrentBotContext();
      botSavedBgsCache = botCtx.isInChat ? await getBotSavedBackgrounds(botCtx.botKey) : [];
    }
    return rec;
  }

  function selectRecordsForActiveSwipe(msgRecords, curSwipeId, allowLegacyOnNonZero = true) {
    const exact = msgRecords.filter(rec => {
      const p = parseGalleryMesKey(rec.mesId);
      const recSwipe = Number.isInteger(Number(rec?.swipeId)) && Number(rec.swipeId) >= 0
        ? Number(rec.swipeId)
        : p.swipeId;
      return recSwipe === curSwipeId;
    });
    if (exact.length > 0) return exact;

    const legacy = msgRecords.filter(rec => {
      const p = parseGalleryMesKey(rec.mesId);
      const hasExplicitSwipe = (rec?.swipeId !== undefined && rec?.swipeId !== null && rec?.swipeId !== '') || p.swipeId !== null;
      return !hasExplicitSwipe;
    });
    if (!legacy.length) return [];
    if (curSwipeId === 0 || allowLegacyOnNonZero) return legacy;
    return [];
  }

  function selectErrorsForActiveSwipe(msgErrors, curSwipeId, allowLegacyOnNonZero = true) {
    const exact = msgErrors.filter(err => parseGalleryMesKey(err.mesId).swipeId === curSwipeId);
    if (exact.length > 0) return exact;
    const legacy = msgErrors.filter(err => parseGalleryMesKey(err.mesId).swipeId === null);
    if (!legacy.length) return [];
    if (curSwipeId === 0 || allowLegacyOnNonZero) return legacy;
    return [];
  }

  function restoreRecordsIntoMsgEl(msgEl, chatId, baseId, curSwipeId, chatRecords, chatErrors, opts = {}) {
    if (!msgEl) return { restored: 0, restoredErrs: 0 };
    const mesText = msgEl.querySelector('.mes_text');
    if (!mesText) return { restored: 0, restoredErrs: 0 };

    const activeSwipeKey = makeSwipeMesKey(baseId, curSwipeId);
    const allowLegacyOnNonZero = opts.allowLegacyOnNonZero !== undefined
      ? Boolean(opts.allowLegacyOnNonZero)
      : (!isStGenerating && !inFlightMesIds.has(activeSwipeKey));

    const msgRecords = chatRecords.filter(r => parseGalleryMesKey(r.mesId).baseId === baseId);
    const activeRecords = selectRecordsForActiveSwipe(msgRecords, curSwipeId, allowLegacyOnNonZero)
      .sort((a, b) => String(a.mesId).localeCompare(String(b.mesId), 'fr', { numeric: true }));

    const msgErrors = chatErrors.filter(err => err?.mesId && parseGalleryMesKey(err.mesId).baseId === baseId);
    const activeErrors = selectErrorsForActiveSwipe(msgErrors, curSwipeId, allowLegacyOnNonZero);

    // Retire toute carte / erreur résiduelle appartenant à un autre swipe de ce message.
    const allowedKeys = new Set(activeRecords.map(r => r.key));
    mesText.querySelectorAll('.op4-inline-wrap').forEach(el => {
      const k = el.getAttribute('data-op4-key') || el.dataset?.op4Key || '';
      if (k && !allowedKeys.has(k)) el.remove();
    });
    const allowedErrIds = new Set(activeErrors.map(e => String(e.mesId)));
    mesText.querySelectorAll('.op4-inline-error').forEach(el => {
      const m = el.getAttribute('data-op4-mesid') || el.dataset?.op4Mesid || '';
      if (m && !allowedErrIds.has(m)) el.remove();
    });

    let restored = 0;
    for (const rec of activeRecords) {
      const { scene } = parseGalleryMesKey(rec.mesId);
      const hasPendingErrForRec = activeErrors.some(e => e.mesId === rec.mesId || e.mesId === baseId);
      if (!hasPendingErrForRec) {
        clearMessageInlineErrors(mesText);
      }
      const existingCard = mesText.querySelector('.op4-inline-wrap[data-op4-key="' + rec.key + '"]');
      if (existingCard) continue;

      const broken = mesText.querySelector('img[data-iig-instruction], img[src="[IMG:GEN]"]');
      if (scene) {
        broken?.remove();
        const holder = document.createElement('div');
        const active = rec.items[rec.activeIndex || 0] || rec.items[0];
        const total = activeRecords.filter(r => parseGalleryMesKey(r.mesId).scene !== '').length;
        placeSceneNode(mesText, holder, active?.meta?.anchor, Number(scene) - 1, total);
        renderInlineImageCardFromRecord(rec, holder);
      } else if (broken) {
        renderInlineImageCardFromRecord(rec, broken);
      } else {
        const holder = document.createElement('div');
        mesText.appendChild(holder);
        renderInlineImageCardFromRecord(rec, holder);
      }
      restored++;
    }

    let restoredErrs = 0;
    for (const err of activeErrors) {
      if (!err?.mesId || inFlightMesIds.has(err.mesId)) continue;
      if (mesText.querySelector('.op4-inline-error[data-op4-mesid="' + err.mesId + '"]')) continue;
      const errBox = createInlineErrorCard(err.message, {
        msgEl,
        mesKey: err.mesId,
        chatId: err.chatId || chatId,
        kind: err.kind || 'scene',
        retryLabel: err.retryLabel || '',
        rawMesText: err.rawMesText || '',
        persist: false,
      });
      mesText.appendChild(errBox);
      restoredErrs++;
    }
    return { restored, restoredErrs };
  }

  async function restoreImagesForMessage(mesId) {
    const baseId = parseGalleryMesKey(mesId).baseId;
    if (!baseId) return 0;
    const msgEl = document.querySelector('#chat .mes[mesid="' + baseId + '"]');
    if (!msgEl) return 0;
    const chatId = getCurrentChatId();
    const records = await galleryGetRecordsForMessage(chatId, baseId);
    const pendingErrors = getPendingInlineErrorsForChat(chatId);
    const curSwipeId = getMessageSwipeId(baseId);
    const { restored, restoredErrs } = restoreRecordsIntoMsgEl(msgEl, chatId, baseId, curSwipeId, records, pendingErrors);
    return restored + restoredErrs;
  }

  const swipeRestoreTimers = new Map();
  function scheduleRestoreForMessage(mesId) {
    const baseId = parseGalleryMesKey(mesId).baseId;
    if (!baseId) return;
    const prev = swipeRestoreTimers.get(baseId);
    if (Array.isArray(prev)) prev.forEach(t => clearTimeout(t));
    restoreImagesForMessage(baseId).catch(() => {});
    const t1 = setTimeout(() => restoreImagesForMessage(baseId).catch(() => {}), 120);
    const t2 = setTimeout(() => restoreImagesForMessage(baseId).catch(() => {}), 380);
    swipeRestoreTimers.set(baseId, [t1, t2]);
  }

  async function restoreImagesForVisibleChat() {
    const chatId = getCurrentChatId();
    const records = await galleryGetAllForChat(chatId);
    const pendingErrors = getPendingInlineErrorsForChat(chatId);
    if (!records.length && !pendingErrors.length) return 0;

    const baseIds = new Set();
    records.forEach(r => {
      const b = parseGalleryMesKey(r.mesId).baseId;
      if (b) baseIds.add(b);
    });
    pendingErrors.forEach(e => {
      const b = parseGalleryMesKey(e?.mesId).baseId;
      if (b) baseIds.add(b);
    });

    let restored = 0;
    let restoredErrs = 0;
    const orderedIds = Array.from(baseIds).sort((a, b) => String(a).localeCompare(String(b), 'fr', { numeric: true }));
    for (const baseId of orderedIds) {
      const msgEl = document.querySelector('#chat .mes[mesid="' + baseId + '"]');
      if (!msgEl) continue;
      const curSwipeId = getMessageSwipeId(baseId);
      const res = restoreRecordsIntoMsgEl(msgEl, chatId, baseId, curSwipeId, records, pendingErrors);
      restored += res.restored;
      restoredErrs += res.restoredErrs;
    }

    if (restored > 0) addDiag('Galerie', 'ok', restored + ' image(s) restaurée(s) dans le chat.');
    if (restoredErrs > 0) addDiag('Scène', 'info', restoredErrs + ' erreur(s) restaurée(s) dans le chat.');
    return restored;
  }

  function startPanelBusy(phase) {
    isBusy = true;
    busyPhase = phase || 'En cours…';
    busyStartedAt = Date.now();
    clearInterval(busyTimerHandle);
    busyTimerHandle = setInterval(() => {
      const el = document.getElementById('op4_busy_timer');
      if (el) el.textContent = ((Date.now() - busyStartedAt) / 1000).toFixed(1) + 's';
      const ph = document.getElementById('op4_busy_phase');
      if (ph) ph.textContent = busyPhase;
    }, 100);
    renderPanel();
  }

  function setPanelBusyPhase(phase) {
    busyPhase = phase;
    const ph = document.getElementById('op4_busy_phase');
    if (ph) ph.textContent = phase;
  }

  function stopPanelBusy() {
    isBusy = false;
    busyPhase = '';
    clearInterval(busyTimerHandle);
    busyTimerHandle = null;
  }

  function createLoadingCard(initialPhase, subText) {
    const started = Date.now();
    const el = document.createElement('div');
    el.className = 'op4-inline-loading';
    el.innerHTML =
      '<div class="op4-loader-top">' +
      '<div class="op4-loader-label"><span class="op4-loader-dot"></span><span class="op4-loader-text">' + esc(initialPhase || 'Préparation…') + '</span></div>' +
      '<span class="op4-loader-timer">0.0s</span>' +
      '</div>' +
      '<div class="op4-loader-sub">' + esc(subText || 'Ton illustration arrive…') + '</div>';

    const textEl = el.querySelector('.op4-loader-text');
    const subEl = el.querySelector('.op4-loader-sub');
    const timerEl = el.querySelector('.op4-loader-timer');

    const iv = setInterval(() => {
      if (!el.isConnected) {
        clearInterval(iv);
        return;
      }
      if (timerEl) timerEl.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
    }, 100);

    return {
      el,
      setPhase(phase, sub) {
        if (textEl) textEl.textContent = phase;
        if (sub !== undefined && subEl) subEl.textContent = sub;
      },
      stop() {
        clearInterval(iv);
      },
    };
  }

  function normalizeAvatarSrc(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^(https?:|data:|\/)/i.test(s)) return s;
    if (/^User Avatars\//i.test(s)) return '/' + s;
    return '/User Avatars/' + encodeURIComponent(s);
  }

  function isBotCharAvatarUrl(url) {
    return /\/characters\//i.test(String(url || ''));
  }

  function isUserAvatarUrl(url) {
    return /\/User%20Avatars\/|\/User Avatars\//i.test(String(url || ''));
  }

  function getAvatarBustKey(kind, filename) {
    const clean = String(filename || '').trim();
    if (!clean) return '';
    return (kind === 'bot' ? 'bot:' : 'persona:') + clean;
  }

  function appendAvatarCacheBust(url, kind, filename) {
    const base = String(url || '').trim();
    if (!base) return '';
    const key = getAvatarBustKey(kind, filename);
    const ts = Number(key ? state?.avatarCacheBusters?.[key] : 0) || 0;
    if (!ts) return base;
    const stripped = base.replace(/([?&])t=\d+(&|$)/g, (m, p1, p2) => (p1 === '?' && p2 === '&' ? '?' : (p2 === '&' ? p1 : '')));
    const sep = stripped.includes('?') ? '&' : '?';
    return stripped + sep + 't=' + ts;
  }

  function markAvatarUpdated(kind, filename, ts = Date.now()) {
    const clean = String(filename || '').trim();
    if (!clean) return;
    if (!state.avatarCacheBusters || typeof state.avatarCacheBusters !== 'object') {
      state.avatarCacheBusters = {};
    }
    state.avatarCacheBusters[getAvatarBustKey(kind, clean)] = ts;
    // Update cached profile thumbnail immediately if present in savedProfiles or active characters
    const freshUrl = kind === 'bot'
      ? appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(clean), 'bot', clean)
      : appendAvatarCacheBust('/thumbnail?type=persona&file=' + encodeURIComponent(clean), 'persona', clean);
    const encoded = encodeURIComponent(clean);
    const matchesAvatarUrl = (u) => {
      const s = String(u || '');
      return Boolean(s && (s.includes(encoded) || s.includes(clean)));
    };
    const targetKey = kind === 'bot' ? ('bot::' + slugKey(clean)) : ('user::av_' + slugKey(clean));
    const activeBotFile = kind === 'bot' ? getActiveBotAvatarFile() : '';
    state.characters.forEach(c => {
      if (!c) return;
      const roleOk = (kind === 'bot' && c.role === 'bot') || (kind === 'persona' && c.role === 'user');
      if (roleOk && (c.profileKey === targetKey || matchesAvatarUrl(c.avatarUrl) || (activeBotFile && activeBotFile === clean))) {
        c.avatarUrl = freshUrl;
      }
    });
    if (state.savedProfiles && typeof state.savedProfiles === 'object') {
      if (state.savedProfiles[targetKey]) {
        state.savedProfiles[targetKey].avatarUrl = freshUrl;
      }
      Object.values(state.savedProfiles).forEach(p => {
        if (!p) return;
        const roleOk = (kind === 'bot' && p.role === 'bot') || (kind === 'persona' && p.role === 'user');
        if (roleOk && (p.profileKey === targetKey || matchesAvatarUrl(p.avatarUrl))) {
          p.avatarUrl = freshUrl;
        }
      });
    }
    saveState();
  }

  function resolvePersonaAvatarUrl(ctx) {
    if (stPersonas?.user_avatar) {
      return appendAvatarCacheBust(
        '/thumbnail?type=persona&file=' + encodeURIComponent(stPersonas.user_avatar),
        'persona',
        stPersonas.user_avatar
      );
    }
    // 1. SillyTavern explicit persona avatar filename (most reliable — never points to a bot!)
    const candidates = [
      ctx?.powerUserSettings?.persona_selected,
      ctx?.user_avatar,
      globalThis.user_avatar,
    ];
    for (const c of candidates) {
      if (c && String(c).trim()) {
        const url = normalizeAvatarSrc(c);
        if (url && !isBotCharAvatarUrl(url) && !/ai4\.png|default/i.test(url)) {
          return appendAvatarCacheBust(url, 'persona', String(c).trim());
        }
      }
    }
    // 2. Selected thumbnail strictly inside Persona Management panel (NEVER #avatar_load_preview which is the BOT!)
    const domSelected = document.querySelector('#user_avatar_block .avatar.selected img, .persona_management_current_avatar img');
    if (domSelected) {
      const src = domSelected.getAttribute('src') || domSelected.src || '';
      if (src && !isBotCharAvatarUrl(src) && !/ai4\.png|default/i.test(src)) return src;
    }
    // 3. Last user message avatar in active chat (strictly non-bot URL)
    const userMsgImgs = document.querySelectorAll('#chat .mes[is_user="true"] .avatar img');
    for (let i = userMsgImgs.length - 1; i >= 0; i--) {
      const src = userMsgImgs[i].getAttribute('src') || userMsgImgs[i].src || '';
      if (src && !isBotCharAvatarUrl(src) && !/ai4\.png/i.test(src)) return src;
    }
    return '';
  }

  function resolveBotAvatarUrl(ctx, card) {
    if (card?.avatar) {
      const url = appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(card.avatar), 'bot', card.avatar);
      if (!isUserAvatarUrl(url)) return url;
    }
    const botMsgImgs = document.querySelectorAll('#chat .mes[is_user="false"] .avatar img');
    for (let i = botMsgImgs.length - 1; i >= 0; i--) {
      const src = botMsgImgs[i].getAttribute('src') || botMsgImgs[i].src || '';
      if (src && !isUserAvatarUrl(src) && !/ai4\.png/i.test(src)) return src;
    }
    return '';
  }

  function getBotAvatarFallbackUrl(primaryUrl, avatarFile = '') {
    const src = String(primaryUrl || '').trim();
    const cleanFile = String(avatarFile || '').trim();
    if (cleanFile) {
      const thumb = appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(cleanFile), 'bot', cleanFile);
      const raw = appendAvatarCacheBust('/characters/' + encodeURIComponent(cleanFile), 'bot', cleanFile);
      if (src.includes('/thumbnail?type=avatar')) return raw;
      if (src.includes('/characters/')) return thumb;
      return thumb;
    }
    const mThumb = src.match(/\/thumbnail\?type=avatar&file=([^&]+)/i);
    if (mThumb) {
      const decoded = decodeURIComponent(mThumb[1]);
      return appendAvatarCacheBust('/characters/' + encodeURIComponent(decoded), 'bot', decoded);
    }
    const mRaw = src.match(/\/characters\/([^?&#]+)/i);
    if (mRaw) {
      const decoded = decodeURIComponent(mRaw[1]);
      return appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(decoded), 'bot', decoded);
    }
    return '';
  }

  function splitTags(text) {
    return String(text || '').split(',').map(t => t.trim()).filter(Boolean);
  }

  function dedupeTags(list) {
    const seen = new Set();
    return list.filter(item => {
      const k = String(item || '').toLowerCase().trim();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function spacedX(count) {
    if (count <= 1) return [0.5];
    if (count === 2) return [0.32, 0.68];
    if (count === 3) return [0.22, 0.5, 0.78];
    const step = 0.72 / (count - 1);
    return Array.from({ length: count }, (_, i) => Number((0.14 + step * i).toFixed(2)));
  }

  function getCtx() {
    try {
      return globalThis.SillyTavern?.getContext?.() || null;
    } catch (_) {
      return null;
    }
  }

  function loadPromptMap() {
    try {
      return JSON.parse(localStorage.getItem(PROMPT_STORE_KEY) || '{}') || {};
    } catch (_) {
      return {};
    }
  }

  function savePromptRecord(id, meta) {
    promptHistory[id] = meta;
    const keys = Object.keys(promptHistory);
    if (keys.length > 60) {
      keys.slice(0, keys.length - 60).forEach(k => delete promptHistory[k]);
    }
    try {
      localStorage.setItem(PROMPT_STORE_KEY, JSON.stringify(promptHistory));
    } catch (_) {}
  }

  function defaultState() {
    const s = DEFAULT_SEED.settings || {};
    return {
      enabled: true,
      autoIllustrate: false,
      novelToken: '',
      novelEndpoint: 'https://image.novelai.net',
      proxyProtocol: s.proxyProtocol || 'auto',
      proxyUrl: '',
      proxyKey: '',
      proxyModel: '',
      settings: {
        model: s.model || 'nai-diffusion-4-5-full',
        steps: s.steps ?? 28,
        promptGuidance: s.promptGuidance ?? 5,
        guidanceRescale: s.guidanceRescale ?? 0,
        ucPreset: s.ucPreset ?? 0,
        sampler: s.sampler || 'k_euler_ancestral',
        noiseSchedule: s.noiseSchedule || 'karras',
        defaultRatio: s.defaultRatio || 'auto',
        ratioAutoMigrated: true,
        positivePrefix: s.positivePrefix || '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
        negativePrompt: s.negativePrompt || 'worst quality, bad quality, very displeasing, lowres, bad anatomy, bad proportions, bad face, bad hands, deformed, extra digits, missing fingers, fused limbs, blurry, bad eyes, messy eyes, asymmetrical eyes, cross-eyed, poorly drawn eyes, blurry eyes',
        lockStyleIgnoreLlm: s.lockStyleIgnoreLlm !== false,
        stripMuddyPainterlyTags: s.stripMuddyPainterlyTags !== false,
        deduplicateLighting: s.deduplicateLighting !== false,
        referenceMode: s.referenceMode || 'tags_only',
        autoDetectNpc: s.autoDetectNpc !== false,
        autoBackgroundEnabled: s.autoBackgroundEnabled !== false,
        backgroundRatio: s.backgroundRatio || '16:9',
        backgroundKeepMainArtist: s.backgroundKeepMainArtist !== false,
        backgroundArtistPrefix: s.backgroundArtistPrefix || s.positivePrefix || '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
        backgroundStyleSuffix: s.backgroundStyleSuffix || 'no humans, scenery, detailed background',
        backgroundNegativeExtra: s.backgroundNegativeExtra || '1girl, 1boy, people, character, silhouette, crowd, text, watermark',
        avatarRatio: s.avatarRatio || '3:4',
        avatarUseAutoPrefix: s.avatarUseAutoPrefix !== false,
        avatarKeepMainArtist: s.avatarKeepMainArtist !== false,
        avatarArtistPrefix: s.avatarArtistPrefix || s.positivePrefix || '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
        avatarProfilePrefix: s.avatarProfilePrefix || 'solo, upper body, waist up, portrait, centered, looking at viewer, detailed face, detailed eyes',
        avatarProfileNegative: s.avatarProfileNegative || 'full body, lower body, legs, feet, shoes, wide shot, distant view, multiple people, 2boys, 2girls, cropped head, out of frame head, text, watermark',
        fanficBgMode: 'last',
        fanficAutoCreateSheets: true,
        lightweightImages: true,
        alwaysSendDefaultOffMigrated: true,
        customPromptRules: s.customPromptRules || '',
        customPromptRulesUserEdited: false,
        previousPromptRules: '',
        previousPromptRulesAt: '',
        promptRulesHistory: [],
      },
      characters: structuredClone(DEFAULT_SEED.characters || []),
      backgrounds: structuredClone(DEFAULT_SEED.backgrounds || []),
      savedProfiles: {},
      avatarCacheBusters: {},
      chatLabels: {},
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const savedSettings = parsed.settings || {};
      const mergedSettings = { ...base.settings, ...savedSettings };
      if (!Array.isArray(mergedSettings.promptRulesHistory)) {
        mergedSettings.promptRulesHistory = [];
      }
      if (!savedSettings.ratioAutoMigrated) {
        if (!savedSettings.defaultRatio || savedSettings.defaultRatio === '2:3') {
          mergedSettings.defaultRatio = 'auto';
        }
        mergedSettings.ratioAutoMigrated = true;
      }
      const curRules = String(mergedSettings.customPromptRules || '');
      const isOldStockRules = !savedSettings.customPromptRulesUserEdited && (
        !curRules.trim() || (
          (curRules.startsWith('Follow these universal rules when generating NovelAI') || curRules.includes("BL (Boys' Love / yaoi) manhwa")) &&
          !curRules.includes('NATURAL, PROPORTIONAL EXPRESSIONS')
        )
      );
      if (base.settings.customPromptRules && isOldStockRules) {
        if (curRules.trim() && curRules !== base.settings.customPromptRules) {
          mergedSettings.previousPromptRules = curRules;
          mergedSettings.previousPromptRulesAt = formatFrDateTime(Date.now());
        }
        mergedSettings.customPromptRules = base.settings.customPromptRules;
      }
      const chars = Array.isArray(parsed.characters) ? parsed.characters : base.characters;
      const profiles = (parsed.savedProfiles && typeof parsed.savedProfiles === 'object') ? parsed.savedProfiles : {};
      // Migration unique : les anciennes versions forçaient alwaysSend: true sur persona/bot.
      if (!savedSettings.alwaysSendDefaultOffMigrated) {
        chars.forEach(c => {
          if (c && (c.role === 'user' || c.role === 'bot')) c.alwaysSend = false;
        });
        Object.values(profiles).forEach(p => {
          if (p && (p.role === 'user' || p.role === 'bot')) p.alwaysSend = false;
        });
        mergedSettings.alwaysSendDefaultOffMigrated = true;
      }
      return {
        ...base,
        ...parsed,
        settings: mergedSettings,
        characters: chars,
        backgrounds: Array.isArray(parsed.backgrounds) ? parsed.backgrounds : base.backgrounds,
        savedProfiles: profiles,
        avatarCacheBusters: (parsed.avatarCacheBusters && typeof parsed.avatarCacheBusters === 'object') ? parsed.avatarCacheBusters : {},
        chatLabels: (parsed.chatLabels && typeof parsed.chatLabels === 'object') ? parsed.chatLabels : {},
      };
    } catch (_) {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function setStatus(kind, text) {
    uiStatus = text ? { kind, text } : null;
    renderPanel();
  }

  // -------------------------------------------------------------------------
  // 1. AUTO-DETECTION DU BOT ET DE MON PERSONA ACTIFS DANS SILLYTAVERN
  // -------------------------------------------------------------------------
  function stripRawOutfitClauses(text) {
    return String(text || '')
      .replace(/(?:;\s*)?\b(?:outfit|clothing|clothes|attire|tenue|vêtements)\s*:\s*[^\]\n]+/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function extractShortVisualHint(rawText) {
    const text = stripRawOutfitClauses(String(rawText || '').replace(/\s+/g, ' '));
    if (!text) return '';
    if (text.length <= 360) return text;
    const cut = text.slice(0, 360);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 200 ? cut.slice(0, lastSpace) : cut).trim();
  }

  function getActivePersonaDescription(ctx = getCtx(), personaId = '') {
    if (!ctx) return '';
    const pid = String(personaId || getCurrentPersonaId() || '').trim();
    const map = ctx.powerUserSettings?.persona_descriptions;
    if (pid && map && Object.prototype.hasOwnProperty.call(map, pid)) {
      // Ne JAMAIS retomber sur le textarea DOM #persona_description quand SillyTavern
      // a déjà une entrée (même vide) pour ce persona, sinon l'ancien OC fuit dedans !
      return String(map[pid]?.description ?? '').trim();
    }
    return String(
      ctx.powerUserSettings?.persona_description ||
      document.getElementById('persona_description')?.value ||
      ''
    ).trim();
  }

  function getLiveSillyTavernSourceDesc(role) {
    const ctx = getCtx();
    if (!ctx) return '';
    if (role === 'user') {
      return getActivePersonaDescription(ctx, getCurrentPersonaId());
    }
    if (role === 'bot') {
      const charIndex = Number(ctx.characterId);
      const card = Number.isInteger(charIndex) && ctx.characters?.[charIndex] ? ctx.characters[charIndex] : null;
      return [card?.description, card?.personality].filter(Boolean).join('\n\n').trim();
    }
    return '';
  }

  // Le mode fanfiction se règle bot par bot.
  function isFanficMode() {
    const bot = getCurrentBotContext();
    return Boolean(bot.isInChat && state.fanficBots?.[bot.botKey]);
  }

  function shortChatLabel(chatId) {
    const id = String(chatId || '').trim();
    if (!id) return 'Histoire sans nom';
    const custom = state.chatLabels?.[id];
    if (custom && String(custom).trim()) return String(custom).trim();
    // Format SillyTavern typique : "Bot - 2026-12-30@20h36m43s380ms"
    const m = id.match(/(\d{4})-(\d{2})-(\d{2})@(\d{2})h(\d{2})m/);
    if (m) return m[3] + '/' + m[2] + ' · ' + m[4] + 'h' + m[5];
    return id.length > 28 ? id.slice(0, 27) + '…' : id;
  }

  function isNpcInChat(ch, chatId) {
    if (!ch || ch.role !== 'npc' || !chatId) return false;
    return Array.isArray(ch.chatIds) && ch.chatIds.includes(chatId);
  }

  function isLegacyUnassignedNpc(ch, botKey) {
    if (!ch || ch.role !== 'npc' || Array.isArray(ch.chatIds)) return false;
    return !botKey || !ch.botKey || ch.botKey === botKey;
  }

  function attachNpcToChat(npcId, chatId) {
    const cid = String(chatId || getCurrentChatId() || '').trim();
    if (!npcId || !cid) return false;
    const ch = state.characters.find(c => c && c.role === 'npc' && c.id === npcId);
    if (!ch) return false;
    const bot = getCurrentBotContext();
    if (bot.isInChat && !ch.botKey) ch.botKey = bot.botKey;
    const list = Array.isArray(ch.chatIds) ? ch.chatIds.filter(Boolean) : [];
    if (!list.includes(cid)) list.push(cid);
    ch.chatIds = list;
    saveState();
    return true;
  }

  function detachNpcFromChat(npcId, chatId) {
    const cid = String(chatId || getCurrentChatId() || '').trim();
    if (!npcId || !cid) return false;
    const ch = state.characters.find(c => c && c.role === 'npc' && c.id === npcId);
    if (!ch) return false;
    const list = Array.isArray(ch.chatIds) ? ch.chatIds.filter(x => x && x !== cid) : [];
    ch.chatIds = list;
    saveState();
    return true;
  }

  function getLibraryNpcsForImport(curBot, curChatId) {
    const botKey = curBot?.isInChat ? curBot.botKey : '';
    return (Array.isArray(state.characters) ? state.characters : [])
      .filter(c => c && c.role === 'npc' && !isNpcInChat(c, curChatId))
      .sort((a, b) => {
        const aScore = isLegacyUnassignedNpc(a, botKey) ? 0 : (botKey && a.botKey === botKey ? 1 : 2);
        const bScore = isLegacyUnassignedNpc(b, botKey) ? 0 : (botKey && b.botKey === botKey ? 1 : 2);
        if (aScore !== bScore) return aScore - bScore;
        return String(a.name || '').localeCompare(String(b.name || ''), 'fr');
      });
  }

  // Création automatique de fiches NPC (en mode fanfiction ET en RP normal si l'option est active).
  function addAutoNpcSheets(list) {
    const bot = getCurrentBotContext();
    const curChatId = getCurrentChatId();
    const fanfic = isFanficMode();
    if (!Array.isArray(list) || !list.length) return 0;
    if (fanfic && state.settings.fanficAutoCreateSheets === false) return 0;
    if (!fanfic && state.settings.autoDetectNpc === false) return 0;
    const text = v => String(v || '').trim();
    const blockedNames = new Set();
    if (!fanfic) {
      state.characters
        .filter(c => c && (c.role === 'user' || c.role === 'bot'))
        .forEach(c => {
          if (c.name) blockedNames.add(c.name.toLowerCase().trim());
          splitTags(c.aliases).forEach(a => blockedNames.add(a.toLowerCase().trim()));
        });
      const ctx = getCtx();
      if (ctx?.name1) blockedNames.add(String(ctx.name1).toLowerCase().trim());
      if (ctx?.name2) blockedNames.add(String(ctx.name2).toLowerCase().trim());
    }
    const createdNames = [];
    for (const item of list.slice(0, 6)) {
      const name = text(item?.name);
      if (!name) continue;
      if (!fanfic && blockedNames.has(name.toLowerCase())) continue;
      if (findCharacterByName(name)) continue;
      const origin = ['known_anime_game', 'live_action'].includes(item.origin) ? item.origin : 'oc';
      state.characters.push({
        id: 'npc-' + Date.now() + '-' + createdNames.length,
        role: 'npc',
        botKey: bot.botKey,
        chatIds: curChatId ? [curChatId] : [],
        name,
        aliases: text(item.aliases) || name,
        origin,
        series: text(item.series),
        canonicalTag: origin === 'known_anime_game' ? text(item.canonicalTag) : '',
        genderTag: text(item.genderTag) || '1boy',
        appearanceTags: text(item.appearanceTags),
        defaultHairstyle: text(item.hairstyle),
        outfitTags: text(item.outfitTags),
        extraNegatives: '',
        hairColorGroup: '',
        skinColorTag: '',
        customX: null,
        preciseRefEnabled: false,
        preciseRefStrength: 0.85,
        preciseRefFidelity: 0.85,
        preciseRefDataUrl: '',
        alwaysSend: false,
        sourceDesc: '',
        forms: [],
        nsfwTags: '',
        nsfwNegatives: '',
      });
      createdNames.push(name);
    }
    if (createdNames.length) {
      saveState();
      renderPanel();
      const scope = fanfic ? 'Fanfiction' : 'NPC';
      addDiag(scope, 'ok', createdNames.length + ' fiche(s) créée(s) : ' + createdNames.join(', '));
      if (!fanfic && globalThis.toastr) {
        globalThis.toastr.info('Fiche NPC créée : ' + createdNames.join(', '), 'Opus Pro');
      }
    }
    return createdNames.length;
  }

  function addFanficSheets(list) {
    return addAutoNpcSheets(list);
  }

  function getActiveCharactersForCurrentBot() {
    const curBot = getCurrentBotContext();
    const fanfic = isFanficMode();
    const curChatId = getCurrentChatId();
    return state.characters.filter(c => {
      if (fanfic && c.role !== 'npc') return false;
      if (c.role !== 'npc') return true;
      if (!curBot.isInChat) return true;
      if (fanfic) {
        return Array.isArray(c.chatIds) && c.chatIds.includes(curChatId);
      }
      return c.botKey === curBot.botKey || (Array.isArray(c.chatIds) && c.chatIds.includes(curChatId));
    });
  }

  function ensureSavedProfilesMap() {
    if (!state.savedProfiles || typeof state.savedProfiles !== 'object') {
      state.savedProfiles = {};
    }
    return state.savedProfiles;
  }

  function isPlaceholderProfileKey(key, ch) {
    if (!key) return true;
    if ((key === 'user::mon_persona' || key === 'user::user' || key === 'bot::bot_actif') && !ch?.userEdited) return true;
    return false;
  }

  function saveProfileSnapshot(profileKey, ch) {
    if (!ch || (ch.role !== 'user' && ch.role !== 'bot')) return;
    if (isPlaceholderProfileKey(profileKey, ch)) return;
    const map = ensureSavedProfilesMap();
    map[profileKey] = {
      profileKey,
      role: ch.role,
      name: ch.name || '',
      aliases: typeof ch.aliases === 'string' ? ch.aliases : '',
      origin: ch.origin || 'oc',
      series: ch.series || '',
      canonicalTag: ch.canonicalTag || '',
      genderTag: ch.genderTag || (ch.role === 'user' ? '1girl' : '1boy'),
      appearanceTags: ch.appearanceTags || '',
      defaultHairstyle: ch.defaultHairstyle || '',
      outfitTags: ch.outfitTags || '',
      extraNegatives: ch.extraNegatives || '',
      hairColorGroup: ch.hairColorGroup || '',
      skinColorTag: ch.skinColorTag || '',
      customX: ch.customX ?? null,
      alwaysSend: Boolean(ch.alwaysSend),
      avatarUrl: ch.avatarUrl || '',
      sourceDesc: ch.sourceDesc || '',
      userEdited: Boolean(ch.userEdited),
      userEditedSourceDesc: Boolean(ch.userEditedSourceDesc),
      forms: Array.isArray(ch.forms) ? structuredClone(ch.forms) : [],
      nsfwTags: ch.nsfwTags || '',
      nsfwNegatives: ch.nsfwNegatives || '',
      preciseRefEnabled: Boolean(ch.preciseRefEnabled),
      preciseRefStrength: Number(ch.preciseRefStrength ?? 0.85),
      preciseRefFidelity: Number(ch.preciseRefFidelity ?? 0.85),
      preciseRefType: ch.preciseRefType === 'character&style' ? 'character&style' : 'character',
    };
  }

  function syncBotAndPersona(forceOverwriteDesc = false) {
    const ctx = getCtx();
    if (!ctx) return { changed: false, botName: '', personaName: '' };

    let changed = false;
    const profiles = ensureSavedProfilesMap();

    // Detect active User Persona
    const personaName = String(ctx.name1 || 'User').trim();
    const activePersonaId = getCurrentPersonaId();
    const personaDesc = getActivePersonaDescription(ctx, activePersonaId);
    const personaAvatarUrl = resolvePersonaAvatarUrl(ctx);
    const nextUserKey = personaProfileKey(personaName);

    if (personasTried && adoptOldPersonaSheet(personaName, nextUserKey)) changed = true;

    let userChar = state.characters.find(c => c.role === 'user');
    if (!personasTried && userChar) {
      // Module pas encore chargé : on ne devine pas quelle persona est active.
    } else if (!userChar) {
      const savedUser = profiles[nextUserKey];
      userChar = savedUser ? {
        ...structuredClone(savedUser),
        id: 'user-auto',
        role: 'user',
        profileKey: nextUserKey,
        alwaysSend: Boolean(savedUser.alwaysSend),
        avatarUrl: personaAvatarUrl || savedUser.avatarUrl || '',
        sourceDesc: savedUser.sourceDesc || personaDesc,
      } : {
        id: 'user-auto',
        role: 'user',
        profileKey: nextUserKey,
        name: personaName,
        aliases: personaName,
        origin: 'oc',
        series: '',
        canonicalTag: '',
        genderTag: '1girl',
        appearanceTags: extractShortVisualHint(personaDesc),
        defaultHairstyle: '',
        outfitTags: '',
        extraNegatives: '',
        hairColorGroup: '',
        skinColorTag: '',
        customX: null,
        preciseRefEnabled: false,
        preciseRefStrength: 0.85,
        preciseRefFidelity: 0.85,
        preciseRefDataUrl: '',
        alwaysSend: false,
        avatarUrl: personaAvatarUrl,
        sourceDesc: personaDesc,
        forms: [],
        nsfwTags: '',
        nsfwNegatives: '',
      };
      state.characters.unshift(userChar);
      saveProfileSnapshot(nextUserKey, userChar);
      changed = true;
    } else {
      const oldUserKey = userChar.profileKey || ('user::' + slugKey(userChar.name || 'user'));
      const samePersonaName = userChar.name.toLowerCase().trim() === personaName.toLowerCase().trim();
      const switchedPersona = Boolean(
        personaName &&
        (personaName !== 'User' || listPersonas().some(p => p.name === personaName)) &&
        ((userChar.profileKey && userChar.profileKey !== nextUserKey) || !samePersonaName)
      );

      if (switchedPersona) {
        saveProfileSnapshot(oldUserKey, userChar);
        const savedTarget = profiles[nextUserKey];
        if (savedTarget) {
          Object.assign(userChar, structuredClone(savedTarget), {
            id: userChar.id || 'user-auto',
            role: 'user',
            profileKey: nextUserKey,
            name: personaName,
            alwaysSend: Boolean(savedTarget.alwaysSend),
            avatarUrl: personaAvatarUrl || savedTarget.avatarUrl || '',
          });
          if (!userChar.sourceDesc && personaDesc) {
            userChar.sourceDesc = personaDesc;
            if (!userChar.appearanceTags) userChar.appearanceTags = extractShortVisualHint(personaDesc);
          }
        } else {
          Object.assign(userChar, {
            id: userChar.id || 'user-auto',
            role: 'user',
            profileKey: nextUserKey,
            name: personaName,
            aliases: personaName,
            origin: 'oc',
            series: '',
            canonicalTag: '',
            genderTag: '1girl',
            appearanceTags: extractShortVisualHint(personaDesc),
            defaultHairstyle: '',
            outfitTags: '',
            extraNegatives: '',
            hairColorGroup: '',
            skinColorTag: '',
            customX: null,
            preciseRefEnabled: false,
            preciseRefStrength: 0.85,
            preciseRefFidelity: 0.85,
            preciseRefType: 'character',
            preciseRefDataUrl: '',
            alwaysSend: false,
            avatarUrl: personaAvatarUrl,
            sourceDesc: personaDesc,
            userEdited: false,
            userEditedSourceDesc: false,
            forms: [],
            nsfwTags: '',
            nsfwNegatives: '',
          });
        }
        saveProfileSnapshot(nextUserKey, userChar);
        changed = true;
      } else {
        if (!userChar.profileKey && personaName && personaName !== 'User') {
          userChar.profileKey = nextUserKey;
          changed = true;
        }
        if (isBotCharAvatarUrl(userChar.avatarUrl)) {
          userChar.avatarUrl = personaAvatarUrl || '';
          changed = true;
        } else if (personaAvatarUrl && userChar.avatarUrl !== personaAvatarUrl) {
          userChar.avatarUrl = personaAvatarUrl;
          changed = true;
        }
        if (personaDesc && (forceOverwriteDesc || (!userChar.sourceDesc && !userChar.userEditedSourceDesc))) {
          userChar.sourceDesc = personaDesc;
          if (!userChar.appearanceTags || (forceOverwriteDesc && !userChar.userEdited)) {
            userChar.appearanceTags = extractShortVisualHint(personaDesc);
          }
          changed = true;
        }
        if (changed) saveProfileSnapshot(userChar.profileKey || nextUserKey, userChar);
      }
    }

    // Detect active Bot Character
    const curBotCtx = getCurrentBotContext();
    const charIndex = Number(ctx.characterId);
    const card = Number.isInteger(charIndex) && ctx.characters?.[charIndex] ? ctx.characters[charIndex] : null;
    const botName = String(card?.name || ctx.name2 || '').trim();
    const botDesc = [card?.description, card?.personality].filter(Boolean).join('\n\n').trim();
    const botAvatarUrl = resolveBotAvatarUrl(ctx, card);

    if (botName && curBotCtx.isInChat) {
      const nextBotKey = (curBotCtx.isInChat && curBotCtx.botKey) ? curBotCtx.botKey : ('bot::' + slugKey(botName));
      // Ancienne clé par nom : seulement si aucune fiche liée à une carte ne porte déjà ce nom,
      // sinon un nouveau bot homonyme héritait de la fiche d'un autre.
      const nameKey = 'bot::' + slugKey(botName);
      const nameTaken = Object.entries(profiles).some(([k, p]) =>
        p?.role === 'bot' && k !== nameKey && k !== nextBotKey && slugKey(p.name) === slugKey(botName));
      const legacyBotKey = nameTaken ? nextBotKey : nameKey;
      let botChar = state.characters.find(c => c.role === 'bot');
      if (!botChar) {
        const savedBot = profiles[nextBotKey] || profiles[legacyBotKey];
        botChar = savedBot ? {
          ...structuredClone(savedBot),
          id: 'bot-auto',
          role: 'bot',
          profileKey: nextBotKey,
          name: botName,
          alwaysSend: Boolean(savedBot.alwaysSend),
          avatarUrl: botAvatarUrl || savedBot.avatarUrl || '',
          sourceDesc: savedBot.sourceDesc || botDesc,
        } : {
          id: 'bot-auto',
          role: 'bot',
          profileKey: nextBotKey,
          name: botName,
          aliases: botName,
          origin: 'oc',
          series: '',
          canonicalTag: '',
          genderTag: '1boy',
          appearanceTags: extractShortVisualHint(botDesc),
          defaultHairstyle: '',
          outfitTags: '',
          extraNegatives: '',
          hairColorGroup: '',
          skinColorTag: '',
          customX: null,
          preciseRefEnabled: false,
          preciseRefStrength: 0.85,
          preciseRefFidelity: 0.85,
          preciseRefDataUrl: '',
          alwaysSend: false,
          avatarUrl: botAvatarUrl,
          sourceDesc: botDesc,
          forms: [],
          nsfwTags: '',
          nsfwNegatives: '',
        };
        const userIdx = state.characters.findIndex(c => c.role === 'user');
        state.characters.splice(userIdx >= 0 ? userIdx + 1 : 0, 0, botChar);
        saveProfileSnapshot(nextBotKey, botChar);
        changed = true;
      } else {
        const oldBotKey = botChar.profileKey || ('bot::' + slugKey(botChar.name || 'bot'));
        const sameBotName = botChar.name.toLowerCase().trim() === botName.toLowerCase().trim();
        const switchedBot = Boolean((botChar.profileKey && botChar.profileKey !== nextBotKey) || !sameBotName);
        if (switchedBot) {
          saveProfileSnapshot(oldBotKey, botChar);
          const savedTarget = profiles[nextBotKey] || profiles[legacyBotKey];
          if (savedTarget) {
            Object.assign(botChar, structuredClone(savedTarget), {
              id: botChar.id || 'bot-auto',
              role: 'bot',
              profileKey: nextBotKey,
              name: botName,
              alwaysSend: Boolean(savedTarget.alwaysSend),
              avatarUrl: botAvatarUrl || savedTarget.avatarUrl || '',
            });
            if (!botChar.sourceDesc && botDesc) {
              botChar.sourceDesc = botDesc;
              if (!botChar.appearanceTags) botChar.appearanceTags = extractShortVisualHint(botDesc);
            }
          } else {
            Object.assign(botChar, {
              id: botChar.id || 'bot-auto',
              role: 'bot',
              profileKey: nextBotKey,
              name: botName,
              aliases: botName,
              origin: 'oc',
              series: '',
              canonicalTag: '',
              genderTag: '1boy',
              appearanceTags: extractShortVisualHint(botDesc),
              defaultHairstyle: '',
              outfitTags: '',
              extraNegatives: '',
              hairColorGroup: '',
              skinColorTag: '',
              customX: null,
              preciseRefEnabled: false,
              preciseRefStrength: 0.85,
              preciseRefFidelity: 0.85,
              preciseRefType: 'character',
              preciseRefDataUrl: '',
              alwaysSend: false,
              avatarUrl: botAvatarUrl,
              sourceDesc: botDesc,
              userEdited: false,
              userEditedSourceDesc: false,
              forms: [],
              nsfwTags: '',
              nsfwNegatives: '',
            });
          }
          saveProfileSnapshot(nextBotKey, botChar);
          changed = true;
        } else {
          if (!botChar.profileKey) {
            botChar.profileKey = nextBotKey;
            changed = true;
          }
          if (isUserAvatarUrl(botChar.avatarUrl)) {
            botChar.avatarUrl = botAvatarUrl || '';
            changed = true;
          } else if (botAvatarUrl && botChar.avatarUrl !== botAvatarUrl) {
            botChar.avatarUrl = botAvatarUrl;
            changed = true;
          }
          if (botDesc && (forceOverwriteDesc || (!botChar.sourceDesc && !botChar.userEditedSourceDesc))) {
            botChar.sourceDesc = botDesc;
            if (!botChar.appearanceTags || (forceOverwriteDesc && !botChar.userEdited)) {
              botChar.appearanceTags = extractShortVisualHint(botDesc);
            }
            changed = true;
          }
          if (changed) saveProfileSnapshot(nextBotKey, botChar);
        }
      }
    }

    if (changed) saveState();
    return { changed, botName, personaName };
  }

  // -------------------------------------------------------------------------
  // 2. CONSTRUCTION DU PAYLOAD NOVELAI V4.5 / V5 (CHARACTER CAPTIONS + COORDS)
  // -------------------------------------------------------------------------
  function findCharacterByName(name) {
    const needle = String(name || '').toLowerCase().trim();
    if (!needle) return null;
    const pool = getActiveCharactersForCurrentBot();
    return pool.find(c => {
      if (c.name.toLowerCase().trim() === needle) return true;
      return splitTags(c.aliases).some(a => a.toLowerCase() === needle);
    }) || null;
  }

  function computeCastOutfitState(castItem, activeForm = null) {
    const combinedDynamic = [
      castItem?.outfit || '',
      castItem?.pose || '',
      castItem?.expression || '',
      castItem?.tags || '',
    ].filter(Boolean).join(', ');

    const hasHumanoidTag = /\b(1girl|1boy|girl|boy|man|woman|anthro|furry|kemonomimi|catgirl|catboy|foxgirl|wolfgirl)\b/i.test(combinedDynamic);
    const hasAnimalSignal = /\b(animal|feral|quadruped|no humans|1cat|kitten|1dog|puppy|stray cat|house cat|black cat|tabby|wolf|fox|horse|crow|raven|owl|dragon|rabbit|bunny|snake)\b/i.test(combinedDynamic) ||
      (!activeForm && /\b(cat|dog|bird|bear|lion|tiger|deer|pet)\b/i.test(combinedDynamic) && !/\b(cat ears|dog ears|cat tail|fox ears|wolf ears)\b/i.test(combinedDynamic));

    const isFeralForm = Boolean(
      (activeForm && activeForm.replaceBase !== false && /\b(cat|black cat|fox|wolf|dog|animal|feral|quadruped|horse|bird|dragon)\b/i.test(activeForm.positiveTags || '')) ||
      (!hasHumanoidTag && hasAnimalSignal)
    );

    const hasExplicitPartialGarment = /\b(bath towel|towel only|wrapped in towel|towel|underwear|boxers|briefs|panties|panties aside|bra|lingerie|stockings|thighhighs|swimsuit|bikini|bathrobe|robe|pajamas|pyjamas|shirt lift|lifted shirt|lifting shirt|skirt lift|unbuttoned|unbuttoning shirt|open shirt|shirt open|shirt pulled open|pulling shirt open|open front shirt|open jacket|unzipped jacket|jacket pulled open|open coat|unbuttoned coat|unzipped coat|open blazer|open cardigan|open fly|partially undressed|shirtless|topless|bottomless|bare chest|exposed chest|chest exposed)\b/i.test(combinedDynamic);
    const isFullyNude = !isFeralForm && (
      /\b(completely nude|naked|full nudity|butt naked|fully nude)\b/i.test(combinedDynamic) ||
      Boolean(castItem?.undressed && !hasExplicitPartialGarment)
    );

    const hasAlternateGarmentHint = /\b(shirtless|topless|bottomless|bath towel|towel only|wrapped in towel|towel|underwear|boxers|briefs|panties|panties aside|bra|lingerie|stockings|thighhighs|pajamas|pyjamas|sleepwear|nightgown|bathrobe|robe|swimsuit|bikini|apron|nude|naked|undressed|unbuttoned|unbuttoning shirt|open shirt|shirt open|shirt pulled open|pulling shirt open|open front shirt|open jacket|unzipped jacket|open coat|open blazer|open cardigan|shirt lift|lifted shirt|lifting shirt|skirt lift|open fly|pulled down pants|pants around ankles|no shirt|bare chest|exposed chest|chest exposed|chainsaw starter pull-cord on chest|starter pull-cord on chest|pull-cord on chest|tank top|t-shirt|hoodie|sweater|oversized shirt|cardigan|shorts|jeans|pants|skirt|dress|uniform|suit|blazer|trench coat|coat|jacket|kimono|yukata|maid|nurse|wearing)\b/i.test(combinedDynamic);

    const outfitChanged = Boolean(
      isFullyNude ||
      castItem?.undressed ||
      castItem?.outfit_changed ||
      String(castItem?.outfit || '').trim() ||
      hasAlternateGarmentHint
    );
    const hairChanged = Boolean(
      castItem?.hair_changed ||
      String(castItem?.hair || '').trim()
    );
    return { isFullyNude, outfitChanged, hairChanged, isFeralForm };
  }

  const REMOVABLE_ITEM_NOUNS = 'top hat|hat|fedora|witch hat|wizard hat|sun hat|straw hat|santa hat|cap|beret|crown|tiara|glasses|sunglasses|eyewear|goggles|monocle|mask|blindfold|coat|jacket|trench coat|cloak|cape|scarf|bow tie|bowtie|tie|suspenders|gloves|shoes|boots|shirt|sweater|hoodie|vest|apron|belt';
  const RE_TRAILING_NEGATION_ONLY = new RegExp('^(?:[a-z0-9\\s-]{0,24}\\b)?(' + REMOVABLE_ITEM_NOUNS + ')\\s+(?:removed|taken off|missing|gone|absent)$', 'i');
  const RE_TRAILING_FLOOR_PROP = new RegExp('^(?:[a-z0-9\\s-]{0,24}\\b)?(' + REMOVABLE_ITEM_NOUNS + ')\\s+(?:dropped|fallen|on (?:the )?(?:floor|ground)|lying on .+)$', 'i');
  const RE_TRAILING_OFF = /^(?:[a-z0-9\s-]{0,24}\b)?(top hat|hat|fedora|cap|beret|crown|tiara|glasses|sunglasses|eyewear|goggles|monocle|mask|blindfold|coat|jacket|cloak|cape|scarf|gloves|shoes|boots)\s+off$/i;
  const RE_LEADING_REMOVED = new RegExp('^(?:removed|without|no|missing|dropped|lost|taken off)\\s+(?:a\\s+|an\\s+|the\\s+|his\\s+|her\\s+|their\\s+)?(?:[a-z0-9-]+\\s+)?(' + REMOVABLE_ITEM_NOUNS + ')$', 'i');
  const RE_HATLESS = /\b(?:hatless|bareheaded)\b/i;

  function stripAndCollectRemovedTags(rawInput, opts = {}) {
    const allowFloorPlacement = Boolean(opts?.allowFloorPlacement);
    const kept = [];
    const removedNouns = [];
    splitTags(Array.isArray(rawInput) ? rawInput.join(', ') : rawInput).forEach(tag => {
      const clean = tag.trim();
      if (!clean) return;
      let m = clean.match(RE_TRAILING_NEGATION_ONLY) || clean.match(RE_TRAILING_OFF) || clean.match(RE_LEADING_REMOVED);
      if (!m && !allowFloorPlacement) {
        m = clean.match(RE_TRAILING_FLOOR_PROP);
      }
      if (m) {
        const noun = m[1].toLowerCase().trim();
        removedNouns.push(noun);
        if (/hat$/i.test(noun) && noun !== 'hat') removedNouns.push('hat');
        return;
      }
      if (RE_HATLESS.test(clean)) {
        removedNouns.push('hat', 'top hat');
        return;
      }
      kept.push(clean);
    });
    return { kept: dedupeTags(kept), removedNouns: dedupeTags(removedNouns) };
  }

  function hasWholeTagOrWord(haystack, needle) {
    const h = String(haystack || '').toLowerCase();
    const n = String(needle || '').toLowerCase().trim();
    if (!h || !n) return false;
    return new RegExp('(?:^|,|\\b)' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:\\b|,|$)', 'i').test(h);
  }

  function sanitizeCastItemForNegations(castItem) {
    if (!castItem || typeof castItem !== 'object') return { cleanItem: castItem, removedNouns: [] };
    const outRes = stripAndCollectRemovedTags(castItem.outfit || '');
    const poseRes = stripAndCollectRemovedTags(castItem.pose || '');
    const tagsRes = stripAndCollectRemovedTags(castItem.tags || '');
    const cleanItem = {
      ...castItem,
      outfit: outRes.kept.join(', '),
      pose: poseRes.kept.join(', '),
      tags: tagsRes.kept.join(', '),
    };
    const dynPos = [cleanItem.outfit, cleanItem.pose, cleanItem.tags].filter(Boolean).join(', ');
    const explicitRemoved = [];
    const EXPLICIT_ACC_RE = /\b(top hat|fedora|witch hat|wizard hat|sun hat|straw hat|santa hat|hat|cap|beret|crown|tiara|glasses|sunglasses|eyewear|goggles|monocle|mask|blindfold)\b/i;
    splitTags(castItem.undesired || '').forEach(u => {
      const m = u.match(EXPLICIT_ACC_RE);
      if (!m) return;
      const noun = m[1].toLowerCase().trim();
      if (!hasWholeTagOrWord(dynPos, noun)) {
        explicitRemoved.push(noun);
        if (/hat$/i.test(noun) && noun !== 'hat') explicitRemoved.push('hat');
      }
    });
    const removedNouns = dedupeTags([...outRes.removedNouns, ...poseRes.removedNouns, ...tagsRes.removedNouns, ...explicitRemoved]);
    return { cleanItem, removedNouns };
  }

  function isInanimateCastEntry(castItem, sheet) {
    if (sheet || !castItem) return false;
    const combined = [castItem.name, castItem.appearance, castItem.hair, castItem.pose, castItem.outfit, castItem.expression, castItem.tags]
      .filter(Boolean)
      .join(', ');
    if (!combined.trim()) return false;
    const LIVING_ENTITY_RE = /\b(1boy|1girl|boy|girl|man|woman|male|female|person|someone|stranger|waiter|waitress|bartender|guard|soldier|maid|knight|doctor|nurse|teacher|student|child|kid|baby|infant|newborn|toddler|little boy|little girl|young boy|young girl|elder|human|anthro|furry|kemonomimi|demon|angel|elf|orc|goblin|vampire|werewolf|cat|dog|wolf|fox|horse|bird|pet|animal|creature|dragon|rabbit|bunny|bear|lion|tiger|mouse|rat|snake|owl|crow|kitten|puppy|deer|goat|sheep|pig|cow|monkey|spider|monster|spirit|ghost)\b/i;
    if (LIVING_ENTITY_RE.test(combined)) return false;
    const INANIMATE_PROP_RE = /\b(top hat|hat|cap|fedora|beret|crown|tiara|glasses|sunglasses|goggles|mask|scarf|bow tie|tie|coat|jacket|shirt|sweater|pants|shorts|skirt|dress|shoes|boots|socks|gloves|bag|backpack|purse|umbrella|bottle|glass|cup|mug|plate|phone|book|weapon|sword|gun|knife|chair|table|pillow|blanket|towel|key|watch|ring|necklace|lying on its side|lying on (?:the )?floor|on (?:the )?floor|dropped|prop|object|furniture)\b/i;
    return INANIMATE_PROP_RE.test(combined);
  }

  function getOpenGarmentSignals(sheet, castItem, currentPosText = '') {
    const dynText = [
      castItem?.outfit || '',
      castItem?.pose || '',
      castItem?.tags || '',
    ].filter(Boolean).join(', ');
    const fullText = [dynText, currentPosText].filter(Boolean).join(', ');
    const hasShirtTag = /\b(shirt|dress shirt|collared shirt|button-up|button-down|blouse)\b/i.test(fullText);
    const isShirtless = /\b(shirtless|topless|no shirt)\b/i.test(dynText);
    const isChestExposed = /\b(bare chest|exposed chest|chest exposed|showing chest|revealing chest|bared chest|pectorals|chainsaw starter pull-cord on chest|starter pull-cord on chest|pull-cord on chest|starter cord on chest|pulling starter cord|pulling cord on chest)\b/i.test(dynText);
    const isShirtOpened = /\b(open shirt|shirt open|unbuttoned shirt|unbuttoned dress shirt|unbuttoned collared shirt|unbuttoning shirt|shirt pulled open|pulling shirt open|open front shirt|open white shirt|open collared shirt|partially unbuttoned shirt|half-unbuttoned shirt)\b/i.test(dynText) ||
      (isChestExposed && hasShirtTag && !isShirtless);
    const isShirtLifted = /\b(shirt lift|lifted shirt|lifting shirt|pulled up shirt|pulling up shirt|shirt pulled up)\b/i.test(dynText);
    const isJacketOpened = /\b(open jacket|unbuttoned jacket|unzipped jacket|jacket pulled open|pulling jacket open|jacket open)\b/i.test(dynText);
    const isCoatOpened = /\b(open coat|unbuttoned coat|unzipped coat|coat pulled open|pulling coat open|coat open)\b/i.test(dynText);
    const isBlazerOpened = /\b(open blazer|unbuttoned blazer|blazer pulled open|blazer open)\b/i.test(dynText);
    const isCardiganOpened = /\b(open cardigan|unbuttoned cardigan|cardigan open)\b/i.test(dynText);
    const hasInnerLayer = /\b(undershirt|t-shirt|tee|tank top|camisole|tube top|sports bra|bra|bikini top|bikini|swimsuit|inner shirt|vest|waistcoat)\b/i.test(fullText);
    const isFemale = /\b(1girl|girl|woman|female|breasts|massive breasts|large breasts|medium breasts|small breasts)\b/i.test(fullText) ||
      String(sheet?.genderTag || '').toLowerCase() === '1girl';
    return {
      isShirtless,
      isChestExposed,
      isShirtOpened,
      isShirtLifted,
      isJacketOpened,
      isCoatOpened,
      isBlazerOpened,
      isCardiganOpened,
      hasInnerLayer,
      isFemale,
    };
  }

  function buildCharPositive(sheet, castItem, activeForm = null, removedNouns = [], isNsfw = false) {
    const parts = [];
    const { isFullyNude, outfitChanged, hairChanged, isFeralForm } = computeCastOutfitState(castItem, activeForm);
    const replaceBase = activeForm ? (activeForm.replaceBase !== false) : false;

    if (activeForm && replaceBase) {
      // Version replaces base sheet completely (e.g. Cat form instead of 1boy/canonical demon)
      if (activeForm.positiveTags) {
        const cleanFormPos = outfitChanged ? stripRawOutfitClauses(activeForm.positiveTags) : activeForm.positiveTags;
        parts.push(...splitTags(cleanFormPos));
      }
      if (hairChanged) {
        if (castItem?.hair) parts.push(...splitTags(castItem.hair));
      } else if (activeForm.hairstyle) {
        parts.push(...splitTags(activeForm.hairstyle));
      }
      if (isFullyNude) {
        parts.push('completely nude', 'naked');
      } else if (outfitChanged) {
        if (castItem?.outfit) parts.push(...splitTags(castItem.outfit));
      } else if (activeForm.outfitTags) {
        parts.push(...splitTags(activeForm.outfitTags));
      }
    } else if (sheet) {
      if (sheet.origin === 'known_anime_game' && sheet.canonicalTag) {
        parts.push(...splitTags(sheet.canonicalTag));
      }
      const cleanAppearance = outfitChanged ? stripRawOutfitClauses(sheet.appearanceTags) : sheet.appearanceTags;
      parts.push(...splitTags(cleanAppearance));
      if (activeForm && activeForm.positiveTags) {
        const cleanFormPos = outfitChanged ? stripRawOutfitClauses(activeForm.positiveTags) : activeForm.positiveTags;
        parts.push(...splitTags(cleanFormPos));
      }
      const formOrBaseHair = activeForm?.hairstyle || sheet.defaultHairstyle;
      const formOrBaseOutfit = activeForm?.outfitTags || sheet.outfitTags;
      // Hairstyle: strictly use dynamic hair if changed or specified
      if (hairChanged) {
        if (castItem?.hair) parts.push(...splitTags(castItem.hair));
      } else if (formOrBaseHair) {
        parts.push(...splitTags(formOrBaseHair));
      }
      // Outfit: NEVER force default outfit when message specifies a different outfit or undressing
      if (isFullyNude) {
        parts.push('completely nude', 'naked');
      } else if (outfitChanged) {
        if (castItem?.outfit) parts.push(...splitTags(castItem.outfit));
      } else if (formOrBaseOutfit) {
        parts.push(...splitTags(formOrBaseOutfit));
      }
    } else {
      if (castItem?.appearance) parts.push(...splitTags(castItem.appearance));
      if (castItem?.hair) parts.push(...splitTags(castItem.hair));
      if (isFullyNude) parts.push('completely nude', 'naked');
      else if (castItem?.outfit) parts.push(...splitTags(castItem.outfit));
    }

    if (castItem?.pose) parts.push(...splitTags(castItem.pose));
    if (castItem?.expression) parts.push(...splitTags(castItem.expression));
    if (castItem?.tags) parts.push(...splitTags(castItem.tags));
    if (isNsfw && !isFeralForm && sheet?.nsfwTags) {
      parts.push(...splitTags(sheet.nsfwTags));
    }

    if (!isFullyNude && !isFeralForm) {
      const openSig = getOpenGarmentSignals(sheet, castItem, parts.join(', '));
      if (!openSig.isShirtless && (openSig.isShirtOpened || openSig.isChestExposed)) {
        parts.push('open shirt');
        if (!openSig.hasInnerLayer && !openSig.isFemale) {
          parts.push('bare chest');
        }
      }
      if (openSig.isShirtLifted && !openSig.hasInnerLayer && !openSig.isShirtless) {
        parts.push('shirt lift');
      }
    }

    let deduped = dedupeTags(parts);
    const joinedForApron = deduped.join(', ');
    if (/\b(?:fitted|tight|kitchen|bib|waist|cooking|white|black|striped|long|short)\s+apron\b/i.test(joinedForApron)) {
      if (!deduped.some(t => /^apron$/i.test(t.trim()))) deduped.push('apron');
      if (/\b(?:fitted|tight|cinched)\b/i.test(joinedForApron) && !deduped.some(t => /^form-fitting$/i.test(t.trim()))) {
        deduped.push('form-fitting');
      }
      deduped = dedupeTags(deduped);
    }
    if (isFullyNude || getOpenGarmentSignals(sheet, castItem, parts.join(', ')).isShirtless) {
      deduped = deduped.filter(tag => !/\b(?:black |dark |military |combat |heavy )?tactical (?:gear|vest|jacket|armor|top|harness|shirt)\b/i.test(tag));
    }
    if (Array.isArray(removedNouns) && removedNouns.length > 0) {
      deduped = deduped.filter(tag => !removedNouns.some(noun => hasWholeTagOrWord(tag, noun)));
    }
    return deduped.join(', ');
  }

  const ANTI_BLEED_RULES = [
    // Props tenus / tendus (évite qu'une bouteille, tasse, téléphone, arme, etc. soit dupliquée dans les mains d'un autre perso)
    { re: /\b(?:water bottle|plastic bottle)\b/i, own: /\b(?:water bottle|plastic bottle|bottle|flask)\b/i, negs: ['holding water bottle', 'water bottle', 'holding bottle', 'bottle'], always: true },
    { re: /\b(?:wine bottle|beer bottle|glass bottle|soda bottle|thermos|flask|holding (?:a |the )?bottle|offering (?:a |the )?bottle|handing (?:over )?(?:a |the )?bottle)\b/i, own: /\b(?:bottle|flask|thermos)\b/i, negs: ['holding bottle', 'bottle'], always: true },
    { re: /\b(?:aluminum can|soda can|beer can|drink can|beverage can|tin can|holding (?:a |the )?can|drinking from (?:a |the )?can)\b/i, own: /\b(?:aluminum can|soda can|beer can|drink can|beverage can|tin can|can)\b/i, negs: ['holding can', 'aluminum can', 'drink can'], always: true },
    { re: /\b(?:coffee cup|coffee mug|ceramic mug|takeout cup|paper cup|holding (?:a |the )?mug)\b/i, own: /\b(?:coffee cup|coffee mug|mug|cup|teacup)\b/i, negs: ['holding mug', 'coffee mug', 'holding cup', 'cup'], always: true },
    { re: /\b(?:teacup|wine glass|champagne glass|cocktail glass|drinking glass|holding (?:a |the )?(?:cup|glass)|offering (?:a |the )?(?:cup|glass|drink))\b/i, own: /\b(?:cup|teacup|glass|mug|drink|wine glass|cocktail)\b/i, negs: ['holding cup', 'holding glass', 'cup', 'wine glass'], always: true },
    { re: /\b(?:smartphone|cell ?phone|mobile phone|holding (?:a |the )?phone)\b/i, own: /\b(?:smartphone|cell ?phone|phone|mobile)\b/i, negs: ['holding phone', 'phone', 'smartphone'], always: true },
    { re: /\b(?:cigarette|cigar|vape|smoking)\b/i, own: /\b(?:cigarette|cigar|vape|smoking)\b/i, negs: ['holding cigarette', 'cigarette', 'smoking'], always: true },
    { re: /\b(?:umbrella|parasol)\b/i, own: /\b(?:umbrella|parasol)\b/i, negs: ['holding umbrella', 'umbrella'], always: true },
    { re: /\b(?:bouquet|holding flowers?|offering flowers?|rose bouquet|single rose)\b/i, own: /\b(?:bouquet|flower|flowers|rose|roses)\b/i, negs: ['holding flower', 'bouquet', 'flowers'], always: true },
    { re: /\b(?:clipboard)\b/i, own: /\b(?:clipboard)\b/i, negs: ['holding clipboard', 'clipboard'], always: true },
    { re: /\b(?:holding (?:a |the )?book|reading (?:a |the )?book|open book)\b/i, own: /\b(?:book|reading|notebook|magazine)\b/i, negs: ['holding book', 'book'], always: true },
    { re: /\b(?:notebook|sketchbook)\b/i, own: /\b(?:notebook|sketchbook|book)\b/i, negs: ['holding notebook', 'notebook'], always: true },
    { re: /\b(?:magazine|newspaper)\b/i, own: /\b(?:magazine|newspaper)\b/i, negs: ['holding newspaper', 'newspaper', 'magazine'], always: true },
    { re: /\b(?:shopping bag|grocery bag|tote bag|plastic bag|holding (?:a |the )?bag|briefcase|gift box|wrapped gift|holding (?:a |the )?box|serving tray|holding (?:a |the )?tray)\b/i, own: /\b(?:bag|briefcase|purse|backpack|suitcase|box|gift|tray|package)\b/i, negs: ['holding bag', 'shopping bag', 'holding box', 'gift box'], always: true },
    { re: /\b(?:butter knife|kitchen knife|dagger|holding (?:a |the )?knife)\b/i, own: /\b(?:knife|dagger|blade)\b/i, negs: ['holding knife', 'butter knife', 'knife', 'dagger'], always: true },
    { re: /\b(?:spatula|ladle|whisk)\b/i, own: /\b(?:spatula|ladle|whisk)\b/i, negs: ['holding spatula', 'spatula', 'ladle'], always: true },
    { re: /\b(?:frying pan|skillet|holding (?:a |the )?pan)\b/i, own: /\b(?:frying pan|skillet|pan)\b/i, negs: ['holding pan', 'frying pan'], always: true },
    { re: /\b(?:katana|holding (?:a |the )?sword|spear|halberd|battle axe)\b/i, own: /\b(?:sword|katana|spear|halberd|axe|weapon)\b/i, negs: ['holding sword', 'sword', 'katana'], always: true },
    { re: /\b(?:handgun|pistol|revolver|rifle|shotgun|holding (?:a |the )?gun)\b/i, own: /\b(?:gun|handgun|pistol|revolver|rifle|shotgun|weapon)\b/i, negs: ['holding gun', 'gun', 'handgun', 'pistol'], always: true },
    { re: /\b(?:holding (?:the )?keys?|car keys?|house keys?|keychain)\b/i, own: /\b(?:key|keys|keychain)\b/i, negs: ['holding keys', 'keys'], always: true },
    { re: /\b(?:holding (?:a |the )?(?:letter|envelope)|sealed envelope)\b/i, own: /\b(?:letter|envelope)\b/i, negs: ['holding letter', 'envelope'], always: true },
    { re: /\b(?:holding (?:a |the )?wallet|offering (?:a |the )?wallet)\b/i, own: /\b(?:wallet)\b/i, negs: ['holding wallet', 'wallet'], always: true },
    { re: /\b(?:handkerchief|holding (?:a |the )?towel|ice pack|syringe|pill bottle|flashlight|holding (?:a |the )?pen|camera)\b/i, own: /\b(?:handkerchief|towel|ice pack|syringe|pill bottle|medicine|flashlight|pen|pencil|camera)\b/i, negs: ['holding towel', 'handkerchief', 'flashlight', 'holding pen', 'syringe', 'camera'], always: true },
    { re: /\b(?:chopsticks|holding (?:a |the )?(?:fork|spoon)|lollipop|ice cream|holding (?:a |the )?(?:sandwich|burger|bento|onigiri|apple|cake|plate|bowl))\b/i, own: /\b(?:chopsticks|fork|spoon|lollipop|ice cream|sandwich|burger|bento|onigiri|apple|cake|plate|bowl|eating|food)\b/i, negs: ['holding food', 'chopsticks', 'lollipop', 'ice cream'], always: true },
    // Taches, sang, saleté, humidité, déchirures, blessures, larmes (anti-contamination entre personnages)
    { re: /\b(?:blood|bloodstain|bloodstains|bloodstained|blood on clothes|blood on face|blood on hands|blood splatter|bleeding|gore)\b/i, own: /\b(?:blood|bloodstain|bloodstains|bloodstained|bleeding|gore)\b/i, negs: ['blood', 'bloodstain', 'bloodstains', 'bloodstained', 'blood on clothes', 'blood splatter'], always: true },
    { re: /\b(?:mud|muddy|dirt|dirty clothes|grime|soot|ash|grease|oil stain|coffee stain|wine stain|food stain|paint stain|stained clothes|stained)\b/i, own: /\b(?:mud|muddy|dirt|dirty|grime|soot|ash|grease|stain|stained)\b/i, negs: ['dirty clothes', 'stained clothes', 'mud', 'muddy', 'grime', 'stain'], always: true },
    { re: /\b(?:wet clothes|soaked|drenched|dripping wet|soaked clothes)\b/i, own: /\b(?:wet|soaked|drenched|dripping)\b/i, negs: ['wet clothes', 'soaked', 'drenched'], always: true },
    { re: /\b(?:torn clothes|ripped clothes|tattered|torn shirt|ripped shirt|torn pants|shredded clothes)\b/i, own: /\b(?:torn|ripped|tattered|shredded)\b/i, negs: ['torn clothes', 'ripped clothes', 'tattered'], always: true },
    { re: /\b(?:bandages?|bandaged|band-aid|plaster|medical cast|arm sling)\b/i, own: /\b(?:bandage|bandages|bandaged|band-aid|plaster|cast|sling)\b/i, negs: ['bandage', 'bandages', 'bandaged', 'band-aid', 'plaster'], always: true },
    { re: /\b(?:bruise|bruises|bruised|black eye|bloody nose|cut on face|facial wound|wound)\b/i, own: /\b(?:bruise|bruises|bruised|black eye|bloody nose|wound|cut|injured)\b/i, negs: ['bruise', 'bruises', 'black eye', 'bloody nose', 'wound'], always: true },
    { re: /\b(?:crying|tears|tearful|teary eyes|streaming tears|sobbing)\b/i, own: /\b(?:crying|tears|tearful|teary|sobbing)\b/i, negs: ['crying', 'tears', 'streaming tears'], always: true },
    // Accessoires & traits distinctifs multi-personnages (appliqués hors contact trop serré pour éviter de fragiliser le porteur)
    { re: /\b(?:glasses|eyeglasses|spectacles)\b/i, own: /\b(?:glasses|eyeglasses|spectacles|sunglasses)\b/i, negs: ['glasses', 'eyeglasses'], always: false },
    { re: /\b(?:sunglasses)\b/i, own: /\b(?:sunglasses|glasses)\b/i, negs: ['sunglasses'], always: false },
    { re: /\b(?:eyepatch)\b/i, own: /\b(?:eyepatch)\b/i, negs: ['eyepatch'], always: false },
    { re: /\b(?:surgical mask|face mask|gas mask)\b/i, own: /\b(?:mask)\b/i, negs: ['surgical mask', 'face mask', 'mask'], always: false },
    { re: /\b(?:headphones)\b/i, own: /\b(?:headphones|earphones|headset)\b/i, negs: ['headphones'], always: false },
    { re: /\b(?:hairnet)\b/i, own: /\b(?:hairnet)\b/i, negs: ['hairnet'], always: false },
    { re: /\b(?:heterochromia|heterochromatic eyes)\b/i, own: /\b(?:heterochromia|heterochromatic)\b/i, negs: ['heterochromia', 'heterochromatic eyes'], always: false },
    { re: /\b(?:burn scar|facial scar|scar over (?:left |right )?eye)\b/i, own: /\b(?:scar|scars|scarred)\b/i, negs: ['burn scar', 'facial scar'], always: false },
    { re: /\b(?:split (?:white and red|red and white) hair|two-tone hair|multicolored hair)\b/i, own: /\b(?:split|two-tone|multicolored|streaked|streak|tips)\b/i, negs: ['split hair', 'two-tone hair', 'red and white hair'], always: false },
    { re: /\b(?:leather gloves|black gloves|white gloves|gloves)\b/i, own: /\b(?:glove|gloves)\b/i, negs: ['gloves', 'leather gloves'], always: false },
    { re: /\b(?:tailored suit|black suit|dark suit|business suit)\b/i, own: /\b(?:suit|blazer|tuxedo)\b/i, negs: ['suit', 'blazer', 'necktie'], always: false },
    { re: /\b(?:pajama shirt|pajama pants|silk pajamas|pajamas|pyjamas)\b/i, own: /\b(?:pajama|pajamas|pyjama|pyjamas|sleepwear)\b/i, negs: ['pajamas', 'pajama shirt'], always: false },
    { re: /\b(?:pinafore dress|pinafore|dress|skirt)\b/i, own: /\b(?:pinafore|dress|skirt)\b/i, negs: ['dress', 'pinafore dress', 'skirt'], always: false },
    { re: /\b(?:child|toddler|infant|newborn|four-year-old|five-year-old|six-year-old|seven-year-old|tiny build)\b/i, own: /\b(?:child|kid|toddler|infant|newborn|tiny build|young boy|young girl|little boy|little girl|year-old)\b/i, negs: ['child', 'kid', 'toddler'], always: false },
    { re: /\b(?:adult man|adult woman|middle-aged|older (?:beta |alpha |omega )?(?:woman|man))\b/i, own: /\b(?:adult|middle-aged|older|tall|muscular|broad shoulders)\b/i, negs: ['adult', 'middle-aged', 'muscular'], always: false },
  ];

  function collectAntiBleedNegatives(posLower, otherPosTexts, isClose) {
    if (!Array.isArray(otherPosTexts) || otherPosTexts.length === 0) return [];
    const othersJoined = otherPosTexts.filter(Boolean).join(', ');
    if (!othersJoined) return [];
    const added = [];
    for (const rule of ANTI_BLEED_RULES) {
      if (!rule.always && isClose) continue;
      if (!rule.re.test(othersJoined)) continue;
      if (rule.own.test(posLower)) continue;
      added.push(...rule.negs);
    }
    return added;
  }

  function buildCharNegative(sheet, castItem, otherSheets, isClose, posText, activeForm = null, isNsfw = false, removedNouns = [], otherPosTexts = []) {
    const posLower = String(posText || '').toLowerCase();
    const { isFullyNude, outfitChanged } = computeCastOutfitState(castItem, activeForm);
    const baseNegs = activeForm
      ? (activeForm.replaceBase !== false
          ? splitTags(activeForm.negativeTags || '')
          : [...splitTags(sheet?.extraNegatives || ''), ...splitTags(activeForm.negativeTags || '')])
      : splitTags(sheet?.extraNegatives || '');

    let negs = [
      ...baseNegs,
      ...(isNsfw && !computeCastOutfitState(castItem, activeForm).isFeralForm && sheet?.nsfwNegatives ? splitTags(sheet.nsfwNegatives) : []),
      ...splitTags(castItem?.undesired || ''),
      ...(Array.isArray(removedNouns) ? removedNouns : []),
    ].filter(t => !GLOBAL_NEG.has(t.toLowerCase()));

    if (isNsfw) {
      negs = negs.filter(t => !NSFW_DROP_NEG.has(t.toLowerCase()));
    }

    // Suppress unused default garments when chat changed outfit or undressed (crucial for canonical tags!)
    if (outfitChanged || (Array.isArray(removedNouns) && removedNouns.length > 0)) {
      const overriddenOutfit = activeForm
        ? (activeForm.replaceBase !== false ? activeForm.outfitTags : (activeForm.outfitTags || sheet?.outfitTags))
        : sheet?.outfitTags;
      const newOutfitLower = String(castItem?.outfit || '').toLowerCase();
      const GARMENT_NOUN_RE = /\b(shirt|t-shirt|tee|pants|trousers|jeans|shorts|hoodie|sweater|cardigan|jacket|coat|blazer|dress|skirt|suit|vest|tie|bow tie|bowtie|suspenders|hat|cap|top hat|gloves|boots|shoes|uniform|kimono|yukata|apron|robe|bathrobe|pajamas|pyjamas|bikini|swimsuit|lingerie|underwear|boxers|panties|bra|stockings|thighhighs|towel)\b/i;

      splitTags(overriddenOutfit || '').forEach(oldTag => {
        const oldLower = oldTag.toLowerCase().trim();
        if (!oldLower || hasWholeTagOrWord(posLower, oldLower)) return;
        if (!isFullyNude) {
          const m = oldLower.match(GARMENT_NOUN_RE);
          if (m && new RegExp('\\b' + m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(newOutfitLower)) {
            return;
          }
        }
        negs.push(oldTag);
      });
    }

    if (isFullyNude || /\b(completely nude|naked)\b/i.test(posLower)) {
      negs.push('clothed', 'fully clothed', 'shirt', 't-shirt', 'crop top', 'top', 'jacket', 'coat', 'pants', 'shorts', 'belt', 'waist belt', 'shoes', 'boots', 'underwear');
    } else {
      const openSig = getOpenGarmentSignals(sheet, castItem, posLower);
      if (openSig.isShirtless) {
        negs.push('shirt', 'collared shirt', 'dress shirt');
      } else if (openSig.isShirtOpened || openSig.isChestExposed) {
        negs.push('closed shirt', 'buttoned shirt', 'buttoned up');
      }
      if (openSig.isShirtLifted) {
        negs.push('pulled down shirt');
      }
      if (openSig.isJacketOpened) {
        negs.push('closed jacket', 'buttoned jacket', 'zipped jacket');
      }
      if (openSig.isCoatOpened) {
        negs.push('closed coat', 'buttoned coat', 'zipped coat');
      }
      if (openSig.isBlazerOpened) {
        negs.push('closed blazer', 'buttoned blazer');
      }
      if (openSig.isCardiganOpened) {
        negs.push('closed cardigan', 'buttoned cardigan');
      }
    }

    if (isClose) {
      const partnerColors = new Set();
      otherSheets.forEach(o => {
        if (!o) return;
        if (o.hairColorGroup) partnerColors.add(o.hairColorGroup.toLowerCase().trim());
        if (o.skinColorTag) partnerColors.add(o.skinColorTag.toLowerCase().trim());
      });
      const partnerPosJoined = [
        ...(Array.isArray(otherPosTexts) ? otherPosTexts : []),
        ...otherSheets.map(o => [o?.appearanceTags, o?.defaultHairstyle].filter(Boolean).join(', ')),
      ].join(', ').toLowerCase();
      const BLEEDABLE_TRAIT_RE = /\b(hair|eyes|eye|skin|fur|pectoral|pectorals|chest|muscular|tattoo|tattoos|piercing|piercings|earring|earrings|septum|snakebite|sclera|ears|tail|wings|horns|freckles|scar|scars)\b/i;
      const partnerHasDarkSkin = /\b(dark skin|dark-skinned|dark brown skin|brown skin|tan skin|tanned skin|black skin)\b/i.test(partnerPosJoined);
      const partnerHasLightSkin = /\b(pale skin|light skin|fair skin|very pale skin|white skin)\b/i.test(partnerPosJoined);
      negs = negs.filter(t => {
        const tl = t.toLowerCase().trim();
        if (!tl) return false;
        if (partnerColors.has(tl)) return false;
        if (partnerPosJoined && BLEEDABLE_TRAIT_RE.test(tl)) {
          if (hasWholeTagOrWord(partnerPosJoined, tl)) return false;
          const noun = tl.match(BLEEDABLE_TRAIT_RE)?.[1];
          if (noun && /^(tattoos?|piercings?|earrings?)$/i.test(noun)) {
            if (hasWholeTagOrWord(partnerPosJoined, noun.replace(/s$/, '')) ||
                (/piercings?$/i.test(noun) && /\b(piercing|septum|snakebite|labret|lip ring|nose ring|eyebrow ring|prince albert)\b/i.test(partnerPosJoined))) {
              return false;
            }
          }
          if (noun && /^(pectoral|pectorals|chest)$/i.test(noun) && /\b(pectorals?|large chest|muscular chest)\b/i.test(partnerPosJoined)) {
            return false;
          }
          if (noun === 'skin') {
            if (partnerHasDarkSkin && /\b(dark|brown|tan|tanned|black)\b/i.test(tl)) return false;
            if (partnerHasLightSkin && /\b(pale|light|fair|white)\b/i.test(tl)) return false;
          }
          // Stop color-word bleed on hair/eyes/skin (e.g. neg "yellow eyes" vs partner "bright golden-yellow eyes")
          if (noun && /^(hair|eyes|eye|skin|fur)$/i.test(noun)) {
            const colorWord = tl.replace(/\b(very|light|dark|pale|deep|bright|soft|warm|cool|short|long|medium|curly|wavy|straight|messy|spiky|tangled|greasy|hair|eyes|eye|skin|fur)\b/gi, '').trim();
            if (colorWord && colorWord.length >= 3 && hasWholeTagOrWord(partnerPosJoined, colorWord)) {
              return false;
            }
            if (noun === 'hair' && /\bshort hair\b/i.test(tl) && /\bshort\b[^,]*\bhair\b/i.test(partnerPosJoined)) return false;
            if (noun === 'hair' && /\blong hair\b/i.test(tl) && /\b(?:long|shoulder-length)\b[^,]*\bhair\b/i.test(partnerPosJoined)) return false;
          }
        }
        return true;
      });
    }

    const antiBleedNegs = collectAntiBleedNegatives(posLower, otherPosTexts, isClose);
    if (antiBleedNegs.length > 0) {
      negs.push(...antiBleedNegs);
    }

    const partnerWearsApron = Array.isArray(otherPosTexts) && otherPosTexts.some(t => /\bapron\b/i.test(String(t || '')));
    negs = negs.filter(t => {
      if (hasWholeTagOrWord(posLower, t)) return false;
      const tl = String(t || '').toLowerCase().trim();
      if (/\bpajamas?\b/i.test(tl) && /\bpajama(?:s|\s+shirt|\s+pants|\s+top)?\b/i.test(posLower)) return false;
      if (partnerWearsApron && /^apron$/i.test(tl)) return false;
      return true;
    });
    return dedupeTags(negs).join(', ');
  }

  function buildNovelPayload(instruction) {
    const s = state.settings;
    const rawPrompt = String(instruction?.prompt || '').trim();
    const castListRaw = Array.isArray(instruction?.cast) ? instruction.cast : [];
    const castJoinedText = castListRaw
      .map(c => [c?.pose, c?.expression, c?.outfit, c?.tags].filter(Boolean).join(', '))
      .join(', ');
    const allSceneSignal = [rawPrompt, castJoinedText].filter(Boolean).join(', ');
    const isPov = Boolean(instruction?.pov || /\bpov\b|first-person view/i.test(allSceneSignal));
    const isNsfw = Boolean(
      instruction?.nsfw ||
      /\b(nsfw|sex|vaginal|anal|penetration|missionary|cowgirl position|reverse cowgirl|doggy style|mating press|standing sex|spooning|oral|fellatio|cunnilingus|irrumatio|paizuri|handjob|fingering|frottage|masturbation|erection|penis|pussy|completely nude|naked|topless|bottomless|cum|creampie|ejaculation|after sex|clothed sex)\b/i.test(allSceneSignal)
    );
    const isClose = Boolean(
      instruction?.close_contact ||
      instruction?.closeContact ||
      /\b(embrace|hugging|kissing|cuddling|straddling|missionary|cowgirl|reverse cowgirl|spooning|sex|anal|vaginal|penetration|riding|bouncing on|boy on top|girl on top|fucking|fellatio|cunnilingus|handjob|paizuri|irrumatio|frottage|mating press)\b/i.test(allSceneSignal) ||
      /\b(holding (?:a |the )?(?:baby|infant|newborn|toddler|child|kid)|carrying (?:a |the )?(?:baby|infant|newborn|toddler|child|kid)|cradling (?:a |the )?(?:baby|infant|newborn|toddler|child)|(?:baby|infant|newborn|toddler|child) in arms|(?:baby|infant|toddler|child) on lap|holding in arms|piggyback)\b/i.test(allSceneSignal)
    );
    const showsFloorFraming = /\b(full body|wide shot|low angle|from below|floor view|lying on floor|sitting on floor|kneeling on floor|crawling|on all fours)\b/i.test(allSceneSignal);

    const prefixTags = splitTags(s.positivePrefix);
    const cleanedPrompt = s.stripMuddyPainterlyTags !== false
      ? rawPrompt.replace(MUDDY_RE, '')
      : rawPrompt;
    const baseCleanRes = stripAndCollectRemovedTags(cleanedPrompt, { allowFloorPlacement: showsFloorFraming });
    const llmStyle = s.lockStyleIgnoreLlm ? [] : splitTags(instruction?.style || '');
    let baseTags = dedupeTags([...prefixTags, ...llmStyle, ...baseCleanRes.kept]);
    const inferredRemovedNouns = [...baseCleanRes.removedNouns];

    if (s.deduplicateLighting !== false) {
      const lightSeen = new Set();
      baseTags = baseTags.filter(tag => {
        if (!/lighting|light\b/i.test(tag)) return true;
        const sig = tag.toLowerCase().split(/\s+/).sort().join(' ');
        if (lightSeen.has(sig)) return false;
        lightSeen.add(sig);
        return true;
      });
    }

    // Match characters in scene (filtering out any fake inanimate prop entries like {"name":"Top hat",...})
    const castList = Array.isArray(instruction?.cast) ? instruction.cast : [];
    const matched = [];
    const REMOVED_ACC_RE = /\b(top hat|fedora|witch hat|wizard hat|sun hat|straw hat|santa hat|hat|cap|beret|crown|tiara|glasses|sunglasses|eyewear|goggles|monocle|mask|blindfold)\b/i;

    if (castList.length > 0) {
      for (const rawItem of castList) {
        const sheet = findCharacterByName(rawItem.name);
        if (isPov && sheet?.role === 'user') continue;
        if (isInanimateCastEntry(rawItem, sheet)) {
          const propText = [rawItem.name, rawItem.pose, rawItem.outfit, rawItem.tags].filter(Boolean).join(', ');
          const propMatch = propText.match(REMOVED_ACC_RE);
          if (propMatch) {
            const noun = propMatch[1].toLowerCase().trim();
            inferredRemovedNouns.push(noun);
            if (/hat$/i.test(noun) && noun !== 'hat') inferredRemovedNouns.push('hat');
          }
          continue;
        }
        const { cleanItem, removedNouns } = sanitizeCastItemForNegations(rawItem);
        matched.push({ item: cleanItem, sheet, removedNouns });
      }
    } else {
      const lower = rawPrompt.toLowerCase();
      for (const sheet of (isFanficMode() ? getActiveCharactersForCurrentBot() : state.characters)) {
        if (isPov && sheet.role === 'user') continue;
        const names = [sheet.name, ...splitTags(sheet.aliases)].map(n => n.toLowerCase()).filter(Boolean);
        const mentioned = names.some(n => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(lower));
        if (sheet.alwaysSend || mentioned) {
          matched.push({ item: { name: sheet.name, tags: '', hair: '', undesired: '' }, sheet, removedNouns: [] });
        }
      }
    }

    const curChatIdForCont = typeof getCurrentChatId === 'function' ? String(getCurrentChatId() || '') : '';
    const prevCont = curChatIdForCont ? lastSceneContinuityByChat.get(curChatIdForCont) : null;
    const xs = spacedX(matched.length);
    const charEntries = matched.map(({ item, sheet, removedNouns }, idx) => {
      const requestedFormName = item.form || item.version || item.ref_section || '';
      const activeForm = findCharacterForm(sheet, requestedFormName);
      const charName = sheet?.name || item.name || ('Perso ' + (idx + 1));
      const prevChar = prevCont?.chars?.find(c => c.key === charName.toLowerCase());
      const patchedItem = (prevChar && prevChar.outfit && item?.outfit)
        ? { ...item, outfit: restoreGarmentColorsFromPrev(item.outfit, prevChar.outfit) }
        : item;
      const pos = buildCharPositive(sheet, patchedItem, activeForm, removedNouns, isNsfw);
      const x = Number.isFinite(Number(patchedItem.x))
        ? Number(patchedItem.x)
        : Number.isFinite(Number(sheet?.customX)) && sheet?.customX !== null && sheet?.customX !== ''
        ? Number(sheet.customX)
        : (xs[idx] ?? 0.5);
      const y = Number.isFinite(Number(patchedItem.y)) ? Number(patchedItem.y) : 0.5;
      return {
        name: charName,
        sheet,
        item: patchedItem,
        activeForm,
        removedNouns: removedNouns || [],
        pos,
        x: Math.min(1, Math.max(0, x)),
        y: Math.min(1, Math.max(0, y)),
      };
    }).filter(e => e.pos);

    const hasAnimalInScene = matched.some(({ item, sheet }) => computeCastOutfitState(item, findCharacterForm(sheet, item.form || item.version || item.ref_section || '')).isFeralForm) ||
      (/\b(1cat|1dog|cat on lap|holding cat|holding dog|walking dog|stray cat|house cat|black cat|tabby cat|puppy|kitten|quadruped|feral)\b/i.test(allSceneSignal) &&
       !/\b(catgirl|catboy)\b/i.test(allSceneSignal));
    if (charEntries.length >= 2 || hasAnimalInScene) {
      baseTags = baseTags.filter(t => !/^solo$/i.test(t.trim()));
      const hasMultiBoys = baseTags.some(t => /^(?:[2-9]boys|multiple boys)$/i.test(t.trim()));
      const hasMultiGirls = baseTags.some(t => /^(?:[2-9]girls|multiple girls)$/i.test(t.trim()));
      if (hasMultiBoys) baseTags = baseTags.filter(t => !/^1boy$/i.test(t.trim()));
      if (hasMultiGirls) baseTags = baseTags.filter(t => !/^1girl$/i.test(t.trim()));
      // Fix wrong solo count tag (e.g. "1boy" emitted for 2 male characters in yaoi/sex scene)
      if (!isPov && charEntries.length === 2) {
        const maleCount = charEntries.filter(e =>
          /\b(1boy|boy|young man|mature male|male|man|bishounen|bara)\b/i.test(e.pos) &&
          !/\b(1girl|girl|woman|female)\b/i.test(e.sheet?.genderTag || '')
        ).length;
        const femaleCount = charEntries.filter(e =>
          /\b(1girl|girl|woman|female)\b/i.test(e.pos) &&
          !/\b(1boy|boy|male|man)\b/i.test(e.sheet?.genderTag || '')
        ).length;
        const has2Boys = baseTags.some(t => /^2boys$/i.test(t.trim()));
        const has2Girls = baseTags.some(t => /^2girls$/i.test(t.trim()));
        const hasMixed = baseTags.some(t => /^1girl$/i.test(t.trim())) && baseTags.some(t => /^1boy$/i.test(t.trim()));
        if (!has2Boys && !hasMixed && (maleCount === 2 || /\byaoi\b/i.test(rawPrompt))) {
          baseTags = baseTags.map(t => /^1boy$/i.test(t.trim()) ? '2boys' : t);
          if (!baseTags.some(t => /^2boys$/i.test(t.trim()))) {
            baseTags.splice(Math.min(prefixTags.length, baseTags.length), 0, '2boys');
          }
          baseTags = dedupeTags(baseTags);
        } else if (!has2Girls && !hasMixed && (femaleCount === 2 || /\byuri\b/i.test(rawPrompt))) {
          baseTags = baseTags.map(t => /^1girl$/i.test(t.trim()) ? '2girls' : t);
          if (!baseTags.some(t => /^2girls$/i.test(t.trim()))) {
            baseTags.splice(Math.min(prefixTags.length, baseTags.length), 0, '2girls');
          }
          baseTags = dedupeTags(baseTags);
        }
      }
    } else if (
      charEntries.length === 1 &&
      !isPov &&
      !baseTags.some(t => /^solo$/i.test(t.trim())) &&
      !/\b(2girls|2boys|1girl, 1boy|multiple|crowd|group|another|pov hands|holding hands|grabbed)\b/i.test(allSceneSignal)
    ) {
      const insertAt = Math.min(prefixTags.length, baseTags.length);
      baseTags.splice(insertAt, 0, 'solo');
      baseTags = dedupeTags(baseTags);
    }

    const isVeryDistant = /\b(very far|far away|far background|distant silhouette|opposite ends|across the street|across the hall|down the hall|far end of|meters away|yards away|across the courtyard|far across)\b/i.test(allSceneSignal);
    const isOppositeOrDistant = isVeryDistant || /\b(opposite|across from|far apart|distance between|other end|other side|wide space|across the (?:room|bar|counter|table|hall|street|bed|couch))\b/i.test(allSceneSignal);
    const isNearbyOrClose = isClose || /\b(side by side|shoulder to shoulder|almost touching|within arm'?s reach|huddled together|pressed close|pressed together|leaning against each other|standing close to each other|sitting close together|chest to chest|forehead to forehead)\b/i.test(allSceneSignal);
    if (isOppositeOrDistant) {
      baseTags = baseTags.filter(t => !/^(?:sitting side by side|standing side by side|leaning close|leaning toward each other)$/i.test(t.trim()));
    }
    if (charEntries.length === 2 && !isClose) {
      const [first, second] = charEntries[0].x <= charEntries[1].x
        ? [charEntries[0], charEntries[1]]
        : [charEntries[1], charEntries[0]];
      const gap = second.x - first.x;
      if (isVeryDistant) {
        if (gap < 0.56) {
          first.x = Math.min(first.x, 0.19);
          second.x = Math.max(second.x, 0.81);
        }
        // Profondeur de champ : évite un petit personnage lointain difforme en gardant l'un net et l'autre flouté.
        if (!baseTags.some(t => /\b(depth of field|bokeh|blurry foreground|blurry background|out of focus)\b/i.test(t))) {
          baseTags.push('depth of field');
        }
        if (!/\b(blurry foreground|blurry background|out-of-focus|out of focus|over[- ]the[- ]shoulder|from behind)\b/i.test(allSceneSignal)) {
          baseTags.push('blurry background');
        }
      } else if (isOppositeOrDistant) {
        if (gap < 0.48) {
          first.x = Math.min(first.x, 0.22);
          second.x = Math.max(second.x, 0.78);
        }
      } else if (isNearbyOrClose) {
        // Proximité réelle sans contact physique : garder un écart naturel (~0.32–0.44) pour éviter qu'ils se chevauchent.
        const mid = Math.min(0.68, Math.max(0.32, (first.x + second.x) / 2));
        if (gap > 0.48) {
          first.x = Number(Math.max(0.18, mid - 0.19).toFixed(2));
          second.x = Number(Math.min(0.82, mid + 0.19).toFixed(2));
        } else if (gap < 0.26) {
          first.x = Number(Math.max(0.16, mid - 0.14).toFixed(2));
          second.x = Number(Math.min(0.84, mid + 0.14).toFixed(2));
        }
      } else if (gap < 0.30) {
        // Distance normale / conversation : empêcher le regroupement trop serré ou la superposition.
        const mid = Math.min(0.66, Math.max(0.34, (first.x + second.x) / 2));
        first.x = Number(Math.max(0.16, mid - 0.18).toFixed(2));
        second.x = Number(Math.min(0.84, mid + 0.18).toFixed(2));
      }
      first.x = Number(Math.min(0.85, Math.max(0.15, first.x)).toFixed(2));
      second.x = Number(Math.min(0.85, Math.max(0.15, second.x)).toFixed(2));
    }

    // Promotion automatique des assises (tabourets, chaises, banc, canapé) dans le prompt global pour éviter un perso qui « flotte ».
    const SEATED_FURNITURE = [
      { re: /\b(?:seated on|sitting on|sat on|half-risen off|rising from|getting up from)\s+(?:a |an |the |her |his |their )?(?:wooden |bar |high |plastic |metal |kitchen )?stools?\b/i, sing: 'wooden stool', plur: 'wooden stools', check: /\bstools?\b/i },
      { re: /\b(?:seated on|sitting on|sat on|half-risen off|rising from|getting up from)\s+(?:a |an |the |her |his |their )?(?:wooden |dining |office |folding |kitchen )?chairs?\b/i, sing: 'chair', plur: 'chairs', check: /\b(?:chair|chairs|armchair)\b/i },
      { re: /\b(?:seated on|sitting on|sat on|half-risen off|rising from)\s+(?:a |an |the |her |his |their )?(?:wooden |park )?bench\b/i, sing: 'bench', plur: 'benches', check: /\bbench\b/i },
      { re: /\b(?:seated on|sitting on|sat on|half-risen off|rising from)\s+(?:a |an |the |her |his |their )?(?:sofa|couch)\b/i, sing: 'sofa', plur: 'sofa', check: /\b(?:sofa|couch)\b/i },
    ];
    for (const furn of SEATED_FURNITURE) {
      const seatedMatches = charEntries.filter(e => furn.re.test([e.item?.pose, e.item?.tags].filter(Boolean).join(', ')));
      if (seatedMatches.length > 0 && !baseTags.some(t => furn.check.test(t))) {
        baseTags.push(seatedMatches.length >= 2 ? furn.plur : furn.sing);
      }
      // Aligner sur la même rangée (même y) les personnages assis côte à côte sur le même type d'assise.
      if (seatedMatches.length >= 2) {
        const ys = seatedMatches.map(e => e.y);
        if (Math.max(...ys) - Math.min(...ys) <= 0.10) {
          const avgY = Number((ys.reduce((a, b) => a + b, 0) / ys.length).toFixed(2));
          seatedMatches.forEach(e => { e.y = avgY; });
        }
      }
    }

    // Continuité gauche/droite entre images consécutives du même chat (évite que Sam & Bucky s'inversent sans raison).
    if (charEntries.length === 2 && prevCont?.chars?.length >= 2) {
      const explicitlySwapped = /\b(swap|switch|trade places|walk(?:ed|s)? past|move(?:d|s)? past|circle(?:d|s)? around|step(?:ped|s)? behind|behind him|behind her|behind them)\b/i.test(allSceneSignal);
      const pA = prevCont.chars.find(c => c.key === charEntries[0].name.toLowerCase());
      const pB = prevCont.chars.find(c => c.key === charEntries[1].name.toLowerCase());
      if (!explicitlySwapped && pA && pB && Math.abs(pA.x - pB.x) >= 0.12 && Math.abs(charEntries[0].x - charEntries[1].x) >= 0.12) {
        const prevOrder = pA.x < pB.x;
        const curOrder = charEntries[0].x < charEntries[1].x;
        if (prevOrder !== curOrder) {
          const tmpX = charEntries[0].x;
          charEntries[0].x = charEntries[1].x;
          charEntries[1].x = tmpX;
          charEntries.forEach(e => {
            e.pos = e.pos.replace(/\bfacing (left|right)\b/gi, (_, dir) => 'facing ' + (dir.toLowerCase() === 'left' ? 'right' : 'left'));
          });
        }
      }
    }

    // Séparation visuelle explicite si un comptoir, îlot ou bar se trouve entre deux personnages.
    if (charEntries.length === 2) {
      const DIVIDER_BEHIND_RE = /\bbehind (?:a |an |the )?(?:(kitchen island|kitchen counter|bar counter|island|counter|bar))\b/i;
      const poses = charEntries.map(e => [e.item?.pose, e.item?.tags].filter(Boolean).join(', '));
      const m0 = poses[0].match(DIVIDER_BEHIND_RE);
      const m1 = poses[1].match(DIVIDER_BEHIND_RE);
      const behindIdx = m0 && !m1 ? 0 : m1 && !m0 ? 1 : -1;
      if (behindIdx >= 0) {
        const rawNoun = (behindIdx === 0 ? m0[1] : m1[1]).toLowerCase();
        const dividerNoun = rawNoun === 'island' ? 'kitchen island' : rawNoun === 'counter' ? (/kitchen/i.test(allSceneSignal) ? 'kitchen counter' : 'counter') : rawNoun;
        const baseCheck = baseTags.join(', ').toLowerCase();
        const [leftEntry, rightEntry] = charEntries[0].x <= charEntries[1].x
          ? [charEntries[0], charEntries[1]]
          : [charEntries[1], charEntries[0]];
        // Laisser assez d'espace au centre (écart >= 0.48) pour que le comptoir tienne réellement entre les deux.
        if (rightEntry.x - leftEntry.x < 0.48) {
          leftEntry.x = Number(Math.min(leftEntry.x, 0.24).toFixed(2));
          rightEntry.x = Number(Math.max(rightEntry.x, 0.76).toFixed(2));
        }
        // En NovelAI 5, un comptoir sépare réellement gauche/droite en vue de profil (side view), pas en trois-quarts serré.
        const hasExplicitOts = /\b(over[- ]the[- ]shoulder|from behind)\b/i.test(baseCheck);
        if (!hasExplicitOts) {
          baseTags = baseTags.map(t => /^three-quarter view$/i.test(t.trim()) ? 'side view' : t);
          if (!baseTags.some(t => /\b(side view|from side|profile)\b/i.test(t))) {
            baseTags.push('side view');
          }
          if (!/\bfacing (?:right|left|away|viewer)\b/i.test(leftEntry.pos)) {
            leftEntry.pos = leftEntry.pos + ', facing right';
          }
          if (!/\bfacing (?:right|left|away|viewer)\b/i.test(rightEntry.pos)) {
            rightEntry.pos = rightEntry.pos + ', facing left';
          }
        }
        // Garder un cadrage assez large (cowboy shot) pour voir la taille/tablier au-dessus du comptoir.
        if (/\b(?:apron|waist|cinched|skirt)\b/i.test(charEntries.map(e => e.pos).join(', '))) {
          baseTags = baseTags.map(t => /^medium shot$/i.test(t.trim()) ? 'cowboy shot' : t);
        }
        // Éviter le doublon ("kitchen counter between them" + "kitchen counter").
        baseTags = baseTags.filter(t => t.trim().toLowerCase() !== dividerNoun);
        if (!/\b(?:between them|separated by|across (?:the )?(?:counter|island|bar)|opposite sides)\b/i.test(baseTags.join(', ').toLowerCase())) {
          baseTags.push(dividerNoun + ' between them');
        }
        baseTags = dedupeTags(baseTags);
      }
    }

    // Espacement propre pour les scènes de groupe (3–4 personnages) afin qu'aucun perso ne soit placé derrière un autre.
    if (charEntries.length >= 3) {
      const minGap = charEntries.length >= 4 ? 0.18 : 0.22;
      const sorted = [...charEntries].sort((a, b) => a.x - b.x);
      sorted.forEach(e => { e.x = Number(Math.min(0.88, Math.max(0.12, e.x)).toFixed(2)); });
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].x - sorted[i - 1].x < minGap) {
          sorted[i].x = Number(Math.min(0.88, sorted[i - 1].x + minGap).toFixed(2));
        }
      }
      for (let i = sorted.length - 2; i >= 0; i--) {
        if (sorted[i + 1].x - sorted[i].x < minGap) {
          sorted[i].x = Number(Math.max(0.12, sorted[i + 1].x - minGap).toFixed(2));
        }
      }
    }

    const isHoldingHandsOnly = charEntries.length === 2 &&
      /\b(?:holding hands|holding another'?s hand)\b/i.test(allSceneSignal) &&
      !/\b(embrace|hugging|kissing|cuddling|sex|straddling|missionary|cowgirl|doggy style|spooning|carrying|baby|infant|toddler)\b/i.test(allSceneSignal);
    if (isHoldingHandsOnly) {
      const [first, second] = charEntries[0].x <= charEntries[1].x
        ? [charEntries[0], charEntries[1]]
        : [charEntries[1], charEntries[0]];
      if (second.x - first.x < 0.28) {
        const mid = Math.min(0.64, Math.max(0.36, (first.x + second.x) / 2));
        first.x = Number(Math.max(0.18, mid - 0.16).toFixed(2));
        second.x = Number(Math.min(0.82, mid + 0.16).toFixed(2));
      }
    }

    const needsFloorInFrame = charEntries.some(e => /\b(?:kneeling on (?:the )?floor|crouched on (?:the )?floor|sitting on (?:the )?floor|lying on (?:the )?floor)\b/i.test([e.item?.pose, e.item?.tags].filter(Boolean).join(', ')));
    if (needsFloorInFrame && !baseTags.some(t => /\b(full body|wide shot)\b/i.test(t))) {
      baseTags = baseTags.map(t => /^(?:cowboy shot|upper body|waist up)$/i.test(t.trim()) ? 'full body' : t);
      if (!baseTags.some(t => /\b(full body|wide shot)\b/i.test(t))) baseTags.push('full body');
      baseTags = dedupeTags(baseTags);
    }

    const isTightOrUpperFraming = !needsFloorInFrame && /\b(extreme close-up|close-up|portrait|upper body|cowboy shot|waist up|on table|on bar counter|bar counter|on desk|on bed)\b/i.test(allSceneSignal) && !/\b(full body|wide shot)\b/i.test(rawPrompt);
    if (isTightOrUpperFraming && !showsFloorFraming) {
      baseTags = baseTags.filter(t => {
        const clean = t.trim();
        if (/\b(?:on (?:the )?(?:floor|ground)|fallen (?:on|to) (?:the )?(?:floor|ground)|dropped .{0,30}(?:floor|ground)|lying on .{0,25}(?:floor|ground))\b/i.test(clean)) return false;
        if (/^(?:(?:wooden|wood|tile|tiled|stone|marble|concrete|carpeted|polished|dirty|wet|bar|tavern)\s+)?(?:floor|floorboards|ground)$/i.test(clean)) return false;
        return true;
      });
    }

    // Occluded genital piercings during penetration (prevents NovelAI from slapping a hidden piercing onto the partner!)
    const GENITAL_PIERCING_RE = /\b(prince albert(?: piercing)?|pa piercing|penis piercing|genital piercing|cock piercing|frenum piercing|cock ring|glans piercing|shaft piercing)\b/i;
    const isPenetrativeAct = charEntries.length >= 2 && (
      /\b(penetration|anal sex|vaginal|cowgirl position|reverse cowgirl|missionary|doggy style|mating press|standing sex|bouncing on cock|riding)\b/i.test(allSceneSignal) ||
      (/\b(anal|sex)\b/i.test(allSceneSignal) && /\b(straddling|boy on top|girl on top|bouncing|thrusting)\b/i.test(allSceneSignal))
    );
    const explicitlyShowsHiddenGenital = /\b(x-ray|cross-section|internal|pulling out|pulled out|glans visible|outside vagina|outside anus)\b/i.test(allSceneSignal);
    let strippedHiddenGenitalPiercing = false;
    if (isPenetrativeAct && !explicitlyShowsHiddenGenital) {
      charEntries.forEach(entry => {
        const origTags = splitTags(entry.pos);
        const kept = origTags.filter(t => {
          if (GENITAL_PIERCING_RE.test(t)) {
            strippedHiddenGenitalPiercing = true;
            return false;
          }
          return true;
        });
        entry.pos = kept.join(', ');
      });
    }

    charEntries.forEach((entry, idx) => {
      const others = charEntries.filter((_, oIdx) => oIdx !== idx).map(e => e.sheet);
      const otherPosTexts = charEntries.filter((_, oIdx) => oIdx !== idx).map(e => e.pos);
      entry.neg = buildCharNegative(entry.sheet, entry.item, others, isClose, entry.pos, entry.activeForm, isNsfw, entry.removedNouns, otherPosTexts);
    });

    let negTags = splitTags(s.negativePrompt);
    const wantsViewerGaze = /looking at viewer/i.test(rawPrompt) || charEntries.some(e => /looking at viewer/i.test(e.pos));
    if (!isPov && !wantsViewerGaze && charEntries.length >= 2 && !negTags.some(t => /looking at viewer/i.test(t))) {
      negTags.push('looking at viewer');
    }
    const isOverShoulder = /\bover[- ]the[- ]shoulder\b/i.test(allSceneSignal);
    const wantsNonFrontalAngle = !isOverShoulder && /\b(from side|side view|profile|from behind)\b/i.test(rawPrompt);
    if (!isPov && !wantsViewerGaze && charEntries.length >= 2 && wantsNonFrontalAngle && !negTags.some(t => /facing viewer/i.test(t))) {
      negTags.push('facing viewer');
    }
    if (isNsfw) {
      negTags = negTags.filter(t => !NSFW_DROP_NEG.has(t.toLowerCase()));
      if (!negTags.some(t => /censored bar|bar censor/i.test(t))) negTags.push('censored', 'bar censor', 'mosaic censoring');
    }
    if (strippedHiddenGenitalPiercing) {
      negTags.push('genital piercing', 'penis piercing', 'prince albert piercing');
    }

    // Si un personnage a perdu/retiré un accessoire emblématique (chapeau, lunettes, masque, etc.)
    // et que personne ne le porte ni ne le montre dans le décor, on bloque aussi son apparition hors-cadre dans mainNegative.
    const baseJoinedLower = baseTags.join(', ').toLowerCase();
    const allCharsPosLower = charEntries.map(e => e.pos.toLowerCase()).join(', ');
    const pushRemovedAccIfUnused = (rawNeg) => {
      const m = String(rawNeg || '').match(REMOVED_ACC_RE);
      if (!m) return;
      const coreNoun = m[1].toLowerCase().trim();
      if (!hasWholeTagOrWord(allCharsPosLower, coreNoun) && !hasWholeTagOrWord(baseJoinedLower, coreNoun)) {
        negTags.push(String(rawNeg).toLowerCase().trim());
        if (coreNoun !== String(rawNeg).toLowerCase().trim()) negTags.push(coreNoun);
      }
    };
    inferredRemovedNouns.forEach(pushRemovedAccIfUnused);
    charEntries.forEach(entry => {
      splitTags(entry.neg).forEach(pushRemovedAccIfUnused);
    });

    const baseCaption = baseTags.join(', ');
    const mainNegative = dedupeTags(negTags).join(', ');
    const ratio = resolveSceneAspectRatio(instruction, charEntries.length, baseCaption, s.defaultRatio || 'auto');
    const [width, height] = NOVEL_SIZES[ratio] || [832, 1216];
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const useCoords = charEntries.length > 1;
    const v5 = String(s.model || '').startsWith('nai-diffusion-5');

    const charCaptions = charEntries.map(e => ({ char_caption: e.pos, centers: [{ x: e.x, y: e.y }] }));
    const charNegCaptions = charEntries.map(e => ({ char_caption: e.neg, centers: [{ x: e.x, y: e.y }] }));

    const request = {
      action: 'generate',
      input: baseCaption,
      model: s.model || 'nai-diffusion-4-5-full',
      parameters: {
        params_version: 3,
        width,
        height,
        n_samples: 1,
        steps: Math.max(1, Math.min(50, Math.round(Number(s.steps) || 28))),
        scale: Math.max(0, Math.min(10, Number(s.promptGuidance) ?? 5)),
        cfg_rescale: Math.max(0, Math.min(1, Number(s.guidanceRescale) ?? 0)),
        ucPreset: Math.max(0, Math.min(3, Math.round(Number(s.ucPreset) ?? 0))),
        qualityToggle: false,
        seed,
        sampler: s.sampler || 'k_euler_ancestral',
        noise_schedule: s.noiseSchedule || 'karras',
        negative_prompt: mainNegative,
        use_coords: useCoords,
        v4_prompt: {
          caption: { base_caption: baseCaption, char_captions: charCaptions },
          use_coords: useCoords,
          use_order: true,
        },
        v4_negative_prompt: {
          caption: { base_caption: mainNegative, char_captions: charNegCaptions },
        },
      },
    };

    const nowTs = Date.now();
    const preciseChars = [];
    const charRefUsedByIdx = [];
    if (s.referenceMode === 'multi_precise') {
      charEntries.forEach((e, idx) => {
        if (preciseChars.length >= 4) return;
        const selectedRef = resolveSelectedRefForCharacter(e.sheet, e.item, e.activeForm);
        if (selectedRef) {
          preciseChars.push(selectedRef);
          charRefUsedByIdx[idx] = selectedRef.sectionName;
        }
      });
    }

    const meta = {
      id: 'img_' + nowTs + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'scene',
      timestamp: nowTs,
      dateLabel: formatFrDateTime(nowTs),
      createdAt: new Date(nowTs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      model: request.model,
      ratio,
      width,
      height,
      steps: request.parameters.steps,
      scale: request.parameters.scale,
      cfgRescale: request.parameters.cfg_rescale,
      ucPreset: request.parameters.ucPreset,
      sampler: request.parameters.sampler,
      noiseSchedule: request.parameters.noise_schedule,
      seed,
      mainPrompt: baseCaption,
      mainNegative,
      characters: charEntries.map((e, idx) => ({
        name: e.name,
        x: e.x,
        y: e.y,
        positive: e.pos,
        negative: e.neg,
        formUsed: e.activeForm?.name || '',
        refSectionUsed: charRefUsedByIdx[idx] || '',
      })),
      instruction,
    };

    return { request, meta, preciseChars, v5 };
  }

  function clonePromptSnapshot(meta) {
    return {
      mainPrompt: String(meta?.mainPrompt || ''),
      mainNegative: String(meta?.mainNegative || ''),
      ratio: String(meta?.ratio || ''),
      characters: Array.isArray(meta?.characters)
        ? meta.characters.map(c => ({
            name: String(c?.name || ''),
            x: Number.isFinite(Number(c?.x)) ? Number(c.x) : 0.5,
            y: Number.isFinite(Number(c?.y)) ? Number(c.y) : 0.5,
            positive: String(c?.positive || ''),
            negative: String(c?.negative || ''),
            formUsed: String(c?.formUsed || ''),
            refSectionUsed: String(c?.refSectionUsed || ''),
          }))
        : [],
    };
  }

  function getOriginalPromptSnapshot(meta) {
    if (meta?.originalPrompt && typeof meta.originalPrompt === 'object') {
      return clonePromptSnapshot(meta.originalPrompt);
    }
    return clonePromptSnapshot(meta);
  }

  function isPromptModifiedFromOriginal(meta, draft) {
    const orig = getOriginalPromptSnapshot(meta);
    const cur = draft || clonePromptSnapshot(meta);
    if (String(cur.mainPrompt || '').trim() !== String(orig.mainPrompt || '').trim()) return true;
    if (String(cur.mainNegative || '').trim() !== String(orig.mainNegative || '').trim()) return true;
    const curChars = Array.isArray(cur.characters) ? cur.characters : [];
    const origChars = Array.isArray(orig.characters) ? orig.characters : [];
    if (curChars.length !== origChars.length) return true;
    for (let i = 0; i < origChars.length; i++) {
      if (String(curChars[i]?.positive || '').trim() !== String(origChars[i]?.positive || '').trim()) return true;
      if (String(curChars[i]?.negative || '').trim() !== String(origChars[i]?.negative || '').trim()) return true;
    }
    return false;
  }

  function buildNovelRequestFromMetaPrompt(meta, editedDraft) {
    const s = state.settings;
    const baseCaption = String(editedDraft?.mainPrompt ?? meta?.mainPrompt ?? '').trim();
    const mainNegative = String(editedDraft?.mainNegative ?? meta?.mainNegative ?? '').trim();
    const srcChars = Array.isArray(editedDraft?.characters)
      ? editedDraft.characters
      : (Array.isArray(meta?.characters) ? meta.characters : []);
    const charEntries = srcChars
      .map(c => ({
        name: String(c?.name || ''),
        x: Number.isFinite(Number(c?.x)) ? Number(c.x) : 0.5,
        y: Number.isFinite(Number(c?.y)) ? Number(c.y) : 0.5,
        pos: String(c?.positive || '').trim(),
        neg: String(c?.negative || '').trim(),
        formUsed: String(c?.formUsed || ''),
        refSectionUsed: String(c?.refSectionUsed || ''),
      }))
      .filter(e => e.pos);

    const ratio = NOVEL_SIZES[editedDraft?.ratio]
      ? editedDraft.ratio
      : (NOVEL_SIZES[meta?.ratio] ? meta.ratio : (NOVEL_SIZES[s.defaultRatio] ? s.defaultRatio : '2:3'));
    const [width, height] = NOVEL_SIZES[ratio] || [meta?.width || 832, meta?.height || 1216];
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const useCoords = charEntries.length > 1;
    const v5 = String(s.model || meta?.model || '').startsWith('nai-diffusion-5');

    const charCaptions = charEntries.map(e => ({ char_caption: e.pos, centers: [{ x: e.x, y: e.y }] }));
    const charNegCaptions = charEntries.map(e => ({ char_caption: e.neg, centers: [{ x: e.x, y: e.y }] }));

    const request = {
      action: 'generate',
      input: baseCaption,
      model: s.model || meta?.model || 'nai-diffusion-4-5-full',
      parameters: {
        params_version: 3,
        width,
        height,
        n_samples: 1,
        steps: Math.max(1, Math.min(50, Math.round(Number(s.steps) || Number(meta?.steps) || 28))),
        scale: Math.max(0, Math.min(10, Number(s.promptGuidance ?? meta?.scale ?? 5))),
        cfg_rescale: Math.max(0, Math.min(1, Number(s.guidanceRescale ?? meta?.cfgRescale ?? 0))),
        ucPreset: Math.max(0, Math.min(3, Math.round(Number(s.ucPreset ?? meta?.ucPreset ?? 0)))),
        qualityToggle: false,
        seed,
        sampler: s.sampler || meta?.sampler || 'k_euler_ancestral',
        noise_schedule: s.noiseSchedule || meta?.noiseSchedule || 'karras',
        negative_prompt: mainNegative,
        use_coords: useCoords,
        v4_prompt: {
          caption: { base_caption: baseCaption, char_captions: charCaptions },
          use_coords: useCoords,
          use_order: true,
        },
        v4_negative_prompt: {
          caption: { base_caption: mainNegative, char_captions: charNegCaptions },
        },
      },
    };

    const preciseChars = [];
    if (s.referenceMode === 'multi_precise' && meta?.kind !== 'background') {
      charEntries.forEach((e) => {
        if (preciseChars.length >= 4) return;
        const sheet = findCharacterByName(e.name);
        if (!sheet) return;
        const activeForm = findCharacterForm(sheet, e.formUsed || e.refSectionUsed);
        const selectedRef = resolveSelectedRefForCharacter(sheet, { ref_section: e.refSectionUsed }, activeForm);
        if (selectedRef) preciseChars.push(selectedRef);
      });
    }

    const origSnap = getOriginalPromptSnapshot(meta);
    const nowTs = Date.now();
    const nextCharacters = charEntries.map(e => ({
      name: e.name,
      x: e.x,
      y: e.y,
      positive: e.pos,
      negative: e.neg,
      formUsed: e.formUsed,
      refSectionUsed: e.refSectionUsed,
    }));
    const nextMeta = {
      ...(meta || {}),
      id: (meta?.kind === 'background' ? 'bg_' : 'img_') + nowTs + '_' + Math.random().toString(36).slice(2, 6),
      kind: meta?.kind || 'scene',
      timestamp: nowTs,
      dateLabel: formatFrDateTime(nowTs),
      createdAt: new Date(nowTs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      model: request.model,
      ratio,
      width,
      height,
      steps: request.parameters.steps,
      scale: request.parameters.scale,
      cfgRescale: request.parameters.cfg_rescale,
      ucPreset: request.parameters.ucPreset,
      sampler: request.parameters.sampler,
      noiseSchedule: request.parameters.noise_schedule,
      seed,
      mainPrompt: baseCaption,
      mainNegative,
      characters: nextCharacters,
      originalPrompt: origSnap,
      customEdited: isPromptModifiedFromOriginal({ originalPrompt: origSnap }, {
        mainPrompt: baseCaption,
        mainNegative,
        characters: nextCharacters,
      }),
    };

    return { request, meta: nextMeta, preciseChars, v5 };
  }

  async function persistEditedPromptMeta(meta, draft, opts = {}) {
    const origSnap = getOriginalPromptSnapshot(meta);
    const mergedChars = (Array.isArray(meta?.characters) ? meta.characters : []).map((ch, idx) => ({
      ...ch,
      positive: String(draft?.characters?.[idx]?.positive ?? ch.positive ?? ''),
      negative: String(draft?.characters?.[idx]?.negative ?? ch.negative ?? ''),
    }));
    const nextMeta = {
      ...(meta || {}),
      mainPrompt: String(draft?.mainPrompt ?? meta?.mainPrompt ?? ''),
      mainNegative: String(draft?.mainNegative ?? meta?.mainNegative ?? ''),
      characters: mergedChars,
      originalPrompt: origSnap,
      customEdited: isPromptModifiedFromOriginal({ originalPrompt: origSnap }, {
        mainPrompt: draft?.mainPrompt ?? meta?.mainPrompt ?? '',
        mainNegative: draft?.mainNegative ?? meta?.mainNegative ?? '',
        characters: mergedChars,
      }),
    };
    if (nextMeta.id) savePromptRecord(nextMeta.id, nextMeta);
    let updatedRec = null;
    if (opts?.chatId && opts?.mesId) {
      updatedRec = await galleryUpdateItemMeta(opts.chatId, opts.mesId, opts.itemId || nextMeta.id || opts.itemIndex, nextMeta);
      if (updatedRec) opts.cardApi?.applyRecord?.(updatedRec);
    }
    opts?.onMetaSaved?.(nextMeta, updatedRec);
    return { meta: nextMeta, rec: updatedRec };
  }

  // NovelAI Precise Reference official preprocessing:
  // Fit & black-pad reference image to 1024x1536 (portrait), 1536x1024 (landscape) or 1472x1472 (square)
  async function preparePreciseRefPngDataUrl(dataUrl) {
    return new Promise((resolve) => {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const natW = img.naturalWidth || img.width || 1024;
          const natH = img.naturalHeight || img.height || 1024;
          const ar = natW / natH;
          let targetW = 1472;
          let targetH = 1472;
          if (ar < 0.85) {
            targetW = 1024;
            targetH = 1536;
          } else if (ar > 1.18) {
            targetW = 1536;
            targetH = 1024;
          }
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx2d = canvas.getContext('2d');
          ctx2d.fillStyle = '#000000';
          ctx2d.fillRect(0, 0, targetW, targetH);
          const scale = Math.min(targetW / natW, targetH / natH);
          const drawW = Math.round(natW * scale);
          const drawH = Math.round(natH * scale);
          const dx = Math.round((targetW - drawW) / 2);
          const dy = Math.round((targetH - drawH) / 2);
          ctx2d.drawImage(img, dx, dy, drawW, drawH);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      } catch (_) {
        resolve(dataUrl);
      }
    });
  }

  async function sendNovelAIRequest(request, preciseChars, v5) {
    const token = String(state.novelToken || '').trim();
    if (!token) throw new Error('Token NovelAI manquant. Renseignez-le dans l’onglet Scène.');
    const endpoint = String(state.novelEndpoint || 'https://image.novelai.net').replace(/\/+$/, '');

    let body = request;
    let headers = {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };

    if (Array.isArray(preciseChars) && preciseChars.length > 0) {
      const prepared = [];
      for (const r of preciseChars) {
        const paddedUrl = await preparePreciseRefPngDataUrl(r.dataUrl || r.preciseRefDataUrl);
        prepared.push({
          ...r,
          paddedUrl,
          baseCaption: r.refType === 'character&style' ? 'character&style' : 'character',
          strength: Math.max(0, Math.min(1, Number.isFinite(Number(r.strength)) ? Number(r.strength) : (Number(r.preciseRefStrength) || 0.85))),
          // NovelAI API secondary_strength is INVERTED vs. UI fidelity slider (0 = max fidelity, 1 = min fidelity)
          secondaryStrength: Math.max(0, Math.min(1, 1 - (Number.isFinite(Number(r.fidelity)) ? Number(r.fidelity) : (Number(r.preciseRefFidelity) || 0.85)))),
        });
      }

      if (v5) {
        const blobs = [];
        const cachedMeta = [];
        for (let i = 0; i < prepared.length; i++) {
          const res = await fetch(prepared[i].paddedUrl);
          const blob = await res.blob();
          const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
          blobs.push(blob);
          cachedMeta.push({ cache_secret_key: key, data: 'director_ref_' + i });
        }
        request.parameters.director_reference_images_cached = cachedMeta;
        request.parameters.director_reference_descriptions = prepared.map(r => ({ caption: { base_caption: r.baseCaption, char_captions: [] }, legacy_uc: false }));
        request.parameters.director_reference_information_extracted = prepared.map(() => 1);
        request.parameters.director_reference_strength_values = prepared.map(r => r.strength);
        request.parameters.director_reference_secondary_strength_values = prepared.map(r => r.secondaryStrength);
        request.parameters.normalize_reference_strength_multiple = true;

        const fd = new FormData();
        fd.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }), 'blob');
        blobs.forEach((b, i) => fd.append('director_ref_' + i, b, 'blob'));
        body = fd;
        headers = { Authorization: 'Bearer ' + token, Accept: 'application/json' };
        addDiag('Références', 'info', prepared.length + ' réf. V5 envoyée(s) : ' + prepared.map(r => r.charName + ' [' + r.sectionName + ']').join(', '));
      } else {
        request.parameters.director_reference_images = prepared.map(r => String(r.paddedUrl).split(',')[1] || '');
        request.parameters.director_reference_descriptions = prepared.map(r => ({ caption: { base_caption: r.baseCaption, char_captions: [] }, legacy_uc: false }));
        request.parameters.director_reference_information_extracted = prepared.map(() => 1);
        request.parameters.director_reference_strength_values = prepared.map(r => r.strength);
        request.parameters.director_reference_secondary_strength_values = prepared.map(r => r.secondaryStrength);
        request.parameters.normalize_reference_strength_multiple = true;
        addDiag('Références', 'info', prepared.length + ' réf. V4.5 envoyée(s) : ' + prepared.map(r => r.charName + ' [' + r.sectionName + ']').join(', '));
      }
    }

    const res = await fetch(endpoint + '/ai/generate-image', {
      method: 'POST',
      headers,
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      const err = new Error('NovelAI HTTP ' + res.status + (txt ? ' — ' + txt.slice(0, 160) : ''));
      addDiag('NovelAI', 'err', err.message);
      throw err;
    }
    const data = await res.json();
    const b64 = data?.images?.[0]?.image;
    if (typeof b64 !== 'string' || !b64.startsWith('iVBORw0KGgo')) {
      addDiag('NovelAI', 'err', 'Réponse PNG invalide reçue de NovelAI.');
      throw new Error('NovelAI n’a pas renvoyé d’image PNG valide.');
    }
    addDiag('NovelAI', 'ok', 'Image générée (' + request.parameters.width + 'x' + request.parameters.height + ', ' + request.model + ').');
    return 'data:image/png;base64,' + b64;
  }

  // -------------------------------------------------------------------------
  // 3. BACKGROUND ISOLÉ PAR BOT (UNIQUE AU BOT + RÉUTILISATION PAR LIEU)
  // -------------------------------------------------------------------------
  function setImportantStyle(el, prop, val) {
    if (!el?.style) return;
    if (typeof el.style.setProperty === 'function') {
      el.style.setProperty(prop, val, 'important');
    } else {
      const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      el.style[camel] = val;
    }
  }

  function clearImportantStyle(el, prop) {
    if (!el?.style) return;
    if (typeof el.style.removeProperty === 'function') {
      el.style.removeProperty(prop);
    } else {
      const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      el.style[camel] = '';
    }
  }

  let currentAppliedBgSig = '';
  const bgCompactCache = new Map();

  function installBgDomGuard() {
    if (bgDomObserver || typeof MutationObserver !== 'function') return;
    const bg1 = document.getElementById('bg1');
    const bgCustom = document.getElementById('bg_custom');
    if (!bg1 && !bgCustom) return;
    bgDomObserver = new MutationObserver(() => {
      if (isApplyingBgCss) return;
      if (!lastBgPreview?.dataUrl || !lastBgPreview?.botKey) return;
      const botCtx = getCurrentBotContext();
      if (!botCtx.isInChat || botCtx.botKey !== lastBgPreview.botKey) return;
      const sig = currentAppliedBgSig || lastBgPreview.dataUrl.slice(0, 64);
      const curBg1 = String(bg1?.style?.backgroundImage || '');
      const curBgCustom = String(bgCustom?.style?.backgroundImage || '');
      if ((bg1 && !curBg1.includes(sig)) || (bgCustom && !curBgCustom.includes(sig))) {
        applyChatBackgroundCss(lastBgPreview.dataUrl);
      }
    });
    const opts = { attributes: true, attributeFilter: ['style', 'class'] };
    if (bg1) bgDomObserver.observe(bg1, opts);
    if (bgCustom) bgDomObserver.observe(bgCustom, opts);
  }

  function applyChatBackgroundCss(dataUrl) {
    if (!dataUrl || !getCurrentBotContext().isInChat) return;
    const srcKey = dataUrl.slice(0, 80) + ':' + dataUrl.length;
    const effectiveUrl = bgCompactCache.get(srcKey) || dataUrl;
    currentAppliedBgSig = effectiveUrl.slice(0, 64);
    isApplyingBgCss = true;
    try {
      const applyToEl = (el) => {
        if (!el) return;
        el.dataset.op4BgApplied = '1';
        setImportantStyle(el, 'background-image', 'url("' + effectiveUrl + '")');
        setImportantStyle(el, 'background-size', 'cover');
        setImportantStyle(el, 'background-position', 'center');
        setImportantStyle(el, 'background-repeat', 'no-repeat');
        setImportantStyle(el, 'opacity', '1');
        setImportantStyle(el, 'display', 'block');
      };
      applyToEl(document.getElementById('bg1'));
      applyToEl(document.getElementById('bg_custom'));
      installBgDomGuard();
    } finally {
      isApplyingBgCss = false;
    }
    if (isLightweightImagesEnabled() && !bgCompactCache.has(srcKey) && dataUrl.length > 220000) {
      makeDisplayImageDataUrl(dataUrl, 1280, 0.80).then(compact => {
        if (!compact || compact === dataUrl) return;
        if (bgCompactCache.size >= 2) bgCompactCache.delete(bgCompactCache.keys().next().value);
        bgCompactCache.set(srcKey, compact);
        if (lastBgPreview?.dataUrl === dataUrl) {
          applyChatBackgroundCss(dataUrl);
        }
      }).catch(() => {});
    }
  }

  function clearChatBackgroundCss() {
    isApplyingBgCss = true;
    try {
      const clearEl = (el) => {
        if (!el || el.dataset?.op4BgApplied !== '1') return;
        clearImportantStyle(el, 'background-image');
        clearImportantStyle(el, 'background-size');
        clearImportantStyle(el, 'background-position');
        clearImportantStyle(el, 'background-repeat');
        clearImportantStyle(el, 'opacity');
        clearImportantStyle(el, 'display');
        delete el.dataset.op4BgApplied;
      };
      clearEl(document.getElementById('bg1'));
      clearEl(document.getElementById('bg_custom'));
    } finally {
      isApplyingBgCss = false;
    }
  }

  function saveChatBgPointer(chatKey, botKey, meta, cleared = false) {
    if (!chatKey || chatKey === 'global' || !botKey) return;
    try {
      const raw = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}') || {};
      const chats = raw.chats && typeof raw.chats === 'object' ? { ...raw.chats } : {};
      if (cleared) {
        chats[chatKey] = { id: '', botKey, cleared: true };
      } else if (meta?.id) {
        chats[chatKey] = {
          id: meta.id,
          botKey,
          name: meta.name || 'Décor',
          locationKey: meta.locationKey || slugKey(meta.name || ''),
        };
      }
      localStorage.setItem(BG_CACHE_KEY, JSON.stringify({ chats }));
    } catch (_) {}
  }

  function clearChatBgPointer(chatKey) {
    if (!chatKey) return;
    try {
      const raw = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}') || {};
      if (raw.chats && typeof raw.chats === 'object') {
        delete raw.chats[chatKey];
        localStorage.setItem(BG_CACHE_KEY, JSON.stringify({ chats: raw.chats }));
      } else {
        delete raw[chatKey];
        localStorage.setItem(BG_CACHE_KEY, JSON.stringify(raw));
      }
    } catch (_) {}
  }

  async function galleryGetAllRawRecords() {
    const db = await openGalleryDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function getBotSavedBackgrounds(botKey, adoptCtx = null) {
    if (!botKey) return [];
    const db = await openGalleryDB();
    if (!db) return [];
    const out = [];
    const orphans = [];
    let allBgCount = 0;
    const activeChatKey = adoptCtx?.chatKey || getCurrentChatId();
    const botCtx = adoptCtx?.botCtx || getCurrentBotContext();
    const botSlug = slugKey(botCtx?.botName || '');
    const mutatedRecs = [];

    await new Promise((resolve) => {
      try {
        const tx = db.transaction(GALLERY_STORE, 'readonly');
        const req = tx.objectStore(GALLERY_STORE).openCursor();
        req.onsuccess = (ev) => {
          const cursor = ev.target?.result;
          if (!cursor) {
            resolve();
            return;
          }
          const rec = cursor.value;
          if (rec && Array.isArray(rec.items)) {
            let recMutated = false;
            rec.items.forEach((item, idx) => {
              if (!item?.dataUrl) return;
              const m = item.meta || {};
              if (m.kind !== 'background') return;
              allBgCount++;

              // Auto-adopt legacy pre-v4.8.3 backgrounds belonging to this exact chat or bot!
              if (!m.botKey && botCtx?.isInChat && botCtx.botKey === botKey) {
                const itemChat = String(m.chatKey || '');
                const belongsByChat = itemChat && itemChat !== 'global' && (
                  itemChat === activeChatKey ||
                  (botCtx.rawCharIdx && itemChat === botCtx.rawCharIdx) ||
                  (botSlug && botSlug !== 'default' && slugKey(itemChat).startsWith(botSlug + '_'))
                );
                if (belongsByChat) {
                  m.botKey = botKey;
                  m.botName = botCtx.botName || '';
                  if (!m.cleanPrompt && m.mainPrompt) m.cleanPrompt = m.mainPrompt;
                  recMutated = true;
                }
              }

              const entry = {
                key: rec.key,
                chatId: rec.chatId,
                mesId: rec.mesId,
                itemId: item.id || m.id || String(idx),
                dataUrl: item.dataUrl,
                thumbUrl: item.thumbUrl || '',
                meta: m,
                createdAt: m.dateLabel || item.createdAt || m.createdAt || '',
                timestamp: extractTimestampFromMeta(m, item.createdAt),
              };

              if (m.botKey === botKey) {
                out.push(entry);
              } else if (!m.botKey) {
                orphans.push(entry);
              }
            });
            if (recMutated) mutatedRecs.push(rec);
          }
          cursor.continue();
        };
        req.onerror = () => resolve();
      } catch (_) {
        resolve();
      }
    });

    for (const rec of mutatedRecs) {
      await galleryPutRecord(rec).catch(() => {});
    }
    out.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    orphans.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    legacyOrphanBgsCache = orphans;
    totalBgInDbCount = allBgCount;
    return out;
  }

  async function assignOrphanBgToCurrentBot(item) {
    const botCtx = getCurrentBotContext();
    const chatKey = getCurrentChatId();
    if (!botCtx.isInChat || !botCtx.botKey || !item) return false;
    const rec = await galleryGetRecord(item.chatId, item.mesId);
    if (rec && Array.isArray(rec.items)) {
      rec.items.forEach(it => {
        if ((it.id || it.meta?.id) === item.itemId || rec.items.length === 1) {
          it.meta = {
            ...(it.meta || {}),
            botKey: botCtx.botKey,
            botName: botCtx.botName,
            chatKey,
          };
          if (!it.meta.cleanPrompt && it.meta.mainPrompt) it.meta.cleanPrompt = it.meta.mainPrompt;
          item.meta = it.meta;
        }
      });
      await galleryPutRecord(rec).catch(() => {});
    }
    await applySavedBackgroundItem(item);
    botSavedBgsCache = await getBotSavedBackgrounds(botCtx.botKey, { botCtx, chatKey });
    renderPanel();
    return true;
  }

  const BG_MATCH_STOP = new Set([
    'the','a','an','of','in','at','on','to','and','or','with','no','humans','scenery','detailed','background',
    'indoors','outdoors','le','la','les','de','du','des','un','une','en','au','aux','et','dans','sous','sur','pour','decor','lieu',
  ]);

  function tokenizeBgTerms(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\s+/)
      .filter(w => w && w.length >= 2 && !BG_MATCH_STOP.has(w));
  }

  function extractBgMoodGroup(str) {
    const s = String(str || '').toLowerCase();
    const time = /\b(night|midnight|moonlight|nuit|minuit)\b/.test(s)
      ? 'night'
      : /\b(sunset|dusk|evening|twilight|crepuscule|crépuscule|soir)\b/.test(s)
      ? 'dusk'
      : /\b(day|daylight|morning|afternoon|noon|sunny|jour|matin|apres-midi|après-midi)\b/.test(s)
      ? 'day'
      : '';
    const weather = /\b(rain|rainy|storm|thunder|downpour|pluie|orage)\b/.test(s)
      ? 'rain'
      : /\b(snow|snowy|blizzard|neige)\b/.test(s)
      ? 'snow'
      : '';
    return { time, weather };
  }

  function findMatchingBotBackground(botBgs, targetName, targetPrompt = '') {
    if (!Array.isArray(botBgs) || botBgs.length === 0) return null;
    const targetNameSlug = slugKey(targetName);
    const targetAll = String(targetName || '') + ' ' + String(targetPrompt || '');
    const targetAllNorm = targetAll.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const targetMood = extractBgMoodGroup(targetAll);
    const targetNameTerms = tokenizeBgTerms(targetName);
    const targetAllTerms = new Set(tokenizeBgTerms(targetAll));

    let best = null;
    let bestScore = 0;

    for (const bg of botBgs) {
      const bgName = String(bg.meta?.name || '');
      const bgPrompt = String(bg.meta?.cleanPrompt || bg.meta?.mainPrompt || '');
      const bgAll = bgName + ' ' + bgPrompt;
      const bgMood = extractBgMoodGroup(bgAll);

      // Don't reuse a daytime/clear background for a rainy/night scene or vice-versa
      if (targetMood.time && bgMood.time && targetMood.time !== bgMood.time) continue;
      if (targetMood.weather && bgMood.weather !== targetMood.weather) continue;
      if (!targetMood.weather && bgMood.weather) continue;

      if (targetName && slugKey(bgName) === targetNameSlug && targetNameSlug !== 'default' && targetNameSlug !== 'decor') {
        return bg;
      }

      const bgNameTerms = tokenizeBgTerms(bgName);
      if (targetNameTerms.length > 0 && bgNameTerms.length > 0) {
        const bgSet = new Set(bgNameTerms);
        const sharedName = targetNameTerms.filter(t => bgSet.has(t)).length;
        const nameRatio = sharedName / Math.max(targetNameTerms.length, bgNameTerms.length);
        if (nameRatio >= 0.7 && sharedName >= 1) {
          const score = 2 + nameRatio;
          if (score > bestScore) {
            bestScore = score;
            best = bg;
          }
          continue;
        }
      }

      // Direct location name match inside recent chat text / prompt (e.g. "bar du casino")
      const bgNameNorm = bgName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const bgEsc = bgNameNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (bgNameNorm.length >= 3 && bgNameNorm !== 'decor' && new RegExp('(?:^|[^a-z0-9])' + bgEsc + '(?:$|[^a-z0-9])').test(targetAllNorm)) {
        const score = 2.5 + Math.min(1, bgNameNorm.length / 20);
        if (score > bestScore) {
          bestScore = score;
          best = bg;
        }
        continue;
      }

      if (bgNameTerms.length >= 2 && bgNameTerms.every(t => targetAllTerms.has(t))) {
        const score = 1.8 + bgNameTerms.length * 0.1;
        if (score > bestScore) {
          bestScore = score;
          best = bg;
        }
        continue;
      }

      const bgAllTerms = new Set(tokenizeBgTerms(bgAll));
      if (targetAllTerms.size >= 2 && bgAllTerms.size >= 2) {
        let shared = 0;
        targetAllTerms.forEach(t => { if (bgAllTerms.has(t)) shared++; });
        const denom = Math.min(targetAllTerms.size, bgAllTerms.size);
        const overlap = denom > 0 ? shared / denom : 0;
        if (shared >= 3 && overlap >= 0.5) {
          if (overlap > bestScore) {
            bestScore = overlap;
            best = bg;
          }
        }
      }
    }
    return best;
  }

  async function applySavedBackgroundItem(item) {
    const botCtx = getCurrentBotContext();
    const chatKey = getCurrentChatId();
    if (!botCtx.isInChat || !botCtx.botKey || !item?.dataUrl) return false;
    if (item.meta?.botKey && item.meta.botKey !== botCtx.botKey) return false;

    applyChatBackgroundCss(item.thumbUrl || item.dataUrl);
    saveChatBgPointer(chatKey, botCtx.botKey, item.meta || { id: item.itemId, name: 'Décor' });
    lastBgPreview = {
      id: item.itemId,
      botKey: botCtx.botKey,
      name: item.meta?.name || 'Décor actuel',
      dataUrl: item.thumbUrl || item.dataUrl,
      prompt: item.meta?.mainPrompt || '',
      summary: item.meta?.weather || '',
      meta: item.meta || {},
    };
    lastAnalyzedBgKey = String(lastBgPreview.name || '').toLowerCase().trim();
    addDiag('Décor', 'ok', 'Décor de ' + botCtx.botName + ' réutilisé (0 Anlas) : ' + lastBgPreview.name);
    renderPanel();
    return true;
  }

  async function tryUploadBackgroundToST(dataUrl, filename) {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const fd = new FormData();
      fd.append('avatar', blob, filename);
      fd.append('background', blob, filename);
      const ctx = getCtx();
      const hdrs = ctx?.getRequestHeaders ? { ...ctx.getRequestHeaders() } : (typeof globalThis.getRequestHeaders === 'function' ? { ...globalThis.getRequestHeaders() } : {});
      delete hdrs['Content-Type'];
      const up = await fetch('/api/backgrounds/upload', { method: 'POST', headers: hdrs, body: fd });
      return up.ok;
    } catch (_) {
      return false;
    }
  }

  async function generateBackground({ name, prompt, saveToPresets = false }) {
    const s = state.settings;
    const botCtx = getCurrentBotContext();
    if (!botCtx.isInChat || !botCtx.botKey) {
      throw new Error('Ouvre d’abord le chat d’un bot pour lui créer un décor unique.');
    }
    const cleanDesc = String(prompt || '').trim();
    if (!cleanDesc) throw new Error('Décrivez le décor avant de générer.');

    const artistPrefix = s.backgroundKeepMainArtist !== false ? s.positivePrefix : (s.backgroundArtistPrefix || s.positivePrefix);
    const input = dedupeTags([
      ...splitTags(artistPrefix),
      ...splitTags(s.backgroundStyleSuffix || 'no humans, scenery, detailed background'),
      ...splitTags(cleanDesc),
    ]).join(', ');
    const negative = dedupeTags([
      ...splitTags(s.negativePrompt),
      ...splitTags(s.backgroundNegativeExtra || '1girl, 1boy, people, character, text'),
    ]).join(', ');

    const ratio = NOVEL_SIZES[s.backgroundRatio] ? s.backgroundRatio : '16:9';
    const [width, height] = NOVEL_SIZES[ratio];
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const request = {
      action: 'generate',
      input,
      model: s.model || 'nai-diffusion-4-5-full',
      parameters: {
        params_version: 3,
        width,
        height,
        n_samples: 1,
        steps: Math.max(1, Math.min(50, Math.round(Number(s.steps) || 28))),
        scale: Math.max(0, Math.min(10, Number(s.promptGuidance) ?? 5)),
        cfg_rescale: Math.max(0, Math.min(1, Number(s.guidanceRescale) ?? 0)),
        ucPreset: Math.max(0, Math.min(3, Math.round(Number(s.ucPreset) ?? 0))),
        qualityToggle: false,
        seed,
        sampler: s.sampler || 'k_euler_ancestral',
        noise_schedule: s.noiseSchedule || 'karras',
        negative_prompt: negative,
        use_coords: false,
        v4_prompt: {
          caption: { base_caption: input, char_captions: [] },
          use_coords: false,
          use_order: true,
        },
        v4_negative_prompt: {
          caption: { base_caption: negative, char_captions: [] },
        },
      },
    };

    const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(request, [], false));
    applyChatBackgroundCss(dataUrl);
    addDiag('Décor', 'ok', 'Décor unique créé pour ' + botCtx.botName + ' : ' + (name || 'Décor'));

    const slug = String(name || 'decor').toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32) || 'decor';
    const filename = 'opus_bg_' + slug + '.png';
    const uploaded = await tryUploadBackgroundToST(dataUrl, filename);

    const chatKey = getCurrentChatId();
    const bgTs = Date.now();
    const meta = {
      id: 'bg_' + bgTs + '_' + Math.random().toString(36).slice(2, 5),
      kind: 'background',
      botKey: botCtx.botKey,
      botName: botCtx.botName,
      chatKey,
      locationKey: slugKey(name || cleanDesc.slice(0, 40)),
      name: name || 'Décor',
      cleanPrompt: cleanDesc,
      timestamp: bgTs,
      dateLabel: formatFrDateTime(bgTs),
      createdAt: new Date(bgTs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      model: request.model,
      ratio,
      width,
      height,
      steps: request.parameters.steps,
      scale: request.parameters.scale,
      cfgRescale: request.parameters.cfg_rescale,
      ucPreset: request.parameters.ucPreset,
      sampler: request.parameters.sampler,
      noiseSchedule: request.parameters.noise_schedule,
      seed,
      mainPrompt: input,
      mainNegative: negative,
      characters: [],
      uploadedToST: uploaded,
    };
    savePromptRecord(meta.id, meta);
    await galleryAddImage(BG_CHAT_ID, meta.id, dataUrl, meta).catch(() => {});
    saveChatBgPointer(chatKey, botCtx.botKey, meta);

    lastBgPreview = { id: meta.id, botKey: botCtx.botKey, name: meta.name, dataUrl, prompt: input, meta };
    lastAnalyzedBgKey = String(meta.name || input || '').toLowerCase().trim();
    botSavedBgsCache = await getBotSavedBackgrounds(botCtx.botKey);

    if (saveToPresets) {
      state.backgrounds.unshift({
        id: 'bg-' + Date.now(),
        name: name || 'Nouveau décor',
        keywords: slug.replace(/_/g, ', '),
        prompt: cleanDesc,
        weather: '',
        timeOfDay: '',
      });
      saveState();
    }

    renderPanel();
    return { dataUrl, meta, uploaded };
  }

  // -------------------------------------------------------------------------
  // STUDIO PHOTO DE PROFIL (BOTS & PERSONAS — EXISTANTS OU NOUVEAUX)
  // -------------------------------------------------------------------------
  const DEFAULT_AVATAR_PROFILE_PREFIX = 'solo, upper body, waist up, portrait, centered, looking at viewer, detailed face, detailed eyes';
  const DEFAULT_AVATAR_PROFILE_NEGATIVE = 'full body, lower body, legs, feet, shoes, wide shot, distant view, multiple people, 2boys, 2girls, cropped head, out of frame head, text, watermark';

  function getStRequestHeaders({ omitContentType = false } = {}) {
    const ctx = getCtx();
    let hdrs = {};
    if (typeof ctx?.getRequestHeaders === 'function') {
      hdrs = { ...ctx.getRequestHeaders() };
    } else if (typeof globalThis.getRequestHeaders === 'function') {
      hdrs = { ...globalThis.getRequestHeaders() };
    }
    if (omitContentType) {
      delete hdrs['Content-Type'];
      delete hdrs['content-type'];
    }
    return hdrs;
  }

  function listBots() {
    const ctx = getCtx();
    const chars = Array.isArray(ctx?.characters) ? ctx.characters : [];
    return chars
      .map((card, index) => {
        if (!card || !card.avatar) return null;
        return {
          index,
          avatar: String(card.avatar),
          name: String(card.name || card.avatar),
          description: String(card.description || card.data?.description || ''),
          thumbUrl: appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(card.avatar), 'bot', card.avatar),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }

  function getActiveBotAvatarFile() {
    const ctx = getCtx();
    const idx = Number(ctx?.characterId);
    if (Number.isInteger(idx) && ctx?.characters?.[idx]?.avatar) {
      return String(ctx.characters[idx].avatar);
    }
    return '';
  }

  async function dataUrlToPngFile(dataUrl, filename = 'avatar.png') {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const mime = blob.type || 'image/png';
    return new File([blob], filename, { type: mime });
  }

  function buildAvatarPayload(opts = {}) {
    const s = state.settings || {};
    const useAutoPrefix = opts.useAutoPrefix !== undefined ? Boolean(opts.useAutoPrefix) : (s.avatarUseAutoPrefix !== false);
    const keepMainArtist = opts.keepMainArtist !== undefined ? Boolean(opts.keepMainArtist) : (s.avatarKeepMainArtist !== false);
    const artistPrefix = keepMainArtist
      ? (s.positivePrefix || '')
      : (opts.artistPrefix !== undefined ? opts.artistPrefix : (s.avatarArtistPrefix || s.positivePrefix || ''));
    const profilePrefix = opts.profilePrefix !== undefined
      ? String(opts.profilePrefix || '').trim()
      : String(s.avatarProfilePrefix || DEFAULT_AVATAR_PROFILE_PREFIX).trim();
    const profileNeg = opts.profileNegative !== undefined
      ? String(opts.profileNegative || '').trim()
      : String(s.avatarProfileNegative || DEFAULT_AVATAR_PROFILE_NEGATIVE).trim();

    const userPos = String(opts.positive || '').trim();
    const userNeg = String(opts.negative || '').trim();

    const posParts = [
      ...splitTags(artistPrefix),
      ...(useAutoPrefix ? splitTags(profilePrefix) : []),
      ...splitTags(userPos),
    ];
    const negParts = [
      ...splitTags(s.negativePrompt || ''),
      ...(useAutoPrefix ? splitTags(profileNeg) : []),
      ...splitTags(userNeg),
    ];

    const input = dedupeTags(posParts).join(', ');
    const negative = dedupeTags(negParts).join(', ');
    const allowedRatios = ['3:4', '1:1', '2:3', '4:5'];
    const rawRatio = String(opts.ratio || s.avatarRatio || '3:4').trim();
    const ratio = (allowedRatios.includes(rawRatio) && NOVEL_SIZES[rawRatio]) ? rawRatio : '3:4';
    const [width, height] = NOVEL_SIZES[ratio];
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];

    const request = {
      action: 'generate',
      input,
      model: s.model || 'nai-diffusion-4-5-full',
      parameters: {
        params_version: 3,
        width,
        height,
        n_samples: 1,
        steps: Math.max(1, Math.min(50, Math.round(Number(s.steps) || 28))),
        scale: Math.max(0, Math.min(10, Number(s.promptGuidance) ?? 5)),
        cfg_rescale: Math.max(0, Math.min(1, Number(s.guidanceRescale) ?? 0)),
        ucPreset: Math.max(0, Math.min(3, Math.round(Number(s.ucPreset) ?? 0))),
        qualityToggle: false,
        seed,
        sampler: s.sampler || 'k_euler_ancestral',
        noise_schedule: s.noiseSchedule || 'karras',
        negative_prompt: negative,
        use_coords: false,
        v4_prompt: {
          caption: { base_caption: input, char_captions: [] },
          use_coords: false,
          use_order: true,
        },
        v4_negative_prompt: {
          caption: { base_caption: negative, char_captions: [] },
        },
      },
    };

    const nowTs = Date.now();
    const targetName = String(opts.targetName || '').trim() || 'Profil';
    const targetType = opts.targetType === 'bot' ? 'bot' : opts.targetType === 'npc' ? 'npc' : 'persona';
    const meta = {
      id: 'av_' + nowTs + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'avatar',
      targetType,
      name: targetName,
      owner: targetName,
      cleanPositive: userPos,
      cleanNegative: userNeg,
      useAutoPrefix,
      profilePrefix: useAutoPrefix ? profilePrefix : '',
      timestamp: nowTs,
      dateLabel: formatFrDateTime(nowTs),
      createdAt: new Date(nowTs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      model: request.model,
      ratio,
      width,
      height,
      steps: request.parameters.steps,
      scale: request.parameters.scale,
      cfgRescale: request.parameters.cfg_rescale,
      ucPreset: request.parameters.ucPreset,
      sampler: request.parameters.sampler,
      noiseSchedule: request.parameters.noise_schedule,
      seed,
      mainPrompt: input,
      mainNegative: negative,
      characters: [],
    };
    return { request, meta };
  }

  async function generateAvatarImage(opts = {}) {
    if (!state.novelToken) {
      throw new Error('Configure d’abord ton token NovelAI dans l’onglet Scène.');
    }
    const cleanPos = String(opts.positive || '').trim();
    if (!cleanPos) {
      throw new Error('Écris au moins la description ou la pose dans le prompt positif.');
    }
    const { request, meta } = buildAvatarPayload(opts);
    const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(request, [], false));
    savePromptRecord(meta.id, meta);
    await galleryAddImage(AVATAR_CHAT_ID, meta.id, dataUrl, meta).catch(() => {});
    addDiag('Profil', 'ok', 'Photo de profil générée (' + meta.width + 'x' + meta.height + ', ' + meta.targetType + ' : ' + meta.name + ').');
    return { dataUrl, meta };
  }

  function avatarUrlMatchesFilename(rawSrc, filename) {
    const src = String(rawSrc || '');
    const clean = String(filename || '').trim();
    if (!src || !clean) return false;
    const lowerSrc = src.toLowerCase();
    const lowerClean = clean.toLowerCase();
    const encoded = encodeURIComponent(clean).toLowerCase();
    const plusEnc = encoded.replace(/%20/g, '+');
    if (lowerSrc.includes(encoded) || lowerSrc.includes(plusEnc) || lowerSrc.includes(lowerClean)) return true;
    try {
      const dec = decodeURIComponent(src).toLowerCase();
      if (dec.includes(lowerClean)) return true;
    } catch (_) {}
    return false;
  }

  function applyBustToUrl(url, bustTs) {
    const s = String(url || '');
    if (!s || /^data:/i.test(s)) return s;
    const stripped = s
      .replace(/([?&])t=\d+(&|$)/g, (m, p1, p2) => (p1 === '?' && p2 === '&' ? '?' : (p2 === '&' ? p1 : '')))
      .replace(/[?&]$/, '');
    const sep = stripped.includes('?') ? '&' : '?';
    return stripped + sep + 't=' + bustTs;
  }

  async function forceReloadAvatarCaches(kind, filename) {
    const clean = String(filename || '').trim();
    if (!clean) return;
    const enc = encodeURIComponent(clean);
    const urls = kind === 'persona'
      ? ['/thumbnail?type=persona&file=' + enc, '/User%20Avatars/' + enc]
      : ['/thumbnail?type=avatar&file=' + enc, '/characters/' + enc];
    await Promise.all(urls.map(u => fetch(u, { cache: 'reload' }).catch(() => {})));
  }

  function bustStAvatarImages(kind, filename, bustTs) {
    if (!filename) return;
    const bust = Number(bustTs) || Date.now();
    const isPersona = kind === 'persona';
    const isActivePersona = isPersona && filename === getCurrentPersonaId();
    const isActiveBot = !isPersona && filename === getActiveBotAvatarFile();

    const shouldBustImg = (img) => {
      const src = img.getAttribute('src') || '';
      if (!src || /^data:/i.test(src)) return false;
      const matchesFile = avatarUrlMatchesFilename(src, filename);
      if (matchesFile) {
        if (isPersona) {
          return /type=persona|\/user(?:%20|\s)avatars\//i.test(src);
        }
        return /type=avatar|\/characters\//i.test(src);
      }
      if (isActivePersona) {
        if (img.closest('#chat .mes[is_user="true"] .avatar')) return true;
        if (img.closest('#user_avatar_block .avatar.selected, .persona_management_current_avatar')) return true;
      }
      if (isActiveBot) {
        if (img.closest('#chat .mes[is_user="false"] .avatar')) return true;
        if (img.id === 'avatar_load_preview' || img.closest('#avatar_load_preview, #rm_button_selected_ch')) return true;
      }
      const host = img.closest('[data-avatar-id], [data-avatar], [avatar]');
      if (host) {
        const attrVal = host.getAttribute('data-avatar-id') || host.getAttribute('data-avatar') || host.getAttribute('avatar') || '';
        if (attrVal && attrVal.toLowerCase() === String(filename).toLowerCase()) return true;
      }
      return false;
    };

    document.querySelectorAll('img').forEach(img => {
      if (!shouldBustImg(img)) return;
      const src = img.getAttribute('src') || '';
      const nextSrc = applyBustToUrl(src, bust);
      if (nextSrc !== src) img.setAttribute('src', nextSrc);
    });

    document.querySelectorAll('[style*="background-image"]').forEach(el => {
      const bg = el.style?.backgroundImage || '';
      if (!bg || !avatarUrlMatchesFilename(bg, filename)) return;
      const m = bg.match(/url\((['"]?)([^'")]+)\1\)/i);
      if (m && m[2]) {
        el.style.backgroundImage = 'url("' + applyBustToUrl(m[2], bust) + '")';
      }
    });
  }

  async function refreshStCharacters() {
    const ctx = getCtx();
    if (typeof ctx?.getCharacters === 'function') {
      await ctx.getCharacters();
    } else if (typeof globalThis.getCharacters === 'function') {
      await globalThis.getCharacters();
    }
  }

  async function applyAvatarToExistingPersona(personaId, dataUrl) {
    if (!personaId) throw new Error('Choisis un persona existant.');
    const file = await dataUrlToPngFile(dataUrl, personaId.endsWith('.png') ? personaId : 'avatar.png');
    const fd = new FormData();
    fd.append('avatar', file);
    fd.append('overwrite_name', personaId);
    const res = await fetch('/api/avatars/upload', {
      method: 'POST',
      headers: getStRequestHeaders({ omitContentType: true }),
      cache: 'no-cache',
      body: fd,
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      throw new Error('Échec mise à jour du persona (' + res.status + ')' + (errTxt ? ' : ' + errTxt.slice(0, 120) : ''));
    }
    const data = await res.json().catch(() => ({}));
    const rawSaved = String(data?.path || personaId).trim();
    const savedName = rawSaved.replace(/^\/?(?:User Avatars|User%20Avatars)\//i, '').replace(/^\/+/, '') || personaId;
    const bustTs = Date.now();
    await forceReloadAvatarCaches('persona', savedName);
    if (savedName !== personaId) await forceReloadAvatarCaches('persona', personaId);
    markAvatarUpdated('persona', savedName, bustTs);
    if (savedName !== personaId) markAvatarUpdated('persona', personaId, bustTs);
    if (!stPersonas) await loadPersonasModule();
    const activeId = getCurrentPersonaId();
    const wasActive = Boolean(activeId && (activeId === personaId || activeId === savedName));
    if (typeof stPersonas?.getUserAvatars === 'function') {
      await stPersonas.getUserAvatars(true, wasActive ? savedName : activeId).catch(() => {});
    }
    if (wasActive && typeof stPersonas?.setUserAvatar === 'function') {
      await stPersonas.setUserAvatar(savedName, { toastPersonaNameChange: false }).catch(() => {});
    }
    syncBotAndPersona(false);
    renderPanel();
    bustStAvatarImages('persona', savedName, bustTs);
    if (savedName !== personaId) bustStAvatarImages('persona', personaId, bustTs);
    setTimeout(() => {
      bustStAvatarImages('persona', savedName, bustTs);
      if (savedName !== personaId) bustStAvatarImages('persona', personaId, bustTs);
    }, 250);
    addDiag('Profil', 'ok', 'Avatar du persona mis à jour : ' + savedName);
    return savedName;
  }

  async function createNewPersonaWithAvatar({ name, description = '', switchNow = true, dataUrl }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('Indique un nom pour le nouveau persona.');
    const cleanDesc = String(description || '').trim();
    const safeSlug = slugKey(cleanName) || 'persona';
    const file = await dataUrlToPngFile(dataUrl, safeSlug + '.png');
    const fd = new FormData();
    fd.append('avatar', file);
    const res = await fetch('/api/avatars/upload', {
      method: 'POST',
      headers: getStRequestHeaders({ omitContentType: true }),
      cache: 'no-cache',
      body: fd,
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      throw new Error('Échec création du persona (' + res.status + ')' + (errTxt ? ' : ' + errTxt.slice(0, 120) : ''));
    }
    const data = await res.json().catch(() => ({}));
    const rawNewId = String(data?.path || '').trim();
    const newId = rawNewId.replace(/^\/?(?:User Avatars|User%20Avatars)\//i, '').replace(/^\/+/, '');
    if (!newId) throw new Error('SillyTavern n’a pas renvoyé le nom du fichier avatar.');

    const bustTs = Date.now();
    await forceReloadAvatarCaches('persona', newId);
    markAvatarUpdated('persona', newId, bustTs);
    const ctx = getCtx();
    if (ctx?.powerUserSettings) {
      ctx.powerUserSettings.personas = ctx.powerUserSettings.personas || {};
      ctx.powerUserSettings.persona_descriptions = ctx.powerUserSettings.persona_descriptions || {};
      ctx.powerUserSettings.personas[newId] = cleanName;
      ctx.powerUserSettings.persona_descriptions[newId] = {
        description: cleanDesc,
        position: 0,
      };
      if (switchNow) {
        ctx.powerUserSettings.persona_description = cleanDesc;
        ctx.name1 = cleanName;
      }
      if (typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
    }
    if (!stPersonas) await loadPersonasModule();
    if (typeof stPersonas?.getUserAvatars === 'function') {
      await stPersonas.getUserAvatars(true, switchNow ? newId : getCurrentPersonaId()).catch(() => {});
    }
    if (switchNow && typeof stPersonas?.setUserAvatar === 'function') {
      await stPersonas.setUserAvatar(newId, { toastPersonaNameChange: false }).catch(() => {});
    }
    syncBotAndPersona(false);
    renderPanel();
    bustStAvatarImages('persona', newId, bustTs);
    setTimeout(() => bustStAvatarImages('persona', newId, bustTs), 250);
    addDiag('Profil', 'ok', 'Nouveau persona créé : ' + cleanName + ' (' + newId + ')');
    return newId;
  }

  async function applyAvatarToExistingBot(avatarFilename, dataUrl) {
    if (!avatarFilename) throw new Error('Choisis un bot existant.');
    const file = await dataUrlToPngFile(dataUrl, avatarFilename.endsWith('.png') ? avatarFilename : 'bot.png');
    const fd = new FormData();
    fd.append('avatar', file);
    fd.append('avatar_url', avatarFilename);
    const res = await fetch('/api/characters/edit-avatar', {
      method: 'POST',
      headers: getStRequestHeaders({ omitContentType: true }),
      cache: 'no-cache',
      body: fd,
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      throw new Error('Échec mise à jour du bot (' + res.status + ')' + (errTxt ? ' : ' + errTxt.slice(0, 120) : ''));
    }
    const bustTs = Date.now();
    await forceReloadAvatarCaches('bot', avatarFilename);
    markAvatarUpdated('bot', avatarFilename, bustTs);
    await refreshStCharacters().catch(() => {});
    syncBotAndPersona(false);
    renderPanel();
    bustStAvatarImages('bot', avatarFilename, bustTs);
    setTimeout(() => bustStAvatarImages('bot', avatarFilename, bustTs), 250);
    addDiag('Profil', 'ok', 'Avatar du bot mis à jour : ' + avatarFilename);
    return avatarFilename;
  }

  async function createNewBotWithAvatar({ name, description = '', firstMes = '', dataUrl }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('Indique un nom pour le nouveau bot.');
    const safeSlug = slugKey(cleanName) || 'bot';
    const file = await dataUrlToPngFile(dataUrl, safeSlug + '.png');
    const fd = new FormData();
    fd.append('avatar', file);
    fd.append('ch_name', cleanName);
    fd.append('description', String(description || '').trim());
    fd.append('first_mes', String(firstMes || '').trim());
    fd.append('personality', '');
    fd.append('scenario', '');
    fd.append('extensions', JSON.stringify({}));
    const res = await fetch('/api/characters/create', {
      method: 'POST',
      headers: getStRequestHeaders({ omitContentType: true }),
      cache: 'no-cache',
      body: fd,
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      throw new Error('Échec création du bot (' + res.status + ')' + (errTxt ? ' : ' + errTxt.slice(0, 120) : ''));
    }
    const createdAvatar = (await res.text().catch(() => '')).trim();
    const bustTs = Date.now();
    if (createdAvatar) {
      await forceReloadAvatarCaches('bot', createdAvatar);
      markAvatarUpdated('bot', createdAvatar, bustTs);
    }
    await refreshStCharacters().catch(() => {});
    syncBotAndPersona(false);
    renderPanel();
    if (createdAvatar) {
      bustStAvatarImages('bot', createdAvatar, bustTs);
      setTimeout(() => bustStAvatarImages('bot', createdAvatar, bustTs), 250);
    }
    addDiag('Profil', 'ok', 'Nouveau bot créé : ' + cleanName + (createdAvatar ? ' (' + createdAvatar + ')' : ''));
    return createdAvatar;
  }

  async function makeCompactAvatarThumbDataUrl(dataUrl, maxSize = 256, quality = 0.84) {
    const src = String(dataUrl || '');
    if (!src.startsWith('data:image/')) return src;
    try {
      if (typeof Image !== 'function' || typeof document?.createElement !== 'function') return src;
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load failed'));
        el.src = src;
      });
      const w = img.naturalWidth || img.width || maxSize;
      const h = img.naturalHeight || img.height || maxSize;
      if (!w || !h) return src;
      const scale = Math.min(1, maxSize / Math.max(w, h));
      const tw = Math.max(1, Math.round(w * scale));
      const th = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      if (!canvas || typeof canvas.getContext !== 'function') return src;
      canvas.width = tw;
      canvas.height = th;
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return src;
      ctx2d.drawImage(img, 0, 0, tw, th);
      const compact = canvas.toDataURL('image/jpeg', quality);
      return (compact && compact.length < src.length) ? compact : src;
    } catch (_) {
      return src;
    }
  }

  function listFanficChars() {
    const curBot = getCurrentBotContext();
    const curChatId = getCurrentChatId();
    const fanfic = isFanficMode();
    return (Array.isArray(state.characters) ? state.characters : [])
      .filter(c => {
        if (!c || c.role !== 'npc') return false;
        if (!curBot.isInChat) return true;
        if (fanfic) return isNpcInChat(c, curChatId);
        return c.botKey === curBot.botKey || isNpcInChat(c, curChatId);
      })
      .map(c => ({
        id: c.id,
        name: c.name || 'Personnage',
        avatarUrl: c.avatarUrl || '',
        origin: c.origin || 'oc',
        botKey: c.botKey || '',
        chatIds: Array.isArray(c.chatIds) ? [...c.chatIds] : undefined,
      }));
  }

  async function applyAvatarToExistingNpc(npcId, dataUrl) {
    if (!npcId) throw new Error('Choisis un personnage de l’histoire.');
    const ch = state.characters.find(c => c && c.role === 'npc' && c.id === npcId);
    if (!ch) throw new Error('Fiche du personnage introuvable.');
    const compact = await makeCompactAvatarThumbDataUrl(dataUrl, 256, 0.84);
    ch.avatarUrl = compact;
    saveState();
    renderPanel();
    addDiag('Profil', 'ok', 'Photo de profil mise à jour pour : ' + (ch.name || npcId));
    return ch.id;
  }

  async function createNewNpcWithAvatar({ name, description = '', dataUrl }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('Indique un nom pour le nouveau personnage.');
    const bot = getCurrentBotContext();
    const curChatId = getCurrentChatId();
    const compact = await makeCompactAvatarThumbDataUrl(dataUrl, 256, 0.84);
    const id = 'npc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5);
    state.characters.push({
      id,
      role: 'npc',
      botKey: bot.isInChat ? bot.botKey : '',
      chatIds: curChatId ? [curChatId] : [],
      name: cleanName,
      aliases: cleanName,
      origin: 'oc',
      series: '',
      canonicalTag: '',
      genderTag: '1boy',
      appearanceTags: '',
      defaultHairstyle: '',
      outfitTags: '',
      extraNegatives: '',
      hairColorGroup: '',
      skinColorTag: '',
      customX: null,
      preciseRefEnabled: false,
      preciseRefStrength: 0.85,
      preciseRefFidelity: 0.85,
      preciseRefDataUrl: '',
      alwaysSend: false,
      sourceDesc: String(description || '').trim(),
      avatarUrl: compact,
      forms: [],
    });
    saveState();
    renderPanel();
    addDiag('Profil', 'ok', 'Nouveau personnage d’histoire créé avec photo : ' + cleanName);
    return id;
  }

  function openFanficLibraryModal() {
    document.querySelector('.op4-modal[data-op4-role="fanfic-library"]')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    const curBot = getCurrentBotContext();
    const curChatId = getCurrentChatId();
    let search = '';
    let filterMode = 'all'; // 'all' | 'bot' | 'legacy'

    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    modal.dataset.op4Role = 'fanfic-library';
    const closeModal = () => removeModalSafely(modal, wasExtOpen);

    const renderList = () => {
      const q = search.trim().toLowerCase();
      const allNpcs = (Array.isArray(state.characters) ? state.characters : []).filter(c => c && c.role === 'npc');
      const filtered = allNpcs.filter(c => {
        if (filterMode === 'bot' && curBot.isInChat && c.botKey !== curBot.botKey) return false;
        if (filterMode === 'legacy' && !isLegacyUnassignedNpc(c, curBot.botKey)) return false;
        if (q) {
          const hay = [
            c.name, c.aliases, c.series, c.appearanceTags,
            ...(Array.isArray(c.chatIds) ? c.chatIds.map(shortChatLabel) : []),
          ].filter(Boolean).join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).sort((a, b) => {
        const aIn = isNpcInChat(a, curChatId) ? 0 : 1;
        const bIn = isNpcInChat(b, curChatId) ? 0 : 1;
        if (aIn !== bIn) return aIn - bIn;
        return String(a.name || '').localeCompare(String(b.name || ''), 'fr');
      });

      const listEl = modal.querySelector('#op4_lib_list');
      if (!listEl) return;
      if (!filtered.length) {
        listEl.innerHTML = '<div class="op4-hint" style="padding:12px 2px;">Aucun personnage trouvé dans cette catégorie.</div>';
        return;
      }
      listEl.innerHTML = filtered.map(c => {
        const inHere = isNpcInChat(c, curChatId);
        const initials = esc((c.name || '?').slice(0, 2).toUpperCase());
        const av = c.avatarUrl
          ? '<img src="' + esc(c.avatarUrl) + '" alt="" />'
          : initials;
        const where = !Array.isArray(c.chatIds)
          ? 'Ancienne fiche (sans chat)'
          : c.chatIds.length
          ? c.chatIds.map(shortChatLabel).slice(0, 2).join(', ') + (c.chatIds.length > 2 ? ' +' + (c.chatIds.length - 2) : '')
          : 'Aucun chat actif';
        return '<div class="op4-lib-row">' +
          '<div class="op4-avatar">' + av + '</div>' +
          '<div class="op4-lib-meta">' +
          '<div class="op4-lib-name">' + esc(c.name || 'Sans nom') + '</div>' +
          '<div class="op4-lib-sub">' + esc(where) + (c.series ? ' · ' + esc(c.series) : '') + '</div>' +
          '</div>' +
          '<button type="button" class="op4-lib-add-btn ' + (inHere ? 'is-in' : '') + '" data-lib-toggle="' + esc(c.id) + '">' + (inHere ? 'Retirer' : '+ Ajouter') + '</button>' +
          '</div>';
      }).join('');

      listEl.querySelectorAll('[data-lib-toggle]').forEach(btn => {
        btn.onclick = () => {
          const nid = btn.getAttribute('data-lib-toggle');
          const ch = state.characters.find(x => x && x.role === 'npc' && x.id === nid);
          if (!ch) return;
          if (isNpcInChat(ch, curChatId)) detachNpcFromChat(nid, curChatId);
          else attachNpcToChat(nid, curChatId);
          renderList();
          renderPanel();
        };
      });
    };

    modal.innerHTML =
      '<div class="op4-modal-sheet">' +
      '<div class="op4-modal-head"><div><h3>Bibliothèque de personnages</h3><div class="op4-sub">Ajoute d’anciens persos dans « ' + esc(shortChatLabel(curChatId)) + ' »</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
      '<div class="op4-modal-body">' +
      '<input id="op4_lib_search" class="op4-input" placeholder="Rechercher un perso, une série ou une histoire…" />' +
      '<div class="op4-lib-filters">' +
      '<button type="button" class="op4-gal-filter active" data-lib-filter="all">Tous</button>' +
      '<button type="button" class="op4-gal-filter" data-lib-filter="bot">Même bot</button>' +
      '<button type="button" class="op4-gal-filter" data-lib-filter="legacy">Sans chat</button>' +
      '</div>' +
      '<div id="op4_lib_list"></div>' +
      '<div class="op4-hint">Ajouter un personnage ici ne le retire pas de ses anciennes histoires : il garde sa fiche, ses versions et sa photo de profil.</div>' +
      '</div>' +
      '<div class="op4-modal-foot"><button type="button" class="op4-btn op4-btn-primary" data-close>Terminé</button></div>' +
      '</div>';

    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
    modal.querySelector('#op4_lib_search')?.addEventListener('input', (ev) => {
      search = ev.target.value || '';
      renderList();
    });
    modal.querySelectorAll('[data-lib-filter]').forEach(btn => {
      btn.onclick = () => {
        filterMode = btn.getAttribute('data-lib-filter') || 'all';
        modal.querySelectorAll('[data-lib-filter]').forEach(x => x.classList.toggle('active', x === btn));
        renderList();
      };
    });
    renderList();
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  function pickLastSceneBackground(parsed) {
    if (!parsed || typeof parsed !== 'object') return null;
    if (Array.isArray(parsed.scenes) && parsed.scenes.length) {
      for (let i = parsed.scenes.length - 1; i >= 0; i--) {
        const sc = parsed.scenes[i];
        if (sc && (String(sc.bg_prompt || '').trim() || String(sc.bg_reuse || '').trim())) {
          return sc;
        }
      }
    }
    if (String(parsed.bg_prompt || '').trim() || String(parsed.bg_reuse || '').trim()) {
      return parsed;
    }
    return null;
  }

  function findOpusSheetForTarget(targetType, targetIdOrFile, targetName) {
    const normName = String(targetName || '').trim().toLowerCase();
    if (targetType === 'npc') {
      if (targetIdOrFile) {
        return state.characters.find(c => c.role === 'npc' && c.id === targetIdOrFile) || null;
      }
      return (normName ? state.characters.find(c => c.role === 'npc' && String(c.name || '').toLowerCase() === normName) : null) || null;
    }
    if (targetType === 'persona') {
      if (targetIdOrFile) {
        const key = 'user::av_' + slugKey(targetIdOrFile);
        return state.characters.find(c => c.role === 'user' && c.profileKey === key) ||
          Object.values(state.savedProfiles || {}).find(c => c?.profileKey === key) ||
          null;
      }
      return (normName ? state.characters.find(c => c.role === 'user' && String(c.name || '').toLowerCase() === normName) : null) || null;
    }
    if (targetIdOrFile) {
      const key = 'bot::' + slugKey(targetIdOrFile);
      return state.characters.find(c => c.role === 'bot' && c.profileKey === key) ||
        Object.values(state.savedProfiles || {}).find(c => c?.profileKey === key) ||
        null;
    }
    return (normName ? state.characters.find(c => c.role === 'bot' && String(c.name || '').toLowerCase() === normName) : null) || null;
  }

  function buildPromptFromSheet(sheet) {
    if (!sheet) return { positive: '', negative: '' };
    const pos = dedupeTags([
      ...splitTags(sheet.canonicalTag || ''),
      ...splitTags(sheet.appearanceTags || ''),
      ...splitTags(sheet.defaultHairstyle || ''),
      ...splitTags(sheet.outfitTags || ''),
    ]).join(', ');
    const neg = dedupeTags(splitTags(sheet.extraNegatives || '')).join(', ');
    return { positive: pos, negative: neg };
  }

  function openAvatarCreator(opts = {}) {
    document.querySelector('.op4-modal')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    const s = state.settings;
    const personas = listPersonas();
    const bots = listBots();
    let fanficChars = listFanficChars();

    let targetType = opts.targetType === 'bot' ? 'bot' : opts.targetType === 'npc' ? 'npc' : 'persona';
    let mode = opts.mode === 'new' ? 'new' : 'existing';
    if (mode === 'existing' && targetType === 'persona' && !personas.length) mode = 'new';
    if (mode === 'existing' && targetType === 'bot' && !bots.length) mode = 'new';
    if (mode === 'existing' && targetType === 'npc' && !fanficChars.length) mode = 'new';

    let selectedPersonaId = opts.personaId || getCurrentPersonaId() || personas[0]?.id || '';
    let selectedBotAvatar = opts.botAvatar || getActiveBotAvatarFile() || bots[0]?.avatar || '';
    let selectedNpcId = opts.npcId || fanficChars[0]?.id || '';
    let newName = String(opts.newName || '');
    let newDesc = String(opts.newDescription || '');
    let switchPersonaNow = true;

    let useAutoPrefix = s.avatarUseAutoPrefix !== false;
    let keepMainArtist = s.avatarKeepMainArtist !== false;
    let artistPrefix = s.avatarArtistPrefix || s.positivePrefix || '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text';
    let profilePrefix = s.avatarProfilePrefix || DEFAULT_AVATAR_PROFILE_PREFIX;
    let profileNegative = s.avatarProfileNegative || DEFAULT_AVATAR_PROFILE_NEGATIVE;
    let ratio = ['3:4', '1:1', '2:3', '4:5'].includes(s.avatarRatio) ? s.avatarRatio : '3:4';

    let positiveVal = String(opts.positive || '');
    let negativeVal = String(opts.negative || '');
    const loadPromptForCurrentTarget = () => {
      if (mode !== 'existing') {
        positiveVal = '';
        negativeVal = '';
        return;
      }
      const targetId = targetType === 'persona' ? selectedPersonaId : targetType === 'npc' ? selectedNpcId : selectedBotAvatar;
      const targetName = targetType === 'persona'
        ? personas.find(p => p.id === selectedPersonaId)?.name
        : targetType === 'npc'
        ? fanficChars.find(c => c.id === selectedNpcId)?.name
        : bots.find(b => b.avatar === selectedBotAvatar)?.name;
      const sheet = findOpusSheetForTarget(targetType, targetId, targetName);
      const fromSheet = buildPromptFromSheet(sheet);
      positiveVal = fromSheet.positive;
      negativeVal = fromSheet.negative;
    };
    if (!positiveVal && mode === 'existing') {
      loadPromptForCurrentTarget();
    }

    let generated = opts.initialDataUrl && opts.initialMeta
      ? { dataUrl: opts.initialDataUrl, meta: opts.initialMeta }
      : null;
    let busyLocal = false;
    let statusObj = null;

    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    const closeModal = () => removeModalSafely(modal, wasExtOpen);

    const getTargetInfo = () => {
      if (mode === 'new') {
        return {
          id: '',
          name: newName.trim() || (targetType === 'persona' ? 'Nouveau persona' : targetType === 'npc' ? 'Nouveau perso' : 'Nouveau bot'),
          thumb: '',
          altThumb: '',
        };
      }
      if (targetType === 'persona') {
        const p = personas.find(x => x.id === selectedPersonaId);
        return {
          id: p?.id || '',
          name: p?.name || 'Persona',
          thumb: p?.id ? appendAvatarCacheBust('/thumbnail?type=persona&file=' + encodeURIComponent(p.id), 'persona', p.id) : '',
          altThumb: p?.id ? appendAvatarCacheBust('/User Avatars/' + encodeURIComponent(p.id), 'persona', p.id) : '',
        };
      }
      if (targetType === 'npc') {
        const n = fanficChars.find(x => x.id === selectedNpcId);
        return {
          id: n?.id || '',
          name: n?.name || 'Perso d’histoire',
          thumb: n?.avatarUrl || '',
          altThumb: '',
        };
      }
      const b = bots.find(x => x.avatar === selectedBotAvatar);
      const bThumb = b?.avatar ? appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(b.avatar), 'bot', b.avatar) : (b?.thumbUrl || '');
      return {
        id: b?.avatar || '',
        name: b?.name || 'Bot',
        thumb: bThumb,
        altThumb: b?.avatar ? getBotAvatarFallbackUrl(bThumb, b.avatar) : '',
      };
    };

    const persistAvatarPrefs = () => {
      s.avatarRatio = ratio;
      s.avatarUseAutoPrefix = useAutoPrefix;
      s.avatarKeepMainArtist = keepMainArtist;
      s.avatarArtistPrefix = artistPrefix.trim();
      s.avatarProfilePrefix = profilePrefix.trim() || DEFAULT_AVATAR_PROFILE_PREFIX;
      s.avatarProfileNegative = profileNegative.trim() || DEFAULT_AVATAR_PROFILE_NEGATIVE;
      saveState();
    };

    const renderAvatarModal = () => {
      const targetInfo = getTargetInfo();
      const previewPayload = buildAvatarPayload({
        targetType,
        targetName: targetInfo.name,
        positive: positiveVal,
        negative: negativeVal,
        useAutoPrefix,
        profilePrefix,
        profileNegative,
        keepMainArtist,
        artistPrefix,
        ratio,
      });

      const applyLabel = mode === 'new'
        ? (targetType === 'persona' ? 'Créer ce persona avec cette photo' : targetType === 'npc' ? 'Créer ce perso d’histoire avec cette photo' : 'Créer ce bot avec cette photo')
        : ('Appliquer comme photo de ' + esc(targetInfo.name));

      const targetListHtml = mode === 'existing'
        ? (targetType === 'persona'
            ? (personas.length
                ? '<div class="op4-av-target-row">' +
                  (targetInfo.thumb ? '<img src="' + esc(targetInfo.thumb) + '"' + (targetInfo.altThumb ? ' data-alt-src="' + esc(targetInfo.altThumb) + '"' : '') + ' class="op4-av-cur-thumb" alt="" />' : '<div class="op4-av-cur-thumb op4-av-cur-empty">?</div>') +
                  '<select id="op4_av_select" class="op4-select">' +
                  personas.map(p => '<option value="' + esc(p.id) + '" ' + (p.id === selectedPersonaId ? 'selected' : '') + '>' + esc(personaLabel(p)) + '</option>').join('') +
                  '</select></div>'
                : '<div class="op4-hint">Aucun persona existant — passe sur « Nouveau » pour en créer un.</div>')
            : targetType === 'npc'
            ? (fanficChars.length
                ? '<div class="op4-av-target-row">' +
                  (targetInfo.thumb ? '<img src="' + esc(targetInfo.thumb) + '" class="op4-av-cur-thumb" alt="" />' : '<div class="op4-av-cur-thumb op4-av-cur-empty">' + esc((targetInfo.name || '?').slice(0, 2).toUpperCase()) + '</div>') +
                  '<select id="op4_av_select" class="op4-select">' +
                  fanficChars.map(c => '<option value="' + esc(c.id) + '" ' + (c.id === selectedNpcId ? 'selected' : '') + '>' + esc(c.name) + '</option>').join('') +
                  '</select></div>'
                : '<div class="op4-hint">Aucun personnage d’histoire pour ce bot — passe sur « Nouveau » pour en créer un.</div>')
            : (bots.length
                ? '<div class="op4-av-target-row">' +
                  (targetInfo.thumb ? '<img src="' + esc(targetInfo.thumb) + '"' + (targetInfo.altThumb ? ' data-alt-src="' + esc(targetInfo.altThumb) + '"' : '') + ' class="op4-av-cur-thumb" alt="" />' : '<div class="op4-av-cur-thumb op4-av-cur-empty">?</div>') +
                  '<select id="op4_av_select" class="op4-select">' +
                  bots.map(b => '<option value="' + esc(b.avatar) + '" ' + (b.avatar === selectedBotAvatar ? 'selected' : '') + '>' + esc(b.name) + '</option>').join('') +
                  '</select></div>'
                : '<div class="op4-hint">Aucun bot existant — passe sur « Nouveau » pour en créer un.</div>'))
        : '<div class="op4-grid2">' +
          '<label class="op4-field" style="grid-column:span 2;"><span>Nom du nouveau ' + (targetType === 'persona' ? 'persona' : targetType === 'npc' ? 'personnage d’histoire' : 'bot') + '</span><input id="op4_av_new_name" class="op4-input" placeholder="' + (targetType === 'persona' ? 'ex: Yun (hiver)' : targetType === 'npc' ? 'ex: Charlie' : 'ex: Husk') + '" value="' + esc(newName) + '" /></label>' +
          '<label class="op4-field" style="grid-column:span 2;"><span>Description courte (optionnel)</span><textarea id="op4_av_new_desc" class="op4-textarea" rows="2" placeholder="' + (targetType === 'npc' ? 'Notes de fiche enregistrées dans Opus Pro…' : 'Sera enregistrée dans SillyTavern lors de la création…') + '">' + esc(newDesc) + '</textarea></label>' +
          '</div>' +
          (targetType === 'persona'
            ? '<label class="op4-check"><input type="checkbox" id="op4_av_switch_now" ' + (switchPersonaNow ? 'checked' : '') + ' /><span>Activer ce nouveau persona immédiatement</span></label>'
            : '');

      modal.innerHTML =
        '<div class="op4-modal-sheet op4-av-sheet">' +
        '<div class="op4-modal-head"><div><h3>Studio photo de profil</h3><div class="op4-sub">Persona, bot ou perso d’histoire · 0 Anlas (Opus)</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
        '<div class="op4-modal-body">' +
        (statusObj ? '<div class="op4-status ' + esc(statusObj.kind) + '">' + esc(statusObj.text) + '</div>' : '') +

        '<div class="op4-av-seg-grid">' +
        '<div class="op4-av-seg op4-av-seg-3">' +
        '<button type="button" class="' + (targetType === 'persona' ? 'active' : '') + '" data-av-type="persona">Persona</button>' +
        '<button type="button" class="' + (targetType === 'bot' ? 'active' : '') + '" data-av-type="bot">Bot</button>' +
        '<button type="button" class="' + (targetType === 'npc' ? 'active' : '') + '" data-av-type="npc">Histoire</button>' +
        '</div>' +
        '<div class="op4-av-seg">' +
        '<button type="button" class="' + (mode === 'existing' ? 'active' : '') + '" data-av-mode="existing">Changer existant</button>' +
        '<button type="button" class="' + (mode === 'new' ? 'active' : '') + '" data-av-mode="new">Nouveau</button>' +
        '</div>' +
        '</div>' +

        targetListHtml +

        (mode === 'existing' && targetInfo.id
          ? '<button type="button" id="op4_av_load_sheet" class="op4-btn op4-btn-sm op4-btn-quiet op4-btn-full">Charger apparence &amp; négatif de la fiche</button>'
          : '') +

        '<div class="op4-av-prefix-box">' +
        '<label class="op4-check"><input type="checkbox" id="op4_av_auto_prefix" ' + (useAutoPrefix ? 'checked' : '') + ' /><span>Préfixe photo de profil auto (jusqu’à la taille)</span></label>' +
        '<div class="op4-grid2">' +
        '<label class="op4-field"><span>Format</span><select id="op4_av_ratio" class="op4-select">' +
        ['3:4', '1:1', '2:3', '4:5'].map(r => '<option value="' + r + '" ' + (ratio === r ? 'selected' : '') + '>' + r + (r === '3:4' ? ' (recommandé)' : '') + '</option>').join('') +
        '</select></label>' +
        '<label class="op4-check" style="align-self:end;padding-bottom:8px;"><input type="checkbox" id="op4_av_keep_artist" ' + (keepMainArtist ? 'checked' : '') + ' /><span>Même artiste</span></label>' +
        '</div>' +
        '<details class="op4-av-details">' +
        '<summary>Modifier le préfixe auto &amp; les filtres anti-corps entier</summary>' +
        '<div class="op4-av-details-body">' +
        (!keepMainArtist
          ? '<label class="op4-field"><span>Artiste dédié</span><input id="op4_av_artist" class="op4-input op4-mono" value="' + esc(artistPrefix) + '" /></label>'
          : '') +
        '<label class="op4-field"><span>Préfixe cadrage profil (ajouté devant)</span><textarea id="op4_av_prefix" class="op4-textarea op4-mono" rows="2">' + esc(profilePrefix) + '</textarea></label>' +
        '<label class="op4-field"><span>Négatif anti-corps entier (ajouté auto)</span><textarea id="op4_av_prefix_neg" class="op4-textarea op4-mono" rows="2">' + esc(profileNegative) + '</textarea></label>' +
        '<button type="button" id="op4_av_reset_prefix" class="op4-btn op4-btn-sm op4-btn-quiet">↺ Réinitialiser préfixe profil</button>' +
        '</div></details>' +
        '</div>' +

        '<label class="op4-field"><span>Prompt POSITIF (apparence, tenue, pose, expression, fond)</span><textarea id="op4_av_pos" class="op4-textarea op4-mono" rows="4" placeholder="boy, fox ears, black hair, cream sweater, slight smirk, hand on chin, warm soft lighting, blurred bar background">' + esc(positiveVal) + '</textarea></label>' +
        '<div class="op4-hint" style="margin-top:-6px;">Écris seulement le personnage, sa pose et l’ambiance : le cadrage jusqu’à la taille est ajouté automatiquement devant.</div>' +

        '<label class="op4-field"><span>Prompt NÉGATIF (en plus du négatif global et anti-corps entier)</span><textarea id="op4_av_neg" class="op4-textarea op4-mono" rows="3" placeholder="ex: glasses, hat, beard, female, breasts">' + esc(negativeVal) + '</textarea></label>' +

        '<details class="op4-av-details">' +
        '<summary>Voir le prompt final envoyé à NovelAI</summary>' +
        '<div class="op4-av-details-body">' +
        '<div class="op4-prompt-block-label">Positif final</div>' +
        '<pre class="op4-av-final-pre">' + esc(previewPayload.meta.mainPrompt || '(vide)') + '</pre>' +
        '<div class="op4-prompt-block-label">Négatif final</div>' +
        '<pre class="op4-av-final-pre">' + esc(previewPayload.meta.mainNegative || '(vide)') + '</pre>' +
        '</div></details>' +

        '<button type="button" id="op4_av_gen" class="op4-btn op4-btn-primary op4-btn-full" ' + (busyLocal ? 'disabled' : '') + '>' +
        (busyLocal ? 'Création en cours…' : (generated ? 'Régénérer une autre photo' : 'Générer la photo de profil')) +
        '</button>' +

        (generated
          ? '<div class="op4-av-preview-box">' +
            '<img src="' + esc(generated.dataUrl) + '" id="op4_av_preview_img" class="op4-av-preview-img" alt="" />' +
            '<div class="op4-detail-zoom-hint">Appuie sur l’image pour agrandir, réduire ou pincer (zoom) · enregistrée dans « Images → Profils »</div>' +
            '<div class="op4-av-apply-actions">' +
            '<button type="button" id="op4_av_apply" class="op4-btn op4-btn-primary op4-btn-full" ' + (busyLocal ? 'disabled' : '') + '>' + applyLabel + '</button>' +
            '<button type="button" id="op4_av_dl" class="op4-btn op4-btn-full">Télécharger PNG</button>' +
            '</div>' +
            '</div>'
          : '') +

        '</div>' +
        '<div class="op4-modal-foot"><button type="button" class="op4-btn" data-close>Fermer</button></div>' +
        '</div>';

      modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);

      const syncInputsToVars = () => {
        const posEl = modal.querySelector('#op4_av_pos');
        if (posEl) positiveVal = posEl.value;
        const negEl = modal.querySelector('#op4_av_neg');
        if (negEl) negativeVal = negEl.value;
        const pfxEl = modal.querySelector('#op4_av_prefix');
        if (pfxEl) profilePrefix = pfxEl.value;
        const pfxNegEl = modal.querySelector('#op4_av_prefix_neg');
        if (pfxNegEl) profileNegative = pfxNegEl.value;
        const artEl = modal.querySelector('#op4_av_artist');
        if (artEl) artistPrefix = artEl.value;
        const nameEl = modal.querySelector('#op4_av_new_name');
        if (nameEl) newName = nameEl.value;
        const descEl = modal.querySelector('#op4_av_new_desc');
        if (descEl) newDesc = descEl.value;
        const swEl = modal.querySelector('#op4_av_switch_now');
        if (swEl) switchPersonaNow = swEl.checked;
      };

      const updateFinalPreviewLive = () => {
        const pres = modal.querySelectorAll('.op4-av-final-pre');
        if (pres.length < 2) return;
        const live = buildAvatarPayload({
          targetType,
          targetName: getTargetInfo().name,
          positive: positiveVal,
          negative: negativeVal,
          useAutoPrefix,
          profilePrefix,
          profileNegative,
          keepMainArtist,
          artistPrefix,
          ratio,
        });
        pres[0].textContent = live.meta.mainPrompt || '(vide)';
        pres[1].textContent = live.meta.mainNegative || '(vide)';
      };

      modal.querySelectorAll('.op4-av-cur-thumb').forEach(img => {
        img.onerror = () => {
          const alt = img.getAttribute('data-alt-src') || '';
          if (alt && img.getAttribute('src') !== alt) {
            img.removeAttribute('data-alt-src');
            img.setAttribute('src', alt);
          }
        };
      });

      modal.querySelectorAll('[data-av-type]').forEach(btn => {
        btn.onclick = () => {
          syncInputsToVars();
          const nextType = btn.getAttribute('data-av-type');
          if (nextType === targetType) return;
          targetType = nextType;
          loadPromptForCurrentTarget();
          statusObj = null;
          renderAvatarModal();
        };
      });
      modal.querySelectorAll('[data-av-mode]').forEach(btn => {
        btn.onclick = () => {
          syncInputsToVars();
          const nextMode = btn.getAttribute('data-av-mode');
          if (nextMode === mode) return;
          mode = nextMode;
          loadPromptForCurrentTarget();
          statusObj = null;
          renderAvatarModal();
        };
      });
      modal.querySelector('#op4_av_select')?.addEventListener('change', (ev) => {
        syncInputsToVars();
        if (targetType === 'persona') selectedPersonaId = ev.target.value;
        else if (targetType === 'npc') selectedNpcId = ev.target.value;
        else selectedBotAvatar = ev.target.value;
        loadPromptForCurrentTarget();
        statusObj = null;
        renderAvatarModal();
      });
      modal.querySelector('#op4_av_load_sheet')?.addEventListener('click', () => {
        syncInputsToVars();
        const info = getTargetInfo();
        const sheet = findOpusSheetForTarget(targetType, info.id, info.name);
        if (!sheet) {
          statusObj = { kind: 'info', text: 'Aucune fiche Opus Pro trouvée pour « ' + info.name + ' ». Ouvre d’abord ce perso ou remplis le prompt.' };
          renderAvatarModal();
          return;
        }
        const fromSheet = buildPromptFromSheet(sheet);
        positiveVal = fromSheet.positive;
        negativeVal = fromSheet.negative;
        statusObj = { kind: 'ok', text: 'Tags chargés depuis la fiche de ' + sheet.name + ' ! Ajoute juste ta pose.' };
        renderAvatarModal();
      });
      modal.querySelector('#op4_av_auto_prefix')?.addEventListener('change', (ev) => {
        syncInputsToVars();
        useAutoPrefix = ev.target.checked;
        persistAvatarPrefs();
        updateFinalPreviewLive();
      });
      modal.querySelector('#op4_av_ratio')?.addEventListener('change', (ev) => {
        syncInputsToVars();
        ratio = ev.target.value;
        persistAvatarPrefs();
      });
      modal.querySelector('#op4_av_keep_artist')?.addEventListener('change', (ev) => {
        syncInputsToVars();
        keepMainArtist = ev.target.checked;
        persistAvatarPrefs();
        renderAvatarModal();
      });
      modal.querySelector('#op4_av_reset_prefix')?.addEventListener('click', () => {
        syncInputsToVars();
        profilePrefix = DEFAULT_AVATAR_PROFILE_PREFIX;
        profileNegative = DEFAULT_AVATAR_PROFILE_NEGATIVE;
        useAutoPrefix = true;
        persistAvatarPrefs();
        statusObj = { kind: 'info', text: 'Préfixe photo de profil par défaut rétabli.' };
        renderAvatarModal();
      });

      ['#op4_av_pos', '#op4_av_neg', '#op4_av_prefix', '#op4_av_prefix_neg', '#op4_av_artist'].forEach(sel => {
        modal.querySelector(sel)?.addEventListener('input', () => {
          syncInputsToVars();
          updateFinalPreviewLive();
        });
      });
      ['#op4_av_new_name', '#op4_av_new_desc'].forEach(sel => {
        modal.querySelector(sel)?.addEventListener('input', syncInputsToVars);
      });
      modal.querySelector('#op4_av_switch_now')?.addEventListener('change', syncInputsToVars);

      modal.querySelector('#op4_av_gen')?.addEventListener('click', async () => {
        syncInputsToVars();
        persistAvatarPrefs();
        busyLocal = true;
        statusObj = { kind: 'info', text: 'Génération de la photo de profil en cours…' };
        renderAvatarModal();
        try {
          const info = getTargetInfo();
          const res = await generateAvatarImage({
            targetType,
            targetName: info.name,
            positive: positiveVal,
            negative: negativeVal,
            useAutoPrefix,
            profilePrefix,
            profileNegative,
            keepMainArtist,
            artistPrefix,
            ratio,
          });
          generated = res;
          statusObj = { kind: 'ok', text: 'Photo prête ! Tu peux l’agrandir, la régénérer ou l’appliquer directement.' };
        } catch (e) {
          addDiag('Profil', 'err', e?.message || String(e));
          statusObj = { kind: 'err', text: e?.message || String(e) };
        } finally {
          busyLocal = false;
          renderAvatarModal();
        }
      });

      modal.querySelector('#op4_av_preview_img')?.addEventListener('click', () => {
        if (generated?.dataUrl) openLightbox(generated.dataUrl, generated.meta || {});
      });

      modal.querySelector('#op4_av_dl')?.addEventListener('click', () => {
        if (!generated?.dataUrl) return;
        const slug = slugKey(getTargetInfo().name || 'profil') || 'profil';
        downloadDataUrl(generated.dataUrl, 'opus_profil_' + slug + '.png');
        if (globalThis.toastr) globalThis.toastr.success('Téléchargement lancé !', 'Opus Pro');
      });

      modal.querySelector('#op4_av_apply')?.addEventListener('click', async () => {
        syncInputsToVars();
        if (!generated?.dataUrl) return;
        busyLocal = true;
        statusObj = { kind: 'info', text: 'Envoi vers SillyTavern…' };
        renderAvatarModal();
        try {
          if (targetType === 'persona' && mode === 'existing') {
            await applyAvatarToExistingPersona(selectedPersonaId, generated.dataUrl);
            statusObj = { kind: 'ok', text: 'Photo du persona mise à jour dans SillyTavern !' };
          } else if (targetType === 'persona' && mode === 'new') {
            const createdId = await createNewPersonaWithAvatar({
              name: newName,
              description: newDesc,
              switchNow: switchPersonaNow,
              dataUrl: generated.dataUrl,
            });
            selectedPersonaId = createdId;
            personas.length = 0;
            personas.push(...listPersonas());
            statusObj = { kind: 'ok', text: 'Nouveau persona « ' + newName.trim() + ' » créé avec cette photo !' };
          } else if (targetType === 'npc' && mode === 'existing') {
            await applyAvatarToExistingNpc(selectedNpcId, generated.dataUrl);
            fanficChars = listFanficChars();
            statusObj = { kind: 'ok', text: 'Photo du personnage d’histoire enregistrée dans Opus Pro !' };
          } else if (targetType === 'npc' && mode === 'new') {
            const createdNpcId = await createNewNpcWithAvatar({
              name: newName,
              description: newDesc,
              dataUrl: generated.dataUrl,
            });
            selectedNpcId = createdNpcId;
            fanficChars = listFanficChars();
            mode = 'existing';
            statusObj = { kind: 'ok', text: 'Nouveau personnage « ' + newName.trim() + ' » ajouté à l’histoire avec sa photo !' };
          } else if (targetType === 'bot' && mode === 'existing') {
            await applyAvatarToExistingBot(selectedBotAvatar, generated.dataUrl);
            statusObj = { kind: 'ok', text: 'Photo du bot mise à jour dans SillyTavern !' };
          } else {
            const createdAvatar = await createNewBotWithAvatar({
              name: newName,
              description: newDesc,
              dataUrl: generated.dataUrl,
            });
            if (createdAvatar) selectedBotAvatar = createdAvatar;
            bots.length = 0;
            bots.push(...listBots());
            statusObj = { kind: 'ok', text: 'Nouveau bot « ' + newName.trim() + ' » créé avec cette photo !' };
          }
          if (globalThis.toastr) globalThis.toastr.success(statusObj.text, 'Opus Pro');
        } catch (e) {
          addDiag('Profil', 'err', e?.message || String(e));
          statusObj = { kind: 'err', text: (e?.message || String(e)) + ' (Tu peux aussi télécharger le PNG.)' };
        } finally {
          busyLocal = false;
          renderAvatarModal();
        }
      });
    };

    renderAvatarModal();
    document.body.appendChild(modal);
  }

  async function applyOrGenerateBotBackground({ name, prompt, reuseName = '', forceNew = false }) {
    const botCtx = getCurrentBotContext();
    if (!botCtx.isInChat || !botCtx.botKey) return { changed: false, reason: 'not_in_bot' };

    const botBgs = await getBotSavedBackgrounds(botCtx.botKey);
    botSavedBgsCache = botBgs;

    if (!forceNew) {
      const candidate = findMatchingBotBackground(botBgs, reuseName || name, prompt);
      if (candidate) {
        if (lastBgPreview?.id === candidate.itemId && lastBgPreview?.botKey === botCtx.botKey) {
          saveChatBgPointer(getCurrentChatId(), botCtx.botKey, candidate.meta || { id: candidate.itemId, name: candidate.meta?.name || name || 'Décor' });
          applyChatBackgroundCss(candidate.dataUrl);
          return { changed: false, reused: true, reason: 'same_bg' };
        }
        await applySavedBackgroundItem(candidate);
        return { changed: true, reused: true, name: candidate.meta?.name || name, item: candidate };
      }
    }

    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return { changed: false, reason: 'empty_prompt' };
    const generated = await generateBackground({ name: name || 'Décor', prompt: cleanPrompt });
    return { changed: true, reused: false, name: name || 'Décor', generated };
  }

  function diagBgOnce(sig, level, msg) {
    if (lastBgRestoreDiagSig === sig) return;
    lastBgRestoreDiagSig = sig;
    addDiag('Décor', level, msg);
  }

  async function restoreChatBackground() {
    try {
      const botCtx = getCurrentBotContext();
      const chatKey = getCurrentChatId();

      // Strictly clear any Opus Pro background outside an active bot/group chat!
      if (!botCtx.isInChat || !botCtx.botKey || !chatKey || chatKey === 'global') {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        botSavedBgsCache = [];
        clearChatBackgroundCss();
        diagBgOnce('outside:' + chatKey, 'info', 'Hors bot — fond nettoyé.');
        if (activeTab === 'bg') renderPanel();
        return false;
      }

      const botBgs = await getBotSavedBackgrounds(botCtx.botKey, { botCtx, chatKey });
      botSavedBgsCache = botBgs;

      let ptrId = '';
      let ptrCleared = false;
      try {
        const raw = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}') || {};
        const ptr = raw.chats?.[chatKey] ||
          (raw[chatKey]?.id ? raw[chatKey] : null) ||
          (botCtx.rawCharIdx && raw[botCtx.rawCharIdx]?.id ? raw[botCtx.rawCharIdx] : null);
        if (ptr?.cleared && (!ptr.botKey || ptr.botKey === botCtx.botKey)) {
          ptrCleared = true;
        } else if (ptr && ptr.id && (!ptr.botKey || ptr.botKey === botCtx.botKey)) {
          ptrId = ptr.id;
        }
      } catch (_) {}

      if (ptrCleared) {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        clearChatBackgroundCss();
        diagBgOnce('cleared:' + botCtx.botKey + ':' + chatKey, 'info', 'Décor retiré manuellement pour ce chat.');
        if (activeTab === 'bg') renderPanel();
        return false;
      }

      if (ptrId) {
        const directRec = await galleryGetRecord(BG_CHAT_ID, ptrId);
        let directItem = Array.isArray(directRec?.items) ? directRec.items[directRec.items.length - 1] : null;
        let matchedRec = directRec;
        if (!directItem?.dataUrl) {
          const found = botBgs.find(b => b.itemId === ptrId) || legacyOrphanBgsCache.find(b => b.itemId === ptrId);
          if (found) {
            matchedRec = await galleryGetRecord(found.chatId || BG_CHAT_ID, found.mesId);
            directItem = Array.isArray(matchedRec?.items) ? matchedRec.items.find(it => (it.id || it.meta?.id) === ptrId) || matchedRec.items[matchedRec.items.length - 1] : { id: found.itemId, dataUrl: found.dataUrl, meta: found.meta };
          }
        }
        if (directItem?.dataUrl && (!directItem.meta?.botKey || directItem.meta?.botKey === botCtx.botKey)) {
          if (!directItem.meta?.botKey) {
            directItem.meta = { ...(directItem.meta || {}), botKey: botCtx.botKey, botName: botCtx.botName, chatKey };
            if (matchedRec) await galleryPutRecord(matchedRec).catch(() => {});
            saveChatBgPointer(chatKey, botCtx.botKey, directItem.meta);
          }
          lastBgPreview = {
            id: ptrId,
            botKey: botCtx.botKey,
            name: directItem.meta?.name || 'Décor actuel',
            dataUrl: directItem.dataUrl,
            prompt: directItem.meta?.mainPrompt || '',
            summary: directItem.meta?.weather || '',
            meta: directItem.meta || {},
          };
          applyChatBackgroundCss(directItem.dataUrl);
          if (lastBgPreview.name) lastAnalyzedBgKey = String(lastBgPreview.name).toLowerCase().trim();
          diagBgOnce('ok:' + botCtx.botKey + ':' + chatKey + ':' + ptrId, 'ok', 'Décor restauré (' + botCtx.botName + ') : ' + lastBgPreview.name);
          if (activeTab === 'bg') renderPanel();
          return true;
        }
      }

      // 1. Match background belonging to THIS exact bot & chat
      let chosen = botBgs.find(it =>
        it.meta?.botKey === botCtx.botKey &&
        it.meta?.chatKey === chatKey
      ) || null;

      // 2. If this is another/new chat of THIS same bot with messages, auto-match saved location (0 Anlas)
      if (!chosen && botBgs.length > 0) {
        const ctx = getCtx();
        const chatMsgs = Array.isArray(ctx?.chat) ? ctx.chat.filter(m => !m.is_system && m.mes) : [];
        if (chatMsgs.length > 0) {
          const recentText = chatMsgs.slice(-12).map(m => String(m.mes || '').replace(/<img[^>]*>/gi, '')).join(' ');
          chosen = findMatchingBotBackground(botBgs, '', recentText);
        }
      }

      // 3. Fallback to legacy rawCharIdx-tagged background of THIS same bot if still unmatched
      if (!chosen && botCtx.rawCharIdx) {
        chosen = botBgs.find(it =>
          it.meta?.botKey === botCtx.botKey &&
          it.meta?.chatKey === botCtx.rawCharIdx
        ) || null;
      }

      if (chosen?.dataUrl) {
        saveChatBgPointer(chatKey, botCtx.botKey, chosen.meta);
        lastBgPreview = {
          id: chosen.itemId,
          botKey: botCtx.botKey,
          name: chosen.meta?.name || 'Décor actuel',
          dataUrl: chosen.dataUrl,
          prompt: chosen.meta?.mainPrompt || '',
          summary: chosen.meta?.weather || '',
          meta: chosen.meta || {},
        };
        applyChatBackgroundCss(chosen.dataUrl);
        if (lastBgPreview.name) lastAnalyzedBgKey = String(lastBgPreview.name).toLowerCase().trim();
        diagBgOnce('ok:' + botCtx.botKey + ':' + chatKey + ':' + chosen.itemId, 'ok', 'Décor restauré (' + botCtx.botName + ') : ' + lastBgPreview.name);
        if (activeTab === 'bg') renderPanel();
        return true;
      }

      // Switching to another bot or a fresh chat without a background must restore ST's clean background
      lastBgPreview = null;
      lastAnalyzedBgKey = '';
      clearChatBackgroundCss();
      diagBgOnce('none:' + botCtx.botKey + ':' + chatKey + ':' + botBgs.length + ':' + legacyOrphanBgsCache.length, 'info', 'Aucun décor lié à ' + botCtx.botName + ' (bot=' + botBgs.length + ', sansBot=' + legacyOrphanBgsCache.length + ', totalBase=' + totalBgInDbCount + ').');
      if (activeTab === 'bg') renderPanel();
    } catch (e) {
      addDiag('Décor', 'err', 'Erreur restauration décor : ' + (e?.message || e));
    }
    return false;
  }

  function detectMatchingBackgroundPreset(text) {
    const lower = String(text || '').toLowerCase();
    for (const preset of state.backgrounds) {
      const kws = splitTags(preset.keywords).map(k => k.toLowerCase());
      if (kws.some(kw => kw && lower.includes(kw))) return preset;
    }
    return null;
  }

  // -------------------------------------------------------------------------
  // 4. PROXY PROMPT MODEL (COMPATIBLE OPENAI/DEEPSEEK & GEMINI — SANS 405)
  // -------------------------------------------------------------------------
  async function callProxyLLM(messages, isTest = false) {
    const rawUrl = String(state.proxyUrl || '').trim().replace(/\/+$/, '');
    const apiKey = String(state.proxyKey || '').trim();
    const model = String(state.proxyModel || '').trim();
    if (!rawUrl || !apiKey || !model) {
      throw new Error('Remplissez URL, clé API et modèle dans l’onglet Proxy.');
    }

    const base = rawUrl
      .replace(/\/v1\/chat\/completions$/i, '')
      .replace(/\/chat\/completions$/i, '')
      .replace(/\/v1beta\/models\/.+:generateContent$/i, '')
      .replace(/\/v1beta\/models$/i, '')
      .replace(/\/v1beta$/i, '')
      .replace(/\/v1$/i, '');

    const proto = state.proxyProtocol || 'auto';
    const tryOpenAI = async () => {
      const urls = Array.from(new Set([
        /\/chat\/completions$/i.test(rawUrl) ? rawUrl : '',
        base + '/v1/chat/completions',
        base + '/chat/completions',
      ].filter(Boolean)));
      let lastErr = null;
      for (const target of urls) {
        const res = await fetch(target, {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages,
            max_tokens: isTest ? 20 : 8000,
            temperature: isTest ? 0 : 0.7,
          }),
        });
        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          lastErr = new Error('OpenAI HTTP ' + res.status + (txt ? ' — ' + txt.slice(0, 160) : ''));
          if ([404, 405].includes(res.status)) continue;
          throw lastErr;
        }
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        return { text: String(text || ''), finish: data?.choices?.[0]?.finish_reason || '', protocol: 'OpenAI-compatible', endpoint: target };
      }
      throw lastErr || new Error('Aucune route OpenAI valide trouvée.');
    };

    const tryGemini = async () => {
      const target = base + '/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
      const isGoogle = /generativelanguage\.googleapis\.com/i.test(base);
      const headers = isGoogle
        ? { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' }
        : { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' };
      const contents = messages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
      const sysText = messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n');
      const body = { contents, ...(sysText ? { systemInstruction: { parts: [{ text: sysText }] } } : {}) };
      const res = await fetch(target, { method: 'POST', headers, body: JSON.stringify(body) });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        const err = new Error('Gemini HTTP ' + res.status + (txt ? ' — ' + txt.slice(0, 160) : ''));
        err.status = res.status;
        throw err;
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      return { text, finish: data?.candidates?.[0]?.finishReason || '', protocol: 'Gemini', endpoint: target };
    };

    if (proto === 'openai') return tryOpenAI();
    if (proto === 'gemini') return tryGemini();
    // Auto: try OpenAI first (fixes 405 on DeepSeek/proxies immediately!), then Gemini
    try {
      return await tryOpenAI();
    } catch (err) {
      try {
        return await tryGemini();
      } catch (_) {
        throw err;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. AFFICHAGE INLINE DANS LE CHAT + SWIPES + LIGHTBOX + INSPECTEUR
  // -------------------------------------------------------------------------
  function renderInlineImageCardFromRecord(record, targetEl) {
    let rec = record;
    const chatId = rec.chatId;
    const mesId = rec.mesId;

    const wrap = document.createElement('div');
    wrap.className = 'op4-inline-wrap';
    wrap.dataset.op4Key = rec.key;

    const img = document.createElement('img');
    img.className = 'op4-inline-img';
    img.alt = 'Illustration générée';
    img.loading = 'lazy';
    img.decoding = 'async';

    const bar = document.createElement('div');
    bar.className = 'op4-inline-bar';

    const left = document.createElement('div');
    left.className = 'op4-inline-left';

    const nav = document.createElement('div');
    nav.className = 'op4-swipe-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'op4-nav-btn';
    prevBtn.title = 'Version précédente';
    prevBtn.textContent = '‹';

    const countEl = document.createElement('span');
    countEl.className = 'op4-swipe-count';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'op4-nav-btn';
    nextBtn.title = 'Version suivante';
    nextBtn.textContent = '›';

    nav.appendChild(prevBtn);
    nav.appendChild(countEl);
    nav.appendChild(nextBtn);

    const infoEl = document.createElement('span');
    left.appendChild(nav);
    left.appendChild(infoEl);

    const btns = document.createElement('div');
    btns.className = 'op4-inline-bar-btns';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'op4-btn op4-btn-sm op4-btn-prompt';
    viewBtn.textContent = 'Prompt';

    const regenBtn = document.createElement('button');
    regenBtn.type = 'button';
    regenBtn.className = 'op4-btn op4-btn-sm';
    regenBtn.textContent = 'Régénérer';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'op4-btn op4-btn-sm op4-btn-quiet';
    delBtn.textContent = 'Suppr.';

    let deleteArmTimer = null;
    let deleteArmed = false;
    const resetDeleteArm = () => {
      deleteArmed = false;
      clearTimeout(deleteArmTimer);
      delBtn.classList.remove('op4-btn-del-confirm');
      delBtn.textContent = 'Suppr.';
    };

    const getCurrentItem = () => {
      const idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
      rec.activeIndex = idx;
      return rec.items[idx];
    };

    const syncView = () => {
      const cur = getCurrentItem();
      if (!cur) return;
      wrap.dataset.op4Id = cur.meta.id;
      const useLite = isLightweightImagesEnabled();
      img.src = (useLite && cur.thumbUrl) ? cur.thumbUrl : cur.dataUrl;
      if (useLite && !cur.thumbUrl && cur.dataUrl) {
        const expectedId = cur.id || cur.meta?.id;
        queueThumbBackfill(chatId, mesId, cur, (compact) => {
          cur.thumbUrl = compact;
          if (wrap.dataset.op4Id === expectedId && isLightweightImagesEnabled()) {
            img.src = compact;
          }
        });
      }
      const total = rec.items.length;
      const idx = rec.activeIndex;
      countEl.textContent = (idx + 1) + ' / ' + total;
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx >= total - 1;
      nav.style.display = total > 1 ? 'inline-flex' : 'none';
      const nChars = Array.isArray(cur.meta?.characters) ? cur.meta.characters.length : 0;
      infoEl.textContent = (cur.meta?.ratio || '') + (nChars ? ' · ' + nChars + ' perso(s)' : '');
      viewBtn.onclick = () => openPromptInspector(cur.meta, {
        chatId,
        mesId,
        itemId: cur.id || cur.meta?.id,
        itemIndex: rec.activeIndex,
        cardApi: wrap._op4CardApi,
        onMetaSaved(updatedMeta, updatedRec) {
          if (updatedRec) {
            rec = updatedRec;
            syncView();
          } else if (updatedMeta) {
            cur.meta = updatedMeta;
            syncView();
          }
        },
        onGenerated(updatedRec) {
          if (updatedRec) {
            rec = updatedRec;
            syncView();
          }
        },
      });
      img.onclick = () => {
        const cardEntries = Array.from(document.querySelectorAll('#chat .op4-inline-wrap'))
          .map(el => el._op4CardApi)
          .filter(Boolean);
        const cardIndex = cardEntries.indexOf(wrap._op4CardApi);
        openLightbox(rec, {
          chatCards: cardEntries.length ? cardEntries : [wrap._op4CardApi],
          cardIndex: cardIndex >= 0 ? cardIndex : 0,
          onRecordChange(updated) {
            if (!updated) {
              wrap.remove();
              return;
            }
            rec = updated;
            syncView();
          },
        });
      };
    };

    wrap._op4CardApi = {
      getRecord: () => rec,
      applyRecord(updated) {
        if (!updated) {
          wrap.remove();
          return;
        }
        rec = updated;
        syncView();
      },
    };

    prevBtn.onclick = async () => {
      resetDeleteArm();
      if (rec.activeIndex <= 0) return;
      const updated = await gallerySetActiveIndex(chatId, mesId, rec.activeIndex - 1);
      if (updated) { rec = updated; syncView(); }
    };

    nextBtn.onclick = async () => {
      resetDeleteArm();
      if (rec.activeIndex >= rec.items.length - 1) return;
      const updated = await gallerySetActiveIndex(chatId, mesId, rec.activeIndex + 1);
      if (updated) { rec = updated; syncView(); }
    };

    regenBtn.onclick = async () => {
      resetDeleteArm();
      const cur = getCurrentItem();
      if (!cur) return;
      const started = Date.now();
      regenBtn.disabled = true;
      const iv = setInterval(() => {
        regenBtn.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
      }, 100);
      try {
        const built = (cur.meta?.customEdited || !cur.meta?.instruction)
          ? buildNovelRequestFromMetaPrompt(cur.meta)
          : buildNovelPayload(cur.meta.instruction);
        if (cur.meta?.originalPrompt && !built.meta.originalPrompt) {
          built.meta.originalPrompt = clonePromptSnapshot(cur.meta.originalPrompt);
        }
        if (cur.meta?.customEdited) built.meta.customEdited = true;
        const newUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
        savePromptRecord(built.meta.id, built.meta);
        const updated = await galleryAddImage(chatId, mesId, newUrl, built.meta);
        rec = updated;
        clearMessageInlineErrors(wrap.closest('.mes_text'));
        syncView();
        addDiag('Scène', 'ok', 'Nouvelle version ajoutée (' + rec.items.length + ' sauvegardées).');
      } catch (e) {
        addDiag('Scène', 'err', e?.message || String(e));
        if (globalThis.toastr) globalThis.toastr.error(e.message, 'Opus Pro');
      } finally {
        clearInterval(iv);
        regenBtn.disabled = false;
        regenBtn.textContent = 'Régénérer';
      }
    };

    delBtn.onclick = async () => {
      if (!deleteArmed) {
        deleteArmed = true;
        delBtn.classList.add('op4-btn-del-confirm');
        delBtn.textContent = 'Confirmer ?';
        deleteArmTimer = setTimeout(resetDeleteArm, 3500);
        return;
      }
      resetDeleteArm();
      const updated = await galleryDeleteActiveVersion(chatId, mesId);
      if (!updated) {
        wrap.remove();
        addDiag('Galerie', 'info', 'Image supprimée.');
        return;
      }
      rec = updated;
      syncView();
      addDiag('Galerie', 'info', 'Version supprimée (' + rec.items.length + ' restante(s)).');
    };

    btns.appendChild(viewBtn);
    btns.appendChild(regenBtn);
    btns.appendChild(delBtn);
    bar.appendChild(left);
    bar.appendChild(btns);
    wrap.appendChild(img);
    wrap.appendChild(bar);
    syncView();
    if (targetEl?.parentNode) targetEl.replaceWith(wrap);
    return wrap;
  }

  function renderInlineImageCard(dataUrl, meta, targetEl) {
    const rec = {
      key: meta.id,
      chatId: getCurrentChatId(),
      mesId: meta.id,
      activeIndex: 0,
      items: [{ id: meta.id, dataUrl, meta, createdAt: meta.createdAt }],
    };
    return renderInlineImageCardFromRecord(rec, targetEl);
  }

  function getExtensionsDrawerEls() {
    const root = document.getElementById('op4_drawer_root');
    const content = root?.closest('.drawer-content') || document.querySelector('#extensions-settings-button .drawer-content');
    const toggle = content?.closest('.drawer')?.querySelector('.drawer-toggle') || document.querySelector('#extensions-settings-button .drawer-toggle');
    return { content, toggle };
  }

  function isExtensionsDrawerOpen() {
    const { content } = getExtensionsDrawerEls();
    if (!content) return false;
    if (content.classList.contains('openDrawer')) return true;
    if (content.classList.contains('closedDrawer')) return false;
    return content.offsetParent !== null && getComputedStyle(content).display !== 'none';
  }

  function isolateModalEvents(el) {
    // Empêche les clics/taps dans une fenêtre Opus Pro de remonter jusqu'à SillyTavern et de fermer le tiroir Extensions
    ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach((evt) => {
      el.addEventListener(evt, (e) => {
        e.stopPropagation();
      });
    });
  }

  function removeModalSafely(el, restoreExtDrawer) {
    if (el && el.parentNode) el.remove();
    if (restoreExtDrawer) {
      setTimeout(() => {
        if (!isExtensionsDrawerOpen()) {
          const { content, toggle } = getExtensionsDrawerEls();
          if (content) {
            content.classList.remove('closedDrawer');
            content.classList.add('openDrawer');
            if (content.style.display === 'none') content.style.display = '';
          }
          if (toggle) {
            toggle.classList.remove('closedIcon');
            toggle.classList.add('openIcon');
          }
        }
      }, 25);
    }
  }

  function openLightbox(recordOrUrlOrOpts, metaOrOpts) {
    document.querySelector('.op4-lightbox')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    const isGalleryMode = Boolean(recordOrUrlOrOpts && typeof recordOrUrlOrOpts === 'object' && recordOrUrlOrOpts.mode === 'gallery' && Array.isArray(recordOrUrlOrOpts.items));
    const isRecordMode = Boolean(!isGalleryMode && recordOrUrlOrOpts && typeof recordOrUrlOrOpts === 'object' && Array.isArray(recordOrUrlOrOpts.items));

    let galleryList = isGalleryMode ? recordOrUrlOrOpts.items : [];
    let galleryIdx = isGalleryMode ? Math.max(0, Math.min(galleryList.length - 1, Number(recordOrUrlOrOpts.index) || 0)) : 0;
    const onGalleryIndexChange = isGalleryMode ? recordOrUrlOrOpts.onIndexChange : null;
    const onGalleryListChange = isGalleryMode ? recordOrUrlOrOpts.onListChange : null;

    let chatCards = isRecordMode
      ? (Array.isArray(metaOrOpts?.chatCards) && metaOrOpts.chatCards.length > 0
          ? [...metaOrOpts.chatCards]
          : [{ getRecord: () => recordOrUrlOrOpts, applyRecord: metaOrOpts?.onRecordChange }])
      : [];
    let cardIdx = isRecordMode ? Math.max(0, Math.min(chatCards.length - 1, Number(metaOrOpts?.cardIndex) || 0)) : 0;

    let singleUrl = (!isGalleryMode && !isRecordMode) ? recordOrUrlOrOpts : '';
    let singleMeta = (!isGalleryMode && !isRecordMode) ? metaOrOpts : null;

    const box = document.createElement('div');
    box.className = 'op4-lightbox';

    const stage = document.createElement('div');
    stage.className = 'op4-lightbox-stage';

    const zoomToolbar = document.createElement('div');
    zoomToolbar.className = 'op4-zoom-toolbar';
    const zoomOutBtn = document.createElement('button');
    zoomOutBtn.type = 'button';
    zoomOutBtn.className = 'op4-zoom-btn';
    zoomOutBtn.title = 'Dézoomer';
    zoomOutBtn.textContent = '−';
    const zoomResetBtn = document.createElement('button');
    zoomResetBtn.type = 'button';
    zoomResetBtn.className = 'op4-zoom-btn';
    zoomResetBtn.title = 'Réinitialiser le zoom';
    zoomResetBtn.textContent = '100%';
    const zoomInBtn = document.createElement('button');
    zoomInBtn.type = 'button';
    zoomInBtn.className = 'op4-zoom-btn';
    zoomInBtn.title = 'Zoomer';
    zoomInBtn.textContent = '+';
    zoomToolbar.appendChild(zoomOutBtn);
    zoomToolbar.appendChild(zoomResetBtn);
    zoomToolbar.appendChild(zoomInBtn);

    const zoomViewport = document.createElement('div');
    zoomViewport.className = 'op4-zoom-viewport';

    const stagePrev = document.createElement('button');
    stagePrev.type = 'button';
    stagePrev.className = 'op4-stage-arrow prev';
    stagePrev.title = 'Image précédente';
    stagePrev.textContent = '‹';

    const img = document.createElement('img');

    const stageNext = document.createElement('button');
    stageNext.type = 'button';
    stageNext.className = 'op4-stage-arrow next';
    stageNext.title = 'Image suivante';
    stageNext.textContent = '›';

    zoomViewport.appendChild(img);
    stage.appendChild(zoomToolbar);
    stage.appendChild(stagePrev);
    stage.appendChild(zoomViewport);
    stage.appendChild(stageNext);

    // Contrôle du zoom tactile (pincement 2 doigts, glisser, double-tap, boutons +/-)
    let zoomScale = 1;
    let panX = 0;
    let panY = 0;
    let lastTouchTapTime = 0;
    let lastTouchTapX = 0;
    let lastTouchTapY = 0;
    let gestureMoved = false;
    let suppressBackdropUntil = 0;

    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let pinchStartPanX = 0;
    let pinchStartPanY = 0;
    let pinchStartMidX = 0;
    let pinchStartMidY = 0;

    let panStartX = 0;
    let panStartY = 0;
    let panOriginX = 0;
    let panOriginY = 0;
    let isTouchPanning = false;
    let isMousePanning = false;

    const clampZoom = (s) => Math.max(0.4, Math.min(5, s));
    const clampPan = (nextScale, nx, ny) => {
      if (nextScale <= 1.01) return { x: 0, y: 0 };
      const vpRect = zoomViewport.getBoundingClientRect?.() || { width: 360, height: 480 };
      const baseW = img.offsetWidth || vpRect.width || 360;
      const baseH = img.offsetHeight || vpRect.height || 480;
      const maxX = Math.max(40, (baseW * nextScale - (vpRect.width || baseW)) / 2 + 40);
      const maxY = Math.max(40, (baseH * nextScale - (vpRect.height || baseH)) / 2 + 40);
      return {
        x: Math.max(-maxX, Math.min(maxX, nx)),
        y: Math.max(-maxY, Math.min(maxY, ny)),
      };
    };

    const updateZoomArrows = () => {
      const zoomed = zoomScale > 1.05;
      stagePrev.style.visibility = zoomed ? 'hidden' : '';
      stageNext.style.visibility = zoomed ? 'hidden' : '';
      zoomResetBtn.textContent = Math.round(zoomScale * 100) + '%';
    };

    const applyZoomTransform = (animate = false) => {
      const clamped = clampPan(zoomScale, panX, panY);
      panX = clamped.x;
      panY = clamped.y;
      img.style.transition = animate ? 'transform 0.16s ease-out' : 'none';
      img.style.transform = 'translate3d(' + panX.toFixed(1) + 'px, ' + panY.toFixed(1) + 'px, 0) scale(' + zoomScale.toFixed(3) + ')';
      updateZoomArrows();
    };

    const resetZoom = (animate = false) => {
      zoomScale = 1;
      panX = 0;
      panY = 0;
      applyZoomTransform(animate);
    };

    const zoomToFactor = (nextScale, clientX, clientY, animate = true) => {
      const clampedScale = clampZoom(nextScale);
      if (Math.abs(clampedScale - 1) <= 0.03) {
        resetZoom(animate);
        return;
      }
      if (clampedScale < 1) {
        zoomScale = clampedScale;
        panX = 0;
        panY = 0;
        applyZoomTransform(animate);
        return;
      }
      if (Number.isFinite(clientX) && Number.isFinite(clientY) && zoomViewport.getBoundingClientRect) {
        const rect = zoomViewport.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const ratio = clampedScale / zoomScale;
        panX = dx - ratio * (dx - panX);
        panY = dy - ratio * (dy - panY);
      }
      zoomScale = clampedScale;
      applyZoomTransform(animate);
    };

    zoomOutBtn.onclick = (e) => {
      e.stopPropagation();
      const target = zoomScale > 1.35 ? zoomScale - 0.55 : (zoomScale > 1.02 ? 1 : zoomScale - 0.2);
      zoomToFactor(target, null, null, true);
    };
    zoomInBtn.onclick = (e) => {
      e.stopPropagation();
      const target = zoomScale < 0.98 ? (zoomScale + 0.2 > 0.94 ? 1 : zoomScale + 0.2) : zoomScale + 0.65;
      zoomToFactor(target, null, null, true);
    };
    zoomResetBtn.onclick = (e) => {
      e.stopPropagation();
      resetZoom(true);
    };

    const touchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    const touchMid = (t1, t2) => ({ x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 });

    zoomViewport.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        isTouchPanning = false;
        gestureMoved = true;
        suppressBackdropUntil = Date.now() + 350;
        pinchStartDist = Math.max(10, touchDist(e.touches[0], e.touches[1]));
        const mid = touchMid(e.touches[0], e.touches[1]);
        pinchStartMidX = mid.x;
        pinchStartMidY = mid.y;
        pinchStartScale = zoomScale;
        pinchStartPanX = panX;
        pinchStartPanY = panY;
      } else if (e.touches.length === 1) {
        gestureMoved = false;
        panStartX = e.touches[0].clientX;
        panStartY = e.touches[0].clientY;
        panOriginX = panX;
        panOriginY = panY;
        isTouchPanning = zoomScale > 1.02;
      }
    }, { passive: false });

    zoomViewport.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        gestureMoved = true;
        suppressBackdropUntil = Date.now() + 350;
        const curDist = touchDist(e.touches[0], e.touches[1]);
        const mid = touchMid(e.touches[0], e.touches[1]);
        const nextScale = clampZoom(pinchStartScale * (curDist / (pinchStartDist || 1)));
        const rect = zoomViewport.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = pinchStartMidX - cx;
        const dy = pinchStartMidY - cy;
        const ratio = nextScale / (pinchStartScale || 1);
        panX = dx - ratio * (dx - pinchStartPanX) + (mid.x - pinchStartMidX);
        panY = dy - ratio * (dy - pinchStartPanY) + (mid.y - pinchStartMidY);
        zoomScale = nextScale;
        applyZoomTransform(false);
      } else if (e.touches.length === 1 && isTouchPanning && zoomScale > 1.02) {
        e.preventDefault();
        const dx = e.touches[0].clientX - panStartX;
        const dy = e.touches[0].clientY - panStartY;
        if (Math.hypot(dx, dy) > 4) {
          gestureMoved = true;
          suppressBackdropUntil = Date.now() + 350;
        }
        panX = panOriginX + dx;
        panY = panOriginY + dy;
        applyZoomTransform(false);
      }
    }, { passive: false });

    zoomViewport.addEventListener('touchend', (e) => {
      if (e.touches.length === 1) {
        // Transition fluide de 2 doigts -> 1 doigt restant
        panStartX = e.touches[0].clientX;
        panStartY = e.touches[0].clientY;
        panOriginX = panX;
        panOriginY = panY;
        isTouchPanning = zoomScale > 1.02;
        return;
      }
      if (e.touches.length === 0) {
        isTouchPanning = false;
        if (Math.abs(zoomScale - 1) < 0.06) {
          resetZoom(true);
        }
        if (!gestureMoved && e.changedTouches?.length === 1) {
          const t = e.changedTouches[0];
          const now = Date.now();
          if (now - lastTouchTapTime < 280 && Math.hypot(t.clientX - lastTouchTapX, t.clientY - lastTouchTapY) < 28) {
            lastTouchTapTime = 0;
            suppressBackdropUntil = now + 400;
            if (Math.abs(zoomScale - 1) > 0.08) resetZoom(true);
            else zoomToFactor(2.5, t.clientX, t.clientY, true);
          } else {
            lastTouchTapTime = now;
            lastTouchTapX = t.clientX;
            lastTouchTapY = t.clientY;
          }
        }
      }
    });

    img.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (Math.abs(zoomScale - 1) > 0.08) resetZoom(true);
      else zoomToFactor(2.5, e.clientX, e.clientY, true);
    });

    zoomViewport.addEventListener('mousedown', (e) => {
      if (zoomScale <= 1.02 || e.button !== 0) return;
      e.preventDefault();
      isMousePanning = true;
      gestureMoved = false;
      panStartX = e.clientX;
      panStartY = e.clientY;
      panOriginX = panX;
      panOriginY = panY;
    });
    const onWinMouseMove = (e) => {
      if (!isMousePanning) return;
      const dx = e.clientX - panStartX;
      const dy = e.clientY - panStartY;
      if (Math.hypot(dx, dy) > 4) {
        gestureMoved = true;
        suppressBackdropUntil = Date.now() + 250;
      }
      panX = panOriginX + dx;
      panY = panOriginY + dy;
      applyZoomTransform(false);
    };
    const onWinMouseUp = () => { isMousePanning = false; };
    window.addEventListener('mousemove', onWinMouseMove);
    window.addEventListener('mouseup', onWinMouseUp);

    zoomViewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      zoomToFactor(zoomScale * factor, e.clientX, e.clientY, false);
    }, { passive: false });

    const actions = document.createElement('div');
    actions.className = 'op4-lightbox-actions';

    // Navigation entre les images (galerie ou images du chat)
    const chatNav = document.createElement('div');
    chatNav.className = 'op4-swipe-nav';
    const chatPrevBtn = document.createElement('button');
    chatPrevBtn.type = 'button';
    chatPrevBtn.className = 'op4-nav-btn';
    chatPrevBtn.title = 'Image précédente';
    chatPrevBtn.textContent = '‹';
    const chatLabelEl = document.createElement('span');
    chatLabelEl.className = 'op4-lb-nav-label';
    const chatCountEl = document.createElement('span');
    chatCountEl.className = 'op4-swipe-count';
    const chatNextBtn = document.createElement('button');
    chatNextBtn.type = 'button';
    chatNextBtn.className = 'op4-nav-btn';
    chatNextBtn.title = 'Image suivante';
    chatNextBtn.textContent = '›';
    chatNav.appendChild(chatPrevBtn);
    chatNav.appendChild(chatLabelEl);
    chatNav.appendChild(chatCountEl);
    chatNav.appendChild(chatNextBtn);

    // Navigation entre les versions régénérées d'un même message
    const nav = document.createElement('div');
    nav.className = 'op4-swipe-nav';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'op4-nav-btn';
    prevBtn.title = 'Version précédente';
    prevBtn.textContent = '‹';
    const verLabelEl = document.createElement('span');
    verLabelEl.className = 'op4-lb-nav-label';
    verLabelEl.textContent = 'Ver.';
    const countEl = document.createElement('span');
    countEl.className = 'op4-swipe-count';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'op4-nav-btn';
    nextBtn.title = 'Version suivante';
    nextBtn.textContent = '›';
    nav.appendChild(prevBtn);
    nav.appendChild(verLabelEl);
    nav.appendChild(countEl);
    nav.appendChild(nextBtn);

    const promptBtn = document.createElement('button');
    promptBtn.type = 'button';
    promptBtn.className = 'op4-btn op4-btn-primary';
    promptBtn.textContent = 'Voir / modifier le prompt';

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'op4-btn';
    dlBtn.textContent = 'Télécharger';

    const regenBtn = document.createElement('button');
    regenBtn.type = 'button';
    regenBtn.className = 'op4-btn op4-btn-prompt';
    regenBtn.textContent = 'Régénérer';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'op4-btn op4-btn-quiet';
    delBtn.textContent = 'Suppr.';

    let deleteArmed = false;
    let deleteTimer = null;
    const resetDel = () => {
      deleteArmed = false;
      clearTimeout(deleteTimer);
      delBtn.classList.remove('op4-btn-del-confirm');
      delBtn.textContent = 'Suppr.';
    };

    const getCurrentCard = () => (isRecordMode ? chatCards[cardIdx] || null : null);
    const getCurrentRec = () => getCurrentCard()?.getRecord?.() || null;

    const getCur = () => {
      if (isGalleryMode) {
        if (!galleryList.length) return null;
        galleryIdx = Math.max(0, Math.min(galleryList.length - 1, galleryIdx));
        return galleryList[galleryIdx];
      }
      if (isRecordMode) {
        const rec = getCurrentRec();
        if (!rec || !Array.isArray(rec.items) || !rec.items.length) return null;
        const idx = Math.max(0, Math.min(rec.items.length - 1, rec.activeIndex || 0));
        rec.activeIndex = idx;
        return rec.items[idx];
      }
      return { dataUrl: singleUrl, meta: singleMeta };
    };

    let lightboxLoadToken = 0;
    const syncBox = () => {
      const cur = getCur();
      if (!cur) return;
      const token = ++lightboxLoadToken;
      const fastSrc = cur.thumbUrl || cur.dataUrl;
      img.src = fastSrc;
      if (cur.dataUrl && cur.dataUrl !== fastSrc) {
        if (typeof Image === 'function') {
          const hd = new Image();
          hd.onload = () => {
            if (lightboxLoadToken === token) img.src = cur.dataUrl;
          };
          hd.src = cur.dataUrl;
        } else {
          img.src = cur.dataUrl;
        }
      }
      resetZoom(false);
      promptBtn.onclick = () => {
        const curRec = isRecordMode ? getCurrentRec() : null;
        openPromptInspector(cur.meta, {
          topLayer: true,
          chatId: isGalleryMode ? cur.chatId : curRec?.chatId,
          mesId: isGalleryMode ? cur.mesId : curRec?.mesId,
          itemId: isGalleryMode ? cur.itemId : (cur.id || cur.meta?.id),
          itemIndex: isGalleryMode ? galleryIdx : curRec?.activeIndex,
          cardApi: getCurrentCard(),
          onMetaSaved(updatedMeta, updatedRec) {
            if (isGalleryMode && galleryList[galleryIdx]) {
              galleryList[galleryIdx].meta = updatedMeta;
              onGalleryListChange?.(galleryList, galleryIdx);
            } else if (isRecordMode && updatedRec) {
              getCurrentCard()?.applyRecord?.(updatedRec);
            } else {
              singleMeta = updatedMeta;
            }
            syncBox();
          },
          onGenerated(updatedRec, newUrl, newMeta) {
            if (isGalleryMode && newUrl && newMeta) {
              const curEntry = galleryList[galleryIdx] || {};
              const newItem = {
                key: updatedRec?.key || curEntry.key,
                chatId: curEntry.chatId,
                mesId: curEntry.mesId,
                itemId: newMeta.id,
                dataUrl: newUrl,
                meta: newMeta,
                createdAt: newMeta.dateLabel || newMeta.createdAt || '',
                timestamp: newMeta.timestamp || Date.now(),
                versionIndex: updatedRec ? updatedRec.items.length - 1 : 0,
                versionTotal: updatedRec ? updatedRec.items.length : 1,
              };
              galleryList.splice(galleryIdx + 1, 0, newItem);
              galleryIdx = galleryIdx + 1;
              onGalleryListChange?.(galleryList, galleryIdx);
            } else if (isRecordMode && updatedRec) {
              getCurrentCard()?.applyRecord?.(updatedRec);
            } else if (newUrl && newMeta) {
              singleUrl = newUrl;
              singleMeta = newMeta;
            }
            syncBox();
          },
        });
      };
      dlBtn.onclick = () => {
        const prefix = cur.meta?.kind === 'background' ? 'opus_decor_' : 'opus_scene_';
        downloadDataUrl(cur.dataUrl, prefix + (cur.meta?.seed || Date.now()) + '.png');
        if (globalThis.toastr) globalThis.toastr.success('Téléchargement lancé !', 'Opus Pro');
      };

      if (isGalleryMode) {
        const total = galleryList.length;
        chatLabelEl.textContent = 'Galerie';
        chatCountEl.textContent = (galleryIdx + 1) + ' / ' + total;
        chatPrevBtn.style.display = 'none';
        chatNextBtn.style.display = 'none';
        chatNav.classList.add('op4-count-only');
        chatNav.style.display = total > 1 ? 'inline-flex' : 'none';
        nav.style.display = 'none';
        stagePrev.style.display = total > 1 ? 'inline-flex' : 'none';
        stageNext.style.display = total > 1 ? 'inline-flex' : 'none';
        stagePrev.disabled = galleryIdx <= 0;
        stageNext.disabled = galleryIdx >= total - 1;
        regenBtn.style.display = 'none';
        delBtn.style.display = '';
      } else if (isRecordMode) {
        const rec = getCurrentRec();
        const verTotal = rec?.items?.length || 0;
        const verIdx = rec?.activeIndex || 0;
        const cardTotal = chatCards.length;

        countEl.textContent = (verIdx + 1) + ' / ' + verTotal;
        prevBtn.disabled = verIdx <= 0;
        nextBtn.disabled = verIdx >= verTotal - 1;
        const showVerBtns = cardTotal > 1;
        prevBtn.style.display = showVerBtns ? '' : 'none';
        nextBtn.style.display = showVerBtns ? '' : 'none';
        nav.classList.toggle('op4-count-only', !showVerBtns);
        nav.style.display = verTotal > 1 ? 'inline-flex' : 'none';

        chatLabelEl.textContent = 'Chat';
        chatCountEl.textContent = (cardIdx + 1) + ' / ' + cardTotal;
        chatPrevBtn.style.display = 'none';
        chatNextBtn.style.display = 'none';
        chatNav.classList.add('op4-count-only');
        chatNav.style.display = cardTotal > 1 ? 'inline-flex' : 'none';

        if (cardTotal > 1) {
          stagePrev.style.display = 'inline-flex';
          stageNext.style.display = 'inline-flex';
          stagePrev.disabled = cardIdx <= 0;
          stageNext.disabled = cardIdx >= cardTotal - 1;
        } else if (verTotal > 1) {
          stagePrev.style.display = 'inline-flex';
          stageNext.style.display = 'inline-flex';
          stagePrev.disabled = verIdx <= 0;
          stageNext.disabled = verIdx >= verTotal - 1;
        } else {
          stagePrev.style.display = 'none';
          stageNext.style.display = 'none';
        }
        regenBtn.style.display = cur.meta?.kind === 'scene' ? '' : 'none';
        delBtn.style.display = '';
      } else {
        chatNav.style.display = 'none';
        nav.style.display = 'none';
        stagePrev.style.display = 'none';
        stageNext.style.display = 'none';
        regenBtn.style.display = cur.meta?.kind === 'scene' ? '' : 'none';
        delBtn.style.display = 'none';
      }
      updateZoomArrows();
    };

    const goVersionStep = async (delta) => {
      resetDel();
      const card = getCurrentCard();
      const rec = getCurrentRec();
      if (!rec) return;
      const target = rec.activeIndex + delta;
      if (target < 0 || target >= rec.items.length) return;
      const updated = await gallerySetActiveIndex(rec.chatId, rec.mesId, target);
      if (updated) {
        card?.applyRecord?.(updated);
        syncBox();
      }
    };

    const goSlideStep = (delta) => {
      resetDel();
      if (isGalleryMode) {
        const next = galleryIdx + delta;
        if (next < 0 || next >= galleryList.length) return;
        galleryIdx = next;
        onGalleryIndexChange?.(galleryIdx);
        syncBox();
        return;
      }
      if (isRecordMode) {
        if (chatCards.length > 1) {
          const next = cardIdx + delta;
          if (next < 0 || next >= chatCards.length) return;
          cardIdx = next;
          syncBox();
        } else {
          goVersionStep(delta);
        }
      }
    };

    prevBtn.onclick = () => goVersionStep(-1);
    nextBtn.onclick = () => goVersionStep(1);
    chatPrevBtn.onclick = () => goSlideStep(-1);
    chatNextBtn.onclick = () => goSlideStep(1);
    stagePrev.onclick = () => goSlideStep(-1);
    stageNext.onclick = () => goSlideStep(1);

    const onKey = (e) => {
      if (document.querySelector('.op4-modal[data-op4-role="prompt-inspector"]')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeBox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goSlideStep(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goSlideStep(1); }
    };
    const closeBox = () => {
      lightboxLoadToken++;
      if (typeof img.removeAttribute === 'function') img.removeAttribute('src');
      else img.src = '';
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('mousemove', onWinMouseMove);
      window.removeEventListener('mouseup', onWinMouseUp);
      removeModalSafely(box, wasExtOpen);
    };
    document.addEventListener('keydown', onKey);

    regenBtn.onclick = async () => {
      resetDel();
      const cur = getCur();
      if (!cur?.meta) return;
      const card = getCurrentCard();
      const rec = getCurrentRec();
      const started = Date.now();
      regenBtn.disabled = true;
      const iv = setInterval(() => {
        regenBtn.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
      }, 100);
      try {
        const built = (cur.meta.customEdited || !cur.meta.instruction)
          ? buildNovelRequestFromMetaPrompt(cur.meta)
          : buildNovelPayload(cur.meta.instruction);
        if (cur.meta.originalPrompt && !built.meta.originalPrompt) {
          built.meta.originalPrompt = clonePromptSnapshot(cur.meta.originalPrompt);
        }
        if (cur.meta.customEdited) built.meta.customEdited = true;
        const newUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
        savePromptRecord(built.meta.id, built.meta);
        if (rec) {
          const updated = await galleryAddImage(rec.chatId, rec.mesId, newUrl, built.meta);
          card?.applyRecord?.(updated);
        } else {
          singleUrl = newUrl;
          singleMeta = built.meta;
        }
        syncBox();
      } catch (e) {
        addDiag('Scène', 'err', e?.message || String(e));
        if (globalThis.toastr) globalThis.toastr.error(e.message, 'Opus Pro');
      } finally {
        clearInterval(iv);
        regenBtn.disabled = false;
        regenBtn.textContent = 'Régénérer';
      }
    };

    delBtn.onclick = async () => {
      if (!isRecordMode && !isGalleryMode) return;
      if (!deleteArmed) {
        deleteArmed = true;
        delBtn.classList.add('op4-btn-del-confirm');
        delBtn.textContent = 'Confirmer ?';
        deleteTimer = setTimeout(resetDel, 3500);
        return;
      }
      resetDel();
      if (isGalleryMode) {
        const cur = galleryList[galleryIdx];
        if (!cur) return;
        await galleryDeleteByItem(cur.chatId, cur.mesId, cur.itemId);
        addDiag('Galerie', 'info', 'Image supprimée depuis la galerie.');
        galleryList.splice(galleryIdx, 1);
        if (galleryList.length === 0) {
          onGalleryListChange?.(galleryList, 0);
          closeBox();
          return;
        }
        galleryIdx = Math.min(galleryIdx, galleryList.length - 1);
        onGalleryListChange?.(galleryList, galleryIdx);
        syncBox();
        return;
      }
      const card = getCurrentCard();
      const rec = getCurrentRec();
      if (!rec) return;
      const updated = await galleryDeleteActiveVersion(rec.chatId, rec.mesId);
      card?.applyRecord?.(updated);
      if (!updated) {
        chatCards.splice(cardIdx, 1);
        if (chatCards.length === 0) {
          closeBox();
          return;
        }
        cardIdx = Math.min(cardIdx, chatCards.length - 1);
      }
      syncBox();
    };

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'op4-btn';
    closeBtn.textContent = 'Fermer';
    closeBtn.onclick = closeBox;

    actions.appendChild(chatNav);
    actions.appendChild(nav);
    actions.appendChild(promptBtn);
    actions.appendChild(dlBtn);
    actions.appendChild(regenBtn);
    actions.appendChild(delBtn);
    actions.appendChild(closeBtn);
    box.appendChild(stage);
    box.appendChild(actions);
    box.addEventListener('click', e => {
      if (Date.now() < suppressBackdropUntil || zoomScale > 1.04) return;
      if (e.target === box || e.target === stage || e.target === zoomViewport) closeBox();
    });
    isolateModalEvents(box);
    syncBox();
    document.body.appendChild(box);
  }

  async function copyTextSafe(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch (__) {
        return false;
      }
    }
  }

  function downloadDataUrl(dataUrl, filename) {
    try {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename || ('opus_pro_' + Date.now() + '.png');
      document.body.appendChild(a);
      a.click();
      a.remove();
      return true;
    } catch (_) {
      return false;
    }
  }

  function formatPromptForCopy(meta) {
    if (!meta) return '';
    return [
      '=== PROMPT POSITIF ===\n' + (meta.mainPrompt || ''),
      '=== PROMPT NÉGATIF ===\n' + (meta.mainNegative || ''),
      ...(meta.characters || []).map((c, i) =>
        '=== PERSONNAGE ' + (i + 1) + ' : ' + c.name + ' (x:' + c.x + ', y:' + c.y + ')' +
        (c.formUsed ? ' [Version: ' + c.formUsed + ']' : '') +
        (c.refSectionUsed ? ' [Réf. img: ' + c.refSectionUsed + ']' : '') + ' ===\n' +
        '+ ' + (c.positive || '') + '\n- ' + (c.negative || '')
      ),
      '=== RÉGLAGES ===\nModèle: ' + (meta.model || '-') +
        ' | Format: ' + (meta.ratio || '-') + ' (' + (meta.width || '?') + 'x' + (meta.height || '?') + ')' +
        ' | Steps: ' + (meta.steps ?? '-') +
        ' | CFG: ' + (meta.scale ?? '-') +
        ' | Rescale: ' + (meta.cfgRescale ?? '-') +
        ' | Sampler: ' + (meta.sampler || '-') +
        ' | Noise: ' + (meta.noiseSchedule || '-') +
        ' | UC: ' + (meta.ucPreset ?? '-') +
        ' | Seed: ' + (meta.seed ?? '-') +
        ' | Date: ' + (meta.dateLabel || meta.createdAt || '-'),
    ].join('\n\n');
  }

  function renderPromptEditorFieldsHtml(meta) {
    const chars = Array.isArray(meta?.characters) ? meta.characters : [];
    const charEditBlocks = chars.map((ch, idx) =>
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-block-label">Personnage ' + (idx + 1) + ' : ' + esc(ch.name) + ' (x: ' + ch.x + ', y: ' + ch.y + ')' +
      (ch.formUsed ? '<span class="op4-badge-form">Version : ' + esc(ch.formUsed) + '</span>' : '') +
      (ch.refSectionUsed ? '<span class="op4-badge-ref">Réf. img : ' + esc(ch.refSectionUsed) + '</span>' : '') +
      '</div>' +
      '<label class="op4-hint" for="op4_pe_cpos_' + idx + '">Positif :</label>' +
      '<textarea class="op4-textarea op4-prompt-edit-area" id="op4_pe_cpos_' + idx + '" data-pe-cpos="' + idx + '">' + esc(ch.positive || '') + '</textarea>' +
      '<label class="op4-hint" for="op4_pe_cneg_' + idx + '">Négatif :</label>' +
      '<textarea class="op4-textarea op4-prompt-edit-area" id="op4_pe_cneg_' + idx + '" data-pe-cneg="' + idx + '">' + esc(ch.negative || '') + '</textarea>' +
      '</div>'
    ).join('');

    return (
      '<div class="op4-prompt-status" id="op4_pe_status"></div>' +
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-block-label">Prompt positif (base_caption)</div>' +
      '<textarea class="op4-textarea op4-prompt-edit-area" id="op4_pe_main_pos">' + esc(meta?.mainPrompt || '') + '</textarea>' +
      '</div>' +
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-block-label">Prompt négatif</div>' +
      '<textarea class="op4-textarea op4-prompt-edit-area" id="op4_pe_main_neg">' + esc(meta?.mainNegative || '') + '</textarea>' +
      '</div>' +
      charEditBlocks
    );
  }

  function wirePromptEditorInputs(container, meta, callbacks = {}) {
    const mainPosEl = container.querySelector('#op4_pe_main_pos');
    const mainNegEl = container.querySelector('#op4_pe_main_neg');
    const statusEl = container.querySelector('#op4_pe_status');
    const chars = Array.isArray(meta?.characters) ? meta.characters : [];

    const readDraft = () => ({
      mainPrompt: mainPosEl ? mainPosEl.value : String(meta?.mainPrompt || ''),
      mainNegative: mainNegEl ? mainNegEl.value : String(meta?.mainNegative || ''),
      characters: chars.map((ch, idx) => ({
        ...ch,
        positive: container.querySelector('[data-pe-cpos="' + idx + '"]')?.value ?? String(ch?.positive || ''),
        negative: container.querySelector('[data-pe-cneg="' + idx + '"]')?.value ?? String(ch?.negative || ''),
      })),
    });

    const syncStatus = () => {
      const modified = isPromptModifiedFromOriginal(meta, readDraft());
      if (statusEl) {
        statusEl.classList.toggle('modified', modified);
        statusEl.textContent = modified
          ? 'Prompt modifié — l’ancien prompt reste conservé si tu veux le remettre.'
          : 'Prompt d’origine (tu peux le modifier ci-dessous).';
      }
      callbacks.onModifiedChange?.(modified);
      return modified;
    };

    const applyOriginalToInputs = () => {
      const orig = getOriginalPromptSnapshot(meta);
      if (mainPosEl) mainPosEl.value = orig.mainPrompt || '';
      if (mainNegEl) mainNegEl.value = orig.mainNegative || '';
      (orig.characters || []).forEach((och, idx) => {
        const pEl = container.querySelector('[data-pe-cpos="' + idx + '"]');
        const nEl = container.querySelector('[data-pe-cneg="' + idx + '"]');
        if (pEl) pEl.value = och.positive || '';
        if (nEl) nEl.value = och.negative || '';
      });
      syncStatus();
      return orig;
    };

    container.querySelectorAll('.op4-prompt-edit-area').forEach(el => {
      el.addEventListener('input', syncStatus);
    });
    syncStatus();

    return { readDraft, syncStatus, applyOriginalToInputs };
  }

  function openGalleryImageDetail(entryOrList, indexOrOnDeleted, maybeOnDeleted) {
    document.querySelector('.op4-modal')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    let list = Array.isArray(entryOrList) ? [...entryOrList] : (entryOrList ? [entryOrList] : []);
    if (list.length === 0) return;
    let curIdx = Array.isArray(entryOrList)
      ? Math.max(0, Math.min(list.length - 1, Number(indexOrOnDeleted) || 0))
      : 0;
    const onDeleted = Array.isArray(entryOrList) ? maybeOnDeleted : indexOrOnDeleted;

    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    let delArmed = false;
    let delTimer = null;
    let isEditingPrompt = false;
    let editorApi = null;

    const onKey = (e) => {
      if (document.querySelector('.op4-lightbox')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') {
        if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
        return;
      }
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    };
    const closeModal = () => {
      clearTimeout(delTimer);
      document.removeEventListener('keydown', onKey);
      removeModalSafely(modal, wasExtOpen);
    };
    document.addEventListener('keydown', onKey);

    const step = (delta) => {
      const next = curIdx + delta;
      if (next < 0 || next >= list.length) return;
      curIdx = next;
      delArmed = false;
      isEditingPrompt = false;
      clearTimeout(delTimer);
      renderDetail();
      const bodyEl = modal.querySelector('.op4-modal-body');
      if (bodyEl) bodyEl.scrollTop = 0;
    };

    const renderDetail = () => {
      const entry = list[curIdx];
      if (!entry) return;
      const meta = entry.meta || {};
      const dateStr = meta.dateLabel || entry.createdAt || meta.createdAt || '—';
      const settingsLine = [
        meta.ratio ? meta.ratio : '',
        meta.width && meta.height ? meta.width + '×' + meta.height : '',
        meta.steps !== undefined ? 'Steps ' + meta.steps : '',
        meta.scale !== undefined ? 'CFG ' + meta.scale : '',
        meta.sampler || '',
        meta.noiseSchedule || '',
        meta.cfgRescale !== undefined ? 'Rescale ' + meta.cfgRescale : '',
        meta.ucPreset !== undefined ? 'UC ' + meta.ucPreset : '',
      ].filter(Boolean).join(' · ');

      const charBlocks = (meta.characters || []).map((ch, idx) =>
        '<div class="op4-prompt-block">' +
        '<div class="op4-prompt-block-label">Personnage ' + (idx + 1) + ' : ' + esc(ch.name) + ' (x: ' + ch.x + ', y: ' + ch.y + ')' +
        (ch.formUsed ? '<span class="op4-badge-form">Version : ' + esc(ch.formUsed) + '</span>' : '') +
        (ch.refSectionUsed ? '<span class="op4-badge-ref">Réf. img : ' + esc(ch.refSectionUsed) + '</span>' : '') +
        '</div>' +
        '<pre><b>Positif :</b> ' + esc(ch.positive || '(vide)') + '\n<b>Négatif :</b> ' + esc(ch.negative || '(vide)') + '</pre>' +
        '</div>'
      ).join('');

      const hasMany = list.length > 1;
      const navHtml = hasMany
        ? '<div class="op4-swipe-nav op4-count-only">' +
          '<span class="op4-swipe-count" id="op4_gd_count">' + (curIdx + 1) + ' / ' + list.length + '</span>' +
          '</div>'
        : '';

      const canRevertSaved = Boolean(meta.customEdited || (meta.originalPrompt && isPromptModifiedFromOriginal(meta)));

      const promptSectionHtml = isEditingPrompt
        ? '<div class="op4-prompt-edit-head">' +
          '<strong style="font-size:12.5px;">Modifier le prompt</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-warn" id="op4_gd_revert">↩ Ancien prompt</button>' +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-quiet" id="op4_gd_cancel_edit">Annuler</button>' +
          '</div>' +
          '</div>' +
          renderPromptEditorFieldsHtml(meta)
        : '<div class="op4-prompt-edit-head">' +
          '<strong style="font-size:12.5px;">Prompt utilisé' + (canRevertSaved ? ' (modifié)' : '') + '</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          (canRevertSaved ? '<button type="button" class="op4-btn op4-btn-sm op4-btn-warn" id="op4_gd_revert">↩ Ancien prompt</button>' : '') +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-prompt" id="op4_gd_edit_prompt">Modifier</button>' +
          '</div>' +
          '</div>' +
          '<div class="op4-prompt-block"><div class="op4-prompt-block-label">Prompt positif</div><pre>' + esc(meta.mainPrompt || '(vide)') + '</pre></div>' +
          '<div class="op4-prompt-block"><div class="op4-prompt-block-label">Prompt négatif</div><pre>' + esc(meta.mainNegative || '(vide)') + '</pre></div>' +
          (charBlocks || '<div class="op4-hint">Aucun prompt de personnage individuel (décor ou image simple).</div>');

      const footerHtml = isEditingPrompt
        ? '<button type="button" class="op4-btn op4-btn-primary" id="op4_gd_save_prompt">Enregistrer</button>' +
          '<button type="button" class="op4-btn op4-btn-prompt" id="op4_gd_gen_prompt">Générer avec ce prompt</button>' +
          '<button type="button" class="op4-btn" id="op4_gd_copy">Copier le prompt</button>' +
          '<button type="button" class="op4-btn op4-btn-danger" id="op4_gd_del">Supprimer</button>'
        : (meta.kind === 'avatar' ? '<button type="button" class="op4-btn op4-btn-primary" id="op4_gd_use_avatar">Utiliser en photo</button>' : '') +
          '<button type="button" class="op4-btn ' + (meta.kind === 'avatar' ? '' : 'op4-btn-primary') + '" id="op4_gd_copy">Copier le prompt</button>' +
          '<button type="button" class="op4-btn" id="op4_gd_dl">Télécharger</button>' +
          '<button type="button" class="op4-btn op4-btn-danger" id="op4_gd_del">Supprimer</button>';

      modal.innerHTML =
        '<div class="op4-modal-sheet">' +
        '<div class="op4-modal-head">' +
        '<div><h3>' + (
          meta.kind === 'background'
            ? 'Décor : ' + esc(meta.name || 'Sans nom') + (meta.botName ? ' · ' + esc(meta.botName) : '')
            : meta.kind === 'avatar'
            ? 'Photo de profil : ' + esc(meta.name || 'Sans nom')
            : 'Image générée'
        ) + '</h3><div class="op4-sub">' + esc(dateStr) + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:8px;">' + navHtml + '<button type="button" class="op4-close-btn" data-close>×</button></div>' +
        '</div>' +
        '<div class="op4-modal-body">' +
        '<div class="op4-detail-media">' +
        (hasMany ? '<button type="button" class="op4-stage-arrow prev" id="op4_gd_stage_prev" title="Image précédente" ' + (curIdx <= 0 ? 'disabled' : '') + '>‹</button>' : '') +
        '<img src="' + esc(entry.dataUrl) + '" class="op4-detail-img" id="op4_gd_img" alt="" />' +
        (hasMany ? '<button type="button" class="op4-stage-arrow next" id="op4_gd_stage_next" title="Image suivante" ' + (curIdx >= list.length - 1 ? 'disabled' : '') + '>›</button>' : '') +
        '<div class="op4-detail-zoom-hint">Appuie sur l’image pour agrandir et pincer (zoom)</div>' +
        '</div>' +
        '<div class="op4-detail-kv">' +
        '<div class="op4-detail-cell"><div class="op4-detail-k">Modèle</div><div class="op4-detail-v">' + esc(meta.model || '—') + '</div></div>' +
        '<div class="op4-detail-cell"><div class="op4-detail-k">Seed</div><div class="op4-detail-v op4-mono">' + esc(meta.seed ?? '—') + '</div></div>' +
        '<div class="op4-detail-cell" style="grid-column:span 2;"><div class="op4-detail-k">Réglages</div><div class="op4-detail-v">' + esc(settingsLine || '—') + '</div></div>' +
        '<div class="op4-detail-cell" style="grid-column:span 2;"><div class="op4-detail-k">Date</div><div class="op4-detail-v">' + esc(dateStr) + '</div></div>' +
        '</div>' +
        promptSectionHtml +
        '</div>' +
        '<div class="op4-modal-foot">' + footerHtml + '</div>' +
        '</div>';

      modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
      modal.querySelector('#op4_gd_stage_prev')?.addEventListener('click', () => step(-1));
      modal.querySelector('#op4_gd_stage_next')?.addEventListener('click', () => step(1));

      if (isEditingPrompt) {
        const revertBtn = modal.querySelector('#op4_gd_revert');
        editorApi = wirePromptEditorInputs(modal, meta, {
          onModifiedChange(modified) {
            if (revertBtn) revertBtn.disabled = !modified;
          },
        });
        revertBtn?.addEventListener('click', async () => {
          const orig = editorApi?.applyOriginalToInputs?.();
          if (orig) {
            const res = await persistEditedPromptMeta(meta, orig, {
              chatId: entry.chatId,
              mesId: entry.mesId,
              itemId: entry.itemId,
            });
            entry.meta = res.meta;
            isEditingPrompt = false;
            renderDetail();
            if (globalThis.toastr) globalThis.toastr.info('Ancien prompt rétabli !', 'Opus Pro');
          }
        });
        modal.querySelector('#op4_gd_cancel_edit')?.addEventListener('click', () => {
          isEditingPrompt = false;
          renderDetail();
        });
        modal.querySelector('#op4_gd_save_prompt')?.addEventListener('click', async () => {
          const draft = editorApi?.readDraft?.();
          if (!draft) return;
          const res = await persistEditedPromptMeta(meta, draft, {
            chatId: entry.chatId,
            mesId: entry.mesId,
            itemId: entry.itemId,
          });
          entry.meta = res.meta;
          isEditingPrompt = false;
          renderDetail();
          if (globalThis.toastr) globalThis.toastr.success('Prompt modifié enregistré !', 'Opus Pro');
        });
        modal.querySelector('#op4_gd_gen_prompt')?.addEventListener('click', async () => {
          const btn = modal.querySelector('#op4_gd_gen_prompt');
          const draft = editorApi?.readDraft?.();
          if (!btn || !draft) return;
          btn.disabled = true;
          const started = Date.now();
          const iv = setInterval(() => {
            btn.textContent = 'Génération… ' + ((Date.now() - started) / 1000).toFixed(1) + 's';
          }, 100);
          try {
            const built = buildNovelRequestFromMetaPrompt(meta, draft);
            const newUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
            savePromptRecord(built.meta.id, built.meta);
            let rec = null;
            if (entry.chatId && entry.mesId) {
              rec = await galleryAddImage(entry.chatId, entry.mesId, newUrl, built.meta);
            }
            if (meta.kind === 'background' && getCurrentBotContext().isInChat) {
              applyChatBackgroundCss(newUrl);
            }
            const nextEntry = {
              ...entry,
              itemId: built.meta.id,
              dataUrl: newUrl,
              meta: built.meta,
              createdAt: built.meta.dateLabel || built.meta.createdAt || '',
              timestamp: built.meta.timestamp || Date.now(),
              versionIndex: rec ? rec.items.length - 1 : 0,
              versionTotal: rec ? rec.items.length : 1,
            };
            list.splice(curIdx + 1, 0, nextEntry);
            curIdx = curIdx + 1;
            isEditingPrompt = false;
            await galleryGetAllImages().catch(() => {});
            onDeleted?.();
            renderDetail();
            if (globalThis.toastr) globalThis.toastr.success('Nouvelle image générée avec le prompt modifié !', 'Opus Pro');
          } catch (e) {
            addDiag('Scène', 'err', e?.message || String(e));
            if (globalThis.toastr) globalThis.toastr.error(e?.message || String(e), 'Opus Pro');
          } finally {
            clearInterval(iv);
            if (btn.isConnected) {
              btn.disabled = false;
              btn.textContent = 'Générer avec ce prompt';
            }
          }
        });
      } else {
        editorApi = null;
        modal.querySelector('#op4_gd_edit_prompt')?.addEventListener('click', () => {
          isEditingPrompt = true;
          renderDetail();
        });
        modal.querySelector('#op4_gd_revert')?.addEventListener('click', async () => {
          const orig = getOriginalPromptSnapshot(meta);
          const res = await persistEditedPromptMeta(meta, orig, {
            chatId: entry.chatId,
            mesId: entry.mesId,
            itemId: entry.itemId,
          });
          entry.meta = res.meta;
          renderDetail();
          if (globalThis.toastr) globalThis.toastr.info('Ancien prompt rétabli !', 'Opus Pro');
        });
      }

      modal.querySelector('#op4_gd_img')?.addEventListener('click', () => {
        openLightbox({
          mode: 'gallery',
          items: list,
          index: curIdx,
          onIndexChange(nextIdx) {
            curIdx = Math.max(0, Math.min(list.length - 1, nextIdx));
            isEditingPrompt = false;
            renderDetail();
          },
          onListChange(nextList, nextIdx) {
            list = nextList;
            if (!list.length) {
              closeModal();
              galleryGetAllImages().then(() => onDeleted?.()).catch(() => onDeleted?.());
              return;
            }
            curIdx = Math.max(0, Math.min(list.length - 1, nextIdx));
            isEditingPrompt = false;
            renderDetail();
            galleryGetAllImages().then(() => onDeleted?.()).catch(() => onDeleted?.());
          },
        });
      });
      modal.querySelector('#op4_gd_copy')?.addEventListener('click', async () => {
        const draftMeta = isEditingPrompt && editorApi ? { ...meta, ...editorApi.readDraft() } : meta;
        const ok = await copyTextSafe(formatPromptForCopy(draftMeta));
        if (globalThis.toastr) {
          if (ok) globalThis.toastr.success('Prompt copié !', 'Opus Pro');
          else globalThis.toastr.error('Copie impossible sur cet appareil.', 'Opus Pro');
        }
      });
      modal.querySelector('#op4_gd_use_avatar')?.addEventListener('click', () => {
        openAvatarCreator({
          targetType: meta.targetType === 'bot' ? 'bot' : meta.targetType === 'npc' ? 'npc' : 'persona',
          mode: 'existing',
          positive: meta.cleanPositive || meta.mainPrompt || '',
          negative: meta.cleanNegative || '',
          initialDataUrl: entry.dataUrl,
          initialMeta: meta,
        });
      });
      modal.querySelector('#op4_gd_dl')?.addEventListener('click', () => {
        const prefix = meta.kind === 'background' ? 'opus_decor_' : meta.kind === 'avatar' ? 'opus_profil_' : 'opus_scene_';
        downloadDataUrl(entry.dataUrl, prefix + (meta.seed || Date.now()) + '.png');
        if (globalThis.toastr) globalThis.toastr.success('Téléchargement lancé !', 'Opus Pro');
      });

      const delBtn = modal.querySelector('#op4_gd_del');
      delBtn?.addEventListener('click', async () => {
        if (!delArmed) {
          delArmed = true;
          delBtn.textContent = 'Confirmer ?';
          delTimer = setTimeout(() => {
            delArmed = false;
            delBtn.textContent = 'Supprimer';
          }, 3500);
          return;
        }
        clearTimeout(delTimer);
        delArmed = false;
        await galleryDeleteByItem(entry.chatId, entry.mesId, entry.itemId);
        addDiag('Galerie', 'info', 'Image supprimée depuis la galerie.');
        list.splice(curIdx, 1);
        await galleryGetAllImages().catch(() => {});
        onDeleted?.();
        if (list.length === 0) {
          closeModal();
          return;
        }
        curIdx = Math.min(curIdx, list.length - 1);
        isEditingPrompt = false;
        renderDetail();
      });
    };

    renderDetail();
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  function openPromptInspector(meta, opts = {}) {
    document.querySelector('.op4-modal[data-op4-role="prompt-inspector"]')?.remove();
    if (!opts?.topLayer) {
      document.querySelector('.op4-modal')?.remove();
    }
    const wasExtOpen = isExtensionsDrawerOpen();
    const modal = document.createElement('div');
    modal.className = 'op4-modal' + (opts?.topLayer ? ' op4-modal-top' : '');
    modal.dataset.op4Role = 'prompt-inspector';
    const closeModal = () => removeModalSafely(modal, opts?.topLayer ? false : wasExtOpen);

    let currentMeta = meta || {};

    modal.innerHTML =
      '<div class="op4-modal-sheet">' +
      '<div class="op4-modal-head"><div><h3>Prompt (voir et modifier)</h3><div class="op4-sub">' + esc(currentMeta.model) + ' · ' + esc(currentMeta.ratio) + ' · Steps ' + esc(currentMeta.steps) + ' · CFG ' + esc(currentMeta.scale) + ' · Seed ' + esc(currentMeta.seed) + (currentMeta.dateLabel ? ' · ' + esc(currentMeta.dateLabel) : '') + '</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
      '<div class="op4-modal-body">' +
      renderPromptEditorFieldsHtml(currentMeta) +
      '</div>' +
      '<div class="op4-modal-foot">' +
      '<button type="button" class="op4-btn op4-btn-primary" id="op4_save_prompt">Enregistrer</button>' +
      '<button type="button" class="op4-btn op4-btn-prompt" id="op4_gen_prompt">Générer</button>' +
      '<button type="button" class="op4-btn op4-btn-warn" id="op4_revert_prompt">↩ Ancien prompt</button>' +
      '<button type="button" class="op4-btn" id="op4_copy_prompt">Copier tout</button>' +
      '</div>' +
      '</div>';

    const revertBtn = modal.querySelector('#op4_revert_prompt');
    const editorApi = wirePromptEditorInputs(modal, currentMeta, {
      onModifiedChange(modified) {
        if (revertBtn) revertBtn.disabled = !modified;
      },
    });

    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);

    revertBtn.onclick = async () => {
      const orig = editorApi.applyOriginalToInputs();
      const res = await persistEditedPromptMeta(currentMeta, orig, opts);
      currentMeta = res.meta;
      if (globalThis.toastr) globalThis.toastr.info('Ancien prompt rétabli !', 'Opus Pro');
    };

    modal.querySelector('#op4_save_prompt').onclick = async () => {
      const draft = editorApi.readDraft();
      const res = await persistEditedPromptMeta(currentMeta, draft, opts);
      currentMeta = res.meta;
      if (globalThis.toastr) globalThis.toastr.success('Prompt modifié enregistré !', 'Opus Pro');
    };

    modal.querySelector('#op4_gen_prompt').onclick = async () => {
      const genBtn = modal.querySelector('#op4_gen_prompt');
      const draft = editorApi.readDraft();
      genBtn.disabled = true;
      const started = Date.now();
      const iv = setInterval(() => {
        genBtn.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
      }, 100);
      try {
        const built = buildNovelRequestFromMetaPrompt(currentMeta, draft);
        const newUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
        savePromptRecord(built.meta.id, built.meta);
        let updatedRec = null;
        if (opts?.chatId && opts?.mesId) {
          updatedRec = await galleryAddImage(opts.chatId, opts.mesId, newUrl, built.meta);
        }
        if (currentMeta.kind === 'background' && getCurrentBotContext().isInChat) {
          applyChatBackgroundCss(newUrl);
        }
        opts?.onGenerated?.(updatedRec, newUrl, built.meta);
        if (globalThis.toastr) globalThis.toastr.success('Image générée avec le prompt modifié !', 'Opus Pro');
        closeModal();
      } catch (e) {
        addDiag('Scène', 'err', e?.message || String(e));
        if (globalThis.toastr) globalThis.toastr.error(e?.message || String(e), 'Opus Pro');
      } finally {
        clearInterval(iv);
        if (genBtn.isConnected) {
          genBtn.disabled = false;
          genBtn.textContent = 'Générer';
        }
      }
    };

    modal.querySelector('#op4_copy_prompt').onclick = async () => {
      const draftMeta = { ...currentMeta, ...editorApi.readDraft() };
      const ok = await copyTextSafe(formatPromptForCopy(draftMeta));
      if (globalThis.toastr) {
        if (ok) globalThis.toastr.success('Prompt copié !', 'Opus Pro');
        else globalThis.toastr.error('Copie impossible sur cet appareil.', 'Opus Pro');
      }
    };

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  // -------------------------------------------------------------------------
  // 6. ÉDITEUR DE FICHE PERSONNAGE (CLIQUABLE POUR PERSONA, BOT & NPCS)
  // -------------------------------------------------------------------------
  async function analyzeCharacterSheetDeep(payload) {
    if (!state.proxyUrl || !state.proxyKey || !state.proxyModel) {
      throw new Error('Configure d’abord ton proxy séparé dans l’onglet Proxy (URL, clé API et modèle).');
    }

    const sysPrompt =
      'You are an expert analyst of fictional characters from anime, manga, animated series, cartoons, comics, video games, movies, and TV shows.\n' +
      'Analyze the character sheet carefully and decide whether the character comes from a known franchise/work or is an original character (OC).\n' +
      'Note: the text may accidentally mention more than one character (e.g. a user persona + a bot). Focus ONLY on the target character name given.\n' +
      'Return ONLY ONE valid JSON object (no markdown fences, no commentary):\n' +
      '{\n' +
      '  "is_known": true,\n' +
      '  "origin": "known_anime_game",\n' +
      '  "series": "Exact franchise name (or empty string if OC)",\n' +
      '  "canonicalTag": "Danbooru tag if anime/manga/animated series/game/comic, e.g. husk (hazbin hotel), else empty string",\n' +
      '  "genderTag": "1boy or 1girl or 1other",\n' +
      '  "appearanceTags": "comma-separated visual Danbooru tags: species/build/fur or skin color/hair/ears/wings/tail/eyes/sclera/markings/facial features",\n' +
      '  "defaultHairstyle": "short hairstyle tag if applicable, else empty string",\n' +
      '  "outfitTags": "signature outfit tags",\n' +
      '  "hairColorGroup": "single dominant hair or fur color group if obvious, else empty string",\n' +
      '  "extraNegatives": "ONLY character-specific drift negatives (e.g. human, wrong eye/hair/fur color). NEVER quality tags or bad hands.",\n' +
      '  "confidence_note": "1 short French sentence explaining the identified work/origin"\n' +
      '}\n' +
      'Rules for "origin":\n' +
      '- "known_anime_game": anime, manga, animated TV series (e.g. Hazbin Hotel, Helluva Boss, Arcane), cartoons, comics, video games.\n' +
      '- "live_action": live-action movie or TV series (set "series", keep "canonicalTag" EMPTY, put detailed visual traits in appearanceTags).\n' +
      '- "oc": truly original character with no known franchise.';

    const parts = [
      'Target character name: ' + (payload.name || '(unknown)'),
      payload.aliases ? 'Aliases: ' + payload.aliases : '',
      payload.roleLabel ? 'Role: ' + payload.roleLabel : '',
      payload.cardTags ? 'SillyTavern card tags: ' + payload.cardTags : '',
      payload.description ? 'Full description:\n' + payload.description.slice(0, 6000) : '',
      payload.currentPos ? 'Existing visual tags:\n' + payload.currentPos : '',
    ].filter(Boolean).join('\n\n');

    const res = await callProxyLLM([
      { role: 'system', content: sysPrompt },
      { role: 'user', content: parts },
    ]);

    const match = res.text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('Réponse du proxy invalide (aucun JSON détecté).');
    return JSON.parse(match[0]);
  }

  function openCharacterEditor(charId, prefillName = '') {
    document.querySelector('.op4-modal')?.remove();
    const wasExtOpen = isExtensionsDrawerOpen();
    let ch = charId ? state.characters.find(c => c.id === charId) : null;
    const isNew = !ch;
    if (!ch) {
      const curBot = getCurrentBotContext();
      const curChatId = getCurrentChatId();
      ch = {
        id: 'npc-' + Date.now(),
        role: 'npc',
        botKey: curBot.isInChat ? curBot.botKey : '',
        chatIds: curChatId ? [curChatId] : [],
        name: prefillName || '',
        aliases: prefillName || '',
        origin: 'known_anime_game',
        series: '',
        canonicalTag: '',
        genderTag: '1girl',
        appearanceTags: '',
        defaultHairstyle: 'loose hair, natural bangs',
        outfitTags: '',
        extraNegatives: '',
        hairColorGroup: '',
        skinColorTag: '',
        customX: null,
        preciseRefEnabled: false,
        preciseRefStrength: 0.85,
        preciseRefFidelity: 0.85,
        preciseRefDataUrl: '',
        alwaysSend: false,
        sourceDesc: '',
        forms: [],
        nsfwTags: '',
        nsfwNegatives: '',
      };
    }

    const modal = document.createElement('div');
    modal.className = 'op4-modal';
    const closeModal = () => removeModalSafely(modal, wasExtOpen);
    const roleLabel = ch.role === 'user' ? 'Mon Persona' : ch.role === 'bot' ? 'Bot actuel' : 'NPC';
    const canReloadFromST = ch.role === 'user' || ch.role === 'bot';

    modal.innerHTML =
      '<div class="op4-modal-sheet">' +
      '<div class="op4-modal-head"><div><h3>' + (isNew ? 'Nouveau personnage' : esc(ch.name)) + '</h3><div class="op4-sub">' + esc(roleLabel) + ' — Fiche de base &amp; versions</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
      '<div class="op4-modal-body">' +
      '<div class="op4-prompt-block">' +
      '<div class="op4-prompt-head-row">' +
      '<div class="op4-prompt-block-label">Description détectée dans SillyTavern (modifiable)</div>' +
      (canReloadFromST ? '<button type="button" id="op4_ce_reload_src" class="op4-mini-btn">Recharger ST</button>' : '') +
      '</div>' +
      '<textarea id="op4_ce_source_desc" class="op4-textarea op4-source-desc" placeholder="Colle ou modifie ici la fiche complète du personnage (rien n’est coupé)…">' + esc(ch.sourceDesc || '') + '</textarea>' +
      '</div>' +
      '<button type="button" id="op4_ce_analyze" class="op4-btn op4-btn-analyze op4-btn-full">Analyser la fiche en profondeur (série / film / jeu)</button>' +
      (!isNew ? '<button type="button" id="op4_ce_avatar_studio" class="op4-btn op4-btn-soft op4-btn-full">Créer / changer la photo de profil</button>' : '') +
      '<div class="op4-hint" style="margin-top:-4px;">Appuie seulement si ce perso vient d’une série, un film, un anime ou un jeu. Ignore ce bouton pour un OC original.</div>' +
      '<div id="op4_ce_ai_status" class="op4-ce-status" style="display:none;"></div>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Nom</span><input id="op4_ce_name" class="op4-input" value="' + esc(ch.name) + '" /></label>' +
      '<label class="op4-field"><span>Alias</span><input id="op4_ce_aliases" class="op4-input" value="' + esc(ch.aliases) + '" placeholder="surnoms..." /></label>' +
      '</div>' +
      '<label class="op4-field"><span>Type de personnage</span><select id="op4_ce_origin" class="op4-select">' +
      '<option value="known_anime_game" ' + (ch.origin === 'known_anime_game' ? 'selected' : '') + '>Connu (Anime / Manga / Jeu — tag canonique)</option>' +
      '<option value="oc" ' + (ch.origin === 'oc' ? 'selected' : '') + '>Original (OC — description visuelle uniquement)</option>' +
      '<option value="live_action" ' + (ch.origin === 'live_action' ? 'selected' : '') + '>Film / Série / Célébrité (sans nom en tag)</option>' +
      '</select></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Série / Univers (si connu)</span><input id="op4_ce_series" class="op4-input" value="' + esc(ch.series || '') + '" placeholder="ex: jujutsu kaisen" /></label>' +
      '<label class="op4-field"><span>Tag Danbooru canonique</span><input id="op4_ce_canon" class="op4-input op4-mono" value="' + esc(ch.canonicalTag || '') + '" placeholder="ex: gojo satoru" /></label>' +
      '</div>' +
      '<label class="op4-field"><span>Prompt POSITIF de base (apparence normale)</span><textarea id="op4_ce_pos" class="op4-textarea op4-mono" placeholder="1girl, olive skin, amber eyes, long dark brown hair...">' + esc(ch.appearanceTags || '') + '</textarea></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Coiffure par défaut</span><input id="op4_ce_hair" class="op4-input op4-mono" placeholder="(facultatif)" value="' + esc(ch.defaultHairstyle || '') + '" /></label>' +
      '<label class="op4-field"><span>Tenue par défaut</span><input id="op4_ce_outfit" class="op4-input op4-mono" placeholder="(facultatif)" value="' + esc(ch.outfitTags || '') + '" /></label>' +
      '</div>' +
      '<div class="op4-hint" style="margin-top:-6px;">Tu peux laisser la tenue par défaut vide si ton perso change souvent de vêtements : Opus Pro lit le message d’ouverture et les 12 derniers messages du RP pour savoir ce qu’il porte vraiment.</div>' +
      '<label class="op4-field"><span>Prompt NÉGATIF de base (Undesired NovelAI)</span><textarea id="op4_ce_neg" class="op4-textarea op4-mono" placeholder="ex: blonde hair, blue eyes (jamais bad hands ici)">' + esc(ch.extraNegatives || '') + '</textarea></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Couleur cheveux (anti-bavure)</span><input id="op4_ce_hcolor" class="op4-input op4-mono" value="' + esc(ch.hairColorGroup || '') + '" placeholder="ex: brown hair" /></label>' +
      '<label class="op4-field"><span>Position X par défaut</span><select id="op4_ce_x" class="op4-select">' +
      '<option value="" ' + (ch.customX === null || ch.customX === undefined || ch.customX === '' ? 'selected' : '') + '>Auto (espacement intelligent)</option>' +
      '<option value="0.22" ' + (String(ch.customX) === '0.22' ? 'selected' : '') + '>Gauche (0.22)</option>' +
      '<option value="0.32" ' + (String(ch.customX) === '0.32' ? 'selected' : '') + '>Mi-gauche (0.32)</option>' +
      '<option value="0.5" ' + (String(ch.customX) === '0.5' ? 'selected' : '') + '>Centre (0.50)</option>' +
      '<option value="0.68" ' + (String(ch.customX) === '0.68' ? 'selected' : '') + '>Mi-droite (0.68)</option>' +
      '<option value="0.78" ' + (String(ch.customX) === '0.78' ? 'selected' : '') + '>Droite (0.78)</option>' +
      '</select></label>' +
      '</div>' +
      '<label class="op4-check"><input type="checkbox" id="op4_ce_always" ' + (ch.alwaysSend ? 'checked' : '') + ' /><span>Inclure automatiquement ce perso même sans mention du nom</span></label>' +

      '<div class="op4-form-box">' +
      '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Versions &amp; Transformations (Humain, Chat, Démon…)</div><span class="op4-sub" id="op4_ce_forms_count">0 version</span></div>' +
      '<div class="op4-hint">Crée autant de versions que tu veux pour <b>' + esc(ch.name || 'ce personnage') + '</b>. Chaque version a son propre <b>texte</b> (0 Anlas) et le modèle choisit automatiquement la bonne d’après le RP. L’option image de référence reste cachée tant que tu ne cliques pas dessus.</div>' +
      '<div class="op4-ref-create-row">' +
      '<input id="op4_ce_form_new_name" class="op4-input" placeholder="Nom (ex: Chat, Humain, Transformation)" />' +
      '<button type="button" id="op4_ce_form_add" class="op4-btn op4-btn-sm op4-btn-primary">+ Ajouter</button>' +
      '</div>' +
      '<div id="op4_ce_forms_list" style="display:flex;flex-direction:column;gap:8px;"></div>' +
      '</div>' +

      '<div class="op4-form-box">' +
      '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Détails NSFW / Intimes (auto en scène NSFW)</div><span class="op4-sub">0 Anlas</span></div>' +
      '<div class="op4-hint">Ces tags ne sont <b>jamais</b> ajoutés en scène normale. Dès que la scène est détectée comme NSFW, ils sont injectés automatiquement pour <b>' + esc(ch.name || 'ce personnage') + '</b>. Les piercings génitaux sont masqués automatiquement pendant la pénétration pour ne pas baver sur le partenaire.</div>' +
      '<label class="op4-field"><span>Tags positifs NSFW</span><textarea id="op4_ce_nsfw_pos" class="op4-textarea op4-mono" placeholder="ex: navel piercing, prince albert piercing, body hair, scars...">' + esc(ch.nsfwTags || '') + '</textarea></label>' +
      '<label class="op4-field"><span>Tags négatifs NSFW (facultatif)</span><textarea id="op4_ce_nsfw_neg" class="op4-textarea op4-mono" placeholder="ex: hairless, smooth chest (jamais bad hands ici)">' + esc(ch.nsfwNegatives || '') + '</textarea></label>' +
      '</div>' +

      '<button type="button" id="op4_ce_refs_toggle" class="op4-btn op4-btn-quiet op4-btn-full">Utiliser une image de référence (fiche de base)</button>' +
      '<div class="op4-ref-box" id="op4_ce_refs_root" style="display:none;">' +
      '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Image de référence — Fiche de base</div><div style="display:flex;align-items:center;gap:6px;"><span class="op4-sub" id="op4_ce_ref_count"></span><button type="button" id="op4_ce_refs_hide" class="op4-mini-btn">Masquer</button></div></div>' +
      '<div class="op4-hint">Utilisé uniquement quand le personnage est dans sa <b>forme de base</b> (pas une transformation ci-dessus). Seule l’image <b>active</b> est envoyée (+5 Anlas).</div>' +
      '<label class="op4-field"><span>Mode global des images de référence</span><select id="op4_ce_global_mode" class="op4-select">' +
      '<option value="tags_only" ' + (state.settings.referenceMode !== 'multi_precise' ? 'selected' : '') + '>Texte uniquement (0 Anlas — coupe toutes les images)</option>' +
      '<option value="multi_precise" ' + (state.settings.referenceMode === 'multi_precise' ? 'selected' : '') + '>Autoriser les images actives (+5 Anlas / réf.)</option>' +
      '</select></label>' +
      '<label class="op4-check"><input type="checkbox" id="op4_ce_ref_on" /><span>Envoyer l’image active de la fiche de base</span></label>' +
      '<div class="op4-grid2">' +
      '<label class="op4-field"><span>Type</span><select id="op4_ce_ref_type" class="op4-select">' +
      '<option value="character">Personnage</option>' +
      '<option value="character&style">Personnage + style</option>' +
      '</select></label>' +
      '<label class="op4-field"><span>Par défaut</span><select id="op4_ce_ref_default" class="op4-select"></select></label>' +
      '</div>' +
      '<div class="op4-ref-slider-row"><span>Force</span><input type="range" id="op4_ce_ref_str" min="0.1" max="1" step="0.05" value="0.85" /><span id="op4_ce_ref_str_v" class="op4-mono">0.85</span></div>' +
      '<div class="op4-ref-slider-row"><span>Fidélité</span><input type="range" id="op4_ce_ref_fid" min="0" max="1" step="0.05" value="0.85" /><span id="op4_ce_ref_fid_v" class="op4-mono">0.85</span></div>' +
      '<div class="op4-ref-create-row">' +
      '<input id="op4_ce_sec_new_name" class="op4-input" placeholder="Dossier d’images de base (facultatif)" />' +
      '<button type="button" id="op4_ce_sec_add" class="op4-btn op4-btn-sm op4-btn-primary">+ Créer</button>' +
      '</div>' +
      '<div id="op4_ce_sections_list" style="display:flex;flex-direction:column;gap:8px;"></div>' +
      '</div>' +
      '</div>' +
      '<div class="op4-modal-foot">' +
      (ch.role === 'npc' && !isNew ? '<button type="button" id="op4_ce_del" class="op4-btn op4-btn-danger">Supprimer</button>' : '<button type="button" class="op4-btn" data-close>Annuler</button>') +
      '<button type="button" id="op4_ce_save" class="op4-btn op4-btn-primary">Enregistrer</button>' +
      '</div>' +
      '</div>';

    let forms = Array.isArray(ch.forms) ? structuredClone(ch.forms) : [];
    const openFormRefIds = new Set();
    let refCfg = structuredClone(getCharRefConfigSync(ch));
    let refDirty = false;

    const refsRootEl = modal.querySelector('#op4_ce_refs_root');
    const refsToggleBtn = modal.querySelector('#op4_ce_refs_toggle');
    const refsHideBtn = modal.querySelector('#op4_ce_refs_hide');
    const globalModeEl = modal.querySelector('#op4_ce_global_mode');
    const updateRefToggleLabel = () => {
      if (!refsToggleBtn) return;
      const n = countCharRefImages(refCfg);
      refsToggleBtn.textContent = refCfg.enabled && n > 0
        ? 'Gérer l’image de référence (base : ' + n + ')'
        : 'Utiliser une image de référence (fiche de base)';
    };
    const showRefsBox = (show) => {
      if (refsRootEl) refsRootEl.style.display = show ? 'flex' : 'none';
      if (refsToggleBtn) refsToggleBtn.style.display = show ? 'none' : 'inline-flex';
      updateRefToggleLabel();
    };
    refsToggleBtn?.addEventListener('click', () => showRefsBox(true));
    refsHideBtn?.addEventListener('click', () => showRefsBox(false));
    showRefsBox(false);
    let detectedGenderTag = ch.genderTag || '';
    const aiStatusEl = modal.querySelector('#op4_ce_ai_status');
    const setAiStatus = (kind, msg) => {
      if (!aiStatusEl) return;
      aiStatusEl.className = 'op4-ce-status ' + kind;
      aiStatusEl.textContent = msg;
      aiStatusEl.style.display = 'block';
    };

    const refOnEl = modal.querySelector('#op4_ce_ref_on');
    const refTypeEl = modal.querySelector('#op4_ce_ref_type');
    const refDefaultEl = modal.querySelector('#op4_ce_ref_default');
    const refStrEl = modal.querySelector('#op4_ce_ref_str');
    const refStrValEl = modal.querySelector('#op4_ce_ref_str_v');
    const refFidEl = modal.querySelector('#op4_ce_ref_fid');
    const refFidValEl = modal.querySelector('#op4_ce_ref_fid_v');
    const refCountEl = modal.querySelector('#op4_ce_ref_count');
    const secListEl = modal.querySelector('#op4_ce_sections_list');
    const newSecNameEl = modal.querySelector('#op4_ce_sec_new_name');
    const formsCountEl = modal.querySelector('#op4_ce_forms_count');
    const formsListEl = modal.querySelector('#op4_ce_forms_list');
    const newFormNameEl = modal.querySelector('#op4_ce_form_new_name');

    const ensureSectionForForm = (form) => {
      refCfg.sections = Array.isArray(refCfg.sections) ? refCfg.sections : [];
      const fn = String(form.name || '').trim().toLowerCase();
      let sec = refCfg.sections.find(s => s.id === form.id) ||
        refCfg.sections.find(s => fn && String(s.name || '').trim().toLowerCase() === fn);
      if (!sec) {
        sec = {
          id: form.id,
          name: form.name || 'Version',
          activeImageId: '',
          images: [],
          refType: refCfg.refType || 'character',
          strength: Number(refCfg.strength ?? 0.85),
          fidelity: Number(refCfg.fidelity ?? 0.85),
        };
        refCfg.sections.push(sec);
      } else {
        sec.id = form.id;
        sec.name = form.name || sec.name || 'Version';
      }
      return sec;
    };

    const getSectionForFormReadonly = (form) => {
      const fn = String(form.name || '').trim().toLowerCase();
      return (refCfg.sections || []).find(s => s.id === form.id) ||
        (refCfg.sections || []).find(s => fn && String(s.name || '').trim().toLowerCase() === fn) ||
        null;
    };

    const renderForms = () => {
      if (!formsListEl) return;
      if (formsCountEl) {
        formsCountEl.textContent = forms.length + ' version' + (forms.length > 1 ? 's' : '');
      }
      if (forms.length === 0) {
        formsListEl.innerHTML = '<div class="op4-ref-empty">Aucune version créée pour l’instant. Tape par exemple <b>Chat</b> ou <b>Humain</b> au-dessus puis appuie sur <b>+ Ajouter</b>.</div>';
        return;
      }

      formsListEl.innerHTML = forms.map((f) => {
        const sec = getSectionForFormReadonly(f);
        const imgs = Array.isArray(sec?.images) ? sec.images : [];
        const activeId = sec?.activeImageId || imgs[0]?.id || '';
        const refOpen = openFormRefIds.has(f.id);
        const refStr = Number.isFinite(Number(sec?.strength)) ? Number(sec.strength) : Number(refCfg.strength ?? 0.85);
        const refFid = Number.isFinite(Number(sec?.fidelity)) ? Number(sec.fidelity) : Number(refCfg.fidelity ?? 0.85);
        const refType = (sec?.refType || refCfg.refType) === 'character&style' ? 'character&style' : 'character';

        const thumbs = imgs.length
          ? '<div class="op4-ref-grid">' + imgs.map(im => {
              const isAct = im.id === activeId;
              return '<div class="op4-ref-thumb ' + (isAct ? 'is-active' : '') + '" data-form-thumb="' + esc(f.id) + '" data-img-id="' + esc(im.id) + '">' +
                '<img src="' + esc(im.dataUrl) + '" alt="" />' +
                (isAct ? '<span class="op4-ref-active-pill">Active</span>' : '') +
                '<button type="button" class="op4-ref-del" data-form-del-img="' + esc(im.id) + '" data-form-id="' + esc(f.id) + '" title="Supprimer cette image">×</button>' +
                '</div>';
            }).join('') + '</div>'
          : '<div class="op4-ref-empty">Aucune image importée pour « ' + esc(f.name) + ' ». Appuie sur <b>+ Importer</b> pour ajouter une ou plusieurs images.</div>';

        const refBtnLabel = f.useRefImage && imgs.length > 0
          ? 'Image de référence active (' + imgs.length + ') — Gérer'
          : (imgs.length > 0 ? 'Image de référence (' + imgs.length + ' enregistrée(s))' : 'Ajouter une image de référence (facultatif)');

        return '<div class="op4-form-card" data-form-card="' + esc(f.id) + '">' +
          '<div class="op4-form-head">' +
          '<input type="text" class="op4-input" data-form-field="name" data-form-id="' + esc(f.id) + '" value="' + esc(f.name || '') + '" placeholder="Nom (ex: Chat, Humain)" />' +
          '<select class="op4-select" data-form-field="replaceBase" data-form-id="' + esc(f.id) + '">' +
          '<option value="replace" ' + (f.replaceBase !== false ? 'selected' : '') + '>Remplace la fiche de base</option>' +
          '<option value="add" ' + (f.replaceBase === false ? 'selected' : '') + '>S’ajoute à la fiche de base</option>' +
          '</select>' +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-danger" data-del-form="' + esc(f.id) + '">Suppr.</button>' +
          '</div>' +
          '<label class="op4-field"><span>Quand le modèle doit choisir cette version</span><input class="op4-input" data-form-field="whenHint" data-form-id="' + esc(f.id) + '" value="' + esc(f.whenHint || '') + '" placeholder="ex: quand il est transformé en chat / forme humaine" /></label>' +
          '<label class="op4-field"><span>Prompt POSITIF de cette version (texte — 0 Anlas)</span><textarea class="op4-textarea op4-mono" data-form-field="positiveTags" data-form-id="' + esc(f.id) + '" placeholder="ex: black cat, quadruped, yellow eyes, furry, cat tail...">' + esc(f.positiveTags || '') + '</textarea></label>' +
          '<div class="op4-grid2">' +
          '<label class="op4-field"><span>Coiffure (facultatif)</span><input class="op4-input op4-mono" data-form-field="hairstyle" data-form-id="' + esc(f.id) + '" value="' + esc(f.hairstyle || '') + '" placeholder="(laisser vide si sans)" /></label>' +
          '<label class="op4-field"><span>Tenue (facultatif)</span><input class="op4-input op4-mono" data-form-field="outfitTags" data-form-id="' + esc(f.id) + '" value="' + esc(f.outfitTags || '') + '" placeholder="(laisser vide si nu/animal)" /></label>' +
          '</div>' +
          '<label class="op4-field"><span>Prompt NÉGATIF de cette version (Undesired)</span><textarea class="op4-textarea op4-mono" data-form-field="negativeTags" data-form-id="' + esc(f.id) + '" placeholder="ex: human, 1boy, bipedal, clothes, suit">' + esc(f.negativeTags || '') + '</textarea></label>' +
          (refOpen
            ? ''
            : '<button type="button" class="op4-btn op4-btn-sm op4-btn-soft op4-btn-full" data-toggle-form-ref="' + esc(f.id) + '">' + refBtnLabel + '</button>') +
          '<div class="op4-ref-box" data-form-ref-box="' + esc(f.id) + '" style="display:' + (refOpen ? 'flex' : 'none') + ';">' +
          '<div class="op4-prompt-head-row"><div class="op4-prompt-block-label">Image de réf. — ' + esc(f.name || 'Version') + '</div><div style="display:flex;align-items:center;gap:6px;"><label class="op4-ref-upload-label">+ Importer<input type="file" accept="image/*" multiple data-form-upload="' + esc(f.id) + '" style="display:none;" /></label><button type="button" class="op4-mini-btn" data-hide-form-ref="' + esc(f.id) + '">Masquer</button></div></div>' +
          '<label class="op4-check"><input type="checkbox" data-form-use-ref="' + esc(f.id) + '" ' + (f.useRefImage ? 'checked' : '') + ' /><span>Envoyer l’image active à NovelAI (+5 Anlas) — sinon 0 Anlas texte</span></label>' +
          '<div class="op4-grid2">' +
          '<label class="op4-field"><span>Type</span><select class="op4-select" data-form-ref-type="' + esc(f.id) + '"><option value="character" ' + (refType === 'character' ? 'selected' : '') + '>Personnage</option><option value="character&style" ' + (refType === 'character&style' ? 'selected' : '') + '>Personnage + style</option></select></label>' +
          '<div class="op4-hint" style="align-self:center;">Touche une miniature pour la choisir comme <b>Active</b> sans supprimer les autres.</div>' +
          '</div>' +
          '<div class="op4-ref-slider-row"><span>Force</span><input type="range" min="0.1" max="1" step="0.05" value="' + refStr + '" data-form-ref-str="' + esc(f.id) + '" /><span class="op4-mono" data-form-ref-str-v="' + esc(f.id) + '">' + refStr.toFixed(2) + '</span></div>' +
          '<div class="op4-ref-slider-row"><span>Fidélité</span><input type="range" min="0" max="1" step="0.05" value="' + refFid + '" data-form-ref-fid="' + esc(f.id) + '" /><span class="op4-mono" data-form-ref-fid-v="' + esc(f.id) + '">' + refFid.toFixed(2) + '</span></div>' +
          thumbs +
          '</div>' +
          '</div>';
      }).join('');

      // Bind form text fields
      formsListEl.querySelectorAll('[data-form-field]').forEach(el => {
        const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(eventName, () => {
          const fid = el.getAttribute('data-form-id');
          const field = el.getAttribute('data-form-field');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          if (field === 'replaceBase') {
            form.replaceBase = el.value !== 'add';
          } else {
            form[field] = el.value;
            if (field === 'name') {
              const sec = getSectionForFormReadonly(form);
              if (sec) sec.name = el.value.trim() || 'Version';
            }
          }
        });
      });

      // Bind open/hide form reference drawer (hidden by default!)
      formsListEl.querySelectorAll('[data-toggle-form-ref]').forEach(btn => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-toggle-form-ref');
          if (fid) {
            openFormRefIds.add(fid);
            renderForms();
          }
        });
      });
      formsListEl.querySelectorAll('[data-hide-form-ref]').forEach(btn => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-hide-form-ref');
          if (fid) {
            openFormRefIds.delete(fid);
            renderForms();
          }
        });
      });

      // Bind per-form ref toggle & sliders
      formsListEl.querySelectorAll('[data-form-use-ref]').forEach(chk => {
        chk.addEventListener('change', () => {
          const fid = chk.getAttribute('data-form-use-ref');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          form.useRefImage = chk.checked;
          if (chk.checked && globalModeEl) {
            globalModeEl.value = 'multi_precise';
            state.settings.referenceMode = 'multi_precise';
          }
          renderForms();
        });
      });
      formsListEl.querySelectorAll('[data-form-ref-type]').forEach(sel => {
        sel.addEventListener('change', () => {
          const fid = sel.getAttribute('data-form-ref-type');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.refType = sel.value === 'character&style' ? 'character&style' : 'character';
        });
      });
      formsListEl.querySelectorAll('[data-form-ref-str]').forEach(rng => {
        rng.addEventListener('input', () => {
          const fid = rng.getAttribute('data-form-ref-str');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.strength = Number(rng.value);
          const lbl = formsListEl.querySelector('[data-form-ref-str-v="' + fid + '"]');
          if (lbl) lbl.textContent = sec.strength.toFixed(2);
        });
      });
      formsListEl.querySelectorAll('[data-form-ref-fid]').forEach(rng => {
        rng.addEventListener('input', () => {
          const fid = rng.getAttribute('data-form-ref-fid');
          const form = forms.find(x => x.id === fid);
          if (!form) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.fidelity = Number(rng.value);
          const lbl = formsListEl.querySelector('[data-form-ref-fid-v="' + fid + '"]');
          if (lbl) lbl.textContent = sec.fidelity.toFixed(2);
        });
      });

      // Bind upload multiple images to a specific version
      formsListEl.querySelectorAll('[data-form-upload]').forEach(fileInp => {
        fileInp.addEventListener('change', async (ev) => {
          const fid = fileInp.getAttribute('data-form-upload');
          const form = forms.find(x => x.id === fid);
          const files = Array.from(ev.target.files || []);
          if (!form || !files.length) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          for (const file of files) {
            await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  const id = 'refimg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
                  sec.images = Array.isArray(sec.images) ? sec.images : [];
                  sec.images.push({ id, dataUrl: reader.result, addedAt: formatFrDateTime(Date.now()) });
                  if (!sec.activeImageId) sec.activeImageId = id;
                }
                resolve(null);
              };
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
          }
          form.useRefImage = true;
          if (globalModeEl) {
            globalModeEl.value = 'multi_precise';
            state.settings.referenceMode = 'multi_precise';
          }
          openFormRefIds.add(form.id);
          renderForms();
          renderRefSections();
        });
      });

      // Bind choose active image on version thumbnail
      formsListEl.querySelectorAll('[data-form-thumb]').forEach(tile => {
        tile.addEventListener('click', (ev) => {
          if (ev.target.closest('[data-form-del-img]')) return;
          const fid = tile.getAttribute('data-form-thumb');
          const iid = tile.getAttribute('data-img-id');
          const form = forms.find(x => x.id === fid);
          if (!form || !iid) return;
          refDirty = true;
          const sec = ensureSectionForForm(form);
          sec.activeImageId = iid;
          renderForms();
          renderRefSections();
        });
      });

      // Bind delete single image from version (2-tap safe)
      formsListEl.querySelectorAll('[data-form-del-img]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (!armed) {
            armed = true;
            btn.classList.add('armed');
            btn.textContent = 'OK?';
            t = setTimeout(() => { armed = false; btn.classList.remove('armed'); btn.textContent = '×'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const fid = btn.getAttribute('data-form-id');
          const iid = btn.getAttribute('data-form-del-img');
          const form = forms.find(x => x.id === fid);
          const sec = form ? getSectionForFormReadonly(form) : null;
          if (!sec) return;
          sec.images = (sec.images || []).filter(im => im.id !== iid);
          if (sec.activeImageId === iid) sec.activeImageId = sec.images[0]?.id || '';
          renderForms();
          renderRefSections();
        });
      });

      // Bind delete version (2-tap safe)
      formsListEl.querySelectorAll('[data-del-form]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', () => {
          if (!armed) {
            armed = true;
            btn.classList.add('op4-btn-del-confirm');
            btn.textContent = 'Confirmer ?';
            t = setTimeout(() => { armed = false; btn.classList.remove('op4-btn-del-confirm'); btn.textContent = 'Suppr.'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const fid = btn.getAttribute('data-del-form');
          forms = forms.filter(x => x.id !== fid);
          openFormRefIds.delete(fid);
          refCfg.sections = (refCfg.sections || []).filter(s => s.id !== fid);
          if (refCfg.defaultSectionId === fid) refCfg.defaultSectionId = 'auto';
          renderForms();
          renderRefSections();
        });
      });
    };

    const syncRefControlsFromCfg = () => {
      if (refOnEl) refOnEl.checked = Boolean(refCfg.enabled);
      if (refTypeEl) refTypeEl.value = refCfg.refType === 'character&style' ? 'character&style' : 'character';
      if (refStrEl) refStrEl.value = String(refCfg.strength ?? 0.85);
      if (refStrValEl) refStrValEl.textContent = Number(refCfg.strength ?? 0.85).toFixed(2);
      if (refFidEl) refFidEl.value = String(refCfg.fidelity ?? 0.85);
      if (refFidValEl) refFidValEl.textContent = Number(refCfg.fidelity ?? 0.85).toFixed(2);
    };

    const renderRefDefaultSelect = () => {
      if (!refDefaultEl) return;
      const opts = [
        '<option value="auto" ' + (refCfg.defaultSectionId === 'auto' || !refCfg.defaultSectionId ? 'selected' : '') + '>Auto (choisi par le modèle)</option>',
        '<option value="none" ' + (refCfg.defaultSectionId === 'none' ? 'selected' : '') + '>Texte uniquement (aucune)</option>',
        ...(refCfg.sections || []).map(sec =>
          '<option value="' + esc(sec.id) + '" ' + (refCfg.defaultSectionId === sec.id ? 'selected' : '') + '>Forcer : ' + esc(sec.name || 'Section') + '</option>'
        ),
      ];
      refDefaultEl.innerHTML = opts.join('');
    };

    const renderRefSections = () => {
      if (!secListEl) return;
      const totalImgs = countCharRefImages(refCfg);
      if (refCountEl) refCountEl.textContent = (refCfg.sections || []).length + ' dossier(s) · ' + totalImgs + ' img';
      renderRefDefaultSelect();

      if (!refCfg.sections || refCfg.sections.length === 0) {
        secListEl.innerHTML = '<div class="op4-ref-empty">Aucune image de base importée. Crée un dossier ci-dessus ou importe dans une version.</div>';
        return;
      }

      secListEl.innerHTML = refCfg.sections.map((sec) => {
        const imgs = Array.isArray(sec.images) ? sec.images : [];
        const activeId = sec.activeImageId || imgs[0]?.id || '';
        const thumbs = imgs.length
          ? '<div class="op4-ref-grid">' + imgs.map(im => {
              const isAct = im.id === activeId;
              return '<div class="op4-ref-thumb ' + (isAct ? 'is-active' : '') + '" data-sec-id="' + esc(sec.id) + '" data-img-id="' + esc(im.id) + '">' +
                '<img src="' + esc(im.dataUrl) + '" alt="" />' +
                (isAct ? '<span class="op4-ref-active-pill">Active</span>' : '') +
                '<button type="button" class="op4-ref-del" data-del-img="' + esc(im.id) + '" data-sec-id="' + esc(sec.id) + '" title="Supprimer cette image">×</button>' +
                '</div>';
            }).join('') + '</div>'
          : '<div class="op4-ref-empty">Aucune image ici. Appuie sur « + Importer » pour ajouter une ou plusieurs images.</div>';

        return '<div class="op4-ref-section-card" data-card-sec="' + esc(sec.id) + '">' +
          '<div class="op4-ref-section-head">' +
          '<input type="text" class="op4-ref-section-name" data-rename-sec="' + esc(sec.id) + '" value="' + esc(sec.name || '') + '" placeholder="Nom du dossier" />' +
          '<label class="op4-ref-upload-label">+ Importer<input type="file" accept="image/*" multiple data-upload-sec="' + esc(sec.id) + '" style="display:none;" /></label>' +
          '<button type="button" class="op4-btn op4-btn-sm op4-btn-quiet" data-del-sec="' + esc(sec.id) + '">Suppr.</button>' +
          '</div>' +
          thumbs +
          '</div>';
      }).join('');

      // Bind rename
      secListEl.querySelectorAll('[data-rename-sec]').forEach(inp => {
        inp.addEventListener('change', () => {
          refDirty = true;
          const sid = inp.getAttribute('data-rename-sec');
          const sec = refCfg.sections.find(s => s.id === sid);
          if (sec) {
            sec.name = inp.value.trim() || 'Section';
            renderRefDefaultSelect();
          }
        });
      });

      // Bind upload multiple images to section
      secListEl.querySelectorAll('[data-upload-sec]').forEach(fileInp => {
        fileInp.addEventListener('change', async (ev) => {
          const sid = fileInp.getAttribute('data-upload-sec');
          const sec = refCfg.sections.find(s => s.id === sid);
          const files = Array.from(ev.target.files || []);
          if (!sec || !files.length) return;
          refDirty = true;
          for (const file of files) {
            await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  const id = 'refimg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
                  sec.images = Array.isArray(sec.images) ? sec.images : [];
                  sec.images.push({ id, dataUrl: reader.result, addedAt: formatFrDateTime(Date.now()) });
                  if (!sec.activeImageId) sec.activeImageId = id;
                }
                resolve(null);
              };
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
          }
          if (!refCfg.enabled) {
            refCfg.enabled = true;
            if (refOnEl) refOnEl.checked = true;
          }
          if (globalModeEl) {
            globalModeEl.value = 'multi_precise';
            state.settings.referenceMode = 'multi_precise';
          }
          renderRefSections();
          renderForms();
        });
      });

      // Bind select active image (tap thumbnail — keeps all other images!)
      secListEl.querySelectorAll('.op4-ref-thumb').forEach(tile => {
        tile.addEventListener('click', (ev) => {
          if (ev.target.closest('[data-del-img]')) return;
          refDirty = true;
          const sid = tile.getAttribute('data-sec-id');
          const iid = tile.getAttribute('data-img-id');
          const sec = refCfg.sections.find(s => s.id === sid);
          if (sec && iid) {
            sec.activeImageId = iid;
            renderRefSections();
            renderForms();
          }
        });
      });

      // Bind delete single image (2-tap safe)
      secListEl.querySelectorAll('[data-del-img]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (!armed) {
            armed = true;
            btn.classList.add('armed');
            btn.textContent = 'OK?';
            t = setTimeout(() => { armed = false; btn.classList.remove('armed'); btn.textContent = '×'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const sid = btn.getAttribute('data-sec-id');
          const iid = btn.getAttribute('data-del-img');
          const sec = refCfg.sections.find(s => s.id === sid);
          if (!sec) return;
          sec.images = (sec.images || []).filter(im => im.id !== iid);
          if (sec.activeImageId === iid) sec.activeImageId = sec.images[0]?.id || '';
          renderRefSections();
          renderForms();
        });
      });

      // Bind delete section (2-tap safe)
      secListEl.querySelectorAll('[data-del-sec]').forEach(btn => {
        let armed = false;
        let t = null;
        btn.addEventListener('click', () => {
          if (!armed) {
            armed = true;
            btn.classList.add('op4-btn-del-confirm');
            btn.textContent = 'Confirmer ?';
            t = setTimeout(() => { armed = false; btn.classList.remove('op4-btn-del-confirm'); btn.textContent = 'Suppr.'; }, 3000);
            return;
          }
          clearTimeout(t);
          refDirty = true;
          const sid = btn.getAttribute('data-del-sec');
          refCfg.sections = (refCfg.sections || []).filter(s => s.id !== sid);
          if (refCfg.defaultSectionId === sid) refCfg.defaultSectionId = 'auto';
          renderRefSections();
          renderForms();
        });
      });
    };

    renderForms();
    syncRefControlsFromCfg();
    renderRefSections();

    // Load fresh from IndexedDB ONLY if user hasn't already edited forms/refs in this open modal
    loadCharRefConfig(ch).then((loaded) => {
      if (refDirty) return;
      refCfg = loaded;
      syncRefControlsFromCfg();
      renderRefSections();
      renderForms();
      updateRefToggleLabel();
    }).catch(() => {});

    refOnEl?.addEventListener('change', () => {
      refDirty = true;
      refCfg.enabled = refOnEl.checked;
      if (refOnEl.checked && globalModeEl) {
        globalModeEl.value = 'multi_precise';
        state.settings.referenceMode = 'multi_precise';
      }
      updateRefToggleLabel();
    });
    refTypeEl?.addEventListener('change', () => { refDirty = true; refCfg.refType = refTypeEl.value; });
    refDefaultEl?.addEventListener('change', () => { refDirty = true; refCfg.defaultSectionId = refDefaultEl.value; });
    refStrEl?.addEventListener('input', () => {
      refDirty = true;
      refCfg.strength = Number(refStrEl.value);
      if (refStrValEl) refStrValEl.textContent = refCfg.strength.toFixed(2);
    });
    refFidEl?.addEventListener('input', () => {
      refDirty = true;
      refCfg.fidelity = Number(refFidEl.value);
      if (refFidValEl) refFidValEl.textContent = refCfg.fidelity.toFixed(2);
    });

    modal.querySelector('#op4_ce_form_add')?.addEventListener('click', () => {
      const label = (newFormNameEl?.value || '').trim();
      const name = label || ('Transformation ' + (forms.length + 1));
      const newForm = {
        id: 'form_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        name,
        whenHint: '',
        replaceBase: true,
        positiveTags: '',
        hairstyle: '',
        outfitTags: '',
        negativeTags: '',
        useRefImage: false,
      };
      forms.push(newForm);
      if (newFormNameEl) newFormNameEl.value = '';
      renderForms();
    });

    modal.querySelector('#op4_ce_sec_add')?.addEventListener('click', () => {
      refDirty = true;
      const label = (newSecNameEl?.value || '').trim();
      const name = label || ('Dossier ' + ((refCfg.sections?.length || 0) + 1));
      refCfg.sections = Array.isArray(refCfg.sections) ? refCfg.sections : [];
      refCfg.sections.push({
        id: 'sec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        name,
        activeImageId: '',
        images: [],
      });
      if (newSecNameEl) newSecNameEl.value = '';
      renderRefSections();
    });

    modal.querySelector('#op4_ce_reload_src')?.addEventListener('click', () => {
      const fresh = getLiveSillyTavernSourceDesc(ch.role);
      const srcEl = modal.querySelector('#op4_ce_source_desc');
      if (!fresh) {
        setAiStatus('info', 'Aucune description trouvée actuellement dans SillyTavern pour ce personnage.');
        return;
      }
      if (srcEl) srcEl.value = fresh;
      setAiStatus('ok', 'Description rechargée depuis SillyTavern (' + fresh.length + ' caractères). Clique sur Enregistrer pour conserver.');
    });

    modal.querySelector('#op4_ce_avatar_studio')?.addEventListener('click', () => {
      const posVal = dedupeTags([
        ...splitTags(modal.querySelector('#op4_ce_canon')?.value || ''),
        ...splitTags(modal.querySelector('#op4_ce_pos')?.value || ''),
        ...splitTags(modal.querySelector('#op4_ce_hair')?.value || ''),
        ...splitTags(modal.querySelector('#op4_ce_outfit')?.value || ''),
      ]).join(', ');
      const negVal = dedupeTags(splitTags(modal.querySelector('#op4_ce_neg')?.value || '')).join(', ');
      openAvatarCreator({
        targetType: ch.role === 'bot' ? 'bot' : ch.role === 'npc' ? 'npc' : 'persona',
        mode: 'existing',
        personaId: ch.role === 'user' ? getCurrentPersonaId() : undefined,
        botAvatar: ch.role === 'bot' ? getActiveBotAvatarFile() : undefined,
        npcId: ch.role === 'npc' ? ch.id : undefined,
        positive: posVal,
        negative: negVal,
      });
    });

    const analyzeBtn = modal.querySelector('#op4_ce_analyze');
    analyzeBtn?.addEventListener('click', async () => {
      const ctx = getCtx();
      let cardTags = '';
      if (ch.role === 'bot' && ctx) {
        const charIndex = Number(ctx.characterId);
        const card = Number.isInteger(charIndex) && ctx.characters?.[charIndex] ? ctx.characters[charIndex] : null;
        const rawTags = card?.tags || card?.data?.tags;
        if (Array.isArray(rawTags)) cardTags = rawTags.join(', ');
      }
      const nameVal = modal.querySelector('#op4_ce_name').value.trim() || ch.name;
      const aliasesVal = modal.querySelector('#op4_ce_aliases').value.trim();
      const descVal = modal.querySelector('#op4_ce_source_desc').value.trim();
      const posVal = modal.querySelector('#op4_ce_pos').value.trim();

      if (!nameVal && !descVal && !posVal) {
        setAiStatus('err', 'Ajoute d’abord un nom ou une description dans la box ci-dessus.');
        return;
      }

      analyzeBtn.disabled = true;
      const oldLabel = analyzeBtn.textContent;
      analyzeBtn.textContent = 'Analyse en cours via le proxy séparé…';
      setAiStatus('info', 'Recherche de la série / du film / du jeu et remplissage automatique…');

      try {
        const parsed = await analyzeCharacterSheetDeep({
          name: nameVal,
          aliases: aliasesVal,
          roleLabel,
          cardTags,
          description: descVal,
          currentPos: posVal,
        });

        if (parsed.origin === 'known_anime_game' || parsed.origin === 'live_action' || parsed.origin === 'oc') {
          modal.querySelector('#op4_ce_origin').value = parsed.origin;
        }
        if (typeof parsed.series === 'string') {
          modal.querySelector('#op4_ce_series').value = parsed.series.trim();
        }
        if (typeof parsed.canonicalTag === 'string') {
          modal.querySelector('#op4_ce_canon').value = parsed.origin === 'known_anime_game' ? parsed.canonicalTag.trim() : '';
        }
        if (parsed.appearanceTags && String(parsed.appearanceTags).trim()) {
          modal.querySelector('#op4_ce_pos').value = String(parsed.appearanceTags).trim();
        }
        if (typeof parsed.defaultHairstyle === 'string') {
          modal.querySelector('#op4_ce_hair').value = parsed.defaultHairstyle.trim();
        }
        if (typeof parsed.outfitTags === 'string' && parsed.outfitTags.trim()) {
          modal.querySelector('#op4_ce_outfit').value = parsed.outfitTags.trim();
        }
        if (typeof parsed.extraNegatives === 'string') {
          modal.querySelector('#op4_ce_neg').value = parsed.extraNegatives.trim();
        }
        if (typeof parsed.hairColorGroup === 'string') {
          modal.querySelector('#op4_ce_hcolor').value = parsed.hairColorGroup.trim();
        }
        if (typeof parsed.genderTag === 'string' && parsed.genderTag.trim()) {
          detectedGenderTag = parsed.genderTag.trim();
        }

        const labelRes = parsed.series
          ? 'Œuvre détectée : ' + parsed.series + (parsed.canonicalTag ? ' (' + parsed.canonicalTag + ')' : '')
          : (parsed.confidence_note || 'Fiche analysée.');
        setAiStatus('ok', labelRes + ' — Vérifie les champs ci-dessous puis appuie sur Enregistrer.');
      } catch (e) {
        setAiStatus('err', e?.message || 'Erreur pendant l’analyse.');
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = oldLabel;
      }
    });

    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
    modal.querySelector('#op4_ce_del')?.addEventListener('click', () => {
      state.characters = state.characters.filter(c => c.id !== ch.id);
      saveState();
      closeModal();
      renderPanel();
    });

    modal.querySelector('#op4_ce_save').onclick = async () => {
      const xRaw = modal.querySelector('#op4_ce_x').value;
      const name = modal.querySelector('#op4_ce_name').value.trim() || ch.name || 'Sans nom';
      const origin = modal.querySelector('#op4_ce_origin').value;
      const series = modal.querySelector('#op4_ce_series').value.trim();
      const sourceDesc = modal.querySelector('#op4_ce_source_desc').value.trim();
      let canonical = modal.querySelector('#op4_ce_canon').value.trim();
      if (origin === 'known_anime_game' && !canonical && name) {
        canonical = [name.toLowerCase(), series.toLowerCase()].filter(Boolean).join(', ');
      }
      const cleanedForms = forms.map((f, idx) => ({
        id: f.id || ('form_' + Date.now() + '_' + idx),
        name: String(f.name || '').trim() || ('Version ' + (idx + 1)),
        whenHint: String(f.whenHint || '').trim(),
        replaceBase: f.replaceBase !== false,
        positiveTags: String(f.positiveTags || '').trim(),
        hairstyle: String(f.hairstyle || '').trim(),
        outfitTags: String(f.outfitTags || '').trim(),
        negativeTags: String(f.negativeTags || '').trim(),
        useRefImage: Boolean(f.useRefImage),
      }));

      // Keep section names in sync with saved forms
      cleanedForms.forEach(f => {
        const sec = (refCfg.sections || []).find(s => s.id === f.id);
        if (sec) sec.name = f.name;
      });

      const globalMode = globalModeEl?.value;
      if (globalMode === 'tags_only' || globalMode === 'multi_precise') {
        state.settings.referenceMode = globalMode;
      }

      const anyFormUsesImage = cleanedForms.some(f => f.useRefImage);
      const updated = {
        ...ch,
        name,
        aliases: modal.querySelector('#op4_ce_aliases').value.trim(),
        sourceDesc,
        userEditedSourceDesc: true,
        origin,
        series,
        canonicalTag: origin === 'known_anime_game' ? canonical : '',
        genderTag: detectedGenderTag || ch.genderTag || '1girl',
        appearanceTags: modal.querySelector('#op4_ce_pos').value.trim(),
        defaultHairstyle: modal.querySelector('#op4_ce_hair').value.trim(),
        outfitTags: modal.querySelector('#op4_ce_outfit').value.trim(),
        extraNegatives: modal.querySelector('#op4_ce_neg').value.trim(),
        hairColorGroup: modal.querySelector('#op4_ce_hcolor').value.trim(),
        customX: xRaw === '' ? null : Number(xRaw),
        alwaysSend: modal.querySelector('#op4_ce_always').checked,
        forms: cleanedForms,
        nsfwTags: (modal.querySelector('#op4_ce_nsfw_pos')?.value || '').trim(),
        nsfwNegatives: (modal.querySelector('#op4_ce_nsfw_neg')?.value || '').trim(),
        preciseRefEnabled: Boolean(refCfg.enabled || anyFormUsesImage),
        preciseRefStrength: Number(refCfg.strength ?? 0.85),
        preciseRefFidelity: Number(refCfg.fidelity ?? 0.85),
        preciseRefType: refCfg.refType === 'character&style' ? 'character&style' : 'character',
        preciseRefDataUrl: '', // stored safely in IndexedDB char_refs store (keeps localStorage light!)
        userEdited: true,
      };
      if (isNew) state.characters.push(updated);
      else state.characters = state.characters.map(c => c.id === ch.id ? updated : c);

      if (updated.role === 'user' || updated.role === 'bot') {
        const curBot = getCurrentBotContext();
        const pk = updated.profileKey || (updated.role === 'bot' && curBot.isInChat ? curBot.botKey : (updated.role + '::' + slugKey(updated.name)));
        updated.profileKey = pk;
        saveProfileSnapshot(pk, updated);
      }

      // Re-key ref config cleanly if name changed for bot/persona
      refCfg.charKey = getCharRefKey(updated);
      refCfg.enabled = Boolean(refOnEl?.checked);
      refCfg.refType = refTypeEl?.value === 'character&style' ? 'character&style' : 'character';
      refCfg.defaultSectionId = refDefaultEl?.value || 'auto';
      refCfg.strength = Number(refStrEl?.value ?? 0.85);
      refCfg.fidelity = Number(refFidEl?.value ?? 0.85);
      await saveCharRefConfig(refCfg);

      saveState();
      closeModal();
      renderPanel();
      if (globalThis.toastr) globalThis.toastr.success('Fiche enregistrée : ' + name, 'Opus Pro');
    };

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    isolateModalEvents(modal);
    document.body.appendChild(modal);
  }

  // -------------------------------------------------------------------------
  // 7. DÉTECTION AUTO DES NPC & TRAITEMENT DES MESSAGES
  // -------------------------------------------------------------------------
  function detectUnknownNpcs(text) {
    const known = new Set();
    getActiveCharactersForCurrentBot().forEach(c => {
      known.add(c.name.toLowerCase().trim());
      splitTags(c.aliases).forEach(a => known.add(a.toLowerCase().trim()));
    });
    const out = new Set();
    const re = /(?:nommé[e]?|appelé[e]?|named|called|rejoint)\s+([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})|(?:^|[\n*])([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})\s*(?::|—|\*\*)/gm;
    let m;
    while ((m = re.exec(String(text || '')))) {
      const word = (m[1] || m[2] || '').trim();
      if (word && !STOP_WORDS.has(word) && !known.has(word.toLowerCase())) {
        out.add(word);
      }
    }
    return Array.from(out);
  }

  let lastAnalyzedBgKey = '';

  async function analyzeAndMaybeUpdateBackground(messageText, force = false) {
    if (!state.enabled) return { changed: false, reason: 'disabled' };
    if (!force && !state.settings.autoBackgroundEnabled) return { changed: false, reason: 'bg_auto_off' };
    const botCtx = getCurrentBotContext();
    if (!botCtx.isInChat || !botCtx.botKey) return { changed: false, reason: 'not_in_bot' };

    const text = String(messageText || '').trim();
    if (!text) return { changed: false, reason: 'empty' };

    const botBgs = await getBotSavedBackgrounds(botCtx.botKey);
    botSavedBgsCache = botBgs;

    const hasProxy = Boolean(state.proxyUrl && state.proxyKey && state.proxyModel);
    if (hasProxy) {
      const currentDesc = lastBgPreview?.name && lastBgPreview?.botKey === botCtx.botKey
        ? lastBgPreview.name + (lastBgPreview.summary ? ' (' + lastBgPreview.summary + ')' : '')
        : 'none yet';
      const savedLocsList = botBgs.slice(0, 20).map(b =>
        '- "' + String(b.meta?.name || 'Décor') + '"' + (b.meta?.cleanPrompt ? ' [' + String(b.meta.cleanPrompt).slice(0, 90) + ']' : '')
      ).join('\n');
      const sysPrompt =
        'You analyze roleplay scenes ONLY to decide if the background location, time of day, or weather changed.\n' +
        'Current background: ' + currentDesc + '\n' +
        (savedLocsList ? ('SAVED LOCATIONS FOR THIS BOT (reuse if the characters returned to the SAME place, time, and weather):\n' + savedLocsList + '\n') : '') +
        'Reply ONLY with one valid JSON object (no markdown, no explanation):\n' +
        '{"changed":true/false,"reuse_name":"exact name from SAVED LOCATIONS if returning there, else empty","name":"short French label","weather":"weather/time","prompt":"pure scenery Danbooru tags, no humans, no character names, indoors or outdoors, lighting, weather, environment details"}\n' +
        'If it is the first background (none yet) or the scene moved to a different place / weather / time of day, set "changed": true. If it matches a saved location for this bot, put its exact name in "reuse_name". Otherwise set "changed": false.';
      const res = await callProxyLLM([
        { role: 'system', content: sysPrompt },
        { role: 'user', content: text.slice(0, 3000) },
      ]);
      const match = res.text.match(/\{[\s\S]*\}/);
      if (!match) return { changed: false, reason: 'no_json' };
      const parsed = JSON.parse(match[0]);
      if ((force || parsed.changed) && (parsed.prompt || parsed.reuse_name)) {
        const bgKey = String(parsed.reuse_name || parsed.name || parsed.prompt).toLowerCase().trim();
        if (!force && bgKey === lastAnalyzedBgKey && lastBgPreview?.botKey === botCtx.botKey) {
          return { changed: false, reason: 'same_bg' };
        }
        const applied = await applyOrGenerateBotBackground({
          name: parsed.name || parsed.reuse_name || 'Décor',
          prompt: parsed.prompt || '',
          reuseName: parsed.reuse_name || '',
          forceNew: false,
        });
        if (!applied.changed) return applied;
        lastAnalyzedBgKey = bgKey;
        if (lastBgPreview && parsed.weather) lastBgPreview.summary = parsed.weather;
        if (globalThis.toastr) {
          globalThis.toastr.info(
            (applied.reused ? 'Décor réutilisé : ' : 'Décor mis à jour : ') + (applied.name || 'Nouveau lieu'),
            'Opus Pro v4'
          );
        }
        return applied;
      }
      return { changed: false, reason: 'unchanged' };
    }

    // Fallback when no dedicated Proxy is filled yet: check saved bot backgrounds first, then presets
    const matchedSaved = findMatchingBotBackground(botBgs, '', text);
    if (matchedSaved && (force || lastBgPreview?.id !== matchedSaved.itemId)) {
      await applySavedBackgroundItem(matchedSaved);
      return { changed: true, reused: true, name: matchedSaved.meta?.name || 'Décor', item: matchedSaved };
    }
    const matchedBg = detectMatchingBackgroundPreset(text);
    if (matchedBg && (force || lastBgPreview?.name !== matchedBg.name)) {
      return await applyOrGenerateBotBackground({ name: matchedBg.name, prompt: matchedBg.prompt, forceNew: false });
    }
    return { changed: false, reason: 'no_proxy_no_match' };
  }

  function clipHeadAndTail(text, maxLen) {
    const s = String(text || '');
    if (s.length <= maxLen) return s;
    const headLen = Math.floor(maxLen * 0.4);
    const tailLen = Math.max(0, maxLen - headLen - 5);
    return s.slice(0, headLen).trimEnd() + '\n[…]\n' + s.slice(s.length - tailLen).trimStart();
  }

  function buildRecentSceneContext(latestText) {
    const ctx = getCtx();
    const chat = Array.isArray(ctx?.chat) ? ctx.chat.filter(m => !m.is_system && m.mes) : [];
    const openingParts = [];
    const includeOpening = chat.length > 1;
    if (includeOpening && chat[0]) {
      const m0 = chat[0];
      openingParts.push((m0.is_user ? 'User' : (m0.name || 'Bot')) + ': ' + clipHeadAndTail(String(m0.mes || '').replace(/<img[^>]*>/gi, ''), 3500));
    }
    const recentRaw = chat.slice(-13, -1);
    const recent = includeOpening ? recentRaw.filter(m => m !== chat[0]) : recentRaw;
    const history = recent.map((m, i) => {
      const limit = i >= recent.length - 4 ? 1400 : 800;
      const body = clipHeadAndTail(String(m.mes || '').replace(/<img[^>]*>/gi, ''), limit);
      return (m.is_user ? 'User' : (m.name || 'Bot')) + ': ' + body;
    }).join('\n---\n');
    const cleanLatest = String(latestText || '').replace(/<img[^>]*>/gi, '').slice(0, isFanficMode() ? 24000 : 3500);
    const parts = [];
    if (openingParts.length > 0) {
      parts.push('[MESSAGE 1 DU CHAT (OUVERTURE) — UTILISER LA TENUE DU BOT ICI UNIQUEMENT SI defaultOutfit EST VIDE ET QUE SES VÊTEMENTS NE SONT DÉCRITS/CHANGÉS NULLE PART DANS L\'HISTORIQUE RÉCENT OU LE DERNIER MESSAGE]\n' + openingParts.join('\n---\n'));
    }
    if (history) parts.push('[HISTORIQUE DU RP (MESSAGES RÉCENTS) — UNIQUEMENT POUR TENUES/NUDITÉ, COIFFURES, FORMES ET LIEUX (NE PAS REPRENDRE D’ANCIENNES POSES OU DISTANCES)]\n' + history);
    const curChatIdCtx = typeof getCurrentChatId === 'function' ? String(getCurrentChatId() || '') : '';
    const contSnap = curChatIdCtx ? lastSceneContinuityByChat.get(curChatIdCtx) : null;
    if (contSnap?.chars?.length) {
      const contLines = contSnap.chars.map(c =>
        '- ' + c.name + ': côté ' + (c.x < 0.45 ? 'GAUCHE' : c.x > 0.55 ? 'DROITE' : 'CENTRE') + ' (x=' + c.x.toFixed(2) + ')' +
        (c.outfit ? ', tenue précédente: "' + c.outfit + '"' : '')
      ).join('\n');
      parts.push('[CONTINUITÉ IMAGE PRÉCÉDENTE — GARDER LE MÊME CÔTÉ (GAUCHE/DROITE) ET LES COULEURS EXACTES DES VÊTEMENTS SI NON CHANGÉS]\n' + contLines);
    }
    parts.push('[DERNIER MESSAGE À ILLUSTRER — SEUL RÉFÉRENT POUR POSITIONS, DISTANCE (SÉPARÉS VS COLLÉS), ACTIONS ET EXPRESSIONS]\n' + cleanLatest);
    return parts.join('\n\n');
  }

  // Accepte le JSON entouré de texte, de balises ``` ou d’un bloc de réflexion <think>.
  function parseSceneJson(text) {
    const clean = String(text || '').replace(/<think>[\s\S]*?<\/think>/gi, '');
    const match = clean.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0].replace(/,\s*([}\]])/g, '$1'));
    } catch (_) {
      return null;
    }
  }

  // --- Fanfiction : chaque image est posée dans le texte, au moment qu'elle montre ---
  function normalizeAnchorText(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[*_~`#>"“”«»‘’']/g, '')
      .replace(/[—–]/g, '-')
      .replace(/…/g, '...')
      .replace(/\s+/g, ' ');
  }

  function normalizeAnchorLoose(text) {
    return normalizeAnchorText(text)
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isAnchorBlockEl(n) {
    return Boolean(n && /^(P|LI|BLOCKQUOTE|DIV|H[1-6]|PRE|UL|OL)$/.test(n.nodeName || ''));
  }

  function closestAnchorBlock(node, mesText) {
    let cur = node?.nodeType === 1 ? node : node?.parentNode;
    while (cur && cur !== mesText) {
      if (isAnchorBlockEl(cur)) return cur;
      cur = cur.parentNode;
    }
    return mesText;
  }

  function buildMesTextIndex(mesText, normalizer) {
    const walker = document.createTreeWalker(
      mesText,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
    );
    let flat = '';
    const entries = [];
    let prevBlock = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 1) {
        if (n.matches?.('.op4-inline-wrap, .op4-inline-loading, .op4-inline-error')) continue;
        if (n.nodeName === 'BR' && flat && !flat.endsWith(' ')) {
          flat += ' ';
        }
        continue;
      }
      if (n.parentElement?.closest('.op4-inline-wrap, .op4-inline-loading, .op4-inline-error')) continue;
      let chunk = normalizer(n.nodeValue);
      if (!chunk || !chunk.trim()) continue;
      const curBlock = closestAnchorBlock(n, mesText);
      if (prevBlock && curBlock !== prevBlock && flat && !flat.endsWith(' ')) {
        flat += ' ';
      }
      if (flat.endsWith(' ')) chunk = chunk.replace(/^ +/, '');
      if (!chunk) continue;
      const start = flat.length;
      flat += chunk;
      entries.push({ node: n, block: curBlock, start, end: flat.length });
      prevBlock = curBlock;
    }
    return { flat, entries };
  }

  function insertNodeAfterTextNode(mesText, targetTextNode, node) {
    let block = targetTextNode?.nodeType === 1 ? targetTextNode : targetTextNode?.parentNode;
    while (block && block !== mesText && !isAnchorBlockEl(block)) {
      block = block.parentNode;
    }

    let after = null;
    if (block && block !== mesText) {
      // Bloc standard (<p>, <li>, <div>, etc.) : ne JAMAIS chercher un <br> hors du paragraphe !
      after = block;
      if (after.parentNode && /^(BLOCKQUOTE|UL|OL)$/.test(after.parentNode.nodeName || '')) {
        after = after.parentNode;
      }
    } else {
      // Ligne directe dans mesText séparée par des <br>
      after = targetTextNode;
      while (after.parentNode && after.parentNode !== mesText) after = after.parentNode;
      let cur = after.nextSibling;
      while (cur) {
        if (cur.nodeName === 'BR') {
          after = cur;
          while (after.nextSibling && after.nextSibling.nodeName === 'BR') after = after.nextSibling;
          break;
        }
        if (isAnchorBlockEl(cur)) break;
        if (cur.classList?.contains('op4-inline-wrap') || cur.classList?.contains('op4-inline-loading')) break;
        after = cur;
        cur = cur.nextSibling;
      }
    }

    while (after.nextSibling?.classList?.contains('op4-inline-wrap') || after.nextSibling?.classList?.contains('op4-inline-loading')) {
      after = after.nextSibling;
    }
    after.parentNode.insertBefore(node, after.nextSibling);
  }

  function findMatchEndEntry(index, matchStart, matchLen) {
    const stop = matchStart + matchLen;
    return index.entries.find(e => e.end >= stop) ||
      index.entries.find(e => e.start >= matchStart) ||
      index.entries[index.entries.length - 1] ||
      null;
  }

  // Insère node après la ligne ou le paragraphe exact contenant la phrase repère.
  function placeAtAnchor(mesText, node, anchor) {
    const needle = normalizeAnchorText(anchor).trim();
    const needleLoose = normalizeAnchorLoose(anchor);
    if (!mesText || (!needle && !needleLoose)) return false;

    // 1. Correspondance exacte (ponctuation incluse, espaces/guillemets/markdown normalisés)
    const strictIdx = buildMesTextIndex(mesText, normalizeAnchorText);
    if (needle && strictIdx.flat.includes(needle)) {
      const pos = strictIdx.flat.indexOf(needle);
      const entry = findMatchEndEntry(strictIdx, pos, needle.length);
      if (entry) {
        insertNodeAfterTextNode(mesText, entry.node, node);
        return true;
      }
    }

    // 2. Correspondance souple (sans ponctuation, gère … / ... / — / - / virgules / italiques)
    const looseIdx = buildMesTextIndex(mesText, normalizeAnchorLoose);
    if (needleLoose && looseIdx.flat.includes(needleLoose)) {
      const pos = looseIdx.flat.indexOf(needleLoose);
      const entry = findMatchEndEntry(looseIdx, pos, needleLoose.length);
      if (entry) {
        insertNodeAfterTextNode(mesText, entry.node, node);
        return true;
      }
    }

    // 3. Sous-phrase contiguë la plus longue (si le proxy a légèrement changé le début ou la fin)
    const words = needleLoose ? needleLoose.split(' ').filter(Boolean) : [];
    const maxWin = Math.min(10, words.length);
    for (let win = maxWin; win >= 4; win--) {
      for (let i = 0; i <= words.length - win; i++) {
        const sub = words.slice(i, i + win).join(' ');
        const pos = looseIdx.flat.indexOf(sub);
        if (pos !== -1) {
          const entry = findMatchEndEntry(looseIdx, pos, sub.length);
          if (entry) {
            insertNodeAfterTextNode(mesText, entry.node, node);
            return true;
          }
        }
      }
    }

    // 4. Meilleur recouvrement de mots significatifs dans un même bloc/paragraphe
    const STOP = new Set(['the','and','for','that','this','with','from','into','was','were','are','had','have','has','not','but','his','her','she','him','they','them','their','you','your','its','out','off','over','down','upon','then','just','only','like','very','les','des','une','dans','pour','avec','sur','par','est','sont','pas','plus','son','ses','elle','ils','elles','leur','lui','qui','que','mais','tout','tous','comme']);
    const targetWords = [...new Set(words.filter(w => w.length >= 3 && !STOP.has(w)))];
    if (targetWords.length >= 3 && looseIdx.entries.length > 0) {
      const groups = new Map();
      for (const e of looseIdx.entries) {
        const key = e.block === mesText ? e.node : e.block;
        if (!groups.has(key)) groups.set(key, { lastNode: e.node, text: '' });
        const g = groups.get(key);
        g.text += (g.text ? ' ' : '') + looseIdx.flat.slice(e.start, e.end);
        g.lastNode = e.node;
      }
      let best = null;
      let bestScore = 0;
      for (const g of groups.values()) {
        const blockWords = new Set(g.text.split(' ').filter(Boolean));
        let hits = 0;
        for (const w of targetWords) if (blockWords.has(w)) hits++;
        const ratio = hits / targetWords.length;
        if (hits >= 3 && ratio >= 0.5 && hits > bestScore) {
          bestScore = hits;
          best = g.lastNode;
        }
      }
      if (best) {
        insertNodeAfterTextNode(mesText, best, node);
        return true;
      }
    }

    return false;
  }

  function placeSceneNode(mesText, node, anchor, index, total) {
    if (!mesText || placeAtAnchor(mesText, node, anchor)) return;
    if (anchor) {
      addDiag('Fanfiction', 'info', 'Ancrage introuvable, placement réparti : « ' + String(anchor).slice(0, 60) + ' »');
    }
    // Phrase introuvable : répartir sur les vrais blocs de texte (sans compter les <br> / éléments vides).
    const blocks = Array.from(mesText.children).filter(c => {
      const cls = String(c.className || '');
      if (cls.startsWith('op4-')) return false;
      if (c.nodeName === 'BR' || c.nodeName === 'HR') return false;
      return Boolean(String(c.textContent || '').trim());
    });
    const at = blocks[Math.max(0, Math.ceil(blocks.length * (index + 1) / (total + 1)) - 1)];
    mesText.insertBefore(node, at ? at.nextSibling : null);
  }

  async function getSceneRecords(chatId, mesKey) {
    const all = await galleryGetAllForChat(chatId);
    return all.filter(r => String(r.mesId).startsWith(mesKey + '#'));
  }

  async function illustrateScenes(parsed, mesKey, host) {
    const wanted = Number(state.settings.fanficImageCount) || 1;
    const scenes = (Array.isArray(parsed.scenes) ? parsed.scenes : [parsed]).slice(0, wanted);
    const safe = scenes.filter(sc => sc && !sc.blocked_minor);
    if (safe.length < scenes.length) addDiag('Scène', 'info', 'Aucune image pour les scènes sexuelles impliquant un mineur.');
    const chatId = getCurrentChatId();
    const loaders = safe.map((scene, i) => {
      const loader = createLoadingCard('En file (' + (i + 1) + '/' + safe.length + ')…', 'Une image à la fois');
      placeSceneNode(host, loader.el, scene.anchor, i, safe.length);
      return loader;
    });
    let failed = 0;
    for (let i = 0; i < safe.length; i++) {
      const loader = loaders[i];
      loader.setPhase('Image ' + (i + 1) + '/' + safe.length + '…');
      setPanelBusyPhase('Image ' + (i + 1) + '/' + safe.length + '…');
      try {
        // On a changé de chat : le reste de la file est annulé, rien n'est dépensé.
        if (getCurrentChatId() !== chatId) break;
        const built = buildNovelPayload(safe[i]);
        built.meta.anchor = String(safe[i].anchor || '');
        const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
        savePromptRecord(built.meta.id, built.meta);
        const rec = await galleryAddImage(chatId, mesKey + '#' + (i + 1), dataUrl, built.meta);
        const old = host?.querySelector('.op4-inline-wrap[data-op4-key="' + rec.key + '"]');
        renderInlineImageCardFromRecord(rec, old || loader.el);
        if (old) loader.el.remove();
      } catch (e) {
        failed++;
        addDiag('Scène', 'err', 'Image ' + (i + 1) + ' : ' + (e?.message || e));
        loader.el.remove();
      } finally {
        loader.stop();
      }
    }
    loaders.forEach(l => { l.stop(); l.el.remove(); });
    addDiag('Scène', failed ? 'info' : 'ok', (safe.length - failed) + '/' + safe.length + ' image(s) placée(s) dans le texte.');
    if (safe.length && failed === safe.length) throw new Error('Aucune image n’a pu être générée (voir le Journal).');
  }

  function inlineErrorKey(chatId, mesId) {
    const cid = String(chatId || getCurrentChatId() || 'global').trim() || 'global';
    const mid = String(mesId || '').split('#')[0].trim();
    return mid ? (cid + '::' + mid) : '';
  }

  function loadInlineErrorsMap() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ERR_STORE_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveInlineErrorsMap(map) {
    try {
      const entries = Object.entries(map || {})
        .filter(([, v]) => v && typeof v === 'object' && v.mesId)
        .sort((a, b) => (b[1].timestamp || 0) - (a[1].timestamp || 0))
        .slice(0, 50);
      localStorage.setItem(ERR_STORE_KEY, JSON.stringify(Object.fromEntries(entries)));
    } catch (_) {}
  }

  function savePendingInlineError(entry) {
    const chatId = String(entry?.chatId || getCurrentChatId() || 'global').trim() || 'global';
    const mesId = String(entry?.mesId || '').split('#')[0].trim();
    const key = inlineErrorKey(chatId, mesId);
    if (!key) return;
    const map = loadInlineErrorsMap();
    map[key] = {
      chatId,
      mesId,
      message: String(entry?.message || 'Impossible de générer.'),
      kind: entry?.kind || 'scene',
      retryLabel: String(entry?.retryLabel || ''),
      rawMesText: String(entry?.rawMesText || '').slice(0, 8000),
      timestamp: Number(entry?.timestamp) || Date.now(),
    };
    saveInlineErrorsMap(map);
  }

  function removePendingInlineError(chatId, mesId) {
    const key = inlineErrorKey(chatId, mesId);
    if (!key) return false;
    const map = loadInlineErrorsMap();
    if (!Object.prototype.hasOwnProperty.call(map, key)) return false;
    delete map[key];
    saveInlineErrorsMap(map);
    return true;
  }

  function getPendingInlineErrorsForChat(chatId) {
    const cid = String(chatId || getCurrentChatId() || 'global').trim() || 'global';
    const map = loadInlineErrorsMap();
    return Object.values(map)
      .filter(item => item && item.chatId === cid && item.mesId)
      .sort((a, b) => String(a.mesId).localeCompare(String(b.mesId), 'fr', { numeric: true }));
  }

  function getPendingInlineError(chatId, mesId) {
    const key = inlineErrorKey(chatId, mesId);
    if (!key) return null;
    const map = loadInlineErrorsMap();
    return map[key] || null;
  }

  function hasPendingInlineError(chatId, mesId) {
    return Boolean(getPendingInlineError(chatId, mesId));
  }

  function clearMessageInlineErrors(container, opts = {}) {
    if (opts?.clearStorage && opts?.mesKey) {
      removePendingInlineError(opts.chatId || getCurrentChatId(), opts.mesKey);
    }
    if (!container?.querySelectorAll) return;
    container.querySelectorAll('.op4-inline-error').forEach(el => el.remove());
  }

  function createInlineErrorCard(errorText, opts = {}) {
    const errChatId = String(opts.chatId || getCurrentChatId() || 'global');
    const resolvedMesKey = String(opts.mesKey || opts.msgEl?.getAttribute?.('mesid') || '').split('#')[0].trim();
    const errKind = opts.kind || 'scene';
    const defaultLabel = errKind === 'bg' ? '↻ Réessayer le décor' : '↻ Réessayer (image + décor)';
    const retryLabel = opts.retryLabel || defaultLabel;

    if (opts.persist !== false && resolvedMesKey) {
      savePendingInlineError({
        chatId: errChatId,
        mesId: resolvedMesKey,
        message: errorText,
        kind: errKind,
        retryLabel,
        rawMesText: opts.rawMesText || '',
      });
    }

    const errBox = document.createElement('div');
    errBox.className = 'op4-inline-error';
    if (resolvedMesKey) errBox.dataset.op4Mesid = resolvedMesKey;
    errBox.dataset.op4ErrKind = errKind;

    const msgDiv = document.createElement('div');
    msgDiv.className = 'op4-inline-err-text';
    msgDiv.textContent = String(errorText || 'Impossible de générer.');
    errBox.appendChild(msgDiv);

    const actions = document.createElement('div');
    actions.className = 'op4-inline-err-actions';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'op4-btn op4-btn-sm op4-btn-primary op4-err-retry';
    retryBtn.textContent = retryLabel;

    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'op4-btn op4-btn-sm op4-btn-quiet op4-err-dismiss';
    dismissBtn.textContent = 'Fermer';

    dismissBtn.addEventListener('click', () => {
      if (resolvedMesKey) removePendingInlineError(errChatId, resolvedMesKey);
      errBox.remove();
    });

    retryBtn.addEventListener('click', async () => {
      if (retryBtn.disabled) return;
      retryBtn.disabled = true;
      dismissBtn.disabled = true;
      retryBtn.textContent = 'Relance en cours…';

      if (typeof opts.onRetry === 'function') {
        try {
          await opts.onRetry(errBox);
        } catch (e) {
          addDiag('Scène', 'err', e?.message || String(e));
        }
        return;
      }

      const baseMesId = parseGalleryMesKey(resolvedMesKey).baseId;
      const msgEl = opts.msgEl || (baseMesId ? document.querySelector('#chat .mes[mesid="' + baseMesId + '"]') : null);
      const mesKey = resolvedMesKey || (msgEl?.getAttribute('mesid') ? makeSwipeMesKey(msgEl.getAttribute('mesid'), getMessageSwipeId(msgEl.getAttribute('mesid'))) : '');
      const mesTextEl = msgEl?.querySelector('.mes_text') || errBox.parentNode;
      const ctx = getCtx();
      const idxBase = parseGalleryMesKey(mesKey).baseId;
      const idxNum = idxBase !== '' ? Number(idxBase) : -1;
      const freshText = String(
        (Number.isInteger(idxNum) && idxNum >= 0 ? ctx?.chat?.[idxNum]?.mes : '') ||
        opts.rawMesText ||
        msgEl?.querySelector('.mes_text')?.textContent ||
        ''
      ).trim();

      if (!freshText) {
        retryBtn.disabled = false;
        dismissBtn.disabled = false;
        retryBtn.textContent = retryLabel;
        return;
      }

      if (errKind === 'bg') {
        clearMessageInlineErrors(msgEl || mesTextEl);
        if (errBox.isConnected) errBox.remove();
        const bgLoader = createLoadingCard('Analyse du décor…', 'Vérification des décors enregistrés…');
        if (mesTextEl) mesTextEl.appendChild(bgLoader.el);
        try {
          const retryBg = await analyzeAndMaybeUpdateBackground(freshText, true);
          bgLoader.stop();
          bgLoader.el.remove();
          if (mesKey) {
            removePendingInlineError(errChatId, mesKey);
            processedBgMesIds.add(mesKey);
          }
          if (retryBg?.changed) addDiag('Décor', 'ok', (retryBg.reused ? 'Décor réutilisé : ' : 'Décor auto : ') + (retryBg.name || 'Nouveau lieu'));
        } catch (retryErr) {
          bgLoader.stop();
          addDiag('Décor', 'err', retryErr?.message || String(retryErr));
          const nextErr = createInlineErrorCard(
            'Impossible de mettre à jour le décor : ' + (retryErr?.message || retryErr) + ' (voir l’onglet Journal).',
            { msgEl, mesKey, chatId: errChatId, kind: 'bg', rawMesText: freshText, retryLabel: '↻ Réessayer le décor' }
          );
          if (bgLoader.el.parentNode) bgLoader.el.replaceWith(nextErr);
          else if (mesTextEl) mesTextEl.appendChild(nextErr);
        }
        return;
      }

      clearMessageInlineErrors(msgEl || errBox.parentNode);
      if (errBox.isConnected) errBox.remove();
      if (mesKey) processedBgMesIds.delete(mesKey);

      try {
        const res = await illustrateTextMessage(freshText, msgEl, mesKey);
        if (mesKey) removePendingInlineError(errChatId, mesKey);
        if (!res?.bgHandled && state.settings.autoBackgroundEnabled && getCurrentBotContext().isInChat) {
          if (mesKey) processedBgMesIds.add(mesKey);
          try {
            const bgRes = await analyzeAndMaybeUpdateBackground(freshText, false);
            if (bgRes?.changed) addDiag('Décor', 'ok', (bgRes.reused ? 'Décor réutilisé : ' : 'Décor auto : ') + (bgRes.name || 'Nouveau lieu'));
          } catch (bgErr) {
            addDiag('Décor', 'err', bgErr?.message || String(bgErr));
          }
        }
      } catch (e) {
        addDiag('Scène', 'err', e?.message || String(e));
      }
    });

    actions.appendChild(retryBtn);
    actions.appendChild(dismissBtn);
    errBox.appendChild(actions);
    return errBox;
  }

  async function illustrateTextMessage(messageText, messageEl, mesKey) {
    if (mesKey && inFlightMesIds.has(mesKey)) {
      addDiag('Scène', 'info', 'Doublon évité sur le message #' + mesKey + '.');
      return null;
    }
    if (mesKey) inFlightMesIds.add(mesKey);

    syncBotAndPersona();
    const targetHost = messageEl?.querySelector('.mes_text') || document.querySelector('#chat .mes:last-child .mes_text');
    clearMessageInlineErrors(messageEl || targetHost);
    const loader = createLoadingCard('Analyse de la scène…', 'Lecture des 12 derniers messages (tenues, coiffures, lieu)');
    if (targetHost) targetHost.appendChild(loader.el);

    try {
      const roster = getActiveCharactersForCurrentBot().map(c => {
        const refCfg = getCharRefConfigSync(c);
        const forms = Array.isArray(c.forms) ? c.forms : [];
        const formList = forms.map(f => {
          const sec = (refCfg.sections || []).find(s => s.id === f.id || (s.name && f.name && s.name.toLowerCase() === f.name.toLowerCase()));
          const hasImg = Boolean(state.settings.referenceMode === 'multi_precise' && f.useRefImage && sec?.images?.length);
          return {
            name: f.name,
            when: f.whenHint || '',
            mode: f.replaceBase !== false ? 'replace_base' : 'add_to_base',
            textPreview: String(f.positiveTags || '').slice(0, 140),
            hasRefImage: hasImg,
          };
        });
        const usableRefNames = (state.settings.referenceMode === 'multi_precise' && refCfg.enabled)
          ? (refCfg.sections || [])
              .filter(sec => sec && Array.isArray(sec.images) && sec.images.length > 0 && sec.name && !forms.some(f => f.id === sec.id))
              .map(sec => sec.name)
          : [];
        const formsInfo = formList.length
          ? ', versions/transformations: ' + JSON.stringify(formList)
          : '';
        const refInfo = usableRefNames.length
          ? ', refSections: ' + JSON.stringify(usableRefNames)
          : '';
        return '- ' + c.name + ' (' + c.role +
          ', type: ' + (c.origin === 'known_anime_game' ? 'known ' + (c.canonicalTag || c.series) : c.origin) +
          ', baseAppearance: "' + String(c.appearanceTags || '').slice(0, 110) + '"' +
          ', defaultOutfit (ONLY if NOT changed or undressed in chat history): "' + (c.outfitTags || '') + '"' +
          ', defaultHair: "' + (c.defaultHairstyle || '') + '"' + formsInfo + refInfo + ')';
      }).join('\n');

      const curBotCtx = getCurrentBotContext();
      const curBotBgs = curBotCtx.isInChat ? await getBotSavedBackgrounds(curBotCtx.botKey) : [];
      botSavedBgsCache = curBotBgs;
      const savedLocNames = curBotBgs.slice(0, 25).map(b =>
        '"' + String(b.meta?.name || 'Décor') + '"' +
        (b.meta?.cleanPrompt ? ' [' + String(b.meta.cleanPrompt).slice(0, 75) + ']' : '')
      ).join(', ');

      const fanfic = isFanficMode();
      const autoNpcInRp = !fanfic && state.settings.autoDetectNpc !== false;
      const fanficRules = fanfic
        ? '\n\nFANFICTION MODE (MULTI-CHARACTER OPTIMIZATION):\n' +
          '- The chat is a story written by a narrator bot. The user messages are writing requests, and the user and the bot are NOT characters: never put them in "cast".\n' +
          '- Illustrate the single most striking visual moment of the latest message. "cast" holds only the characters visible in that moment (4 at most), main or secondary.\n' +
          '- SHARED FURNITURE IN BASE "prompt": ALWAYS write every seat/table/counter that ANY character sits on, rises from, or leans against (e.g. "wooden stools", "bar stools", "dining chairs", "bench", "sofa", "kitchen island") directly in the base "prompt" (plural if 2+ sit on them)—never ONLY inside one character\'s "pose", otherwise NovelAI omits the chair and the character floats!\n' +
          '- GROUP ALIGNMENT & ASPECT RATIO (3–4 CHARACTERS): For 3–4 characters, prefer "wide shot" with "16:9" or "3:2" (when aspect_ratio is auto) and spread x cleanly left-to-right (e.g. 0.16, 0.39, 0.61, 0.84). Characters seated side-by-side on stools/chairs at the same island/table MUST share the EXACT SAME y (e.g. both y: 0.58)—never stagger them diagonally in depth unless one truly stands behind the other!\n' +
          '- DIRECTIONAL GAZE (NO BLANK STARE AT VIEWER): In 3–4 character scenes, vague "looking at another" alone is ambiguous and causes faces to stare at the camera. Always add explicit direction matching x ("looking left, facing left" when looking toward someone with smaller x, "looking right, facing right" when looking toward someone with larger x, or "looking down" when looking at spilled milk/table/floor).\n' +
          '- MANDATORY PER-CHARACTER "undesired" (NEVER LEAVE EMPTY IN MULTI-CHAR SCENES!): For EVERY character in "cast", list distinguishing traits belonging to OTHER characters in the scene that THIS character does NOT have: opposite age ("child" vs "adult"), other hair/eye colors, unique scars/heterochromia, other outfits ("suit", "pajamas", "apron", "hairnet", "dress", "gloves"), and other characters\' held props ("butter knife", "spatula", "coffee mug", "frog mug"). NEVER put a character\'s own outfit (e.g. "navy silk pajamas" when wearing "navy silk pajama shirt") in their own "undesired"!\n' +
          '- Use the EXACT name from ACTIVE CHARACTERS when a character already has a sheet.\n' +
          '- For every character in "cast" who has no sheet yet, add an entry to "new_characters". Base it on the story, and for characters from a known work on their canonical design and Danbooru tag. appearanceTags describes the body only (hair, eyes, skin, build, apparent age): no clothes, no expression.\n' +
          '- Add to the JSON object: "new_characters":[{"name":"","origin":"known_anime_game|live_action|oc","series":"","canonicalTag":"","genderTag":"1boy","appearanceTags":"","hairstyle":"","outfitTags":""}]'
        : autoNpcInRp
        ? '\n\nAUTO NPC SHEET CREATION:\n' +
          '- Whenever a living named character or secondary NPC appears visibly in "cast" (even if the main bot just left the room!) and does NOT already have a sheet in ACTIVE CHARACTERS, you MUST add an entry for them in "new_characters".\n' +
          '- Never put the active user persona or main bot in "new_characters".\n' +
          '- Base it on the story text, and if they are from a known anime/manga/game use their canonical design and Danbooru tag. appearanceTags describes the body only (hair, eyes, skin, build, apparent age, glasses if permanent): no clothes, no expression.\n' +
          '- Include in the JSON object: "new_characters":[{"name":"","origin":"known_anime_game|live_action|oc","series":"","canonicalTag":"","genderTag":"1girl|1boy","appearanceTags":"","hairstyle":"","outfitTags":""}]'
        : '';

      const systemPrompt =
        (state.settings.customPromptRules || '') +
        '\n\nSCENE RUNTIME CHECKLIST:\n' +
        '- ONE SIMPLE MOMENT (NO CLUTTER): Pick ONE clear action per character—never combine cooking at a stovetop + reaching into a drawer + facing someone across a counter in one shot. Keep only 2–3 key room props in "prompt".\n' +
        '- CAMERA, SIDES & SPATIAL DIVIDERS: Vary camera angles naturally ("three-quarter view", "over-the-shoulder", "front view", "from behind", "side view"). Keep each character on the SAME left/right side as [CONTINUITÉ IMAGE PRÉCÉDENTE] unless the story explicitly says they swapped places. When a counter/island/bar separates two characters, use "side view" with "<surface> between them", x ~ 0.24 & 0.76, "facing right" (left) / "facing left" (right), and "cowboy shot" so waists/aprons stay visible. Otherwise match x to real distance (touching/holding: close_contact true, 0.36 & 0.64; near: 0.31 & 0.69; normal: 0.26 & 0.74; far: 0.19 & 0.81) and y to posture (standing ~0.50, sitting ~0.56–0.62, lying ~0.62–0.72).\n' +
        '- OFF-FRAME OBJECTS & NO PROPS IN CAST: "cast" holds ONLY living characters or animals—never a prop. Omit off-frame floor/dropped items from "prompt" during upper-body/cowboy/counter shots.\n' +
        '- OUTFITS & COLORS (STRICT PRIORITY!): (1) Always keep COLOR adjectives on EVERY garment ("grey sweatpants", "faded dark t-shirt", "white apron"—NEVER bare "sweatpants" or "t-shirt" if a color was mentioned!). (2) Priority: recent chat/latest message > defaultOutfit > [MESSAGE 1 DU CHAT (OUVERTURE)] ONLY if defaultOutfit is empty and clothes aren\'t described in recent messages. Never invent generic replacement clothes. Keep canonical "apron" (+ "form-fitting, cinched waist" if tight) and NEVER put "apron" in the other character\'s "undesired". In showers/baths, treat characters as nude unless stated otherwise. For opened/lifted garments in non-sexual scenes, keep "nsfw": false and add "closed shirt"/"closed jacket" to "undesired".\n' +
        '- ANTI-BLEED: Put held/offered unreceived items (bottle, cup, phone, pan, knife) ONLY on the holder + "holding <item>, <item>" in the receiver\'s "undesired". Put unique stains/blood/dirt/mud/wetness/torn clothes/bandages/tears/glasses/eyepatch/mask/headphones in the other character\'s "undesired".\n' +
        '- NSFW & EXPRESSIONS: Use exact count tags ("2boys", "2girls", "1girl, 1boy"). Hide occluded genital piercings during penetration. Never put a partner\'s hair/eye/skin colors, tattoos, or piercings in the other\'s "undesired". Match expressions strictly to the intensity in the latest message (avoid unrequested "drooling", "torogao", "rolling eyes", "heavy blush").\n' +
        '- Check active "versions/transformations" ("form" = exact version name, or "" for base) and hairstyles.\n' +
        '- If a character has \"refSections\" listed, set \"ref_section\" to the best matching section name (\"\" if unsure, \"none\" if text-only is better).\n' +
        '- Current background: \"' + (lastBgPreview?.botKey === curBotCtx.botKey ? (lastBgPreview?.name || 'none yet') : 'none yet') + '\"' +
        (savedLocNames ? ' — SAVED LOCATIONS FOR THIS BOT: [' + savedLocNames + '] (if returning there under same time/weather, set \"bg_reuse\" to its exact name; else fill \"bg_name\" + \"bg_prompt\" if changed)' : ' — fill \"bg_name\" and \"bg_prompt\" only if location/weather/time changed') + '.\n' +
        'AGE RULE (overrides everything above): if the scene is sexual or suggestive and any character involved is under 18, canonically or in the story, or looks childlike, return only {"blocked_minor":true}.\n' +
        buildAspectRatioPromptInstruction(state.settings.defaultRatio) +
        '\n\nACTIVE CHARACTERS:\n' + roster + fanficRules +
        '\n\nReturn ONLY one valid JSON object (no markdown fences):\n' +
        '{"prompt":"framing, camera angle, character count, setting, lighting, mood, shared interaction or act","aspect_ratio":"' + (state.settings.defaultRatio && state.settings.defaultRatio !== 'auto' && NOVEL_SIZES[state.settings.defaultRatio] ? state.settings.defaultRatio : '3:4|2:3|9:16|1:1|4:3|3:2|16:9') + '","pov":false,"nsfw":false,"close_contact":false,"cast":[{"name":"ExactName","form":"","x":0.32,"y":0.5,"pose":"body pose, limb/hand actions, gaze","expression":"exact expression matching scene tone (+ optional manpu if comedic/flustered)","outfit":"exact current clothing or partial-undress tags worn right now","outfit_changed":true,"hair":"","hair_changed":false,"undressed":false,"ref_section":"","undesired":"character-specific negatives (removed default clothes if changed)"}],"new_characters":[],"bg_reuse":"","bg_name":"","bg_prompt":""}';

      const imageCount = fanfic ? (Number(state.settings.fanficImageCount) || 1) : 1;
      const sceneRules = fanfic
        ? '\n\nSCENES (this replaces the single-object format above): return {"scenes":[...],"new_characters":[...]} with exactly ' + imageCount + ' scene(s), in the order of the story, ' +
          'each showing a DIFFERENT key moment spread across the latest message (fewer only if it is too short). Each scene has all the fields above (prompt, aspect_ratio, pov, nsfw, close_contact, cast, bg_reuse, bg_name, bg_prompt) plus "anchor": ' +
          'one exact verbatim sentence or clause (8 to 18 words) copied CHARACTER FOR CHARACTER from the single paragraph in the latest message where that exact visual moment happens (never paraphrase, never combine two paragraphs, never reuse an earlier or ending sentence!). ' +
          'CRITICAL BACKGROUND RULE FOR MULTI-SCENE FANFICTION: The SillyTavern background MUST match the FINAL scene (where the message ENDS, e.g. scenes[last])—NOT an opening flashback or earlier room! ALWAYS fill "bg_reuse" or "bg_name" + "bg_prompt" on the LAST scene to match the ending location/time/weather (e.g. living room if they end in a living room, even if scene 1 started in a hospital room). The age rule applies to each scene separately.'
        : '';

      setPanelBusyPhase('Analyse de la scène…');
      const llmRes = await callProxyLLM([
        { role: 'system', content: systemPrompt + sceneRules },
        { role: 'user', content: buildRecentSceneContext(messageText) },
      ]);
      addDiag('Proxy', 'ok', 'Scène analysée via ' + llmRes.protocol + '.');

      const parsed = parseSceneJson(llmRes.text);
      if (!parsed) {
        const why = /length|max_tokens/i.test(llmRes.finish) ? 'réponse coupée (limite de tokens)'
          : !llmRes.text.trim() ? 'réponse vide' : 'réponse sans JSON complet';
        addDiag('Proxy', 'err', why + ' [fin: ' + (llmRes.finish || '?') + ', ' + llmRes.text.length + ' car.] ' + llmRes.text.trim().slice(0, 250));
        throw new Error('Le proxy n’a pas retourné de JSON valide : ' + why + '.');
      }
      if (parsed.blocked_minor) {
        loader.stop();
        loader.el.remove();
        if (mesKey) removePendingInlineError(getCurrentChatId(), mesKey);
        addDiag('Scène', 'info', 'Aucune image : scène sexuelle impliquant un personnage mineur.');
        return { bgHandled: true };
      }

      if (fanfic) {
        addFanficSheets(parsed.new_characters);
        loader.stop();
        loader.el.remove();
        clearMessageInlineErrors(messageEl || targetHost);
        await illustrateScenes(parsed, mesKey || String(messageEl?.getAttribute('mesid') || Date.now()), targetHost);
        const bg = pickLastSceneBackground(parsed);
        if (state.settings.autoBackgroundEnabled && state.settings.fanficBgMode !== 'manual' && bg && getCurrentBotContext().isInChat) {
          if (mesKey) processedBgMesIds.add(mesKey);
          try {
            const bgRes = await applyOrGenerateBotBackground({
              name: bg.bg_name || bg.bg_reuse || 'Décor',
              prompt: bg.bg_prompt || '',
              reuseName: bg.bg_reuse || '',
              forceNew: false,
            });
            if (bgRes?.changed && globalThis.toastr) {
              globalThis.toastr.info(
                (bgRes.reused ? 'Décor réutilisé (fin du chapitre) : ' : 'Décor mis à jour (dernière scène) : ') + (bgRes.name || 'Nouveau lieu'),
                'Opus Pro'
              );
            }
          } catch (e) {
            addDiag('Décor', 'err', e?.message || String(e));
          }
        }
        return { bgHandled: true };
      }
      if (autoNpcInRp && Array.isArray(parsed.new_characters) && parsed.new_characters.length) {
        addAutoNpcSheets(parsed.new_characters);
      }
      loader.setPhase('Génération NovelAI…', 'Envoi de la composition et des fiches personnages');
      setPanelBusyPhase('Génération NovelAI…');
      const built = buildNovelPayload(parsed);
      const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
      savePromptRecord(built.meta.id, built.meta);

      // Save permanently in IndexedDB (appends as a new swipe/version without deleting older ones!)
      const chatId = getCurrentChatId();
      const lastDomId = document.querySelector('#chat .mes:last-child')?.getAttribute('mesid') || '';
      const targetMesKey = mesKey || (lastDomId ? makeSwipeMesKey(lastDomId, getMessageSwipeId(lastDomId)) : built.meta.id);
      const targetParsed = parseGalleryMesKey(targetMesKey);
      const rec = await galleryAddImage(chatId, targetMesKey, dataUrl, built.meta);
      recordSceneContinuity(chatId, (built.meta?.characters || []).map((c, idx) => ({
        name: c.name,
        x: c.x,
        item: Array.isArray(parsed?.cast) ? (parsed.cast.find(ci => String(ci?.name || '').toLowerCase() === String(c.name || '').toLowerCase()) || parsed.cast[idx]) : null,
      })));
      loader.stop();
      clearMessageInlineErrors(messageEl || targetHost);

      // Si l'utilisateur est passé sur un autre swipe pendant la génération, l'image reste sauvegardée
      // et réapparaîtra dès qu'elle revient sur ce swipe (évite d'afficher l'image sur le mauvais message).
      const liveSwipeId = targetParsed.baseId ? getMessageSwipeId(targetParsed.baseId) : null;
      const stillOnSameSwipe = targetParsed.swipeId === null || liveSwipeId === null || liveSwipeId === targetParsed.swipeId;
      if (stillOnSameSwipe) {
        const existingCard = targetHost?.querySelector('.op4-inline-wrap[data-op4-key="' + rec.key + '"]');
        if (existingCard) {
          renderInlineImageCardFromRecord(rec, existingCard);
          loader.el.remove();
        } else {
          renderInlineImageCardFromRecord(rec, loader.el);
        }
      } else {
        loader.el.remove();
      }
      addDiag('Scène', 'ok', 'Illustration sauvegardée (version ' + rec.items.length + ').');

      // Sequential background update (reuses bot's saved location when returning to the same place!)
      if (state.settings.autoBackgroundEnabled && (parsed.bg_prompt || parsed.bg_reuse) && getCurrentBotContext().isInChat) {
        if (mesKey) processedBgMesIds.add(mesKey);
        setPanelBusyPhase('Décor du bot…');
        try {
          const bgRes = await applyOrGenerateBotBackground({
            name: parsed.bg_name || parsed.bg_reuse || 'Décor',
            prompt: parsed.bg_prompt || '',
            reuseName: parsed.bg_reuse || '',
            forceNew: false,
          });
          if (bgRes.changed && globalThis.toastr) {
            globalThis.toastr.info(
              (bgRes.reused ? 'Décor réutilisé : ' : 'Décor mis à jour : ') + (bgRes.name || 'Nouveau lieu'),
              'Opus Pro'
            );
          }
        } catch (bgErr) {
          addDiag('Décor', 'err', bgErr?.message || String(bgErr));
        }
      }
      return { meta: built.meta, bgHandled: Boolean(parsed.bg_prompt || parsed.bg_reuse) };
    } catch (err) {
      loader.stop();
      addDiag('Scène', 'err', err?.message || String(err));
      const errBox = createInlineErrorCard(
        'Impossible de générer : ' + (err?.message || err) + ' (voir l’onglet Journal).',
        { msgEl: messageEl, mesKey, chatId: getCurrentChatId(), kind: 'scene', rawMesText: messageText }
      );
      if (loader.el.parentNode) loader.el.replaceWith(errBox);
      else if (targetHost) targetHost.appendChild(errBox);
      throw err;
    } finally {
      if (mesKey) inFlightMesIds.delete(mesKey);
    }
  }

  async function processInlineTagsInMessage(mesId) {
    if (!state.enabled) return false;
    const baseMesId = parseGalleryMesKey(mesId).baseId;
    const msgEl = document.querySelector('#chat .mes[mesid="' + baseMesId + '"]');
    if (!msgEl) return false;
    const imgs = Array.from(msgEl.querySelectorAll('img[data-iig-instruction]'));
    if (imgs.length === 0) return false;

    const mesKey = makeSwipeMesKey(baseMesId, getMessageSwipeId(baseMesId));
    if (inFlightMesIds.has(mesKey)) return true;

    // If we already have saved images for this message swipe, restore them instead of regenerating!
    const chatId = getCurrentChatId();
    const savedRec = await galleryGetRecord(chatId, mesKey);
    if (savedRec && Array.isArray(savedRec.items) && savedRec.items.length > 0) {
      clearMessageInlineErrors(msgEl);
      renderInlineImageCardFromRecord(savedRec, imgs[0]);
      for (let i = 1; i < imgs.length; i++) imgs[i].remove();
      return true;
    }

    // When dedicated Proxy is configured, DO NOT blindly trust raw inline JSON from the RP model!
    // Remove the raw [IMG:GEN] tag and run full 12-message deep analysis via the separate Proxy
    // so clothes, hair, undressing, manhwa BL FX, and background are ALWAYS accurate.
    const hasProxy = Boolean(state.proxyUrl && state.proxyKey && state.proxyModel);
    if (hasProxy) {
      const ctx = getCtx();
      const rawMesText = String(ctx?.chat?.[mesId]?.mes || msgEl.querySelector('.mes_text')?.textContent || '').trim();
      imgs.forEach(im => im.remove());
      if (rawMesText) {
        addDiag('Scène', 'info', 'Balise inline reroutée vers le proxy séparé (analyse 12 messages).');
        try {
          await illustrateTextMessage(rawMesText, msgEl, mesKey);
        } catch (e) {
          addDiag('Scène', 'err', e?.message || String(e));
        }
        return true;
      }
    }

    inFlightMesIds.add(mesKey);
    try {
      for (const img of imgs) {
        if (img.dataset.op4Done) continue;
        img.dataset.op4Done = '1';
        let instruction;
        try {
          instruction = JSON.parse(img.getAttribute('data-iig-instruction') || '{}');
        } catch (_) {
          continue;
        }
        const loader = createLoadingCard('Génération NovelAI…', 'Illustration demandée dans le message');
        img.replaceWith(loader.el);
        try {
          const built = buildNovelPayload(instruction);
          const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
          savePromptRecord(built.meta.id, built.meta);
          const rec = await galleryAddImage(chatId, mesKey, dataUrl, built.meta);
          loader.stop();
          clearMessageInlineErrors(msgEl);
          renderInlineImageCardFromRecord(rec, loader.el);
          addDiag('Scène', 'ok', 'Illustration inline sauvegardée.');
          if (state.settings.autoBackgroundEnabled && (instruction.bg_prompt || instruction.bg_reuse) && getCurrentBotContext().isInChat) {
            processedBgMesIds.add(mesKey);
            await applyOrGenerateBotBackground({
              name: instruction.bg_name || instruction.bg_reuse || 'Décor',
              prompt: instruction.bg_prompt || '',
              reuseName: instruction.bg_reuse || '',
              forceNew: false,
            }).catch(e => {
              addDiag('Décor', 'err', e?.message || String(e));
            });
          }
        } catch (e) {
          loader.stop();
          addDiag('Scène', 'err', e?.message || String(e));
          const rawText = String(getCtx()?.chat?.[mesId]?.mes || msgEl.querySelector('.mes_text')?.textContent || '').trim();
          const errBox = createInlineErrorCard('Erreur : ' + (e?.message || e), {
            msgEl,
            mesKey,
            chatId,
            kind: 'scene',
            rawMesText: rawText,
            onRetry: async (box) => {
              clearMessageInlineErrors(msgEl);
              if (box.isConnected) box.remove();
              const retryRaw = String(getCtx()?.chat?.[mesId]?.mes || msgEl.querySelector('.mes_text')?.textContent || rawText || '').trim();
              if (state.proxyUrl && state.proxyKey && state.proxyModel && retryRaw) {
                await illustrateTextMessage(retryRaw, msgEl, mesKey);
                removePendingInlineError(chatId, mesKey);
                return;
              }
              const retryLoader = createLoadingCard('Génération NovelAI…', 'Nouvel essai…');
              msgEl.querySelector('.mes_text')?.appendChild(retryLoader.el);
              try {
                const built = buildNovelPayload(instruction);
                const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
                savePromptRecord(built.meta.id, built.meta);
                const rec = await galleryAddImage(getCurrentChatId(), mesKey, dataUrl, built.meta);
                retryLoader.stop();
                renderInlineImageCardFromRecord(rec, retryLoader.el);
                addDiag('Scène', 'ok', 'Illustration inline sauvegardée.');
              } catch (retryErr) {
                retryLoader.stop();
                addDiag('Scène', 'err', retryErr?.message || String(retryErr));
                const nextErr = createInlineErrorCard('Erreur : ' + (retryErr?.message || retryErr), { msgEl, mesKey, chatId: getCurrentChatId(), kind: 'scene', rawMesText: retryRaw });
                if (retryLoader.el.parentNode) retryLoader.el.replaceWith(nextErr);
              }
            },
          });
          loader.el.replaceWith(errBox);
        }
      }
      return true;
    } finally {
      inFlightMesIds.delete(mesKey);
    }
  }

  // -------------------------------------------------------------------------
  // 8. INTERFACE PRINCIPALE EN FRANÇAIS (5 ONGLETS SIMPLES, MOBILE-FIRST)
  // -------------------------------------------------------------------------
  function mountUI() {
    const container = document.getElementById('extensions_settings');
    if (!container) return false;
    if (document.getElementById('op4_drawer_root')) {
      renderPanel();
      return true;
    }
    const wrapper = document.createElement('div');
    wrapper.id = 'op4_drawer_root';
    wrapper.className = 'inline-drawer op4-drawer';
    wrapper.innerHTML =
      '<div class="inline-drawer-toggle inline-drawer-header">' +
      '<b>Opus Pro</b>' +
      '<div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>' +
      '</div>' +
      '<div class="inline-drawer-content"><div id="op4_app" class="op4-app"></div></div>';
    container.prepend(wrapper);
    renderPanel();
    return true;
  }

  function renderPanel() {
    const root = document.getElementById('op4_app');
    if (!root) return;

    const s = state.settings;
    const activeChars = getActiveCharactersForCurrentBot();
    const userChar = activeChars.find(c => c.role === 'user');
    const botChar = getCurrentBotContext().isInChat ? activeChars.find(c => c.role === 'bot') : null;
    const orphanNpcs = getCurrentBotContext().isInChat ? state.characters.filter(c => c.role === 'npc' && !c.botKey) : [];
    const personas = listPersonas();
    const personaId = getCurrentPersonaId();
    const npcs = activeChars.filter(c => c.role === 'npc');
    const refLabel = s.referenceMode === 'multi_precise' ? 'Réf. images' : '0 Anlas';
    const errCount = diagLogs.filter(l => l.level === 'err').length;

    const renderCharCard = (ch) => {
      if (!ch) return '';
      const sub = ch.origin === 'known_anime_game'
        ? (ch.series || 'Œuvre connue') + ' · tag officiel'
        : ch.origin === 'live_action'
        ? 'Film / Série · visuel'
        : 'Personnage original';
      const initials = esc((ch.name || '?').slice(0, 2).toUpperCase());
      const activeBotFile = ch.role === 'bot' ? getActiveBotAvatarFile() : '';
      let safeAvatar = ch.role === 'user'
        ? (isBotCharAvatarUrl(ch.avatarUrl) ? '' : ch.avatarUrl)
        : ch.role === 'bot'
        ? (isUserAvatarUrl(ch.avatarUrl) ? '' : ch.avatarUrl)
        : ch.avatarUrl;
      if (ch.role === 'bot' && !safeAvatar && activeBotFile) {
        safeAvatar = appendAvatarCacheBust('/thumbnail?type=avatar&file=' + encodeURIComponent(activeBotFile), 'bot', activeBotFile);
      }
      const altAvatar = ch.role === 'bot' && safeAvatar ? getBotAvatarFallbackUrl(safeAvatar, activeBotFile) : '';
      const av = safeAvatar
        ? '<img src="' + esc(safeAvatar) + '"' + (altAvatar ? ' data-alt-src="' + esc(altAvatar) + '"' : '') + ' alt="" data-fallback="' + initials + '" />'
        : initials;
      const refCfg = getCharRefConfigSync(ch);
      const refCount = countCharRefImages(refCfg);
      const formsCount = Array.isArray(ch.forms) ? ch.forms.length : 0;
      const formBadge = formsCount > 0
        ? '<span class="op4-badge-form">' + formsCount + ' version' + (formsCount > 1 ? 's' : '') + '</span>'
        : '';
      const refBadge = (refCfg.enabled || ch.forms?.some(f => f.useRefImage)) && refCount > 0
        ? '<span class="op4-badge-ref">Réf. ' + refCount + '</span>'
        : '';
      return '<button type="button" class="op4-char-card" data-open-char="' + esc(ch.id) + '">' +
        '<div class="op4-char-left">' +
        '<div class="op4-avatar">' + av + '</div>' +
        '<div class="op4-char-meta"><div class="op4-char-name">' + esc(ch.name) + formBadge + refBadge + '</div><div class="op4-char-desc">' + esc(sub) + (ch.outfitTags ? ' · tenue' : '') + (ch.nsfwTags ? ' · nsfw' : '') + (ch.extraNegatives ? ' · négatif' : '') + '</div></div>' +
        '</div><span class="op4-chevron">›</span></button>';
    };

    const elapsedText = busyStartedAt ? ((Date.now() - busyStartedAt) / 1000).toFixed(1) + 's' : '0.0s';

    const curChatKey = getCurrentChatId();
    const curBotCtx = getCurrentBotContext();
    const legacyNpcs = (isFanficMode() && curBotCtx.isInChat)
      ? state.characters.filter(c => isLegacyUnassignedNpc(c, curBotCtx.botKey))
      : [];
    const libraryNpcs = curBotCtx.isInChat ? getLibraryNpcsForImport(curBotCtx, curChatKey) : [];
    const buildDiagReportText = () => {
      const lines = [
        '=== Rapport Opus Pro 4.17.20 ===',
        'État: ' + (state.enabled ? 'Actif' : 'Pause'),
        'Token NovelAI: ' + (state.novelToken ? 'Configuré' : 'MANQUANT'),
        'Proxy séparé: ' + (state.proxyUrl && state.proxyKey && state.proxyModel ? state.proxyModel + ' (' + state.proxyProtocol + ')' : 'INCOMPLET'),
        'Modèle NovelAI: ' + (s.model || '-'),
        'Mode réf.: ' + (s.referenceMode === 'multi_precise' ? 'Images (Precise Reference)' : 'Texte uniquement (0 Anlas)'),
        'Images sauvegardées: ' + galleryStats.images + ' (sur ' + galleryStats.messages + ' message(s))',
        'Auto-illustration: ' + (state.autoIllustrate ? 'Oui' : 'Non'),
        'Auto-décor: ' + (s.autoBackgroundEnabled ? 'Oui' : 'Non'),
        'Dans un bot: ' + (curBotCtx.isInChat ? curBotCtx.botName + ' (' + curBotCtx.botKey + ')' : 'Non (accueil / hors bot)'),
        'Chat ID: ' + curChatKey,
        'Décors de ce bot: ' + botSavedBgsCache.length + ' | Sans bot: ' + legacyOrphanBgsCache.length + ' | Total base: ' + totalBgInDbCount,
        'Persona: ' + (userChar?.name || 'absent') + ' | Versions: ' + (userChar?.forms?.length || 0) + ' | Avatar: ' + (userChar?.avatarUrl || 'MANQUANT'),
        'Bot: ' + (botChar?.name || 'absent') + ' | Versions: ' + (botChar?.forms?.length || 0) + ' | Avatar: ' + (botChar?.avatarUrl || 'MANQUANT'),
        'Persos actifs ici: ' + activeChars.length + ' (profils mémorisés: ' + Object.keys(state.savedProfiles || {}).length + ')',
        'Dernier décor: ' + (lastBgPreview?.name || 'aucun'),
        '',
        '=== Journal récent (' + diagLogs.length + ') ===',
        ...diagLogs.map(l => '[' + l.time + '] [' + l.level.toUpperCase() + '] ' + l.scope + ': ' + l.message),
      ];
      return lines.join('\n');
    };

    const galleryOwners = [...new Set(galleryItemsCache.map(galleryOwnerOf))].sort((a, b) => a.localeCompare(b));
    if (galleryOwner && !galleryOwners.includes(galleryOwner)) galleryOwner = '';
    const filteredGallery = galleryItemsCache.filter(it => {
      if (galleryOwner && galleryOwnerOf(it) !== galleryOwner) return false;
      if (galleryFilter === 'background') return it.meta?.kind === 'background';
      if (galleryFilter === 'avatar') return it.meta?.kind === 'avatar';
      if (galleryFilter === 'scene') return it.meta?.kind !== 'background' && it.meta?.kind !== 'avatar';
      return true;
    });

    root.innerHTML =
      '<div class="op4-head">' +
      '<div><div class="op4-brand-row"><span class="op4-brand">Opus Pro</span><span class="op4-ver">4.17.20</span></div><div class="op4-sub">' + esc(refLabel) + ' · ' + activeChars.length + ' fiche(s)</div></div>' +
      '<button type="button" id="op4_toggle_on" class="op4-toggle-btn ' + (state.enabled ? 'is-on' : '') + '">' + (state.enabled ? 'Actif' : 'Pause') + '</button>' +
      '</div>' +

      '<div class="op4-tabs">' +
      '<button type="button" class="op4-tab ' + (activeTab === 'gen' ? 'active' : '') + '" data-tab="gen">Scène</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'fanfic' ? 'active' : '') + '" data-tab="fanfic">Fanfic' + (isFanficMode() ? '<span class="op4-tab-dot-ok"></span>' : '') + '</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'gallery' ? 'active' : '') + '" data-tab="gallery">Images</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'chars' ? 'active' : '') + '" data-tab="chars">Persos</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'bg' ? 'active' : '') + '" data-tab="bg">Décor</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'style' ? 'active' : '') + '" data-tab="style">Style</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'proxy' ? 'active' : '') + '" data-tab="proxy">Proxy</button>' +
      '<button type="button" class="op4-tab ' + (activeTab === 'diag' ? 'active' : '') + '" data-tab="diag">Journal' + (errCount > 0 ? '<span class="op4-tab-dot"></span>' : '') + '</button>' +
      '</div>' +

      (isBusy ? (
        '<div class="op4-busy-strip">' +
        '<div class="op4-loader-label"><span class="op4-loader-dot"></span><span id="op4_busy_phase">' + esc(busyPhase || 'Génération en cours…') + '</span></div>' +
        '<span id="op4_busy_timer" class="op4-loader-timer">' + esc(elapsedText) + '</span>' +
        '</div>'
      ) : '') +

      (uiStatus ? '<div class="op4-status ' + esc(uiStatus.kind) + '">' + esc(uiStatus.text) + '</div>' : '') +

      (activeTab === 'gen' ? (
        '<div class="op4-section">' +
        '<button type="button" id="op4_btn_illustrate" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>' + (isBusy ? 'Création en cours…' : 'Illustrer le dernier message') + '</button>' +
        '<button type="button" id="op4_btn_quick_bg" class="op4-btn op4-btn-quiet op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>Changer ou créer le décor</button>' +
        '<div class="op4-hint">Touche une image dans le chat ou dans « Images » pour voir son prompt exact, la télécharger ou la supprimer.</div>' +
        '</div>' +
        '<div class="op4-section">' +
        '<div class="op4-section-title">Réglages essentiels</div>' +
        '<label class="op4-field"><span>Token NovelAI (API)</span><input id="op4_token" type="password" class="op4-input op4-mono" placeholder="pst-..." value="' + esc(state.novelToken) + '" /></label>' +
        '<label class="op4-field"><span>Mode de référence</span><select id="op4_ref_mode" class="op4-select">' +
        '<option value="tags_only" ' + (s.referenceMode !== 'multi_precise' ? 'selected' : '') + '>0 Anlas — Texte uniquement (sans images de réf.)</option>' +
        '<option value="multi_precise" ' + (s.referenceMode === 'multi_precise' ? 'selected' : '') + '>Images de référence (+5 Anlas / réf.)</option>' +
        '</select></label>' +
        '<label class="op4-check"><input type="checkbox" id="op4_auto_illus" ' + (state.autoIllustrate ? 'checked' : '') + ' /><span>Illustrer chaque nouvelle réponse</span></label>' +
        '<label class="op4-check"><input type="checkbox" id="op4_fanfic" ' + (isFanficMode() ? 'checked' : '') + (getCurrentBotContext().isInChat ? '' : ' disabled') + ' /><span>Mode fanfiction (pour ce bot)</span></label>' +
        '<div class="op4-hint">Ignore ta persona et le bot narrateur, et crée tout seul les fiches des personnages de l’histoire. Nécessite le Proxy.</div>' +
        (isFanficMode()
          ? '<label class="op4-field"><span>Images par réponse (une à la fois)</span><select id="op4_fanfic_count" class="op4-select">' +
            [1, 2, 3, 4, 5, 6].map(n => '<option value="' + n + '" ' + ((Number(s.fanficImageCount) || 1) === n ? 'selected' : '') + '>' + n + '</option>').join('') +
            '</select></label>'
          : '') +
        '<label class="op4-check"><input type="checkbox" id="op4_auto_npc" ' + (s.autoDetectNpc ? 'checked' : '') + ' /><span>Créer auto les fiches des nouveaux NPC</span></label>' +
        '<button type="button" id="op4_save_gen" class="op4-btn op4-btn-full">Enregistrer</button>' +
        '</div>'
      ) : '') +

      (activeTab === 'fanfic' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-head"><span class="op4-section-title">Studio Fanfiction</span>' + (curBotCtx.isInChat && isFanficMode() ? '<span class="op4-sub">' + esc(curBotCtx.botName) + '</span>' : '') + '</div>' +
        (!curBotCtx.isInChat
          ? '<div class="op4-status info">Ouvre d’abord le chat de ton bot narrateur pour activer le mode fanfiction et gérer le casting de cette histoire.</div>'
          : !isFanficMode()
          ? (
            '<label class="op4-check"><input type="checkbox" id="op4_ff_toggle" /><span>Activer le mode fanfiction pour ce bot</span></label>' +
            '<div class="op4-status info">Mode fanfiction désactivé : ce chat est en <b>RP normal</b>. Ton décor, ton bot et tes NPC se gèrent dans les onglets <b>Persos</b> et <b>Décor</b>.</div>'
          )
          : (
            '<div class="op4-ff-stats">' +
            '<div class="op4-ff-stat"><div class="op4-ff-stat-v">' + npcs.length + '</div><div class="op4-ff-stat-k">Persos</div></div>' +
            '<div class="op4-ff-stat"><div class="op4-ff-stat-v">' + npcs.filter(c => Boolean(c.avatarUrl)).length + '</div><div class="op4-ff-stat-k">Portraits</div></div>' +
            '<div class="op4-ff-stat"><div class="op4-ff-stat-v">' + botSavedBgsCache.length + '</div><div class="op4-ff-stat-k">Décors</div></div>' +
            '</div>' +
            '<label class="op4-check"><input type="checkbox" id="op4_ff_toggle" checked /><span>Activer le mode fanfiction pour ce bot</span></label>' +
            '<div class="op4-grid2">' +
            '<label class="op4-field"><span>Images / chapitre</span><select id="op4_ff_count" class="op4-select">' +
            [1, 2, 3, 4, 5, 6].map(n => '<option value="' + n + '" ' + ((Number(s.fanficImageCount) || 1) === n ? 'selected' : '') + '>' + n + ' image' + (n > 1 ? 's' : '') + '</option>').join('') +
            '</select></label>' +
            '<label class="op4-field"><span>Décor auto</span><select id="op4_ff_bg_mode" class="op4-select">' +
            '<option value="last" ' + (s.fanficBgMode !== 'manual' ? 'selected' : '') + '>Dernière scène</option>' +
            '<option value="manual" ' + (s.fanficBgMode === 'manual' ? 'selected' : '') + '>Manuel</option>' +
            '</select></label>' +
            '</div>' +
            '<label class="op4-check"><input type="checkbox" id="op4_ff_auto_sheets" ' + (s.fanficAutoCreateSheets !== false ? 'checked' : '') + ' /><span>Créer auto les fiches des nouveaux persos</span></label>' +
            '<div class="op4-hint">Avec « Dernière scène », le fond affiché dans SillyTavern suit toujours le lieu de fin du message (plus jamais coincé sur une scène du début).</div>' +
            '<button type="button" id="op4_ff_illustrate" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>' + (isBusy ? 'Création en cours…' : 'Illustrer le dernier chapitre') + '</button>'
          )) +
        '</div>' +
        (curBotCtx.isInChat && isFanficMode() ? (
          '<div class="op4-ff-story-row">' +
          '<div class="op4-ff-story-name"><span class="op4-ff-story-k">Histoire :</span>' + esc(shortChatLabel(curChatKey)) + '</div>' +
          '<button type="button" id="op4_ff_rename_chat" class="op4-btn op4-btn-sm op4-btn-quiet">Renommer</button>' +
          '</div>' +
          '<div class="op4-section">' +
          '<div class="op4-section-head"><span class="op4-section-title">Casting de ce chat (' + npcs.length + ')</span><button type="button" id="op4_ff_open_studio" class="op4-btn op4-btn-sm op4-btn-quiet">Studio photo</button></div>' +
          '<div class="op4-char-list">' +
          (npcs.length
            ? npcs.map(c =>
                '<div class="op4-ff-char-row">' +
                renderCharCard(c) +
                '<div class="op4-ff-actions">' +
                '<button type="button" class="op4-ff-photo-btn" data-ff-photo="' + esc(c.id) + '">' + (c.avatarUrl ? 'Changer' : 'Photo') + '</button>' +
                '<button type="button" class="op4-ff-detach-btn" data-ff-detach="' + esc(c.id) + '" title="Retirer de ce chat (reste dans les autres histoires)">×</button>' +
                '</div>' +
                '</div>'
              ).join('')
            : '<div class="op4-hint">Ce chat n’a encore aucun personnage. Les nouveaux se créeront ici tout seuls, ou pioche dans tes anciennes histoires ci-dessous.</div>') +
          '</div>' +
          '<div class="op4-grid2">' +
          '<button type="button" id="op4_ff_new_char" class="op4-btn op4-btn-primary">+ Nouveau perso</button>' +
          '<button type="button" id="op4_ff_new_photo" class="op4-btn op4-btn-soft">Perso + photo</button>' +
          '</div>' +
          '<button type="button" id="op4_ff_open_lib" class="op4-btn op4-btn-full">Choisir dans mes autres histoires (' + libraryNpcs.length + ')</button>' +
          (legacyNpcs.length
            ? '<div class="op4-ff-legacy-box">' +
              '<div class="op4-hint"><b>' + legacyNpcs.length + ' ancienne(s) fiche(s)</b> créée(s) avant le tri par chat. Elles sont intactes : ajoute celles qui appartiennent à cette histoire.</div>' +
              '<button type="button" id="op4_ff_attach_all_legacy" class="op4-btn op4-btn-sm op4-btn-soft op4-btn-full">Tout ajouter à ce chat</button>' +
              '<div class="op4-char-list">' + legacyNpcs.map(c =>
                '<div class="op4-ff-char-row">' + renderCharCard(c) +
                '<button type="button" class="op4-ff-photo-btn" data-attach-npc="' + esc(c.id) + '">+ Ici</button></div>'
              ).join('') + '</div>' +
              '</div>'
            : '') +
          (orphanNpcs.length && !legacyNpcs.length
            ? '<div class="op4-section-label">Fiches sans bot (' + orphanNpcs.length + ')</div>' +
              '<div class="op4-char-list">' + orphanNpcs.map(c =>
                '<div class="op4-ff-char-row">' + renderCharCard(c) +
                '<button type="button" class="op4-ff-photo-btn" data-attach-npc="' + esc(c.id) + '">Rattacher</button></div>'
              ).join('') + '</div>'
            : '') +
          '</div>' +
          '<div class="op4-section">' +
          '<div class="op4-section-title">Décor actuel de l’histoire</div>' +
          '<div class="op4-ff-bg-row">' +
          '<div class="op4-ff-bg-meta">' +
          '<div class="op4-ff-bg-name">' + esc(lastBgPreview?.botKey === curBotCtx.botKey && lastBgPreview?.name ? lastBgPreview.name : 'Aucun décor actif') + '</div>' +
          '<div class="op4-ff-bg-sub">' + botSavedBgsCache.length + ' décor(s) sauvegardé(s) · réutilisation 0 Anlas</div>' +
          '</div>' +
          '<button type="button" id="op4_ff_open_bg" class="op4-btn op4-btn-sm">Changer</button>' +
          '</div>' +
          '</div>'
        ) : '')
      ) : '') +

      (activeTab === 'gallery' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-head"><span class="op4-section-title">Images générées (' + galleryItemsCache.length + ')</span><button type="button" id="op4_gal_refresh" class="op4-btn op4-btn-sm op4-btn-quiet">Actualiser</button></div>' +
        '<div class="op4-gal-lite-box">' +
        '<div class="op4-gal-lite-row">' +
        '<label class="op4-check" style="margin:0;"><input id="op4_lightweight_images" type="checkbox" ' + (isLightweightImagesEnabled() ? 'checked' : '') + ' /><span>Images légères dans le chat (recommandé mobile)</span></label>' +
        '</div>' +
        '<div class="op4-gal-lite-hint">Affiche des aperçus légers dans le chat et la galerie pour éviter que Termux/Chrome ne saturent la RAM. L’image HD reste intacte quand tu zoomes ou télécharges.</div>' +
        '<button type="button" id="op4_gal_optimize" class="op4-btn op4-btn-sm op4-btn-soft op4-btn-full">Alléger les anciennes images</button>' +
        '</div>' +
        '<div class="op4-gal-filters">' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'all' ? 'active' : '') + '" data-gal-filter="all">Toutes</button>' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'scene' ? 'active' : '') + '" data-gal-filter="scene">Scènes</button>' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'avatar' ? 'active' : '') + '" data-gal-filter="avatar">Profils</button>' +
        '<button type="button" class="op4-gal-filter ' + (galleryFilter === 'background' ? 'active' : '') + '" data-gal-filter="background">Décors</button>' +
        '</div>' +
        '<select id="op4_gal_owner" class="op4-select"><option value="">Tous les personnages</option>' +
        galleryOwners.map(n => '<option value="' + esc(n) + '" ' + (n === galleryOwner ? 'selected' : '') + '>' + esc(n) + ' (' + galleryItemsCache.filter(it => galleryOwnerOf(it) === n).length + ')</option>').join('') +
        '</select>' +
        (filteredGallery.length
          ? '<div class="op4-gal-grid">' + filteredGallery.map((it, idx) =>
              '<button type="button" class="op4-gal-tile" data-gal-idx="' + idx + '">' +
              '<img src="' + esc(isLightweightImagesEnabled() && it.thumbUrl ? it.thumbUrl : it.dataUrl) + '" loading="lazy" decoding="async" alt="" />' +
              (it.meta?.kind === 'background'
                ? '<span class="op4-gal-badge">Décor' + (it.meta?.botName ? ' · ' + esc(it.meta.botName) : '') + '</span>'
                : it.meta?.kind === 'avatar'
                ? '<span class="op4-gal-badge">Profil' + (it.meta?.name ? ' · ' + esc(it.meta.name) : '') + '</span>'
                : (it.versionTotal > 1 ? '<span class="op4-gal-badge">v' + (it.versionIndex + 1) + '/' + it.versionTotal + '</span>' : '')) +
              '</button>'
            ).join('') + '</div>'
          : '<div class="op4-gal-empty">' + (galleryLoaded ? 'Aucune image sauvegardée dans cette catégorie.' : 'Chargement de ta galerie…') + '</div>') +
        '<div class="op4-hint">Toutes les images sont gardées sur ton téléphone même après fermeture de SillyTavern. Touche une image pour voir ses prompts, copier, télécharger ou supprimer.</div>' +
        '</div>'
      ) : '') +

      (activeTab === 'chars' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-head"><span class="op4-section-title">Personnages</span><button type="button" id="op4_sync_st" class="op4-btn op4-btn-sm op4-btn-quiet">Synchroniser</button></div>' +
        '<button type="button" id="op4_open_avatar_creator" class="op4-btn op4-btn-soft op4-btn-full">Créer une photo de profil (bot / persona)</button>' +
        '<div class="op4-hint">Ouvre une fiche pour adapter son prompt positif, ses vêtements par défaut ou son négatif.</div>' +
        '<div class="op4-section-label">Mon Persona</div>' +
        (personas.length > 1
          ? '<div class="op4-persona-nav">' +
            '<button type="button" class="op4-mini-btn" data-persona-step="-1" title="Persona précédente">‹</button>' +
            '<select id="op4_persona_select" class="op4-select">' +
            personas.map(p => '<option value="' + esc(p.id) + '" ' + (p.id === personaId ? 'selected' : '') + '>' + esc(personaLabel(p)) + '</option>').join('') +
            '</select>' +
            '<button type="button" class="op4-mini-btn" data-persona-step="1" title="Persona suivante">›</button>' +
            '</div>'
          : '') +
        '<div class="op4-char-list">' + renderCharCard(userChar) + '</div>' +
        '<div class="op4-section-label">Bot actif</div>' +
        '<div class="op4-char-list">' + (botChar ? renderCharCard(botChar) : '<div class="op4-hint">' + (isFanficMode() ? 'Mode fanfiction : le bot narrateur et ta persona ne sont pas dessinés.' : 'Ouvre un chat pour détecter le bot.') + '</div>') + '</div>' +
        '<div class="op4-section-label">Autres personnages (' + npcs.length + ')</div>' +
        '<div class="op4-char-list">' + (npcs.length ? npcs.map(renderCharCard).join('') : '<div class="op4-hint">Aucun NPC enregistré pour le moment.</div>') + '</div>' +
        '<button type="button" id="op4_add_npc" class="op4-btn op4-btn-primary op4-btn-full">+ Ajouter un personnage</button>' +
        (orphanNpcs.length
          ? '<div class="op4-section-label">Fiches sans bot (' + orphanNpcs.length + ')</div>' +
            '<div class="op4-hint">Elles ne sont plus utilisées automatiquement. Rattache celles qui appartiennent à ce bot.</div>' +
            '<div class="op4-char-list">' + orphanNpcs.map(c => renderCharCard(c) +
              '<button type="button" class="op4-mini-btn" data-attach-npc="' + esc(c.id) + '">Ajouter à ce bot</button>').join('') + '</div>'
          : '') +
        '</div>'
      ) : '') +

      (activeTab === 'bg' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">' + (curBotCtx.isInChat ? 'Décors uniques de ' + esc(curBotCtx.botName) : 'Décors isolés par bot') + '</div>' +
        (!curBotCtx.isInChat
          ? '<div class="op4-status info">Ouvre d’abord le chat d’un bot. Hors bot (accueil), aucun décor Opus Pro n’est appliqué pour ne pas écraser tes autres écrans.</div>'
          : (
            '<div class="op4-hint">Chaque décor généré ici appartient uniquement à <b>' + esc(curBotCtx.botName) + '</b> et est réutilisé automatiquement (0 Anlas) s’ils retournent au même endroit.</div>' +
            '<label class="op4-check"><input type="checkbox" id="op4_bg_auto" ' + (s.autoBackgroundEnabled ? 'checked' : '') + ' /><span>Mettre à jour auto sur changement de lieu ou météo</span></label>' +
            '<label class="op4-check"><input type="checkbox" id="op4_bg_same_artist" ' + (s.backgroundKeepMainArtist !== false ? 'checked' : '') + ' /><span>Garder le même artiste que les persos</span></label>' +
            (s.backgroundKeepMainArtist === false
              ? '<label class="op4-field"><span>Artiste dédié aux décors</span><textarea id="op4_bg_artist" class="op4-textarea op4-mono" placeholder="0.9::artist:autre_artiste::, masterpiece, no text">' + esc(s.backgroundArtistPrefix || '') + '</textarea></label>'
              : '') +
            '<button type="button" id="op4_bg_analyze_now" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>Analyser le dernier message & appliquer le décor</button>' +
            '<label class="op4-field"><span>Ou décrire un nouveau lieu manuellement</span><textarea id="op4_bg_prompt_now" class="op4-textarea op4-mono" placeholder="outdoors, rainy alleyway, wet asphalt, warm streetlights, night"></textarea></label>' +
            '<div class="op4-grid2">' +
            '<label class="op4-field"><span>Nom du lieu</span><input id="op4_bg_name_now" class="op4-input" placeholder="Ruelle pluie" /></label>' +
            '<label class="op4-field"><span>Format</span><select id="op4_bg_ratio" class="op4-select">' +
            ['16:9', '3:2', '4:3', '1:1'].map(r => '<option value="' + r + '" ' + (s.backgroundRatio === r ? 'selected' : '') + '>' + r + '</option>').join('') +
            '</select></label>' +
            '</div>' +
            '<label class="op4-field"><span>Suffixe décor</span><input id="op4_bg_suffix" class="op4-input op4-mono" value="' + esc(s.backgroundStyleSuffix || '') + '" /></label>' +
            '<label class="op4-field"><span>Négatif décor</span><input id="op4_bg_neg" class="op4-input op4-mono" value="' + esc(s.backgroundNegativeExtra || '') + '" /></label>' +
            '<div class="op4-grid2">' +
            '<button type="button" id="op4_bg_gen_now" class="op4-btn" ' + (isBusy ? 'disabled' : '') + '>Générer ce décor</button>' +
            '<button type="button" id="op4_bg_save_settings" class="op4-btn op4-btn-quiet">Sauvegarder</button>' +
            '</div>' +
            (lastBgPreview?.dataUrl && lastBgPreview?.botKey === curBotCtx.botKey
              ? '<div><div class="op4-section-label">Décor actif dans ce chat : ' + esc(lastBgPreview.name || 'Décor') + '</div><img src="' + lastBgPreview.dataUrl + '" class="op4-bg-thumb" id="op4_last_bg_img" style="cursor:zoom-in;margin-top:6px;" /><button type="button" id="op4_bg_clear_chat" class="op4-btn op4-btn-sm op4-btn-quiet op4-btn-full" style="margin-top:6px;">Retirer le décor de ce chat</button></div>'
              : '') +
            '</div>' +
            '<div class="op4-section">' +
            '<div class="op4-section-title">Décors enregistrés pour ' + esc(curBotCtx.botName) + ' (' + botSavedBgsCache.length + ')</div>' +
            (botSavedBgsCache.length
              ? '<div class="op4-char-list">' + botSavedBgsCache.map((bgItem, bgIdx) => {
                  const isAct = lastBgPreview?.id === bgItem.itemId;
                  return '<div class="op4-bg-row ' + (isAct ? 'is-active' : '') + '">' +
                    '<button type="button" class="op4-bg-row-main" data-reuse-bot-bg="' + bgIdx + '">' +
                    '<img src="' + esc(bgItem.dataUrl) + '" class="op4-bg-mini" alt="" />' +
                    '<div class="op4-char-meta"><div class="op4-char-name">' + esc(bgItem.meta?.name || 'Décor') + (isAct ? ' <span class="op4-badge-ref">Actif</span>' : '') + '</div><div class="op4-char-desc">' + esc(bgItem.meta?.cleanPrompt || bgItem.createdAt || '') + '</div></div>' +
                    '</button>' +
                    '<div class="op4-bg-row-actions">' +
                    '<button type="button" class="op4-mini-btn" title="Régénérer une nouvelle version" data-regen-bot-bg="' + bgIdx + '">↻</button>' +
                    '<button type="button" class="op4-mini-btn" title="Supprimer ce décor" data-del-bot-bg="' + bgIdx + '">×</button>' +
                    '</div></div>';
                }).join('') + '</div>'
              : '<div class="op4-hint">Aucun décor généré pour ce bot pour le moment.</div>') +
            '</div>' +
            (legacyOrphanBgsCache.length
              ? '<div class="op4-section">' +
                '<div class="op4-section-title">Anciens décors sans bot (' + legacyOrphanBgsCache.length + ')</div>' +
                '<div class="op4-hint">Créés avant la mise à jour par bot. Touche un décor pour l’associer uniquement à <b>' + esc(curBotCtx.botName) + '</b> et l’appliquer :</div>' +
                '<div class="op4-char-list">' + legacyOrphanBgsCache.map((orp, oIdx) =>
                  '<div class="op4-bg-row">' +
                  '<button type="button" class="op4-bg-row-main" data-claim-orphan-bg="' + oIdx + '">' +
                  '<img src="' + esc(orp.dataUrl) + '" class="op4-bg-mini" alt="" />' +
                  '<div class="op4-char-meta"><div class="op4-char-name">' + esc(orp.meta?.name || 'Ancien décor') + '</div><div class="op4-char-desc">Associer à ' + esc(curBotCtx.botName) + '</div></div>' +
                  '</button>' +
                  '</div>'
                ).join('') + '</div></div>'
              : '') +
            '<div class="op4-section">' +
            '<div class="op4-section-title">Idées rapides (nouveau décor)</div>' +
            '<div class="op4-char-list">' +
            state.backgrounds.map(bg =>
              '<button type="button" class="op4-char-card" data-use-bg="' + esc(bg.id) + '">' +
              '<div class="op4-char-meta"><div class="op4-char-name">' + esc(bg.name) + '</div><div class="op4-char-desc">' + esc(bg.keywords || bg.prompt) + '</div></div>' +
              '<span class="op4-chevron">+</span></button>'
            ).join('') +
            '</div>'
          )) +
        '</div>'
      ) : '') +

      (activeTab === 'style' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">Style & NovelAI Opus</div>' +
        '<label class="op4-field"><span>Modèle</span><select id="op4_model" class="op4-select">' +
        ['nai-diffusion-4-5-full', 'nai-diffusion-4-5-curated', 'nai-diffusion-5-full', 'nai-diffusion-5-curated']
          .map(m => '<option value="' + m + '" ' + (s.model === m ? 'selected' : '') + '>' + m + '</option>').join('') +
        '</select></label>' +
        '<label class="op4-field"><span>Préfixe positif (artiste verrouillé)</span><textarea id="op4_pos" class="op4-textarea op4-mono">' + esc(s.positivePrefix) + '</textarea></label>' +
        '<label class="op4-field"><span>Prompt négatif global</span><textarea id="op4_neg" class="op4-textarea op4-mono">' + esc(s.negativePrompt) + '</textarea></label>' +
        '<div class="op4-grid2">' +
        '<label class="op4-field"><span>Steps</span><input id="op4_steps" type="number" class="op4-input op4-mono" value="' + esc(s.steps) + '" /></label>' +
        '<label class="op4-field"><span>Guidance</span><input id="op4_cfg" type="number" step="0.5" class="op4-input op4-mono" value="' + esc(s.promptGuidance) + '" /></label>' +
        '<label class="op4-field"><span>Rescale</span><input id="op4_rescale" type="number" step="0.05" class="op4-input op4-mono" value="' + esc(s.guidanceRescale) + '" /></label>' +
        '<label class="op4-field"><span>UC preset</span><input id="op4_uc" type="number" min="0" max="3" class="op4-input op4-mono" value="' + esc(s.ucPreset) + '" /></label>' +
        '</div>' +
        '<label class="op4-field"><span>Format d’image</span><select id="op4_ratio" class="op4-select">' +
        '<option value="auto" ' + (!s.defaultRatio || s.defaultRatio === 'auto' ? 'selected' : '') + '>Auto (le modèle choisit selon la scène)</option>' +
        Object.keys(NOVEL_SIZES).map(r => '<option value="' + r + '" ' + (s.defaultRatio === r ? 'selected' : '') + '>Toujours ' + r + '</option>').join('') +
        '</select></label>' +
        '<label class="op4-check"><input type="checkbox" id="op4_lock_style" ' + (s.lockStyleIgnoreLlm ? 'checked' : '') + ' /><span>Ignorer le style inventé par le modèle de prompt</span></label>' +
        '<button type="button" id="op4_save_style" class="op4-btn op4-btn-primary op4-btn-full">Sauvegarder le style</button>' +
        '</div>'
      ) : '') +

      (activeTab === 'proxy' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">Proxy séparé de ton RP</div>' +
        '<div class="op4-hint">Utilisé uniquement pour écrire les prompts images, analyser les tenues/coiffures et détecter les décors. Ton modèle de RP n’est jamais appelé.</div>' +
        '<label class="op4-field"><span>Protocole</span><select id="op4_proto" class="op4-select">' +
        '<option value="auto" ' + (state.proxyProtocol === 'auto' ? 'selected' : '') + '>Auto (OpenAI puis Gemini — conseillé)</option>' +
        '<option value="openai" ' + (state.proxyProtocol === 'openai' ? 'selected' : '') + '>OpenAI-compatible direct (DeepSeek, OpenRouter)</option>' +
        '<option value="gemini" ' + (state.proxyProtocol === 'gemini' ? 'selected' : '') + '>Gemini natif uniquement</option>' +
        '</select></label>' +
        '<label class="op4-field"><span>URL du proxy</span><input id="op4_proxy_url" class="op4-input op4-mono" placeholder="https://mon-proxy.com/v1" value="' + esc(state.proxyUrl) + '" /></label>' +
        '<label class="op4-field"><span>Clé API</span><input id="op4_proxy_key" type="password" class="op4-input op4-mono" placeholder="sk-..." value="' + esc(state.proxyKey) + '" /></label>' +
        '<label class="op4-field"><span>Modèle</span><input id="op4_proxy_model" class="op4-input op4-mono" placeholder="deepseek-chat / deepseek-v4.1-flash" value="' + esc(state.proxyModel) + '" /></label>' +
        '<button type="button" id="op4_test_proxy" class="op4-btn op4-btn-primary op4-btn-full" ' + (isBusy ? 'disabled' : '') + '>Enregistrer & tester</button>' +
        '</div>' +
        '<div class="op4-section">' +
        '<div class="op4-rules-head">' +
        '<div class="op4-section-title" style="margin:0;">Prompt du modèle (instructions)</div>' +
        '<span class="op4-badge-ref ' + (isCustomPromptRulesModified() ? 'is-edited' : '') + '">' + (isCustomPromptRulesModified() ? 'Modifié' : 'Par défaut') + '</span>' +
        '</div>' +
        '<div class="op4-hint">Ce texte guide le modèle pour rédiger les prompts NovelAI (cadrage, expressions, tenues, objets hors champ, SFW/NSFW). Tu peux le lire, le modifier et revenir à une ancienne version à tout moment.</div>' +
        '<div class="op4-rules-preview op4-mono">' + esc(String(s.customPromptRules || '').slice(0, 260)) + (String(s.customPromptRules || '').length > 260 ? '…' : '') + '</div>' +
        '<div class="op4-grid2">' +
        '<button type="button" id="op4_edit_rules" class="op4-btn op4-btn-primary">Voir / modifier le prompt</button>' +
        '<button type="button" id="op4_revert_rules" class="op4-btn" ' + (!s.previousPromptRules ? 'disabled' : '') + '>↩ Ancienne version</button>' +
        '</div>' +
        '</div>'
      ) : '') +

      (activeTab === 'diag' ? (
        '<div class="op4-section">' +
        '<div class="op4-section-title">Diagnostic</div>' +
        '<div class="op4-hint">Si quelque chose ne marche pas, copie ce rapport et colle-le tel quel pour que je puisse voir exactement ce qui bloque. (Aucune clé API n’est incluse.)</div>' +
        '<div class="op4-diag-grid">' +
        '<div class="op4-diag-item"><div class="op4-diag-k">NovelAI</div><div class="op4-diag-v ' + (state.novelToken ? 'ok' : 'err') + '">' + (state.novelToken ? 'Token prêt' : 'Manquant') + '</div></div>' +
        '<div class="op4-diag-item"><div class="op4-diag-k">Proxy séparé</div><div class="op4-diag-v ' + (state.proxyUrl && state.proxyKey && state.proxyModel ? 'ok' : 'err') + '">' + (state.proxyUrl && state.proxyKey && state.proxyModel ? esc(state.proxyModel) : 'Incomplet') + '</div></div>' +
        '<div class="op4-diag-item"><div class="op4-diag-k">Avatar Persona</div><div class="op4-diag-v ' + (userChar?.avatarUrl ? 'ok' : 'err') + '">' + (userChar?.avatarUrl ? 'Détecté' : 'Non trouvé') + '</div></div>' +
        '<div class="op4-diag-item"><div class="op4-diag-k">Avatar Bot</div><div class="op4-diag-v ' + (botChar?.avatarUrl ? 'ok' : 'err') + '">' + (botChar?.avatarUrl ? 'Détecté' : 'Non trouvé') + '</div></div>' +
        '<div class="op4-diag-item" style="grid-column:span 2;"><div class="op4-diag-k">Images sauvegardées (IndexedDB)</div><div class="op4-diag-v ok">' + galleryStats.images + ' image(s) sur ' + galleryStats.messages + ' message(s)</div></div>' +
        '</div>' +
        '<div class="op4-grid2">' +
        '<button type="button" id="op4_diag_restore" class="op4-btn">Recharger les images</button>' +
        '<button type="button" id="op4_diag_copy" class="op4-btn op4-btn-primary">Copier le rapport</button>' +
        '</div>' +
        '<div class="op4-grid2">' +
        '<button type="button" id="op4_diag_clear" class="op4-btn op4-btn-quiet">Vider le journal</button>' +
        '<button type="button" id="op4_gallery_clear" class="op4-btn op4-btn-quiet">Suppr. galerie</button>' +
        '</div>' +
        '<div class="op4-log-list">' +
        (diagLogs.length
          ? diagLogs.map(l =>
            '<div class="op4-log-row">' +
            '<div class="op4-log-meta"><span class="op4-log-tag ' + esc(l.level) + '">' + esc(l.scope) + '</span><span>' + esc(l.time) + '</span></div>' +
            '<div>' + esc(l.message) + '</div></div>'
          ).join('')
          : '<div class="op4-log-row" style="color:#756c62;">Aucune activité enregistrée pour le moment.</div>') +
        '</div>' +
        '</div>'
      ) : '');

    // Graceful fallback if an avatar image fails to load (try alternate ST endpoint once before initials)
    root.querySelectorAll('.op4-avatar img').forEach(img => {
      img.onerror = () => {
        const alt = img.getAttribute('data-alt-src') || '';
        if (alt && img.getAttribute('src') !== alt) {
          img.removeAttribute('data-alt-src');
          img.setAttribute('src', alt);
          return;
        }
        const fb = img.getAttribute('data-fallback') || '?';
        const parent = img.parentNode;
        if (parent) parent.textContent = fb;
      };
    });

    // Store helper on root click
    root.querySelector('#op4_diag_copy')?.addEventListener('click', async () => {
      const text = buildDiagReportText();
      try {
        await navigator.clipboard.writeText(text);
        setStatus('ok', 'Rapport copié ! Tu peux me le coller directement.');
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (__) {}
        ta.remove();
        setStatus('ok', 'Rapport copié !');
      }
    });
    root.querySelector('#op4_diag_restore')?.addEventListener('click', async () => {
      const n = await restoreImagesForVisibleChat();
      const bgOk = await restoreChatBackground();
      await refreshGalleryStats();
      if (n > 0 && bgOk) setStatus('ok', n + ' image(s) et le décor du chat restaurés !');
      else if (n > 0) setStatus('ok', n + ' image(s) restaurée(s) dans ce chat.');
      else if (bgOk) setStatus('ok', 'Décor du chat restauré !');
      else setStatus('info', 'Aucune image ni décor manquant à restaurer ici.');
    });
    let wipeArmed = false;
    let wipeTimer = null;
    root.querySelector('#op4_gallery_clear')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      if (!wipeArmed) {
        wipeArmed = true;
        btn.classList.add('op4-btn-del-confirm');
        btn.textContent = 'Confirmer tout ?';
        wipeTimer = setTimeout(() => {
          wipeArmed = false;
          btn.classList.remove('op4-btn-del-confirm');
          btn.textContent = 'Suppr. galerie';
        }, 3500);
        return;
      }
      clearTimeout(wipeTimer);
      wipeArmed = false;
      await galleryClearAll();
      document.querySelectorAll('#chat .op4-inline-wrap').forEach(el => el.remove());
      setStatus('info', 'Galerie locale vidée.');
    });
    root.querySelector('#op4_diag_clear')?.addEventListener('click', () => {
      diagLogs = [];
      try { localStorage.removeItem(DIAG_KEY); } catch (_) {}
      renderPanel();
    });

    // Event bindings
    root.querySelector('#op4_toggle_on').onclick = () => {
      state.enabled = !state.enabled;
      saveState();
      renderPanel();
    };
    root.querySelectorAll('[data-tab]').forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.getAttribute('data-tab');
        uiStatus = null;
        if (activeTab === 'chars') {
          if (!stPersonas) {
            loadPersonasModule().then(() => { syncBotAndPersona(); renderPanel(); });
          } else {
            syncBotAndPersona();
          }
          loadAllCharRefsToCache().then(() => renderPanel());
        }
        if (activeTab === 'diag') refreshGalleryStats().then(() => renderPanel());
        if (activeTab === 'gallery') galleryGetAllImages().then(() => renderPanel());
        if (activeTab === 'bg') restoreChatBackground().catch(() => {});
        renderPanel();
      };
    });

    // Images générées tab bindings
    root.querySelector('#op4_gal_refresh')?.addEventListener('click', async () => {
      await galleryGetAllImages();
      renderPanel();
    });
    root.querySelector('#op4_lightweight_images')?.addEventListener('change', (ev) => {
      state.settings.lightweightImages = Boolean(ev.target.checked);
      saveState();
      // Recharge les cartes visibles dans le chat avec le nouveau mode d'affichage.
      document.querySelectorAll('#chat .op4-inline-wrap').forEach(el => {
        const api = el._op4CardApi;
        if (api?.applyRecord && api?.getRecord) api.applyRecord(api.getRecord());
      });
      renderPanel();
      if (globalThis.toastr) {
        globalThis.toastr.info(
          state.settings.lightweightImages
            ? 'Images légères activées dans le chat (HD conservée au zoom).'
            : 'Affichage HD direct réactivé dans le chat.',
          'Opus Pro'
        );
      }
    });
    root.querySelector('#op4_gal_optimize')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Allègement en cours…';
      try {
        const res = await optimizeAllStoredImages(({ done, total }) => {
          btn.textContent = 'Allègement… ' + done + ' / ' + total;
        });
        await galleryGetAllImages();
        document.querySelectorAll('#chat .op4-inline-wrap').forEach(el => el.remove());
        await restoreImagesForVisibleChat().catch(() => {});
        const savedMb = (res.savedBytes / (1024 * 1024)).toFixed(1);
        const msg = res.generated > 0
          ? res.generated + ' image(s) allégée(s) (~' + savedMb + ' Mo libérés à l’affichage).'
          : 'Toutes tes images sont déjà allégées !';
        addDiag('Galerie', 'ok', msg);
        if (globalThis.toastr) globalThis.toastr.success(msg, 'Opus Pro');
      } catch (e) {
        if (globalThis.toastr) globalThis.toastr.error(e?.message || 'Erreur lors de l’allègement.', 'Opus Pro');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Alléger les anciennes images';
        renderPanel();
      }
    });
    root.querySelectorAll('[data-gal-filter]').forEach(btn => {
      btn.onclick = () => {
        galleryFilter = btn.getAttribute('data-gal-filter') || 'all';
        renderPanel();
      };
    });
    root.querySelector('#op4_gal_owner')?.addEventListener('change', e => {
      galleryOwner = e.target.value;
      renderPanel();
    });
    root.querySelectorAll('[data-gal-idx]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-gal-idx'));
        if (!filteredGallery[idx]) return;
        openGalleryImageDetail(filteredGallery, idx, () => renderPanel());
      };
    });

    // Générer tab
    root.querySelector('#op4_save_gen')?.addEventListener('click', () => {
      state.novelToken = root.querySelector('#op4_token').value.trim();
      state.settings.referenceMode = root.querySelector('#op4_ref_mode').value;
      state.autoIllustrate = root.querySelector('#op4_auto_illus').checked;
      state.settings.autoDetectNpc = root.querySelector('#op4_auto_npc').checked;
      saveState();
      setStatus('ok', 'Réglages sauvegardés.');
    });

    root.querySelector('#op4_btn_illustrate')?.addEventListener('click', async () => {
      const tok = root.querySelector('#op4_token')?.value?.trim();
      if (tok) { state.novelToken = tok; saveState(); }
      const ctx = getCtx();
      const chatArr = Array.isArray(ctx?.chat) ? ctx.chat : [];
      let lastIdx = -1;
      for (let i = chatArr.length - 1; i >= 0; i--) {
        if (!chatArr[i]?.is_system && !chatArr[i]?.is_user && chatArr[i]?.mes) {
          lastIdx = i;
          break;
        }
      }
      if (lastIdx < 0) {
        setStatus('err', 'Aucun message du bot trouvé dans ce chat.');
        return;
      }
      const lastMsg = chatArr[lastIdx];
      const msgEl = document.querySelector('#chat .mes[mesid="' + lastIdx + '"]');
      const lastKey = makeSwipeMesKey(String(lastIdx), getMessageSwipeId(lastIdx));
      processedBgMesIds.delete(lastKey);
      startPanelBusy('Analyse de la scène…');
      uiStatus = null;
      try {
        const res = await illustrateTextMessage(lastMsg.mes, msgEl, lastKey);
        if (!res?.bgHandled && state.settings.autoBackgroundEnabled && getCurrentBotContext().isInChat) {
          processedBgMesIds.add(lastKey);
          await analyzeAndMaybeUpdateBackground(lastMsg.mes, false).catch(bgErr => addDiag('Décor', 'err', bgErr?.message || String(bgErr)));
        }
        setStatus('ok', 'Illustration sauvegardée et ajoutée dans le chat !');
      } catch (e) {
        addDiag('Scène', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });

    root.querySelector('#op4_btn_quick_bg')?.addEventListener('click', () => {
      activeTab = 'bg';
      uiStatus = { kind: 'info', text: 'Choisis un lieu ou lance l’analyse du dernier message.' };
      renderPanel();
    });

    // Persos tab
    root.querySelector('#op4_sync_st')?.addEventListener('click', () => {
      const res = syncBotAndPersona(true);
      const u = state.characters.find(c => c.role === 'user');
      const b = state.characters.find(c => c.role === 'bot');
      addDiag('Avatar', u?.avatarUrl ? 'ok' : 'info', 'Persona ' + (u?.name || '?') + ' — avatar: ' + (u?.avatarUrl || 'non trouvé'));
      addDiag('Avatar', b?.avatarUrl ? 'ok' : 'info', 'Bot ' + (b?.name || '?') + ' — avatar: ' + (b?.avatarUrl || 'non trouvé'));
      setStatus('ok', 'Synchronisé : ' + (res.personaName || 'Persona') + ' & ' + (res.botName || 'aucun bot actif') + '.');
    });
    root.querySelector('#op4_fanfic')?.addEventListener('change', (ev) => {
      const bot = getCurrentBotContext();
      if (!bot.isInChat) return;
      state.fanficBots = state.fanficBots || {};
      if (ev.target.checked) state.fanficBots[bot.botKey] = true;
      else delete state.fanficBots[bot.botKey];
      saveState();
      renderPanel();
    });
    root.querySelector('#op4_fanfic_count')?.addEventListener('change', (ev) => {
      state.settings.fanficImageCount = Number(ev.target.value) || 1;
      saveState();
    });
    root.querySelector('#op4_persona_select')?.addEventListener('change', (ev) => switchPersona(ev.target.value));
    root.querySelectorAll('[data-persona-step]').forEach(btn => {
      btn.onclick = () => {
        const all = listPersonas();
        const at = all.findIndex(p => p.id === getCurrentPersonaId());
        const next = all[(at + Number(btn.getAttribute('data-persona-step')) + all.length) % all.length];
        if (next) switchPersona(next.id);
      };
    });
    root.querySelectorAll('[data-attach-npc]').forEach(btn => {
      btn.onclick = () => {
        const nid = btn.getAttribute('data-attach-npc');
        if (!nid) return;
        attachNpcToChat(nid, getCurrentChatId());
        renderPanel();
        if (globalThis.toastr) globalThis.toastr.success('Personnage ajouté à ce chat !', 'Opus Pro');
      };
    });
    root.querySelector('#op4_ff_rename_chat')?.addEventListener('click', () => {
      const cid = getCurrentChatId();
      if (!cid) return;
      document.querySelector('.op4-modal[data-op4-role="rename-chat"]')?.remove();
      const wasExtOpen = isExtensionsDrawerOpen();
      const modal = document.createElement('div');
      modal.className = 'op4-modal';
      modal.dataset.op4Role = 'rename-chat';
      const closeModal = () => removeModalSafely(modal, wasExtOpen);
      const curLabel = state.chatLabels?.[cid] || '';
      modal.innerHTML =
        '<div class="op4-modal-sheet">' +
        '<div class="op4-modal-head"><div><h3>Nom de cette histoire</h3><div class="op4-sub">Visible dans la bibliothèque de persos</div></div><button type="button" class="op4-close-btn" data-close>×</button></div>' +
        '<div class="op4-modal-body">' +
        '<label class="op4-field"><span>Nom court (optionnel)</span><input id="op4_rc_input" class="op4-input" placeholder="ex: AU Hôpital, Campus saison 2…" value="' + esc(curLabel) + '" /></label>' +
        '</div>' +
        '<div class="op4-modal-foot">' +
        '<button type="button" class="op4-btn" data-close>Annuler</button>' +
        '<button type="button" class="op4-btn op4-btn-primary" id="op4_rc_save">Enregistrer</button>' +
        '</div></div>';
      modal.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
      modal.querySelector('#op4_rc_save').onclick = () => {
        const val = String(modal.querySelector('#op4_rc_input')?.value || '').trim();
        state.chatLabels = (state.chatLabels && typeof state.chatLabels === 'object') ? state.chatLabels : {};
        if (val) state.chatLabels[cid] = val;
        else delete state.chatLabels[cid];
        saveState();
        closeModal();
        renderPanel();
      };
      modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
      isolateModalEvents(modal);
      document.body.appendChild(modal);
    });
    root.querySelector('#op4_ff_open_lib')?.addEventListener('click', () => openFanficLibraryModal());
    root.querySelector('#op4_ff_attach_all_legacy')?.addEventListener('click', () => {
      const cid = getCurrentChatId();
      const bot = getCurrentBotContext();
      let count = 0;
      state.characters.forEach(c => {
        if (isLegacyUnassignedNpc(c, bot.botKey)) {
          if (attachNpcToChat(c.id, cid)) count++;
        }
      });
      renderPanel();
      if (count && globalThis.toastr) {
        globalThis.toastr.success(count + ' personnage(s) ajouté(s) à ce chat !', 'Opus Pro');
      }
    });
    root.querySelectorAll('[data-ff-detach]').forEach(btn => {
      btn.onclick = () => {
        const nid = btn.getAttribute('data-ff-detach');
        const ch = state.characters.find(c => c && c.role === 'npc' && c.id === nid);
        if (!ch) return;
        detachNpcFromChat(nid, getCurrentChatId());
        renderPanel();
        if (globalThis.toastr) {
          globalThis.toastr.info((ch.name || 'Personnage') + ' retiré de ce chat (conservé dans la bibliothèque).', 'Opus Pro');
        }
      };
    });
    root.querySelector('#op4_ff_toggle')?.addEventListener('change', (ev) => {
      const bot = getCurrentBotContext();
      if (!bot.isInChat) return;
      state.fanficBots = state.fanficBots || {};
      if (ev.target.checked) state.fanficBots[bot.botKey] = true;
      else delete state.fanficBots[bot.botKey];
      saveState();
      renderPanel();
    });
    root.querySelector('#op4_ff_count')?.addEventListener('change', (ev) => {
      state.settings.fanficImageCount = Number(ev.target.value) || 1;
      saveState();
    });
    root.querySelector('#op4_ff_bg_mode')?.addEventListener('change', (ev) => {
      state.settings.fanficBgMode = ev.target.value === 'manual' ? 'manual' : 'last';
      saveState();
      setStatus('ok', state.settings.fanficBgMode === 'manual'
        ? 'Décors fanfiction en mode manuel.'
        : 'Le décor suivra automatiquement la dernière scène du message.');
    });
    root.querySelector('#op4_ff_auto_sheets')?.addEventListener('change', (ev) => {
      state.settings.fanficAutoCreateSheets = ev.target.checked;
      saveState();
    });
    root.querySelector('#op4_ff_illustrate')?.addEventListener('click', () => {
      const btn = root.querySelector('#op4_btn_illustrate');
      if (btn) { btn.click(); return; }
      const ctx = getCtx();
      const lastIdx = Array.isArray(ctx?.chat) ? ctx.chat.length - 1 : -1;
      const lastMsg = Array.isArray(ctx?.chat) ? [...ctx.chat].reverse().find(m => !m.is_system && !m.is_user) : null;
      if (!lastMsg?.mes) { setStatus('err', 'Aucun message du bot trouvé dans ce chat.'); return; }
      const targetEl = document.querySelector('#chat .mes[is_user="false"]:last-child') || document.querySelector('#chat .mes:last-child');
      const rawMesId = targetEl?.getAttribute('mesid') || (lastIdx >= 0 ? String(lastIdx) : '');
      const mesKey = rawMesId ? makeSwipeMesKey(rawMesId, getMessageSwipeId(rawMesId)) : '';
      startPanelBusy('Analyse du chapitre…');
      illustrateTextMessage(lastMsg.mes, targetEl, mesKey)
        .catch(e => { addDiag('Scène', 'err', e?.message || String(e)); setStatus('err', e?.message || String(e)); })
        .finally(() => stopPanelBusy());
    });
    root.querySelector('#op4_ff_open_studio')?.addEventListener('click', () => {
      openAvatarCreator({ targetType: 'npc', mode: npcs.length ? 'existing' : 'new' });
    });
    root.querySelector('#op4_ff_new_char')?.addEventListener('click', () => openCharacterEditor(null));
    root.querySelector('#op4_ff_new_photo')?.addEventListener('click', () => {
      openAvatarCreator({ targetType: 'npc', mode: 'new' });
    });
    root.querySelector('#op4_ff_open_bg')?.addEventListener('click', () => {
      activeTab = 'bg';
      renderPanel();
    });
    root.querySelectorAll('[data-ff-photo]').forEach(btn => {
      btn.onclick = () => {
        const nid = btn.getAttribute('data-ff-photo');
        const ch = state.characters.find(c => c && c.role === 'npc' && c.id === nid);
        const fromSheet = buildPromptFromSheet(ch);
        openAvatarCreator({
          targetType: 'npc',
          mode: 'existing',
          npcId: nid,
          positive: fromSheet.positive,
          negative: fromSheet.negative,
        });
      };
    });
    root.querySelector('#op4_open_avatar_creator')?.addEventListener('click', () => {
      openAvatarCreator({
        targetType: isFanficMode() ? 'npc' : 'persona',
        mode: isFanficMode() && !npcs.length ? 'new' : 'existing',
      });
    });
    root.querySelector('#op4_add_npc')?.addEventListener('click', () => openCharacterEditor(null));
    root.querySelectorAll('[data-open-char]').forEach(btn => {
      btn.onclick = () => openCharacterEditor(btn.getAttribute('data-open-char'));
    });

    // Décor tab
    root.querySelector('#op4_bg_same_artist')?.addEventListener('change', (ev) => {
      state.settings.backgroundKeepMainArtist = ev.target.checked;
      saveState();
      renderPanel();
    });
    root.querySelector('#op4_bg_save_settings')?.addEventListener('click', () => {
      state.settings.autoBackgroundEnabled = root.querySelector('#op4_bg_auto').checked;
      state.settings.backgroundKeepMainArtist = root.querySelector('#op4_bg_same_artist').checked;
      const artistEl = root.querySelector('#op4_bg_artist');
      if (artistEl) state.settings.backgroundArtistPrefix = artistEl.value.trim();
      state.settings.backgroundRatio = root.querySelector('#op4_bg_ratio').value;
      state.settings.backgroundStyleSuffix = root.querySelector('#op4_bg_suffix').value.trim();
      state.settings.backgroundNegativeExtra = root.querySelector('#op4_bg_neg').value.trim();
      saveState();
      setStatus('ok', 'Réglages décor enregistrés.');
    });
    root.querySelector('#op4_bg_analyze_now')?.addEventListener('click', async () => {
      const ctx = getCtx();
      const lastMsg = Array.isArray(ctx?.chat) ? [...ctx.chat].reverse().find(m => !m.is_system && !m.is_user) : null;
      if (!lastMsg?.mes) {
        setStatus('err', 'Aucun message du bot trouvé dans ce chat.');
        return;
      }
      startPanelBusy('Analyse du décor…');
      uiStatus = null;
      try {
        const res = await analyzeAndMaybeUpdateBackground(lastMsg.mes, true);
        if (res.changed) {
          setStatus('ok', (res.reused ? 'Décor réutilisé (0 Anlas) : ' : 'Décor créé : ') + (res.name || 'Nouveau lieu'));
        } else {
          setStatus('info', 'Aucun changement de décor détecté (' + res.reason + ').');
        }
      } catch (e) {
        addDiag('Décor', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });
    root.querySelector('#op4_bg_gen_now')?.addEventListener('click', async () => {
      state.settings.backgroundKeepMainArtist = root.querySelector('#op4_bg_same_artist').checked;
      const artistEl = root.querySelector('#op4_bg_artist');
      if (artistEl) state.settings.backgroundArtistPrefix = artistEl.value.trim();
      state.settings.backgroundRatio = root.querySelector('#op4_bg_ratio').value;
      state.settings.backgroundStyleSuffix = root.querySelector('#op4_bg_suffix').value.trim();
      state.settings.backgroundNegativeExtra = root.querySelector('#op4_bg_neg').value.trim();
      saveState();

      const p = root.querySelector('#op4_bg_prompt_now').value.trim();
      const n = root.querySelector('#op4_bg_name_now').value.trim() || 'Décor personnalisé';
      startPanelBusy('Création du décor…');
      uiStatus = null;
      try {
        const res = await generateBackground({ name: n, prompt: p, saveToPresets: false });
        setStatus('ok', 'Décor unique créé pour ce bot !' + (res.uploaded ? ' (sauvegardé)' : ''));
      } catch (e) {
        addDiag('Décor', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });
    root.querySelector('#op4_last_bg_img')?.addEventListener('click', () => {
      if (lastBgPreview?.dataUrl && lastBgPreview?.meta) openLightbox(lastBgPreview.dataUrl, lastBgPreview.meta);
    });
    root.querySelector('#op4_bg_clear_chat')?.addEventListener('click', () => {
      const bCtx = getCurrentBotContext();
      saveChatBgPointer(getCurrentChatId(), bCtx.botKey, null, true);
      clearChatBackgroundCss();
      lastBgPreview = null;
      lastAnalyzedBgKey = '';
      setStatus('info', 'Décor retiré de ce chat (conservé dans les décors de ce bot).');
    });
    root.querySelectorAll('[data-claim-orphan-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-claim-orphan-bg'));
        const item = legacyOrphanBgsCache[idx];
        if (!item) return;
        await assignOrphanBgToCurrentBot(item);
        setStatus('ok', 'Ancien décor associé à ce bot et appliqué !');
      };
    });
    root.querySelectorAll('[data-reuse-bot-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-reuse-bot-bg'));
        const item = botSavedBgsCache[idx];
        if (!item) return;
        await applySavedBackgroundItem(item);
        setStatus('ok', 'Décor « ' + (item.meta?.name || 'Décor') + ' » réappliqué (0 Anlas) !');
      };
    });
    root.querySelectorAll('[data-regen-bot-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-regen-bot-bg'));
        const item = botSavedBgsCache[idx];
        if (!item) return;
        const p = item.meta?.cleanPrompt || item.meta?.mainPrompt || '';
        const n = item.meta?.name || 'Décor';
        startPanelBusy('Nouvelle version de « ' + n + ' »…');
        uiStatus = null;
        try {
          await generateBackground({ name: n, prompt: p });
          setStatus('ok', 'Nouvelle version générée pour « ' + n + ' » !');
        } catch (e) {
          addDiag('Décor', 'err', e.message);
          setStatus('err', e.message);
        } finally {
          stopPanelBusy();
          renderPanel();
        }
      };
    });
    root.querySelectorAll('[data-del-bot-bg]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.getAttribute('data-del-bot-bg'));
        const item = botSavedBgsCache[idx];
        if (!item) return;
        await galleryDeleteByItem(item.chatId || BG_CHAT_ID, item.mesId, item.itemId);
        setStatus('info', 'Décor « ' + (item.meta?.name || 'Décor') + ' » supprimé.');
      };
    });
    root.querySelectorAll('[data-use-bg]').forEach(btn => {
      btn.onclick = async () => {
        const bg = state.backgrounds.find(b => b.id === btn.getAttribute('data-use-bg'));
        if (!bg) return;
        startPanelBusy('Application de « ' + bg.name + ' »…');
        uiStatus = null;
        try {
          const res = await applyOrGenerateBotBackground({ name: bg.name, prompt: bg.prompt, forceNew: false });
          setStatus('ok', (res.reused ? 'Décor existant réutilisé : ' : 'Décor créé : ') + bg.name + ' !');
        } catch (e) {
          addDiag('Décor', 'err', e.message);
          setStatus('err', e.message);
        } finally {
          stopPanelBusy();
          renderPanel();
        }
      };
    });

    // Style tab
    root.querySelector('#op4_save_style')?.addEventListener('click', () => {
      state.settings.model = root.querySelector('#op4_model').value;
      state.settings.positivePrefix = root.querySelector('#op4_pos').value.trim();
      state.settings.negativePrompt = root.querySelector('#op4_neg').value.trim();
      state.settings.steps = Number(root.querySelector('#op4_steps').value) || 28;
      state.settings.promptGuidance = Number(root.querySelector('#op4_cfg').value) || 5;
      state.settings.guidanceRescale = Number(root.querySelector('#op4_rescale').value) || 0;
      state.settings.ucPreset = Number(root.querySelector('#op4_uc').value) || 0;
      state.settings.defaultRatio = root.querySelector('#op4_ratio').value || 'auto';
      state.settings.ratioAutoMigrated = true;
      state.settings.lockStyleIgnoreLlm = root.querySelector('#op4_lock_style').checked;
      saveState();
      setStatus('ok', 'Style & réglages enregistrés.');
    });

    // Proxy tab
    root.querySelector('#op4_test_proxy')?.addEventListener('click', async () => {
      state.proxyProtocol = root.querySelector('#op4_proto').value;
      state.proxyUrl = root.querySelector('#op4_proxy_url').value.trim();
      state.proxyKey = root.querySelector('#op4_proxy_key').value.trim();
      state.proxyModel = root.querySelector('#op4_proxy_model').value.trim();
      saveState();
      startPanelBusy('Test du proxy…');
      uiStatus = null;
      try {
        const res = await callProxyLLM([{ role: 'user', content: 'Reply OK' }], true);
        addDiag('Proxy', 'ok', 'Connexion réussie (' + res.protocol + ').');
        setStatus('ok', 'Connecté en ' + res.protocol + ' !');
      } catch (e) {
        addDiag('Proxy', 'err', e.message);
        setStatus('err', e.message);
      } finally {
        stopPanelBusy();
        renderPanel();
      }
    });

    root.querySelector('#op4_edit_rules')?.addEventListener('click', () => {
      openPromptRulesEditor();
    });

    root.querySelector('#op4_revert_rules')?.addEventListener('click', () => {
      const res = revertPromptRulesToPrevious();
      if (res.ok) {
        addDiag('Proxy', 'info', 'Ancienne version du prompt modèle restaurée.');
        setStatus('ok', 'Ancienne version du prompt restaurée !');
      } else {
        setStatus('info', res.reason || 'Aucune ancienne version disponible.');
      }
      renderPanel();
    });
  }

  function isCustomPromptRulesModified() {
    const cur = String(state.settings.customPromptRules || '').trim();
    const def = String(DEFAULT_SEED.settings.customPromptRules || '').trim();
    return Boolean(cur && cur !== def);
  }

  function pushPromptRulesHistorySnapshot(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const prevList = Array.isArray(state.settings.promptRulesHistory) ? state.settings.promptRulesHistory : [];
    const deduped = prevList.filter(item => item && String(item.text || '').trim() !== clean);
    const entry = {
      id: 'pr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      savedAt: formatFrDateTime(Date.now()),
      text: clean,
    };
    state.settings.promptRulesHistory = [entry, ...deduped].slice(0, 10);
  }

  function saveCustomPromptRules(nextText) {
    const clean = String(nextText || '').trim();
    if (!clean) return { ok: false, reason: 'Le prompt ne peut pas être vide.' };
    const current = String(state.settings.customPromptRules || '').trim();
    if (clean === current) return { ok: true, changed: false };
    if (current) {
      state.settings.previousPromptRules = current;
      state.settings.previousPromptRulesAt = formatFrDateTime(Date.now());
      pushPromptRulesHistorySnapshot(current);
    }
    state.settings.customPromptRules = clean;
    state.settings.customPromptRulesUserEdited = clean !== String(DEFAULT_SEED.settings.customPromptRules || '').trim();
    saveState();
    return { ok: true, changed: true };
  }

  function revertPromptRulesToPrevious() {
    const prev = String(state.settings.previousPromptRules || '').trim();
    if (!prev) return { ok: false, reason: 'Aucune ancienne version disponible.' };
    const current = String(state.settings.customPromptRules || '').trim();
    if (current && current !== prev) {
      pushPromptRulesHistorySnapshot(current);
    }
    state.settings.previousPromptRules = current;
    state.settings.previousPromptRulesAt = formatFrDateTime(Date.now());
    state.settings.customPromptRules = prev;
    state.settings.customPromptRulesUserEdited = prev !== String(DEFAULT_SEED.settings.customPromptRules || '').trim();
    saveState();
    return { ok: true };
  }

  function restorePromptRulesFromHistory(historyId) {
    const list = Array.isArray(state.settings.promptRulesHistory) ? state.settings.promptRulesHistory : [];
    const found = list.find(item => item && item.id === historyId);
    if (!found || !String(found.text || '').trim()) return { ok: false, reason: 'Version introuvable.' };
    return saveCustomPromptRules(found.text);
  }

  function resetPromptRulesToDefault() {
    const def = String(DEFAULT_SEED.settings.customPromptRules || '').trim();
    if (!def) return { ok: false, reason: 'Version par défaut introuvable.' };
    const current = String(state.settings.customPromptRules || '').trim();
    if (current && current !== def) {
      state.settings.previousPromptRules = current;
      state.settings.previousPromptRulesAt = formatFrDateTime(Date.now());
      pushPromptRulesHistorySnapshot(current);
    }
    state.settings.customPromptRules = def;
    state.settings.customPromptRulesUserEdited = false;
    saveState();
    return { ok: true, changed: current !== def };
  }

  function openPromptRulesEditor() {
    document.querySelectorAll('.op4-modal').forEach(m => m.remove());
    const modal = document.createElement('div');
    modal.className = 'op4-modal';

    const sheet = document.createElement('div');
    sheet.className = 'op4-modal-sheet op4-rules-sheet';

    const head = document.createElement('div');
    head.className = 'op4-modal-head';
    head.innerHTML = '<h3>Prompt du modèle</h3>';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'op4-close';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => modal.remove());
    head.appendChild(closeBtn);

    const body = document.createElement('div');
    body.className = 'op4-modal-body';

    const hint = document.createElement('div');
    hint.className = 'op4-hint';
    hint.textContent = 'Instructions envoyées au modèle de prompt (en anglais de préférence pour NovelAI). Chaque sauvegarde garde automatiquement l’ancienne version.';

    const metaRow = document.createElement('div');
    metaRow.className = 'op4-rules-meta';
    const badgeEl = document.createElement('span');
    badgeEl.className = 'op4-badge-ref';
    const countEl = document.createElement('span');
    countEl.className = 'op4-rules-count';
    metaRow.appendChild(badgeEl);
    metaRow.appendChild(countEl);

    const ta = document.createElement('textarea');
    ta.className = 'op4-textarea op4-mono op4-rules-editor';
    ta.value = String(state.settings.customPromptRules || '');

    const feedback = document.createElement('div');
    feedback.className = 'op4-rules-feedback';
    feedback.style.display = 'none';

    const showFeedback = (kind, msg) => {
      feedback.className = 'op4-rules-feedback ' + (kind || 'info');
      feedback.textContent = msg;
      feedback.style.display = '';
    };

    const btnRow = document.createElement('div');
    btnRow.className = 'op4-grid2';
    const revertBtn = document.createElement('button');
    revertBtn.type = 'button';
    revertBtn.className = 'op4-btn';
    revertBtn.textContent = '↩ Ancienne version';
    const defaultBtn = document.createElement('button');
    defaultBtn.type = 'button';
    defaultBtn.className = 'op4-btn op4-btn-quiet';
    defaultBtn.textContent = '↺ Par défaut';
    btnRow.appendChild(revertBtn);
    btnRow.appendChild(defaultBtn);

    const histWrap = document.createElement('div');
    histWrap.className = 'op4-rules-history';

    const syncMeta = () => {
      const txt = ta.value.trim();
      const def = String(DEFAULT_SEED.settings.customPromptRules || '').trim();
      const modified = Boolean(txt && txt !== def);
      badgeEl.textContent = modified ? 'Modifié' : 'Par défaut';
      badgeEl.classList.toggle('is-edited', modified);
      countEl.textContent = txt.length + ' car.';
      revertBtn.disabled = !String(state.settings.previousPromptRules || '').trim();
      defaultBtn.disabled = txt === def;
    };

    const renderHistory = () => {
      const list = Array.isArray(state.settings.promptRulesHistory) ? state.settings.promptRulesHistory : [];
      histWrap.innerHTML = '';
      if (!list.length) return;
      const title = document.createElement('div');
      title.className = 'op4-section-title';
      title.style.marginTop = '8px';
      title.textContent = 'Historique des versions (' + list.length + ')';
      histWrap.appendChild(title);

      list.forEach(item => {
        const row = document.createElement('div');
        row.className = 'op4-rules-hist-row';
        const info = document.createElement('div');
        info.className = 'op4-rules-hist-info';
        const dt = document.createElement('div');
        dt.className = 'op4-rules-hist-date';
        dt.textContent = (item.savedAt || 'Version précédente') + ' · ' + String(item.text || '').length + ' car.';
        const prevLine = document.createElement('div');
        prevLine.className = 'op4-rules-hist-prev op4-mono';
        prevLine.textContent = String(item.text || '').replace(/\s+/g, ' ').slice(0, 90) + '…';
        info.appendChild(dt);
        info.appendChild(prevLine);

        const restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'op4-btn op4-btn-sm';
        restoreBtn.textContent = 'Restaurer';
        restoreBtn.addEventListener('click', () => {
          const res = restorePromptRulesFromHistory(item.id);
          if (res.ok) {
            ta.value = String(state.settings.customPromptRules || '');
            addDiag('Proxy', 'info', 'Version archivée du prompt modèle restaurée.');
            showFeedback('ok', 'Version restaurée !');
            syncMeta();
            renderHistory();
            renderPanel();
          } else {
            showFeedback('err', res.reason || 'Impossible de restaurer.');
          }
        });

        row.appendChild(info);
        row.appendChild(restoreBtn);
        histWrap.appendChild(row);
      });
    };

    ta.addEventListener('input', syncMeta);

    revertBtn.addEventListener('click', () => {
      const res = revertPromptRulesToPrevious();
      if (res.ok) {
        ta.value = String(state.settings.customPromptRules || '');
        addDiag('Proxy', 'info', 'Ancienne version du prompt modèle restaurée.');
        showFeedback('ok', 'Ancienne version restaurée (la version remplacée reste dans l’historique).');
        syncMeta();
        renderHistory();
        renderPanel();
      } else {
        showFeedback('info', res.reason || 'Aucune ancienne version disponible.');
      }
    });

    defaultBtn.addEventListener('click', () => {
      const res = resetPromptRulesToDefault();
      if (res.ok) {
        ta.value = String(state.settings.customPromptRules || '');
        addDiag('Proxy', 'info', 'Prompt modèle réinitialisé à la version par défaut.');
        showFeedback('ok', 'Version par défaut restaurée (ton ancienne version est sauvegardée).');
        syncMeta();
        renderHistory();
        renderPanel();
      }
    });

    body.appendChild(hint);
    body.appendChild(metaRow);
    body.appendChild(ta);
    body.appendChild(feedback);
    body.appendChild(btnRow);
    body.appendChild(histWrap);

    const foot = document.createElement('div');
    foot.className = 'op4-modal-foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'op4-btn op4-btn-quiet';
    cancelBtn.textContent = 'Fermer';
    cancelBtn.addEventListener('click', () => modal.remove());
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'op4-btn op4-btn-primary';
    saveBtn.textContent = 'Enregistrer';
    saveBtn.addEventListener('click', () => {
      const res = saveCustomPromptRules(ta.value);
      if (!res.ok) {
        showFeedback('err', res.reason || 'Erreur de sauvegarde.');
        return;
      }
      if (res.changed) {
        addDiag('Proxy', 'ok', 'Prompt modèle modifié et sauvegardé.');
        showFeedback('ok', 'Prompt enregistré ! L’ancienne version est sauvegardée.');
      } else {
        showFeedback('info', 'Aucune modification détectée.');
      }
      syncMeta();
      renderHistory();
      renderPanel();
    });
    foot.appendChild(cancelBtn);
    foot.appendChild(saveBtn);

    sheet.appendChild(head);
    sheet.appendChild(body);
    sheet.appendChild(foot);
    modal.appendChild(sheet);
    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) modal.remove();
    });

    syncMeta();
    renderHistory();
    document.body.appendChild(modal);
  }

  // -------------------------------------------------------------------------
  // 9. BOOTSTRAP & ÉVÉNEMENTS SILLYTAVERN
  // -------------------------------------------------------------------------
  // Réponse coupée en route : elle s’arrête au milieu d’une phrase, d’un dialogue ou d’une action.
  function looksCutOff(text) {
    const raw = String(text || '');
    if ((raw.match(/```/g) || []).length % 2) return true;
    const clean = raw.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '').trim();
    if (!clean) return true;
    if (!/(?:[.!?…。！？"”»’'*_~`)\]}>|—–♡♥]|\p{Extended_Pictographic}\uFE0F?)$/u.test(clean)) return true;
    const last = clean.split(/\n+/).pop();
    const count = re => (last.match(re) || []).length;
    // Un dialogue ou une action ouverts dans le dernier paragraphe et jamais refermés.
    return count(/"/g) % 2 === 1 || count(/“/g) > count(/”/g) || count(/«/g) > count(/»/g) ||
      (!/^\s*\* /.test(last) && count(/\*/g) % 2 === 1);
  }

  let generationStopped = false;
  let isStGenerating = false;

  function hasUserSpokenBefore(chat, mesId) {
    return Array.isArray(chat) && chat.slice(0, Number(mesId) + 1).some(m => m?.is_user);
  }

  // Module personas de SillyTavern (liste, persona active, changement de persona)
  let stPersonas = null;
  let personasTried = false;
  async function loadPersonasModule() {
    try {
      stPersonas = await import('/scripts/personas.js');
    } catch (e) {
      addDiag('Persona', 'info', 'Module personas indisponible : ' + (e?.message || e));
    }
    personasTried = true;
  }

  function listPersonas() {
    const map = getCtx()?.powerUserSettings?.personas || {};
    return Object.entries(map)
      .map(([id, name]) => ({ id, name: String(name || id) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }

  function getCurrentPersonaId() {
    if (stPersonas?.user_avatar) return stPersonas.user_avatar;
    const name = String(getCtx()?.name1 || '').trim();
    if (!name) return '';
    const matches = listPersonas().filter(p => p.name === name);
    return matches.length === 1 ? matches[0].id : '';
  }

  // Une fiche par persona SillyTavern (et non par nom) : plusieurs « Yun » restent séparés.
  function personaProfileKey(name) {
    const id = getCurrentPersonaId();
    return id ? 'user::av_' + slugKey(id) : 'user::' + slugKey(name || 'user');
  }

  // Titre ou début de description, pour distinguer des personas de même nom.
  function personaLabel(persona) {
    const info = getCtx()?.powerUserSettings?.persona_descriptions?.[persona.id] || {};
    const hint = String(info.title || info.description || '').replace(/\s+/g, ' ').trim();
    if (!hint) return persona.name;
    return persona.name + ' — ' + (hint.length > 40 ? hint.slice(0, 40).trim() + '…' : hint);
  }

  // Reprend une seule fois l'ancienne fiche rangée par nom : jamais sur un nouveau persona homonyme !
  function adoptOldPersonaSheet(name, nextKey) {
    const profiles = ensureSavedProfilesMap();
    if (!nextKey.startsWith('user::av_') || profiles[nextKey]) return false;
    const normName = String(name || '').trim().toLowerCase();
    // Si un autre persona av_ porte déjà ce nom, ce nouveau persona doit rester vierge.
    const siblingExists = Object.values(profiles).some(p =>
      p?.role === 'user' &&
      String(p.profileKey || '').startsWith('user::av_') &&
      p.profileKey !== nextKey &&
      String(p.name || '').trim().toLowerCase() === normName
    );
    if (siblingExists) return false;
    const base = 'user::' + slugKey(name || 'user');
    const current = state.characters.find(c => c.role === 'user');
    if (current && String(current.profileKey || '').startsWith('user::av_') && current.profileKey !== nextKey) {
      return false;
    }
    for (const oldKey of [base + '__' + slugKey(getCurrentPersonaId()), base]) {
      if (current && current.profileKey === oldKey) {
        current.profileKey = nextKey;
        saveProfileSnapshot(nextKey, current);
      } else if (profiles[oldKey]) {
        profiles[nextKey] = { ...profiles[oldKey], profileKey: nextKey };
      } else {
        continue;
      }
      delete profiles[oldKey];
      moveCharRefConfig(base, nextKey).catch(e => addDiag('Références', 'err', e?.message || String(e)));
      return true;
    }
    return false;
  }

  async function moveCharRefConfig(oldKey, newKey) {
    await loadAllCharRefsToCache();
    const old = charRefCache.get(oldKey);
    if (!old || charRefCache.has(newKey)) return;
    if (!await saveCharRefConfig({ ...structuredClone(old), charKey: newKey })) return;
    charRefCache.delete(oldKey);
    const db = await openGalleryDB();
    db?.transaction(CHAR_REFS_STORE, 'readwrite').objectStore(CHAR_REFS_STORE).delete(oldKey);
  }

  async function switchPersona(id) {
    if (!id || id === getCurrentPersonaId()) return;
    if (!stPersonas?.setUserAvatar) await loadPersonasModule();
    if (!stPersonas?.setUserAvatar) {
      setStatus('err', 'Impossible de changer de persona avec cette version de SillyTavern.');
      return;
    }
    try {
      await stPersonas.setUserAvatar(id, { toastPersonaNameChange: false });
      syncBotAndPersona();
      uiStatus = null;
      await loadAllCharRefsToCache();
      renderPanel();
    } catch (e) {
      addDiag('Persona', 'err', e?.message || String(e));
      setStatus('err', 'Changement de persona impossible : ' + (e?.message || e));
    }
  }

  function hookSillyTavern() {
    syncBotAndPersona();
    restoreChatBackground().catch(() => {});
    mountUI();

    if (hooksRegistered) return;
    const ctx = getCtx();
    if (!ctx?.eventSource || !ctx?.event_types) return;
    hooksRegistered = true;

    if (ctx.event_types.APP_READY) {
      ctx.eventSource.on(ctx.event_types.APP_READY, () => {
        syncBotAndPersona();
        restoreChatBackground().catch(() => {});
        mountUI();
        restoreImagesForVisibleChat().catch(() => {});
        setTimeout(() => {
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 500);
        setTimeout(() => restoreChatBackground().catch(() => {}), 1500);
        setTimeout(() => restoreChatBackground().catch(() => {}), 2600);
      });
    }

    if (ctx.event_types.CHAT_CHANGED) {
      ctx.eventSource.on(ctx.event_types.CHAT_CHANGED, () => {
        lastBgPreview = null;
        lastAnalyzedBgKey = '';
        botSavedBgsCache = [];
        syncBotAndPersona();
        restoreChatBackground().catch(() => {});
        renderPanel();
        setTimeout(() => {
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 350);
        setTimeout(() => {
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 1200);
        setTimeout(() => restoreChatBackground().catch(() => {}), 2600);
      });
    }

    loadPersonasModule().then(() => { syncBotAndPersona(); renderPanel(); });
    if (ctx.event_types.PERSONA_CHANGED) {
      ctx.eventSource.on(ctx.event_types.PERSONA_CHANGED, () => {
        syncBotAndPersona();
        renderPanel();
      });
    }

    if (ctx.event_types.GENERATION_STOPPED) {
      ctx.eventSource.on(ctx.event_types.GENERATION_STOPPED, () => {
        generationStopped = true;
        isStGenerating = false;
      });
    }
    if (ctx.event_types.GENERATION_ENDED) {
      ctx.eventSource.on(ctx.event_types.GENERATION_ENDED, () => {
        isStGenerating = false;
      });
    }
    if (ctx.event_types.GENERATION_STARTED) {
      ctx.eventSource.on(ctx.event_types.GENERATION_STARTED, (type, options, dryRun) => {
        if (!dryRun && type !== 'quiet') {
          generationStopped = false;
          isStGenerating = true;
        }
      });
    }

    if (ctx.event_types.MESSAGE_SWIPED) {
      ctx.eventSource.on(ctx.event_types.MESSAGE_SWIPED, (mesId) => {
        scheduleRestoreForMessage(mesId);
      });
    }
    if (ctx.event_types.MESSAGE_EDITED) {
      ctx.eventSource.on(ctx.event_types.MESSAGE_EDITED, (mesId) => {
        scheduleRestoreForMessage(mesId);
      });
    }
    if (ctx.event_types.MESSAGE_UPDATED) {
      ctx.eventSource.on(ctx.event_types.MESSAGE_UPDATED, (mesId) => {
        if (isStGenerating) return;
        scheduleRestoreForMessage(mesId);
      });
    }

    if (ctx.event_types.CHARACTER_SELECTED) {
      ctx.eventSource.on(ctx.event_types.CHARACTER_SELECTED, () => {
        setTimeout(() => restoreChatBackground().catch(() => {}), 100);
        setTimeout(() => restoreChatBackground().catch(() => {}), 900);
      });
    }

    if (ctx.event_types.MORE_MESSAGES_LOADED) {
      ctx.eventSource.on(ctx.event_types.MORE_MESSAGES_LOADED, () => {
        setTimeout(() => {
          restoreImagesForVisibleChat().catch(() => {});
          restoreChatBackground().catch(() => {});
        }, 150);
      });
    }

    if (ctx.event_types.CHARACTER_MESSAGE_RENDERED) {
      ctx.eventSource.on(ctx.event_types.CHARACTER_MESSAGE_RENDERED, async (mesId) => {
        isStGenerating = false;
        if (!state.enabled) return;
        // Les messages du téléphone ne sont jamais illustrés tout seuls (aucun Anlas dépensé).
        if (ctx.chat?.[mesId]?.extra?.stp_phone) return;
        const baseMesId = parseGalleryMesKey(mesId).baseId;
        const curSwipeId = getMessageSwipeId(baseMesId);
        const mesKey = makeSwipeMesKey(baseMesId, curSwipeId);
        const msgEl = document.querySelector('#chat .mes[mesid="' + baseMesId + '"]');
        const msg = ctx.chat?.[mesId]?.mes || '';

        if ((await getSceneRecords(getCurrentChatId(), mesKey)).length) {
          await restoreImagesForMessage(baseMesId);
          return;
        }

        // Restore saved gallery images for THIS swipe if present (prevents sun placeholder & double gen)
        const chatIdNow = getCurrentChatId();
        const savedErr = getPendingInlineError(chatIdNow, mesKey);
        const existingSaved = await galleryGetRecord(chatIdNow, mesKey);
        if (existingSaved && Array.isArray(existingSaved.items) && existingSaved.items.length > 0) {
          const mesText = msgEl?.querySelector('.mes_text');
          if (mesText && !mesText.querySelector('.op4-inline-wrap[data-op4-key="' + existingSaved.key + '"]')) {
            const broken = mesText.querySelector('img[data-iig-instruction], img[src="[IMG:GEN]"]');
            if (broken) renderInlineImageCardFromRecord(existingSaved, broken);
            else {
              const holder = document.createElement('div');
              mesText.appendChild(holder);
              renderInlineImageCardFromRecord(existingSaved, holder);
            }
          }
          if (savedErr && mesText && !mesText.querySelector('.op4-inline-error')) {
            mesText.appendChild(createInlineErrorCard(savedErr.message, {
              msgEl,
              mesKey: savedErr.mesId,
              chatId: savedErr.chatId || chatIdNow,
              kind: savedErr.kind || 'scene',
              retryLabel: savedErr.retryLabel || '',
              rawMesText: savedErr.rawMesText || msg,
              persist: false,
            }));
          }
          return;
        }

        if (savedErr) {
          const mesText = msgEl?.querySelector('.mes_text');
          if (mesText && !mesText.querySelector('.op4-inline-error')) {
            mesText.appendChild(createInlineErrorCard(savedErr.message, {
              msgEl,
              mesKey: savedErr.mesId,
              chatId: savedErr.chatId || chatIdNow,
              kind: savedErr.kind || 'scene',
              retryLabel: savedErr.retryLabel || '',
              rawMesText: savedErr.rawMesText || msg,
              persist: false,
            }));
          }
          return;
        }

        // Salutation : rien n'est généré tant que je n'ai pas envoyé mon premier message.
        if (!hasUserSpokenBefore(ctx.chat, mesId)) {
          msgEl?.querySelectorAll('img[data-iig-instruction], img[src="[IMG:GEN]"]').forEach(im => im.remove());
          return;
        }

        // Réponse coupée ou arrêtée : pas d’image tant qu’elle n’est pas terminée.
        if (generationStopped || looksCutOff(msg)) {
          msgEl?.querySelectorAll('img[data-iig-instruction], img[src="[IMG:GEN]"]').forEach(im => im.remove());
          addDiag('Scène', 'info', 'Message #' + mesKey + ' coupé avant la fin : aucune image.');
          if (state.autoIllustrate) globalThis.toastr?.info('Réponse coupée : pas d’image. Continue-la, ou illustre-la à la main.', 'Opus Pro');
          return;
        }

        // La détection et création automatique de fiches NPC passe désormais par addAutoNpcSheets()
        // pendant illustrateTextMessage() (comme en mode fanfiction, sans faux positifs regex).

        // 1. Handle inline <img data-iig-instruction> tags first (wait before deciding autoIllustrate!)
        const handledInline = await processInlineTagsInMessage(mesId);
        let bgHandled = processedBgMesIds.has(mesKey);

        // 2. Only auto-illustrate if NO inline tag & NO existing image/loader exists on this message
        let sceneErrored = false;
        const alreadyHasVisual = Boolean(msgEl?.querySelector('.op4-inline-wrap, .op4-inline-loading, img[data-iig-instruction]'));
        if (!handledInline && state.autoIllustrate && !alreadyHasVisual && !inFlightMesIds.has(mesKey)) {
          try {
            const res = await illustrateTextMessage(msg, msgEl, mesKey);
            if (res?.bgHandled) bgHandled = true;
          } catch (err) {
            sceneErrored = true;
            addDiag('Scène', 'err', err?.message || String(err));
          }
        }

        // 3. Analyze background sequentially AFTER any scene image (skip if scene failed so we don't fire a double 429)
        if (!sceneErrored && !bgHandled && state.settings.autoBackgroundEnabled && !processedBgMesIds.has(mesKey)) {
          processedBgMesIds.add(mesKey);
          try {
            const bgRes = await analyzeAndMaybeUpdateBackground(msg, false);
            if (bgRes?.changed) addDiag('Décor', 'ok', (bgRes.reused ? 'Décor réutilisé : ' : 'Décor auto : ') + (bgRes.name || 'Nouveau lieu'));
          } catch (err) {
            processedBgMesIds.delete(mesKey);
            addDiag('Décor', 'err', err?.message || String(err));
            const mesText = msgEl?.querySelector('.mes_text');
            if (mesText && !mesText.querySelector('.op4-inline-error')) {
              const bgErrBox = createInlineErrorCard(
                'Impossible de mettre à jour le décor : ' + (err?.message || err) + ' (voir l’onglet Journal).',
                {
                  msgEl,
                  mesKey,
                  chatId: getCurrentChatId(),
                  kind: 'bg',
                  rawMesText: msg,
                  retryLabel: '↻ Réessayer le décor',
                }
              );
              mesText.appendChild(bgErrBox);
            }
          }
        }
      });
    }

    // Immediate restore pass on boot (covers Android tab reloads!)
    loadAllCharRefsToCache().catch(() => {});
    refreshGalleryStats().catch(() => {});
    setTimeout(() => {
      restoreImagesForVisibleChat().catch(() => {});
      restoreChatBackground().catch(() => {});
    }, 400);
    setTimeout(() => {
      restoreImagesForVisibleChat().catch(() => {});
      restoreChatBackground().catch(() => {});
    }, 1500);
  }

  // Mount safely whether APP_READY already fired or not
  let tries = 0;
  const bootTimer = setInterval(() => {
    tries++;
    if (mountUI() || tries > 30) {
      clearInterval(bootTimer);
      hookSillyTavern();
    }
  }, 400);

  // -------------------------------------------------------------------------
  // LIEN AVEC L'EXTENSION TÉLÉPHONE (Phone & PC)
  // -------------------------------------------------------------------------
  async function generateForPhone(description, info = {}) {
    if (!state.enabled) throw new Error('Opus Pro est désactivé.');
    syncBotAndPersona();
    const target = info.target || {};
    const desc = String(target.image || description || '').trim();
    const from = String(target.from || target.name || '').trim();
    const savedSender = findCharacterByName(from) ? null
      : Object.values(state.savedProfiles || {}).find(p => String(p?.name || '').toLowerCase() === from.toLowerCase());
    const roster = [...getActiveCharactersForCurrentBot(), ...(savedSender ? [savedSender] : [])]
      .map(c => {
        const forms = (Array.isArray(c.forms) ? c.forms : []).map(x => ({ name: x.name, when: x.whenHint || '' }));
        return '- ' + c.name + ' (' + c.role + ', appearance: "' + String(c.appearanceTags || '').slice(0, 110) + '", defaultOutfit: "' + (c.outfitTags || '') + '"' +
          (forms.length ? ', versions: ' + JSON.stringify(forms) : '') + ')';
      })
      .join('\n');
    // Les derniers messages de la discussion indiquent sous quelle forme est chacun en ce moment.
    const recent = info.chatId === 'stp-free' ? '' : (getCtx()?.chat || []).slice(-12).map(m => m.name + ': ' + String(m.mes || '').slice(0, 600)).join('\n');

    // Sans proxy (ou s'il répond mal), la description sert directement de prompt.
    // Sans proxy, une version est choisie si son nom est écrit dans la description.
    const sender = from ? (findCharacterByName(from) || savedSender) : null;
    const named = (sender?.forms || []).find(x => x.name && desc.toLowerCase().includes(x.name.toLowerCase()));
    let parsed = { prompt: desc, cast: sender ? [{ name: from, form: named?.name || '' }] : [] };
    try {
      const res = await callProxyLLM([
        { role: 'system', content: (state.settings.customPromptRules || '') +
          '\n\nThis is a PHONE PHOTO, not a story scene. Draw only what the description shows. Put a character in "cast" only if they are visible in the photo.\n' +
          'AGE RULE (overrides everything above): if the photo is sexual or suggestive and anyone in it is under 18 or looks childlike, return only {"blocked_minor":true}.\n' +
          'If a character has "versions", set "form" to the EXACT version name they are in: the description decides first, then the recent messages. Leave "form" empty for the base sheet. A version that is not human gets no human clothes unless described.\n' +
          buildAspectRatioPromptInstruction(state.settings.defaultRatio) +
          '\nACTIVE CHARACTERS:\n' + roster +
          '\n\nReturn ONLY one valid JSON object: {"prompt":"framing, setting, lighting","aspect_ratio":"' + (state.settings.defaultRatio && state.settings.defaultRatio !== 'auto' && NOVEL_SIZES[state.settings.defaultRatio] ? state.settings.defaultRatio : '3:4|2:3|9:16|1:1|4:3|3:2|16:9') + '","pov":false,"nsfw":false,"cast":[{"name":"ExactName","form":"","pose":"","expression":"","outfit":"","x":0.5,"y":0.5}]}' },
        { role: 'user', content: (recent ? 'Recent messages:\n' + recent + '\n\n' : '') + (from ? 'Sent by: ' + from + '\n' : '') + 'Photo: ' + desc },
      ]);
      const match = res.text.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    } catch (e) {
      addDiag('Téléphone', 'info', 'Proxy non utilisé : ' + (e?.message || e));
    }

    if (parsed.blocked_minor) throw new Error('Aucune image : contenu sexuel impliquant un personnage mineur.');

    // Le téléphone choisit lui-même s'il envoie les images de référence.
    // Les prompts d'apparence des fiches sont utilisés dans les deux cas.
    const previousMode = state.settings.referenceMode;
    state.settings.referenceMode = info.useRefs ? 'multi_precise' : 'tags_only';
    // Un contact d'un autre bot a sa fiche rangée à part : elle est prêtée le temps de composer l'image.
    const borrowed = [];
    const wanted = [from, ...(parsed.cast || []).map(c => c.name)].filter(Boolean).map(n => String(n).toLowerCase());
    const active = getActiveCharactersForCurrentBot().map(c => String(c.name || '').toLowerCase());
    for (const profile of Object.values(state.savedProfiles || {})) {
      const name = String(profile?.name || '').toLowerCase();
      if (name && wanted.includes(name) && !active.includes(name) && !borrowed.some(b => b.name === profile.name)) borrowed.push({ ...profile });
    }
    const ownCharacters = state.characters;
    state.characters = [...borrowed, ...ownCharacters.filter(c => !borrowed.some(b => String(b.name).toLowerCase() === String(c.name).toLowerCase()))];
    let built;
    try {
      built = buildNovelPayload(parsed);
    } finally {
      state.characters = ownCharacters;
      state.settings.referenceMode = previousMode;
    }
    const dataUrl = await enqueueNovelTask(() => sendNovelAIRequest(built.request, built.preciseChars, built.v5));
    built.meta.owner = from || getCurrentBotContext().botName || '';
    savePromptRecord(built.meta.id, built.meta);
    await galleryAddImage(info.chatId || getCurrentChatId(), 'phone_' + Date.now(), dataUrl, built.meta);
    addDiag('Téléphone', 'ok', 'Photo créée pour le téléphone.');
    return dataUrl;
  }

  function connectPhone() {
    globalThis.stPhone?.registerImageProvider?.('opus-pro', 'Opus Pro', generateForPhone);
  }
  document.addEventListener('stphone-ready', connectPhone);
  connectPhone();

  globalThis[MODULE_KEY] = {
    version: '4.17.20',
    getState: () => state,
    getDiagLogs: () => diagLogs,
    getCurrentBotContext,
    parseGalleryMesKey,
    getMessageSwipeId,
    makeSwipeMesKey,
    restoreImagesForMessage,
    restoreImagesForVisibleChat,
    restoreChatBackground,
    clearChatBackgroundCss,
    getBotSavedBackgrounds,
    assignOrphanBgToCurrentBot,
    findMatchingBotBackground,
    applySavedBackgroundItem,
    applyOrGenerateBotBackground,
    refreshGalleryStats,
    galleryGetAllImages,
    syncBotAndPersona,
    resolvePersonaAvatarUrl,
    resolveBotAvatarUrl,
    getCharRefKey,
    loadCharRefConfig,
    saveCharRefConfig,
    findCharacterForm,
    resolveSelectedRefForCharacter,
    preparePreciseRefPngDataUrl,
    buildNovelPayload,
    buildNovelRequestFromMetaPrompt,
    buildRecentSceneContext,
    clipHeadAndTail,
    clonePromptSnapshot,
    getOriginalPromptSnapshot,
    isPromptModifiedFromOriginal,
    saveCustomPromptRules,
    revertPromptRulesToPrevious,
    restorePromptRulesFromHistory,
    resetPromptRulesToDefault,
    isCustomPromptRulesModified,
    openPromptRulesEditor,
    listBots,
    buildAvatarPayload,
    generateAvatarImage,
    applyAvatarToExistingPersona,
    createNewPersonaWithAvatar,
    applyAvatarToExistingBot,
    createNewBotWithAvatar,
    openAvatarCreator,
    generateBackground,
    analyzeAndMaybeUpdateBackground,
    analyzeCharacterSheetDeep,
    openCharacterEditor,
    openPromptInspector,
    openGalleryImageDetail,
  };
})();
