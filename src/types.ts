export type CharacterRole = 'user' | 'bot' | 'npc';

export type CharacterOrigin =
  | 'known_anime_game' // Anime, manga, video game (Danbooru canonical tag allowed)
  | 'oc' // Original character (visual tags ONLY, never name)
  | 'live_action'; // Movie, TV show, book, real celebrity (visual tags ONLY, never actor/name)

export interface CharacterProfile {
  id: string;
  role: CharacterRole;
  name: string;
  aliases: string;
  origin: CharacterOrigin;
  series?: string;
  canonicalTag?: string; // e.g., "gojo_satoru" or "makima_(chainsaw_man)"
  genderTag: '1girl' | '1boy' | 'other';
  appearanceTags: string; // Concrete visual traits (hair color/length/texture, eyes, skin, build, age, features)
  defaultHairstyle: string; // Held separately per rule 9 (hairstyle continuity)
  outfitTags: string; // Established outfit and exact garment colors
  extraNegatives: string; // Per-character undesired (never global anatomy!)
  // Bleed-safe metadata used when close-contact is active
  hairColorGroup: string;
  skinColorTag: string;
  // Optional Precise Reference (Anlas mode)
  preciseRefEnabled: boolean;
  preciseRefStrength: number; // 0..1
  preciseRefFidelity: number; // 0..1
  preciseRefDataUrl?: string;
  alwaysSend: boolean;
}

export interface BackgroundPreset {
  id: string;
  name: string;
  keywords: string; // comma-separated triggers in RP (e.g. "pluie, orage, rain, storm")
  prompt: string; // scenery prompt (no humans, scenery)
  weather: string;
  timeOfDay: string;
}

export interface NovelOpusSettings {
  model:
    | 'nai-diffusion-4-5-full'
    | 'nai-diffusion-4-5-curated'
    | 'nai-diffusion-5-full'
    | 'nai-diffusion-5-curated';
  steps: number;
  promptGuidance: number; // scale
  guidanceRescale: number; // cfg_rescale
  ucPreset: number; // 0 = Heavy (user's choice)
  sampler: string;
  noiseSchedule: string;
  resolution: 'normal' | 'large';
  defaultRatio: string;
  rotateRatio: boolean;
  opusOnlyGuard: boolean;
  // Style Lock (fixes the drifting style bug!)
  positivePrefix: string;
  negativePrompt: string;
  lockStyleIgnoreLlm: boolean;
  stripMuddyPainterlyTags: boolean;
  deduplicateLighting: boolean;
  // Reference mode
  referenceMode: 'tags_only' | 'multi_precise';
  preciseGlobalCapAnlas: boolean; // keep character mode only (never character&style)
  // Auto NPC Detection
  autoDetectNpc: boolean;
  npcAskKnownCharacter: boolean;
  npcSaveAutomatically: boolean;
  // Auto Background Generation
  autoBackgroundEnabled: boolean;
  autoBackgroundApplyBgCommand: boolean;
  backgroundRatio: string;
  backgroundKeepMainArtist: boolean;
  backgroundArtistPrefix: string;
  backgroundNegativeExtra: string;
  backgroundStyleSuffix: string;
  // Prompt Model
  proxyProtocol: 'auto' | 'openai' | 'gemini';
  promptModelName: string;
  promptModelTag: string;
  customPromptRules: string;
}

export interface StudioConfig {
  settings: NovelOpusSettings;
  characters: CharacterProfile[];
  backgrounds: BackgroundPreset[];
}

export interface SimulationState {
  activeCharacterIds: string[];
  framing:
    | 'close-up'
    | 'portrait'
    | 'upper body'
    | 'cowboy shot'
    | 'full body'
    | 'wide shot';
  cameraAngle:
    | 'three-quarter view'
    | 'from side'
    | 'from above'
    | 'over the shoulder'
    | 'pov';
  settingText: string;
  lightingText: string;
  weatherText: string;
  rogueLlmStyle: string;
  closeContact: boolean;
  nsfwScene: boolean;
  undressedCharacterIds: string[];
  poseByCharId: Record<string, string>;
  expressionByCharId: Record<string, string>;
  hairOverrideByCharId: Record<string, string>;
  backgroundChanged: boolean;
  backgroundName: string;
}

export interface RuleCheckResult {
  id: string;
  rule: string;
  status: 'pass' | 'warn';
  detail: string;
}

export interface OriginalBugAudit {
  id: string;
  lineRef: string;
  title: string;
  symptom: string;
  cause: string;
  fix: string;
}
