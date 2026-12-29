import {
  CharacterProfile,
  NovelOpusSettings,
  RuleCheckResult,
  SimulationState,
} from '../types';

const MUDDY_PAINTERLY_REGEX =
  /\b(soft painterly shading|oil painting|painterly shading|muddy watercolor|thick impasto)\b/gi;

const NSFW_BLOCKED_NEGATIVES = [
  'nude',
  'nudity',
  'nipples',
  'explicit',
  'sex',
  'penis',
  'erection',
  'cum',
  'bodily fluids',
];

const GLOBAL_ANATOMY_NEGATIVES = [
  'bad hands',
  'bad anatomy',
  'extra fingers',
  'extra arms',
  'weird pose',
  'extra digits',
  'missing fingers',
  'fused limbs',
];

const COMMON_STOP_WORDS = new Set([
  'The', 'This', 'That', 'When', 'Where', 'What', 'With', 'From', 'Into', 'Over',
  'Then', 'They', 'Their', 'There', 'Here', 'After', 'Before', 'While', 'Still',
  'Suddenly', 'Inside', 'Outside', 'Quiet', 'Maybe', 'Just', 'Look', 'Stop',
  'Elle', 'Lui', 'Nous', 'Vous', 'Mais', 'Donc', 'Puis', 'Alors', 'Dans', 'Pour',
  'Avec', 'Sans', 'Sous', 'Vers', 'Chez', 'Comme', 'Quand', 'Parce', 'Cette', 'Ces',
  'Tout', 'Tous', 'Toute', 'Rien', 'Bien', 'Plus', 'Moins', 'Très', 'Encore',
  'Soudain', 'Pendant', 'Avant', 'Après', 'Même', 'Aussi', 'Déjà', 'Jamais',
  'Toujours', 'Bonjour', 'Merci', 'Oui', 'Non', 'Lundi', 'Mardi', 'Mercredi',
  'Jeudi', 'Vendredi', 'Samedi', 'Dimanche', 'Paris', 'Tokyo', 'Lyon', 'Londres',
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août',
  'Septembre', 'Octobre', 'Novembre', 'Décembre',
]);

function splitTags(text: string): string[] {
  return text
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function dedupeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of tags) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(tag);
    }
  }
  return out;
}

function spacedXCoords(count: number): number[] {
  if (count <= 1) return [0.5];
  if (count === 2) return [0.32, 0.68];
  if (count === 3) return [0.22, 0.5, 0.78];
  const step = 0.72 / (count - 1);
  return Array.from({ length: count }, (_, i) => Number((0.14 + step * i).toFixed(2)));
}

function ratioToSize(ratio: string): [number, number] {
  const map: Record<string, [number, number]> = {
    '1:1': [1024, 1024],
    '2:3': [832, 1216],
    '3:2': [1216, 832],
    '3:4': [896, 1152],
    '4:3': [1152, 896],
    '4:5': [960, 1216],
    '5:4': [1216, 960],
    '9:16': [768, 1344],
    '16:9': [1344, 768],
  };
  return map[ratio] ?? [832, 1216];
}

export function cleanBaseTags(raw: string, stripMuddy: boolean, dedupeLight: boolean): string[] {
  let cleaned = raw;
  if (stripMuddy) {
    cleaned = cleaned.replace(MUDDY_PAINTERLY_REGEX, '');
  }
  let tags = splitTags(cleaned);
  if (dedupeLight) {
    const lightSignatures = new Set<string>();
    tags = tags.filter((tag) => {
      if (!/lighting|light\b/i.test(tag)) return true;
      const sig = tag
        .toLowerCase()
        .split(/\s+/)
        .sort()
        .join(' ');
      if (lightSignatures.has(sig)) return false;
      lightSignatures.add(sig);
      return true;
    });
  }
  return dedupeTags(tags);
}

export function buildCharacterPositiveCaption(
  char: CharacterProfile,
  sim: SimulationState
): string {
  const isUndressed = sim.undressedCharacterIds.includes(char.id);
  const parts: string[] = [];

  if (char.origin === 'known_anime_game' && char.canonicalTag?.trim()) {
    parts.push(...splitTags(char.canonicalTag));
  }

  parts.push(...splitTags(char.appearanceTags));

  const hairOverride = sim.hairOverrideByCharId[char.id]?.trim();
  const hair = hairOverride || char.defaultHairstyle;
  if (hair) {
    parts.push(...splitTags(hair));
  }

  if (isUndressed) {
    parts.push('completely nude', 'naked');
  } else if (char.outfitTags) {
    parts.push(...splitTags(char.outfitTags));
  }

  const pose = sim.poseByCharId[char.id]?.trim();
  if (pose) parts.push(...splitTags(pose));

  const expression = sim.expressionByCharId[char.id]?.trim();
  if (expression && sim.cameraAngle !== 'over the shoulder') {
    parts.push(...splitTags(expression));
  } else if (expression && char.role !== 'user') {
    parts.push(...splitTags(expression));
  }

  return dedupeTags(parts).join(', ');
}

export function buildCharacterNegativeCaption(
  char: CharacterProfile,
  otherChars: CharacterProfile[],
  sim: SimulationState
): string {
  const isUndressed = sim.undressedCharacterIds.includes(char.id);
  const positiveLower = buildCharacterPositiveCaption(char, sim).toLowerCase();

  let negs = splitTags(char.extraNegatives).filter(
    (tag) => !GLOBAL_ANATOMY_NEGATIVES.includes(tag.toLowerCase())
  );

  if (isUndressed) {
    negs.push('clothed', 'shirt', 't-shirt', 'pants', 'underwear');
  }

  // Close-contact bleed-safe rule (Rule 5): NEVER put partner's hair/skin color in UC when touching/close
  if (sim.closeContact && otherChars.length > 0) {
    const partnerColors = new Set<string>();
    for (const other of otherChars) {
      if (other.hairColorGroup) partnerColors.add(other.hairColorGroup.toLowerCase().trim());
      if (other.skinColorTag) partnerColors.add(other.skinColorTag.toLowerCase().trim());
    }
    negs = negs.filter((tag) => !partnerColors.has(tag.toLowerCase()));
  }

  // Conflict-free rule (Rule 5): drop any negative tag present in the positive caption
  negs = negs.filter((tag) => !positiveLower.includes(tag.toLowerCase()));

  return dedupeTags(negs).join(', ');
}

export function computeAnlasEstimate(settings: NovelOpusSettings, activeRefsCount: number): number {
  const [w, h] = ratioToSize(settings.defaultRatio);
  const pixels = w * h;
  const opusBaseFree = pixels <= 1048576 && settings.steps <= 28 && settings.resolution === 'normal';
  const baseCost = opusBaseFree
    ? 0
    : Math.max(Math.ceil(2.951823174884865e-6 * pixels + 5.753298233447344e-7 * pixels * settings.steps), 2);
  const preciseCost = settings.referenceMode === 'multi_precise' ? activeRefsCount * 5 : 0;
  return baseCost + preciseCost;
}

export function buildComparisonPayloads(
  settings: NovelOpusSettings,
  characters: CharacterProfile[],
  sim: SimulationState
) {
  const isPov = sim.cameraAngle === 'pov';
  const selected = characters.filter((c) => sim.activeCharacterIds.includes(c.id));
  // Rule 2: In POV, suppress viewer (user) duplicate full-body caption
  const renderedChars = isPov ? selected.filter((c) => c.role !== 'user') : selected;
  const [width, height] = ratioToSize(settings.defaultRatio);
  const v5 = settings.model.startsWith('nai-diffusion-5');

  const rawSceneTags = [
    renderedChars.filter((c) => c.genderTag === '1girl').length > 0
      ? `${renderedChars.filter((c) => c.genderTag === '1girl').length}girl${renderedChars.filter((c) => c.genderTag === '1girl').length > 1 ? 's' : ''}`
      : '',
    renderedChars.filter((c) => c.genderTag === '1boy').length > 0
      ? `${renderedChars.filter((c) => c.genderTag === '1boy').length}boy${renderedChars.filter((c) => c.genderTag === '1boy').length > 1 ? 's' : ''}`
      : '',
    sim.framing,
    sim.cameraAngle,
    isPov ? 'first-person view, looking at viewer' : renderedChars.length >= 2 ? 'eye contact, facing each other' : '',
    sim.framing !== 'wide shot' ? 'detailed eyes' : '',
    sim.settingText,
    sim.lightingText,
    sim.weatherText,
    sim.nsfwScene ? 'uncensored' : '',
  ]
    .filter(Boolean)
    .join(', ');

  // ORIGINAL v3.4.0 PAYLOAD (reproduces actual lines 6521-6579 of aceeenvw/notsosillynotsoimages)
  const originalScene = [
    settings.positivePrefix,
    sim.rogueLlmStyle, // BUG: LLM style overwrites user artist style!
    rawSceneTags,
  ]
    .filter(Boolean)
    .join(', ');

  const originalDescriptions = selected.map((c) =>
    [c.appearanceTags, c.defaultHairstyle].filter(Boolean).join(', ')
  );

  const originalPayload = {
    action: 'generate',
    input: originalScene,
    model: settings.model,
    parameters: {
      params_version: 3,
      width,
      height,
      n_samples: 1,
      steps: settings.steps,
      scale: v5 ? 4 : settings.promptGuidance,
      // Missing cfg_rescale!
      ...(v5 ? { ucPreset: 3, qualityToggle: false } : {}),
      negative_prompt: settings.negativePrompt,
      use_coords: false,
      v4_prompt: {
        caption: {
          base_caption: originalScene,
          char_captions: originalDescriptions.map((char_caption) => ({
            char_caption,
            centers: [{ x: 0.5, y: 0.5 }],
          })),
        },
        use_coords: false,
        use_order: true,
      },
      v4_negative_prompt: {
        caption: {
          base_caption: settings.negativePrompt,
          char_captions: originalDescriptions.map(() => ({
            char_caption: '',
            centers: [{ x: 0.5, y: 0.5 }],
          })),
        },
      },
      ...(settings.referenceMode === 'multi_precise'
        ? {
            director_reference_images: ['<single_global_ref_only>'],
            director_reference_descriptions: [
              { caption: { base_caption: 'character&style', char_captions: [] }, legacy_uc: false },
            ],
            director_reference_strength_values: [1],
          }
        : {}),
    },
  };

  // PATCHED OPUS PRO PAYLOAD
  const prefixTags = splitTags(settings.positivePrefix);
  const llmStyleInjected = settings.lockStyleIgnoreLlm ? '' : sim.rogueLlmStyle;
  const patchedBaseCaption = dedupeTags([
    ...prefixTags,
    ...cleanBaseTags(
      [llmStyleInjected, rawSceneTags].filter(Boolean).join(', '),
      settings.stripMuddyPainterlyTags,
      settings.deduplicateLighting
    ),
  ]).join(', ');

  let patchedNegTags = splitTags(settings.negativePrompt);
  if (!isPov && renderedChars.length >= 2 && !patchedNegTags.some((t) => /looking at viewer/i.test(t))) {
    patchedNegTags.push('looking at viewer');
  }
  if (sim.nsfwScene) {
    patchedNegTags = patchedNegTags.filter(
      (t) => !NSFW_BLOCKED_NEGATIVES.includes(t.toLowerCase())
    );
    if (!patchedNegTags.some((t) => /censored bar/i.test(t))) {
      patchedNegTags.push('censored bar', 'mosaic censoring');
    }
  }
  const patchedNegative = dedupeTags(patchedNegTags).join(', ');

  const xs = spacedXCoords(renderedChars.length);
  const charCaptions = renderedChars.map((c, idx) => ({
    char_caption: buildCharacterPositiveCaption(c, sim),
    centers: [{ x: xs[idx] ?? 0.5, y: 0.5 }],
  }));

  const charNegCaptions = renderedChars.map((c, idx) => ({
    char_caption: buildCharacterNegativeCaption(
      c,
      renderedChars.filter((o) => o.id !== c.id),
      sim
    ),
    centers: [{ x: xs[idx] ?? 0.5, y: 0.5 }],
  }));

  const preciseRefs =
    settings.referenceMode === 'multi_precise'
      ? renderedChars.filter((c) => c.preciseRefEnabled)
      : [];

  const patchedPayload = {
    action: 'generate',
    input: patchedBaseCaption,
    model: settings.model,
    parameters: {
      params_version: 3,
      width,
      height,
      n_samples: 1,
      steps: settings.steps,
      scale: settings.promptGuidance,
      cfg_rescale: settings.guidanceRescale,
      ucPreset: settings.ucPreset,
      qualityToggle: false,
      sampler: settings.sampler,
      noise_schedule: settings.noiseSchedule,
      negative_prompt: patchedNegative,
      use_coords: renderedChars.length > 1,
      v4_prompt: {
        caption: {
          base_caption: patchedBaseCaption,
          char_captions: charCaptions,
        },
        use_coords: renderedChars.length > 1,
        use_order: true,
      },
      v4_negative_prompt: {
        caption: {
          base_caption: patchedNegative,
          char_captions: charNegCaptions,
        },
      },
      ...(preciseRefs.length > 0
        ? {
            director_reference_images: preciseRefs.map((r) => `<ref_${r.role}_${r.name.toLowerCase().replace(/\s+/g, '_')}>`),
            director_reference_descriptions: preciseRefs.map(() => ({
              caption: { base_caption: 'character', char_captions: [] },
              legacy_uc: false,
            })),
            director_reference_information_extracted: preciseRefs.map(() => 1),
            director_reference_strength_values: preciseRefs.map((r) => r.preciseRefStrength),
            director_reference_secondary_strength_values: preciseRefs.map((r) =>
              v5 ? 0 : Number((1 - r.preciseRefFidelity).toFixed(2))
            ),
            normalize_reference_strength_multiple: true,
          }
        : {}),
    },
  };

  // Optional auto-background payload
  const [bgW, bgH] = ratioToSize(settings.backgroundRatio);
  const bgArtistTags = splitTags(
    settings.backgroundKeepMainArtist !== false
      ? settings.positivePrefix
      : settings.backgroundArtistPrefix || settings.positivePrefix
  );
  const bgPayload =
    settings.autoBackgroundEnabled && sim.backgroundChanged
      ? {
          command: `/bg ${sim.backgroundName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`,
          width: bgW,
          height: bgH,
          steps: settings.steps,
          scale: settings.promptGuidance,
          cfg_rescale: settings.guidanceRescale,
          ucPreset: settings.ucPreset,
          input: dedupeTags([
            ...bgArtistTags,
            ...splitTags(settings.backgroundStyleSuffix),
            ...splitTags(sim.settingText),
            ...splitTags(sim.weatherText),
            ...splitTags(sim.lightingText),
          ]).join(', '),
          negative_prompt: dedupeTags([
            ...splitTags(settings.negativePrompt),
            ...splitTags(settings.backgroundNegativeExtra),
          ]).join(', '),
        }
      : null;

  // Live Rule Validation Checks
  const checks: RuleCheckResult[] = [
    {
      id: 'style-lock',
      rule: 'Verrouillage du style (0.85::artist::)',
      status: settings.lockStyleIgnoreLlm ? 'pass' : 'warn',
      detail: settings.lockStyleIgnoreLlm
        ? `Le style parasite du LLM ("${sim.rogueLlmStyle.slice(0, 32)}...") est bloqué.`
        : 'Le champ style du LLM est injecté et risque de déformer le rendu.',
    },
    {
      id: 'oc-name-leak',
      rule: 'Règle 1 — Protection noms OC / live-action',
      status: renderedChars.every((c) => {
        if (c.origin === 'known_anime_game') return true;
        return !c.appearanceTags.toLowerCase().includes(c.name.toLowerCase());
      })
        ? 'pass'
        : 'warn',
      detail: 'Aucun nom d’OC ou d’acteur injecté dans les tags visuels.',
    },
    {
      id: 'eye-contact',
      rule: 'Règle 3 — Contact visuel & anti-regard caméra',
      status:
        isPov || renderedChars.length < 2 || patchedNegative.includes('looking at viewer')
          ? 'pass'
          : 'warn',
      detail: isPov
        ? 'Mode POV actif : "looking at viewer" autorisé et persona retiré.'
        : 'Interaction hors-POV : "eye contact, facing each other" + "looking at viewer" en négatif.',
    },
    {
      id: 'bleed-safe',
      rule: 'Règle 5 — Anti-bavure (contact rapproché)',
      status: 'pass',
      detail: sim.closeContact
        ? 'Couleurs cheveux/peau des partenaires automatiquement retirées des Undesired individuels.'
        : 'Personnages espacés : exclusions chromatiques conservées.',
    },
    {
      id: 'ref-mode',
      rule: 'Mode de référence & coût Opus',
      status: settings.referenceMode === 'tags_only' ? 'pass' : 'warn',
      detail:
        settings.referenceMode === 'tags_only'
          ? '0 Anlas par image (Opus gratuit) avec coordonnées X/Y et captions séparées.'
          : `${preciseRefs.length} Precise Reference(s) en mode "character" strict (+${preciseRefs.length * 5} Anlas/image).`,
    },
    {
      id: 'nsfw-clean',
      rule: 'Règle 8 — Cohérence négatifs adultes',
      status: 'pass',
      detail: sim.nsfwScene
        ? 'Tags adultes retirés du negative prompt ; "censored bar, mosaic censoring" ajoutés.'
        : 'Scène standard (SFW).',
    },
  ];

  return {
    originalPayload,
    patchedPayload,
    bgPayload,
    checks,
    anlasEstimate: computeAnlasEstimate(settings, preciseRefs.length),
    preciseRefsCount: preciseRefs.length,
  };
}

/**
 * Deterministic NPC detector mirroring what our SillyTavern extension runs on incoming RP messages.
 * Extracts dialogue/action proper nouns not already present in the saved character library.
 */
export function detectNewNpcsFromText(
  text: string,
  existingCharacters: CharacterProfile[]
): string[] {
  const known = new Set<string>();
  for (const c of existingCharacters) {
    known.add(c.name.toLowerCase().trim());
    for (const alias of splitTags(c.aliases)) {
      known.add(alias.toLowerCase().trim());
    }
  }

  const candidates = new Map<string, number>();

  // 1. Strong signal: speaker tags like "Kenji:" or "**Kenji**"
  const speakerMatches = text.matchAll(/(?:^|[\n*])([A-ZÀ-Ÿ][a-zà-ÿ]{2,20})(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ]{2,20})?\s*(?::|»|\*\*|—)/gm);
  for (const m of speakerMatches) {
    const name = m[1].trim();
    if (!COMMON_STOP_WORDS.has(name) && !known.has(name.toLowerCase())) {
      candidates.set(name, (candidates.get(name) ?? 0) + 3);
    }
  }

  // 2. Action/introduction pattern: capitalized words appearing after verbs or mid-sentence
  const midSentence = text.matchAll(/(?<=[a-zà-ÿ,;"']\s+)([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ]{2,18})?\b/g);
  for (const m of midSentence) {
    const raw = m[1].trim();
    if (!COMMON_STOP_WORDS.has(raw) && !known.has(raw.toLowerCase())) {
      candidates.set(raw, (candidates.get(raw) ?? 0) + 1);
    }
  }

  // 3. Explicit intro pattern: "un nommé X", "appelé X", "named X", "called X"
  const introMatches = text.matchAll(/(?:nommé[e]?|appelé[e]?|named|called|rejoint|entre)\s+([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})/gi);
  for (const m of introMatches) {
    const raw = m[1].charAt(0).toUpperCase() + m[1].slice(1);
    if (!COMMON_STOP_WORDS.has(raw) && !known.has(raw.toLowerCase())) {
      candidates.set(raw, (candidates.get(raw) ?? 0) + 4);
    }
  }

  return Array.from(candidates.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
    .slice(0, 8);
}

/**
 * Generates a ready-to-save Danbooru-style character sheet draft from user input.
 */
export function draftNpcCharacter(params: {
  name: string;
  origin: CharacterProfile['origin'];
  series: string;
  gender: CharacterProfile['genderTag'];
  hair: string;
  eyes: string;
  outfit: string;
}): CharacterProfile {
  const slugName = params.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const slugSeries = params.series
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  const isKnown = params.origin === 'known_anime_game' && Boolean(slugName);
  const hairTags = params.hair.trim() || 'short dark hair';
  const eyeTags = params.eyes.trim() || 'brown eyes';
  const outfitTags = params.outfit.trim() || 'casual dark jacket, trousers';

  const appearanceParts = [
    params.gender,
    hairTags,
    eyeTags,
    params.origin === 'live_action' ? 'realistic proportions, natural facial features' : 'distinctive features',
  ].filter(Boolean);

  return {
    id: `npc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role: 'npc',
    name: params.name.trim(),
    aliases: params.name.trim(),
    origin: params.origin,
    series: params.series.trim(),
    canonicalTag: isKnown ? [slugName, slugSeries].filter(Boolean).join(', ') : '',
    genderTag: params.gender,
    appearanceTags: appearanceParts.join(', '),
    defaultHairstyle: hairTags.toLowerCase().includes('long')
      ? 'loose hair, natural bangs'
      : 'natural short hair',
    outfitTags,
    extraNegatives: '',
    hairColorGroup: hairTags.split(',')[0]?.trim() || '',
    skinColorTag: '',
    preciseRefEnabled: false,
    preciseRefStrength: 0.8,
    preciseRefFidelity: 0.85,
    alwaysSend: false,
  };
}
