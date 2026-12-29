import {
  BackgroundPreset,
  CharacterProfile,
  NovelOpusSettings,
  OriginalBugAudit,
  SimulationState,
  StudioConfig,
} from '../types';

export const USER_UNIVERSAL_PROMPT_RULES = `Follow these universal rules when generating NovelAI main prompts, character captions, coordinates, and undesired prompts for any roleplay setting (anime, manga, games, movies, TV shows, books, or original characters):

OUTPUT FORMAT FOR SILLYTAVERN (data-iig-instruction):
Return ONLY valid HTML image tags with double-quoted JSON inside single quotes:
<img data-iig-instruction='{"prompt":"...","aspect_ratio":"2:3","pov":false,"nsfw":false,"cast":[{"name":"CharName","form":"","x":0.32,"y":0.5,"pose":"...","expression":"...","outfit":"...","outfit_changed":false,"hair":"","hair_changed":false,"undressed":false,"undesired":""}],"bg_name":"","bg_prompt":""}' src="[IMG:GEN]">
Do NOT emit a "style" field that contradicts the locked artist style prefix.

1. KNOWN CHARACTERS VS. ORIGINAL / LIVE-ACTION CHARACTERS:
- If a character is from a well-known anime, manga, or video game with an established Danbooru tag, include their canonical character tag (and series tag if helpful) alongside their key visual traits.
- If a character is an original character (OC), or from a live-action movie, TV show, or book, NEVER write their name or actor name as a tag; describe them purely with concrete visual tags (hair, eyes, skin tone, build, apparent age, outfit, distinguishing features).

2. FRAMING, CAMERA ANGLE, POV & LIGHTING:
- Choose ONE coherent framing tag matching the scene (e.g., "close-up", "portrait", "upper body", "cowboy shot", "full body", "wide shot"). NEVER mix conflicting framings.
- Vary camera angles naturally across both general RP and intimate scenes: you may use overhead / top-down views ("from above", "high angle", "top-down", "overhead view", "bird's-eye view"—ideal when characters are lying on a bed, floor, or couch) as well as "over the shoulder" or back-and-front framing (one character seen from behind showing their back/shoulders while the other character's face is clearly visible facing forward).
- You may use an immersive first-person POV ("pov", "first-person view", "looking at viewer") from one character's perspective when fitting. When using POV, frame only the partner's body in focus (plus optional "pov hands" or partial limbs of the viewer character) instead of trying to draw both full bodies—and do NOT duplicate the viewer character as a separate full-body entry.
- Space horizontal positions (x coordinates) cleanly in non-POV scenes (1: ~0.50; 2: ~0.32 and ~0.68; 3: ~0.22, ~0.50, ~0.78).
- For distant/background characters, state their exact posture and placement (e.g., "standing in doorway", "sitting at table") instead of just "background", so furniture or framing does not awkwardly cut off their legs.
- Use clean, concise lighting tags matching the genre without repeating duplicates (avoid stacking tags like "warm dim lighting, dim warm lighting" that wash out colors).

3. POSES, INTERACTIONS, GAZE & CLEAN ANATOMY:
- Prefer clear, well-established Danbooru pose tags and concrete physical actions (avoid vague tags like "source#teasing" / "target#teasing") so anatomy renders cleanly on NovelAI.
- Choose natural, flattering angles ("from side", "side view", "three-quarter view", "from above", "top-down", "over the shoulder") where both bodies and limbs stay easy to read without awkward foreshortening or overlapping tangles.
- When using a back-and-front angle, mark the closer character clearly ("back", "facing away", "from behind") and describe the other character's visible front and face cleanly so the model does not twist heads unnaturally.
- EYE CONTACT & NO CAMERA STARE (CRITICAL): In NON-POV scenes where characters are interacting, include "eye contact, facing each other" in the main prompt and add "looking at viewer" to the main negative prompt so characters stare at each other instead of the camera. Under "from above" / "top-down view", do NOT use "looking up" on someone lying on their back (it makes them stare straight into the camera); use "looking at another, eye contact, head tilted toward another" instead.
- NEVER write character names inside pose, gaze, or action tags. Use relational tags ("looking at another", "leaning on another") or NovelAI interaction tags ("source#...", "target#..."). Place "source#" ONLY on the actor and "target#" ONLY on the receiver—never both on the same character.
- STRICTLY limit each character to at most TWO hand/arm actions total (left hand + right hand). Mentally count every arm/hand action assigned to each character before outputting, to prevent extra limbs.
- Omit details hidden by the framing and skip micro-facial tags ("button nose", "sharp jawline", "long eyelashes") in group or wide shots.

4. VIVID EXPRESSIONS, CLEAN EYES & DISTINCT COLORS:
- ALWAYS give every character whose face is visible a clear emotional expression matching the scene—NEVER leave any visible face (especially the user's persona) blank, neutral, or passive. Do NOT force detailed facial tags on a character seen strictly from behind.
- Keep regular expressions natural ("gentle smile", "smirk", "worried", "serious", "sad", "angry", "slight blush", "parted lips") and pair strong emotions with the fitting manga/manhwa symbols and kinetic effects defined in Rule 12.
- Avoid distorting tags ("red lips", "full pink lips", or "pouting" on male characters unless wearing lipstick; "bangs covering eyes" combined with detailed eye tags; contradictory pairs like "frozen smile, hurt expression").
- CLEAN, SHARP EYES: Keep each visible character's eye color clear and exact. Use at most ONE gaze tag and ONE eye-state tag per character—never stack conflicting eye tags. Do not let bangs or stray strands randomly cover the pupils unless explicitly required. Include "detailed eyes" in the main positive prompt for close-ups, portraits, upper-body, and cowboy shots (skip it only in very distant wide shots).
- For non-human/unusual skin tones (e.g., "yellow skin", "blue skin", "green skin", "obsidian skin"), add "colored skin" and slight emphasis (e.g., "1.2::yellow skin::") so warm lighting does not wash it out.
- Under warm or dim lighting, prefer clear saturated hair color tags (e.g., "pink hair" instead of "pastel pink hair") so colors do not fade into beige or cream.

5. CONFLICT-FREE & BLEED-SAFE UNDESIRED PROMPTS:
- NEVER put a tag (or close synonym/garment) in a character's Undesired list if it appears in that same character's positive caption (e.g., never put "short hair" in both, "blush" in both, or "white shirt" when wearing "white blouse").
- NEVER put global anatomy/quality negative tags ("bad hands", "bad anatomy", "extra fingers", "extra arms", "weird pose", etc.) inside individual character Undesired lists; keep those strictly in the main negative prompt.
- CLOSE-CONTACT RULE: When two characters are overlapping, embracing, or very close together, do NOT put one character's hair color or skin color in the other character's Undesired list—their negative masks bleed across each other and erase their colors. Only add contrasting hair/skin colors when characters are well separated.

6. OUTFIT, UNDRESSING & 12-MESSAGE CONTINUITY (CRITICAL):
- THE RP CHAT HISTORY ALWAYS OVERRIDES THE CHARACTER CARD'S DEFAULT OUTFIT! Read the last 12 messages AND the latest message carefully to track what each character put on, took off, unbuttoned, or changed into.
- Remember clothing state across turns: if a character changed into pajamas, a hoodie, a bathrobe, a towel, boxers, took off a bow tie/jacket/suit, or went shirtless several messages ago and did not put their default clothes back on, they are STILL wearing the new clothes (or still shirtless/nude).
- ALWAYS fill "outfit" with the character's EXACT current clothes (in Danbooru tags, e.g. "oversized black hoodie, grey sweatpants" or "white bath towel, shirtless") whenever the RP mentions any outfit/undressing/clothing detail, and set "outfit_changed": true whenever it differs from defaultOutfit. Put removed default garments (e.g. "red bow tie, suspenders, suit") inside "undesired".
- Only fall back to defaultOutfit if NO clothing or undressing is mentioned anywhere in the recent chat history.
- UNDRESSING RULE: Whenever the RP says a character was undressed, stripped, or had a garment removed, IMMEDIATELY drop that garment from their positive caption. For a fully nude character, set "undressed": true, leave "outfit" empty (or add "completely nude, naked"), and add "clothed, shirt, t-shirt, pants, underwear" to their "undesired" list.
- NEVER invent new clothes or alter garment colors just to match a dark setting or mood.

7. SCENE QUALITY & STYLE:
- Prefix is already injected by the extension (0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text). Avoid muddy painterly tags like "soft painterly shading" or "oil painting".

8. ADULT / NSFW SCENES (ACCURATE ANATOMY & ACTS):
- When the roleplay scene is explicitly adult, intimate, or sexual, depict it faithfully with accurate Danbooru tags without censoring, softening, or leaving clothes on.
- PENETRATION & VISIBILITY RULE: Only tag body parts actually visible from the chosen angle and stage of the act—NEVER blindly list "penis, erection, testicles" on both partners at once. During active penetration, rely on the exact Danbooru act/position tags ("sex", "anal", "penetration", "missionary", "cowgirl position", "doggy style", "mating press", "legs up", "uncensored", plus "source#" / "target#").
- EXPRESSIONS FOR BOTH PARTNERS: Give every visible face clear aroused/expressive tags matching personality and intensity.
- NEVER add "nude", "nudity", "nipples", "explicit", "sex", "penis", "erection", "cum", or "bodily fluids" to the negative prompt during adult scenes. Keep "censored bar, mosaic censoring" in the negative prompt.

9. HAIRSTYLE CONTINUITY:
- Read the 12 recent messages for any hairstyle change (wet hair, disheveled/messy hair, tied up/ponytail/bun, hair let down, bedhead). Whenever the RP changes how hair looks, set "hair_changed": true and write the exact current hairstyle tags in "hair". Leave "hair" empty only when unchanged.

10. OFF-SCREEN OBJECTS & SPATIAL LOGIC:
- ONLY include props or objects physically visible within the chosen framing and camera angle. Omit floor/distant-room objects in close-ups or upper-body shots.

11. AUTO-BACKGROUNDS (NEW):
- When the RP moves to a new location OR changes weather/time (e.g., rain starts, night falls), fill "bg_name" (short key like "ruelle_pluie_nuit") and "bg_prompt" with a pure scenery Danbooru prompt ("no humans, scenery, outdoors, rain, wet pavement, night, neon reflection"). Leave both empty when the location and weather did not change.

12. MANHWA BL AESTHETIC, EMOTION SYMBOLS & KINETIC FX (IMPORTANT):
- Overall visual polish: aim for the beauty, crisp expressiveness, and dramatic emotional staging of a high-end **BL (Boys' Love / yaoi) manhwa** illustration panel—clean cinematic composition, expressive detailed eyes, handsome male proportions and romantic chemistry (height/build contrast when given in sheets, intense mutual gaze, lingering closeness, soft highlights, bokeh, atmospheric depth)—WITHOUT writing conflicting artist names or muddy painterly tags ("oil painting", "soft painterly shading") that fight the locked artist prefix.
- EXPRESSIVE ANIME / MANHWA EMOTION SYMBOLS (manpu / comic emotes) & MOTION FX — choose tags that MATCH the exact emotion and physical energy of the scene:
  • Anger / irritation / jealousy: "anger vein" (iconic red popping cross vein near head), "vein", "shadow over eyes", "scowl", "dark aura", "steam" (steaming mad).
  • Love / infatuation / longing / BL romantic peak: "floating hearts", "heart", "blush", "heavy blush", "sparkles", "sparkling eyes", "light particles", "bokeh", "rose petals", "flower petals", "warm lighting".
  • Embarrassment / shyness / flustered / awkward: "sweatdrop" (iconic large drop beside head), "blush", "blush stickers", "flustered", "steam" (steam puffing from head/cheeks), "wavy mouth".
  • Trembling / shivering / nervousness / fear / startled tension: "trembling", "shaking", "motion lines", "emphasis lines", "sweatdrop", "sweat".
  • Shock / surprise / sudden realization / confusion: "exclamation mark", "question mark", "emphasis lines", "speed lines", "wide eyes".
  • Gloom / comic despair / exhaustion / deadpan: "gloom (expression)", "dark aura", "shadow over eyes", "sigh", "blank eyes", "pale face".
  • Charm / teasing / seduction: "sparkles", "smirk", "half-closed eyes", "light particles", "bokeh", "rose petals".
  • Sudden movement / intense reaction / dramatic action: "motion lines", "speed lines", "emphasis lines", "dynamic angle", "floating hair".
- PLACEMENT RULE (CRITICAL):
  • Put character-specific symbols ("anger vein", "sweatdrop", "trembling", "steam", "gloom (expression)", "blush", "heavy blush", "exclamation mark", "question mark") inside THAT specific character's "cast[].tags" so the symbol appears beside the right person's head/body.
  • Put shared atmospheric & kinetic effects ("floating hearts", "sparkles", "light particles", "bokeh", "rose petals", "motion lines", "speed lines", "emphasis lines", "dark aura") in the main "prompt".
- TASTE & ANTI-CLUTTER RULE:
  • Make the panel look gorgeous and intentional like a real BL manhwa drawing: use at most 1–2 emotion symbols per character and 1 atmospheric/kinetic FX per panel—do NOT spam every symbol at once.
  • Keep all symbols purely visual and wordless (NO dialogue text inside speech bubbles, NO English/Japanese sound-effect words since "no text" is locked).
  • In quiet, tender, or serious dramatic scenes, favor refined visual poetry ("sparkles", "light particles", "bokeh", "rose petals", "slight blush", "trembling", "shadow over eyes") over slapstick icons. In comedic, angry, embarrassed, shocked, or heart-pounding moments, proudly use "anger vein", "sweatdrop", "floating hearts", "steam", "exclamation mark", "question mark", and "motion lines".
  • NEVER add a symbol currently being used ("sweatdrop", "anger vein", "heart", "floating hearts", "sparkles", "blush", "motion lines", "trembling") to any negative/undesired prompt.

13. VERSIONS & TRANSFORMATIONS (HUMANS, ANIMALS, ALTERNATE FORMS):
- Some characters in ACTIVE CHARACTERS list "versions/transformations" (e.g. "Humain", "Chat", "Transformation", "Démon") with a "when" condition and "mode" ("replace_base" or "add_to_base").
- Always check the 12 recent messages and latest message to know each character's CURRENT physical species/form right now.
- If a listed version matches their current state (e.g. transformed into a cat, shifted into human form), set "form" to that EXACT version name (otherwise leave "form": "" for their normal base sheet).
- When a "replace_base" form is active (e.g. animal/cat form), keep "pose", "expression", "outfit" and "tags" 100% consistent with THAT form (e.g. quadruped/cat pose, leave "outfit" empty if animal, and put human/bipedal/base clothes in "undesired").`;

export const DEFAULT_SETTINGS: NovelOpusSettings = {
  model: 'nai-diffusion-4-5-full',
  steps: 28,
  promptGuidance: 5,
  guidanceRescale: 0,
  ucPreset: 0,
  sampler: 'k_euler_ancestral',
  noiseSchedule: 'karras',
  resolution: 'normal',
  defaultRatio: '2:3',
  rotateRatio: false,
  opusOnlyGuard: true,
  positivePrefix: '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
  negativePrompt:
    'worst quality, bad quality, very displeasing, lowres, bad anatomy, bad proportions, bad face, bad hands, deformed, extra digits, missing fingers, fused limbs, blurry, bad eyes, messy eyes, asymmetrical eyes, cross-eyed, poorly drawn eyes, blurry eyes',
  lockStyleIgnoreLlm: true,
  stripMuddyPainterlyTags: true,
  deduplicateLighting: true,
  referenceMode: 'tags_only',
  preciseGlobalCapAnlas: true,
  autoDetectNpc: true,
  npcAskKnownCharacter: true,
  npcSaveAutomatically: true,
  autoBackgroundEnabled: true,
  autoBackgroundApplyBgCommand: true,
  backgroundRatio: '16:9',
  backgroundKeepMainArtist: true,
  backgroundArtistPrefix: '0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text',
  backgroundNegativeExtra: '1girl, 1boy, people, character, silhouette, crowd, text, watermark',
  backgroundStyleSuffix: 'no humans, scenery, detailed background',
  proxyProtocol: 'auto',
  promptModelName: 'DeepSeek v4.1 Flash',
  promptModelTag: 'image_gen',
  customPromptRules: USER_UNIVERSAL_PROMPT_RULES,
};

export const STARTER_CHARACTERS: CharacterProfile[] = [
  {
    id: 'user-main',
    role: 'user',
    name: 'Mon Persona',
    aliases: 'Mylissa, Moi, User',
    origin: 'oc',
    series: '',
    canonicalTag: '',
    genderTag: '1girl',
    appearanceTags: '1girl, young adult, slim build, olive skin, amber eyes, wavy dark brown hair, long hair',
    defaultHairstyle: 'loose hair, natural bangs',
    outfitTags: 'burgundy knit sweater, dark jeans, silver necklace',
    extraNegatives: 'blonde hair, blue eyes',
    hairColorGroup: 'brown hair',
    skinColorTag: 'olive skin',
    preciseRefEnabled: true,
    preciseRefStrength: 0.85,
    preciseRefFidelity: 0.9,
    alwaysSend: false,
  },
  {
    id: 'bot-main',
    role: 'bot',
    name: 'Bot Principal',
    aliases: 'Satoru, Gojo',
    origin: 'known_anime_game',
    series: 'jujutsu kaisen',
    canonicalTag: 'gojo satoru, jujutsu kaisen',
    genderTag: '1boy',
    appearanceTags: '1boy, tall, muscular lean build, pale skin, white hair, spiky hair, glowing blue eyes, six eyes',
    defaultHairstyle: 'short spiky hair, lifted hair',
    outfitTags: 'black jujutsu uniform, high collar jacket, dark pants',
    extraNegatives: 'black hair, brown eyes',
    hairColorGroup: 'white hair',
    skinColorTag: 'pale skin',
    preciseRefEnabled: true,
    preciseRefStrength: 0.8,
    preciseRefFidelity: 0.85,
    alwaysSend: false,
  },
  {
    id: 'npc-sample-1',
    role: 'npc',
    name: 'Elena',
    aliases: 'Elena Vance, Détective',
    origin: 'live_action',
    series: 'Série policière (Exemple)',
    canonicalTag: '',
    genderTag: '1girl',
    appearanceTags: '1girl, late 20s, fair skin, sharp green eyes, copper red hair, shoulder-length hair, light freckles',
    defaultHairstyle: 'straight hair, side part',
    outfitTags: 'beige trench coat, black turtleneck, dark trousers',
    extraNegatives: 'curly hair, brown eyes',
    hairColorGroup: 'red hair',
    skinColorTag: 'fair skin',
    preciseRefEnabled: false,
    preciseRefStrength: 0.8,
    preciseRefFidelity: 0.85,
    alwaysSend: false,
  },
];

export const STARTER_BACKGROUNDS: BackgroundPreset[] = [
  {
    id: 'bg-rain-street',
    name: 'Ruelle sous la pluie',
    keywords: 'pluie, orage, ruelle, rain, wet street, alley',
    prompt: 'outdoors, narrow city alleyway, heavy rain, wet asphalt, puddles, warm lantern reflections, night, overcast sky, raindrops',
    weather: 'Pluie battante',
    timeOfDay: 'Nuit',
  },
  {
    id: 'bg-cafe',
    name: 'Café chaleureux',
    keywords: 'café, coffee shop, tasse, vitrine, barista',
    prompt: 'indoors, cozy vintage cafe, wooden tables, warm pendant lamps, large rain-streaked window, espresso bar in background, afternoon light',
    weather: 'Couvert / bruine',
    timeOfDay: 'Fin d’après-midi',
  },
  {
    id: 'bg-bedroom-night',
    name: 'Chambre éclairée à la lune',
    keywords: 'chambre, lit, draps, bedroom, moonlight',
    prompt: 'indoors, modern apartment bedroom, unmade bed, sheer curtains, moonlight through window, bedside lamp off, quiet night atmosphere',
    weather: 'Clair',
    timeOfDay: 'Nuit',
  },
];

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  settings: DEFAULT_SETTINGS,
  characters: STARTER_CHARACTERS,
  backgrounds: STARTER_BACKGROUNDS,
};

export const DEFAULT_SIMULATION: SimulationState = {
  activeCharacterIds: ['user-main', 'bot-main'],
  framing: 'cowboy shot',
  cameraAngle: 'three-quarter view',
  settingText: 'rain-streaked cafe interior, wooden booth',
  lightingText: 'warm indoor lighting',
  weatherText: 'rain outside window',
  rogueLlmStyle: 'soft painterly shading, oil painting, watercolor, pastel aesthetic',
  closeContact: true,
  nsfwScene: false,
  undressedCharacterIds: [],
  poseByCharId: {
    'user-main': 'sitting across table, leaning forward, one hand holding cup',
    'bot-main': 'sitting, resting chin on hand, relaxed posture',
  },
  expressionByCharId: {
    'user-main': 'gentle smile, slight blush, looking at another',
    'bot-main': 'smirk, intrigued gaze, looking at another',
  },
  hairOverrideByCharId: {},
  backgroundChanged: true,
  backgroundName: 'Ruelle sous la pluie',
};

export const ORIGINAL_EXTENSION_BUGS: OriginalBugAudit[] = [
  {
    id: 'bug-style-drift',
    lineRef: 'index.js:6521 & 6568',
    title: 'Dérive constante du style artistique',
    symptom: 'Les images changent de rendu à chaque génération malgré le tag 0.85::artist:angrymiloras::.',
    cause:
      'L’extension concatène [activeStyle?.text, style, prompt] : le champ "style" généré par le LLM s’injecte juste après votre tag d’artiste et l’écrase. Sur V5, ucPreset est forcé à 3 et cfg_rescale n’est pas transmis.',
    fix:
      'Verrouillage strict du style (ignore totalement le champ style du LLM), nettoyage des tags boueux ("soft painterly shading", "oil painting"), envoi exact de cfg_rescale: 0 et ucPreset: 0 sur V4.5 et V5.',
  },
  {
    id: 'bug-single-ref',
    lineRef: 'index.js:6557–6579',
    title: 'Une seule image Precise Reference globale',
    symptom: 'Impossible d’avoir une référence pour mon persona + une pour le bot + des NPCs.',
    cause:
      'director_reference_images ne prend qu’une seule image (settings.novelPreciseImage → director_ref_0) et un seul nom. Les 6 slots photo sont réservés à OpenAI/Gemini.',
    fix:
      'Support multi-références (User + Bot + NPCs illimités) en mode "character" strict (jamais "character&style" pour protéger le style artiste) + mode 0 Anlas gratuit via tags canoniques.',
  },
  {
    id: 'bug-coords-uc',
    lineRef: 'index.js:6562 & 6569–6571',
    title: 'Coordonnées figées et Undesired par personnage vides',
    symptom: 'Personnages empilés au centre, couleurs qui bavent et tenues incohérentes.',
    cause:
      'use_coords est codé en dur à false, tous les centers sont à { x: 0.5, y: 0.5 }, et v4_negative_prompt.char_captions reçoit des chaînes vides "".',
    fix:
      'Activation de use_coords: true (1: 0.50 / 2: 0.32 & 0.68 / 3: 0.22, 0.50, 0.78 + x/y custom), support de undesired par personnage avec filtre bleed-safe en contact rapproché et règles NSFW/déshabillage.',
  },
  {
    id: 'bug-npc-detect',
    lineRef: 'index.js:9064–9085',
    title: 'Quatre slots NPC manuels sans détection automatique',
    symptom: 'Chaque nouveau personnage demande une création manuelle et aucune gestion des personnages connus.',
    cause:
      'La boucle NPC est figée à for (let i = 0; i < 4; i++) sans scanner le chat ni demander si le personnage vient d’un anime, manga, jeu, film, série ou célébrité.',
    fix:
      'Détecteur automatique dans les messages du chat + fenêtre modale demandant si le personnage est connu (nom + série) vs OC / live-action (description 100 % visuelle), sauvegardé automatiquement et réutilisé.',
  },
  {
    id: 'bug-no-bg',
    lineRef: 'index.js (absent)',
    title: 'Aucune gestion ni génération des backgrounds',
    symptom: 'Quand la scène change de lieu ou qu’il se met à pleuvoir, le décor de SillyTavern reste figé.',
    cause:
      'L’extension v3.4.0 n’intègre ni champ bg_prompt/bg_name ni appel à la commande /bg de SillyTavern.',
    fix:
      'Générateur de background dédié (ratio 16:9, "no humans, scenery", style angrymiloras conservé), déclenché par mot-clé lieu/météo ou instruction JSON, avec cache et changement automatique /bg.',
  },
  {
    id: 'bug-proxy-405',
    lineRef: 'index.js:2126 & 3130',
    title: 'Erreur 405 Method Not Allowed sur le proxy Prompt Model',
    symptom: 'Connection failed: Prompt Model API error (405): method_not_allowed même sur l’extension d’origine.',
    cause:
      'Prompt Model retire /v1 de l’URL et force toujours le protocole Gemini (/v1beta/models/...:generateContent), incompatible avec les proxies OpenAI/DeepSeek.',
    fix:
      'Mode Auto / OpenAI-compatible intégré qui bascule vers /v1/chat/completions dès un 405/404, conserve l’URL fournie et ajoute une interface simple en français avec test direct.',
  },
];

export const NOVEL_MODEL_LABELS: Record<NovelOpusSettings['model'], string> = {
  'nai-diffusion-4-5-full': 'NovelAI V4.5 Full',
  'nai-diffusion-4-5-curated': 'NovelAI V4.5 Curated',
  'nai-diffusion-5-full': 'NovelAI V5 Full',
  'nai-diffusion-5-curated': 'NovelAI V5 Curated',
};

export const NOVEL_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9'];
export const NOVEL_SAMPLERS: Record<string, string> = {
  k_euler_ancestral: 'Euler Ancestral',
  k_euler: 'Euler',
  k_dpmpp_2s_ancestral: 'DPM++ 2S Ancestral',
  k_dpmpp_2m_sde: 'DPM++ 2M SDE',
  k_dpmpp_2m: 'DPM++ 2M',
  k_dpmpp_sde: 'DPM++ SDE',
};
export const NOVEL_SCHEDULES: Record<string, string> = {
  karras: 'Karras',
  native: 'Native',
  exponential: 'Exponential',
  polyexponential: 'Polyexponential',
};
