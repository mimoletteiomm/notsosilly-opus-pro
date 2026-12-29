import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import type { StudioConfig } from '../src/types';

const BASE_DIR = path.resolve(process.cwd(), 'extension-base');

export interface PatchRecord {
  id: string;
  title: string;
  target: string;
  applied: boolean;
  summary: string;
  beforeSnippet: string;
  afterSnippet: string;
}

export function buildPatchedExtensionFiles(config: StudioConfig): {
  indexJs: string;
  styleCss: string;
  manifestJson: string;
  readmeFr: string;
  promptRulesMd: string;
  configJson: string;
  patches: PatchRecord[];
} {
  const rawIndex = fs.readFileSync(path.join(BASE_DIR, 'index.js'), 'utf8');
  const rawStyle = fs.readFileSync(path.join(BASE_DIR, 'style.css'), 'utf8');
  const rawManifest = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'manifest.json'), 'utf8'));

  let patched = rawIndex;
  const patches: PatchRecord[] = [];

  // -------------------------------------------------------------------------
  // PATCH 1: NovelAI Sampling (Steps 28, Guidance 5, Rescale 0, UC Preset 0)
  // -------------------------------------------------------------------------
  const samplingBefore = `    return {
        steps: medium ? 14 : Math.max(1, Math.round(pick(settings.novelSteps, settings.novelOpusOnly === false ? 50 : 28, v5 ? 28 : 23))),
        scale: pick(settings.novelScale, 10, v5 ? 4 : 5),
        sampler: !medium && valid(NOVEL_SAMPLERS, settings.novelSampler) ? settings.novelSampler : defaultSettings.novelSampler,
        schedule: valid(NOVEL_SCHEDULES, settings.novelSchedule) ? settings.novelSchedule : defaultSettings.novelSchedule,
    };`;
  const samplingAfter = `    const _opusCfg = window.IIGOpusPro?.getConfig?.()?.settings || {};
    return {
        steps: medium ? 14 : Math.max(1, Math.round(pick(settings.novelSteps ?? _opusCfg.steps, settings.novelOpusOnly === false ? 50 : 28, 28))),
        scale: pick(settings.novelScale ?? _opusCfg.promptGuidance, 10, 5),
        cfgRescale: pick(_opusCfg.guidanceRescale, 1, 0),
        ucPreset: Number.isFinite(_opusCfg.ucPreset) ? Math.max(0, Math.min(3, Math.round(_opusCfg.ucPreset))) : 0,
        sampler: !medium && valid(NOVEL_SAMPLERS, settings.novelSampler) ? settings.novelSampler : (_opusCfg.sampler || defaultSettings.novelSampler),
        schedule: valid(NOVEL_SCHEDULES, settings.novelSchedule) ? settings.novelSchedule : (_opusCfg.noiseSchedule || defaultSettings.novelSchedule),
    };`;
  const p1Applied = patched.includes(samplingBefore);
  if (p1Applied) patched = patched.replace(samplingBefore, samplingAfter);
  patches.push({
    id: 'patch-sampling',
    title: 'Paramètres NovelAI Opus exacts (cfg_rescale & ucPreset)',
    target: 'index.js — novelSampling()',
    applied: p1Applied,
    summary: 'Ajoute guidance_rescale (0), ucPreset (0 sur V4.5 et V5), Steps 28 et Prompt guidance 5 par défaut.',
    beforeSnippet: samplingBefore.trim(),
    afterSnippet: samplingAfter.trim(),
  });

  // -------------------------------------------------------------------------
  // PATCH 2: normalizeCast (preserve x, y, undesired + up to 8 characters)
  // -------------------------------------------------------------------------
  const castBefore = `function normalizeCast(value) {
    if (!Array.isArray(value)) return [];
    const text = (field, max) => typeof field === 'string' ? field.trim().slice(0, max) : '';
    return value.map(person => person && typeof person === 'object' ? {
        name: text(person.name, 80), tags: text(person.tags, 1000), hair: text(person.hair, 200),
    } : null).filter(person => person?.name).slice(0, 6).map(({ name, tags, hair }) => ({ name, tags, ...(hair && { hair }) }));
}`;
  const castAfter = `function normalizeCast(value) {
    if (!Array.isArray(value)) return [];
    const text = (field, max) => typeof field === 'string' ? field.trim().slice(0, max) : '';
    const coord = v => (Number.isFinite(Number(v)) ? Math.min(1, Math.max(0, Number(v))) : null);
    return value.map(person => person && typeof person === 'object' ? {
        name: text(person.name, 80),
        tags: text(person.tags, 1200),
        hair: text(person.hair, 200),
        undesired: text(person.undesired, 600),
        x: coord(person.x),
        y: coord(person.y),
    } : null).filter(person => person?.name).slice(0, 8).map(({ name, tags, hair, undesired, x, y }) => ({
        name,
        tags,
        ...(hair && { hair }),
        ...(undesired && { undesired }),
        ...(x !== null && { x }),
        ...(y !== null && { y }),
    }));
}`;
  const p2Applied = patched.includes(castBefore);
  if (p2Applied) patched = patched.replace(castBefore, castAfter);
  patches.push({
    id: 'patch-cast',
    title: 'Support des coordonnées X/Y et Undesired par personnage',
    target: 'index.js — normalizeCast()',
    applied: p2Applied,
    summary: 'Conserve les champs x, y, undesired et porte la limite à 8 personnages dans le cast.',
    beforeSnippet: castBefore.trim(),
    afterSnippet: castAfter.trim(),
  });

  // -------------------------------------------------------------------------
  // PATCH 3: Lock Style + Ignore LLM style + Strip muddy painterly tags
  // -------------------------------------------------------------------------
  const sceneBefore = `    const activeStyle = settings.novelLibrary?.find(item => item.kind === 'style' && item.id === settings.novelStyle);
    const scene = [activeStyle?.text, style, prompt].filter(Boolean).join(', ');
    const model = directNovelModel(settings.novelModel);
    const medium = model === NOVEL_MEDIUM, v5 = isNovelV5(model);
    const negative = medium ? NOVEL_MEDIUM_UC : settings.novelLibrary?.find(item => item.kind === 'negative' && item.id === settings.novelNegativeId)?.text || '';`;
  const sceneAfter = `    const _opus = window.IIGOpusPro?.buildNovelOverrides?.({ prompt, style, options, settings }) || null;
    const activeStyle = settings.novelLibrary?.find(item => item.kind === 'style' && item.id === settings.novelStyle);
    const _rawStylePrefix = _opus?.positivePrefix || activeStyle?.text || '';
    const _effectiveLlmStyle = _opus?.ignoreLlmStyle ? '' : style;
    const scene = _opus?.scene || [_rawStylePrefix, _effectiveLlmStyle, prompt].filter(Boolean).join(', ');
    const model = directNovelModel(settings.novelModel);
    const medium = model === NOVEL_MEDIUM, v5 = isNovelV5(model);
    const negative = medium ? NOVEL_MEDIUM_UC : (_opus?.negative || settings.novelLibrary?.find(item => item.kind === 'negative' && item.id === settings.novelNegativeId)?.text || '');`;
  const p3Applied = patched.includes(sceneBefore);
  if (p3Applied) patched = patched.replace(sceneBefore, sceneAfter);
  patches.push({
    id: 'patch-style-lock',
    title: 'Verrouillage du style (anti-dérive angrymiloras)',
    target: 'index.js — generateDirectNovel() L6520',
    applied: p3Applied,
    summary: 'Ignore le champ style renvoyé par le LLM, nettoie les tags boueux, déduplique le lighting et retire les négatifs NSFW bloquants en scène adulte.',
    beforeSnippet: sceneBefore.trim(),
    afterSnippet: sceneAfter.trim(),
  });

  // -------------------------------------------------------------------------
  // PATCH 4: Exact NovelAI Payload (use_coords: true, char negative, multi-ref)
  // -------------------------------------------------------------------------
  const payloadBefore = `        const { steps, scale, sampler, schedule } = novelSampling(settings);`;
  const payloadAfter = `        const { steps, scale, cfgRescale, ucPreset, sampler, schedule } = novelSampling(settings);`;
  if (patched.includes(payloadBefore)) {
    patched = patched.replace(payloadBefore, payloadAfter);
  }

  const reqBefore = `        const captions = texts => texts.map(char_caption => ({ char_caption, centers: [{ x: 0.5, y: 0.5 }] }));
        const request = {
            action: 'generate', input: scene,
            model,
            parameters: { params_version: 3, width, height, n_samples: 1, steps, scale,
                seed: crypto.getRandomValues(new Uint32Array(1))[0], sampler, noise_schedule: schedule,
                ...(v5 && { ucPreset: medium ? 0 : 3, qualityToggle: false }),
                negative_prompt: negative, use_coords: false,
                v4_prompt: { caption: { base_caption: scene, char_captions: captions(descriptions) }, use_coords: false, use_order: true },
                v4_negative_prompt: { caption: { base_caption: negative, char_captions: captions(descriptions.map(() => '')) } },
                ...(reference && {
                    [v5 ? 'director_reference_images_cached' : 'director_reference_images']: [v5 ? { cache_secret_key: reference.key, data: 'director_ref_0' } : reference.base64],
                    director_reference_descriptions: [{ caption: { base_caption: novelPreciseCaption(mode, settings.novelPreciseOutfit, v5), char_captions: [] }, legacy_uc: false }],
                    director_reference_information_extracted: [1],
                    director_reference_strength_values: [novelUnit(settings.novelPreciseStrength)],
                    director_reference_secondary_strength_values: [v5 ? 0 : 1 - novelUnit(settings.novelPreciseFidelity)],
                    normalize_reference_strength_multiple: true,
                }),
            },
        };`;
  const reqAfter = `        const _opusCaptions = _opus?.charCaptions || null;
        const _opusNegCaptions = _opus?.charNegCaptions || null;
        const _useCoords = Array.isArray(_opusCaptions) ? _opusCaptions.length > 1 : false;
        const captions = texts => texts.map(char_caption => ({ char_caption, centers: [{ x: 0.5, y: 0.5 }] }));
        const _finalPosCaptions = _opusCaptions || captions(descriptions);
        const _finalNegCaptions = _opusNegCaptions || captions(descriptions.map(() => ''));
        const _multiRefs = await (window.IIGOpusPro?.resolveMultiReferences?.(options, prompt, v5) || Promise.resolve([]));
        const _hasMulti = Array.isArray(_multiRefs) && _multiRefs.length > 0;
        const request = {
            action: 'generate', input: scene,
            model,
            parameters: { params_version: 3, width, height, n_samples: 1, steps, scale,
                cfg_rescale: cfgRescale,
                seed: crypto.getRandomValues(new Uint32Array(1))[0], sampler, noise_schedule: schedule,
                ucPreset: medium ? 0 : ucPreset, qualityToggle: false,
                negative_prompt: negative, use_coords: _useCoords,
                v4_prompt: { caption: { base_caption: scene, char_captions: _finalPosCaptions }, use_coords: _useCoords, use_order: true },
                v4_negative_prompt: { caption: { base_caption: negative, char_captions: _finalNegCaptions } },
                ...(_hasMulti ? {
                    [v5 ? 'director_reference_images_cached' : 'director_reference_images']: _multiRefs.map((r, idx) => v5 ? { cache_secret_key: r.key, data: 'director_ref_' + idx } : r.base64),
                    director_reference_descriptions: _multiRefs.map(() => ({ caption: { base_caption: 'character', char_captions: [] }, legacy_uc: false })),
                    director_reference_information_extracted: _multiRefs.map(() => 1),
                    director_reference_strength_values: _multiRefs.map(r => novelUnit(r.strength)),
                    director_reference_secondary_strength_values: _multiRefs.map(r => v5 ? 0 : 1 - novelUnit(r.fidelity)),
                    normalize_reference_strength_multiple: true,
                } : (reference && {
                    [v5 ? 'director_reference_images_cached' : 'director_reference_images']: [v5 ? { cache_secret_key: reference.key, data: 'director_ref_0' } : reference.base64],
                    director_reference_descriptions: [{ caption: { base_caption: novelPreciseCaption(mode, settings.novelPreciseOutfit, v5), char_captions: [] }, legacy_uc: false }],
                    director_reference_information_extracted: [1],
                    director_reference_strength_values: [novelUnit(settings.novelPreciseStrength)],
                    director_reference_secondary_strength_values: [v5 ? 0 : 1 - novelUnit(settings.novelPreciseFidelity)],
                    normalize_reference_strength_multiple: true,
                })),
            },
        };`;
  const p4Applied = patched.includes(reqBefore);
  if (p4Applied) patched = patched.replace(reqBefore, reqAfter);
  patches.push({
    id: 'patch-payload',
    title: 'Multi-références Character strict + Coords + Negative par perso',
    target: 'index.js — generateDirectNovel() L6562–6580',
    applied: p4Applied,
    summary: 'Active use_coords: true, remplit v4_negative_prompt.char_captions (bleed-safe), et supporte plusieurs Precise References en mode "character" strict.',
    beforeSnippet: reqBefore.trim(),
    afterSnippet: reqAfter.trim(),
  });

  // Ensure V5 multipart appends ALL multi-references (not just director_ref_0)
  const mpBefore = `        if (v5 && reference) {
            body = new FormData();
            body.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }), 'blob');
            body.append('director_ref_0', reference.blob, 'blob');
        }`;
  const mpAfter = `        if (v5 && _hasMulti) {
            body = new FormData();
            body.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }), 'blob');
            _multiRefs.forEach((r, idx) => body.append('director_ref_' + idx, r.blob, 'blob'));
        } else if (v5 && reference) {
            body = new FormData();
            body.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }), 'blob');
            body.append('director_ref_0', reference.blob, 'blob');
        }`;
  if (patched.includes(mpBefore)) {
    patched = patched.replace(mpBefore, mpAfter);
  }

  // Forward pov / nsfw / bg_name / bg_prompt from instruction JSON parser
  const tagBefore = `                quality: data.quality || null,
                isNewFormat: true,`;
  const tagAfter = `                quality: data.quality || null,
                pov: Boolean(data.pov),
                nsfw: Boolean(data.nsfw),
                closeContact: Boolean(data.close_contact || data.closeContact),
                bgName: typeof data.bg_name === 'string' ? data.bg_name : '',
                bgPrompt: typeof data.bg_prompt === 'string' ? data.bg_prompt : '',
                isNewFormat: true,`;
  const p5Applied = patched.includes(tagBefore);
  if (p5Applied) patched = patched.replace(tagBefore, tagAfter);

  // Trigger optional auto-background when bgPrompt present
  const genCallBefore = `        return generateDirectNovel(prompt, style, { ...novelJob, signal: options.signal, cast }, settings);`;
  const genCallAfter = `        if (options.bgPrompt && window.IIGOpusPro?.maybeGenerateBackground) {
            window.IIGOpusPro.maybeGenerateBackground({ name: options.bgName, prompt: options.bgPrompt }, settings).catch(() => {});
        }
        return generateDirectNovel(prompt, style, { ...novelJob, signal: options.signal, cast, pov: options.pov, nsfw: options.nsfw, closeContact: options.closeContact }, settings);`;
  if (patched.includes(genCallBefore)) patched = patched.replace(genCallBefore, genCallAfter);

  patches.push({
    id: 'patch-bg-meta',
    title: 'Métadonnées pov/nsfw/bg_prompt & déclencheur Background auto',
    target: 'index.js — parse & dispatch',
    applied: p5Applied,
    summary: 'Transmet pov, nsfw, close_contact, bg_name et bg_prompt depuis le JSON vers NovelAI et déclenche le décor /bg.',
    beforeSnippet: tagBefore.trim(),
    afterSnippet: tagAfter.trim(),
  });

  // -------------------------------------------------------------------------
  // PATCH 6: Fix 405 Method Not Allowed on OpenAI-compatible Prompt Model proxies
  // -------------------------------------------------------------------------
  const normPmBefore = `function normalizePromptModelGeminiEndpoint(endpoint, stripVersion = true) {
    const base = String(endpoint || '').trim().replace(/\\/+$/, '')
        .replace(/\\/v1beta\\/models\\/.+:generateContent$/i, '')
        .replace(/\\/v1beta\\/models$/i, '')
        .replace(/\\/v1$/i, '');
    return stripVersion ? base.replace(/\\/v1beta$/i, '') : base;
}`;
  const normPmAfter = `function normalizePromptModelGeminiEndpoint(endpoint, stripVersion = true) {
    const base = String(endpoint || '').trim().replace(/\\/+$/, '')
        .replace(/\\/v1\\/chat\\/completions$/i, '')
        .replace(/\\/chat\\/completions$/i, '')
        .replace(/\\/v1beta\\/models\\/.+:generateContent$/i, '')
        .replace(/\\/v1beta\\/models$/i, '')
        .replace(/\\/v1$/i, '');
    return stripVersion ? base.replace(/\\/v1beta$/i, '') : base;
}`;
  if (patched.includes(normPmBefore)) {
    patched = patched.replace(normPmBefore, normPmAfter);
  }

  const reqPmBefore = `        const post = target => robustFetch(target, {
            method: 'POST', headers,
            body: JSON.stringify(includeBodyModel ? { ...payload, model: config.model } : payload), signal,
        });
        let response = await post(url);`;
  const reqPmAfter = `        const _opusProto = window.IIGOpusPro?.getConfig?.()?.settings?.proxyProtocol || 'auto';
        if (_opusProto === 'openai' && window.IIGOpusPro?.requestOpenAICompat) {
            return await window.IIGOpusPro.requestOpenAICompat(messages, config, signal, connectionTest);
        }
        const post = target => robustFetch(target, {
            method: 'POST', headers,
            body: JSON.stringify(includeBodyModel ? { ...payload, model: config.model } : payload), signal,
        });
        let response = await post(url);
        if (!response.ok && [404, 405].includes(response.status) && !googleEndpoint && window.IIGOpusPro?.requestOpenAICompat) {
            response.iigDiscard?.();
            try {
                return await window.IIGOpusPro.requestOpenAICompat(messages, config, signal, connectionTest);
            } catch (_oaErr) {
                // Keep original error path if OpenAI-compatible fallback also fails
            }
        }`;
  const p6Applied = patched.includes(reqPmBefore);
  if (p6Applied) patched = patched.replace(reqPmBefore, reqPmAfter);

  patches.push({
    id: 'patch-proxy-405',
    title: 'Correction erreur 405 Proxy (OpenAI-compatible / DeepSeek)',
    target: 'index.js — requestPromptModelGemini() L3130',
    applied: p6Applied,
    summary: 'La v3.4.0 forçait toujours l’URL Gemini /v1beta/...:generateContent, provoquant une erreur 405 sur les proxies OpenAI/DeepSeek. Bascule automatiquement sur /v1/chat/completions et nettoie /chat/completions.',
    beforeSnippet: reqPmBefore.trim(),
    afterSnippet: reqPmAfter.trim(),
  });

  // -------------------------------------------------------------------------
  // PATCH 7: Direct title rename + guaranteed mount inside createSettingsUI()
  // -------------------------------------------------------------------------
  patched = patched.replaceAll('⊹ INLINE IMAGE GENERATION ⊹', '⊹ OPUS PRO (MODE SIMPLE) ⊹');
  const uiHookBefore = `    bindSettingsEvents();
    renderRefSlots();
    applyLowPowerMode();`;
  const uiHookAfter = `    bindSettingsEvents();
    renderRefSlots();
    applyLowPowerMode();
    try { window.IIGOpusPro?.mountSimplePanel?.(); } catch (_err) { console.warn('[OpusPro] mount error:', _err); }`;
  const p7Applied = patched.includes(uiHookBefore);
  if (p7Applied) patched = patched.replace(uiHookBefore, uiHookAfter);

  patches.push({
    id: 'patch-simple-ui',
    title: 'Panneau simple en français intégré directement dans createSettingsUI()',
    target: 'index.js — createSettingsUI() L9626',
    applied: p7Applied,
    summary: 'Renomme le tiroir en OPUS PRO (MODE SIMPLE) et monte les 4 onglets tactiles (Départ, Persos, Proxy, Style) instantanément dès l’ouverture de SillyTavern.',
    beforeSnippet: uiHookBefore.trim(),
    afterSnippet: uiHookAfter.trim(),
  });

  // -------------------------------------------------------------------------
  // COMPANION MODULE: Persistent Characters/NPCs, Auto-Detector Modal,
  // Style Lock Engine, Multi-Ref Resolver & Auto-Background /bg Switcher
  // -------------------------------------------------------------------------
  const embeddedConfig = JSON.stringify(config, null, 2);
  const companionModule = `

/* ==========================================================================
 * NotSoSilly Opus Pro Module
 * Fork enhancement for aceeenvw/notsosillynotsoimages v3.4.0 (AGPL-3.0-only)
 * Original credits: aceenvw (Inline Image Generation), 0xl0cal & Astera (SillyImages)
 * ========================================================================== */
(function initIIGOpusPro() {
  const STORAGE_KEY = 'iig_opus_pro_config_v1';
  const BG_CACHE_KEY = 'iig_opus_pro_bg_cache_v1';
  const DEFAULT_SEED_CONFIG = ${embeddedConfig};

  const MUDDY_RE = /\\b(soft painterly shading|oil painting|painterly shading|muddy watercolor|thick impasto)\\b/gi;
  const NSFW_DROP_NEG = new Set(['nude', 'nudity', 'nipples', 'explicit', 'sex', 'penis', 'erection', 'cum', 'bodily fluids']);
  const GLOBAL_NEG = new Set(['bad hands', 'bad anatomy', 'extra fingers', 'extra arms', 'weird pose', 'extra digits', 'missing fingers', 'fused limbs']);
  const STOP_WORDS = new Set(['The','This','That','When','Where','What','With','From','Into','Over','Then','They','Their','There','Here','After','Before','While','Elle','Lui','Nous','Vous','Mais','Donc','Puis','Alors','Dans','Pour','Avec','Sans','Sous','Vers','Chez','Comme','Quand','Parce','Cette','Tout','Tous','Toute','Rien','Bien','Plus','Moins','Soudain','Bonjour','Merci','Oui','Non','Paris','Tokyo','Lyon']);

  const splitTags = t => String(t || '').split(',').map(x => x.trim()).filter(Boolean);
  const dedupeTags = arr => {
    const seen = new Set();
    return arr.filter(tag => {
      const k = tag.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  const spacedX = n => n <= 1 ? [0.5] : n === 2 ? [0.32, 0.68] : n === 3 ? [0.22, 0.5, 0.78] : Array.from({ length: n }, (_, i) => Number((0.14 + (0.72 / (n - 1)) * i).toFixed(2)));

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          settings: { ...DEFAULT_SEED_CONFIG.settings, ...(parsed.settings || {}) },
          characters: Array.isArray(parsed.characters) ? parsed.characters : DEFAULT_SEED_CONFIG.characters,
          backgrounds: Array.isArray(parsed.backgrounds) ? parsed.backgrounds : DEFAULT_SEED_CONFIG.backgrounds,
        };
      }
    } catch (_) {}
    return structuredClone(DEFAULT_SEED_CONFIG);
  }

  function saveConfig(cfg) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  function findCharacter(cfg, name) {
    const needle = String(name || '').toLowerCase().trim();
    if (!needle) return null;
    return cfg.characters.find(c => {
      if (c.name.toLowerCase().trim() === needle) return true;
      return splitTags(c.aliases).some(a => a.toLowerCase() === needle);
    }) || null;
  }

  function buildNovelOverrides({ prompt, style, options, settings }) {
    const cfg = loadConfig();
    const s = cfg.settings || {};
    const isPov = Boolean(options?.pov || /\\bpov\\b|first-person view/i.test(prompt));
    const isNsfw = Boolean(options?.nsfw || /\\b(nsfw|sex|penetration|missionary|cowgirl position|doggy style|completely nude)\\b/i.test(prompt));
    const isClose = Boolean(options?.closeContact || /embrace|hugging|kissing|cuddling|straddling|holding each other/i.test(prompt));

    const prefixTags = splitTags(s.positivePrefix);
    const cleanedPrompt = String(prompt || '').replace(s.stripMuddyPainterlyTags !== false ? MUDDY_RE : /$^/, '');
    let baseTags = dedupeTags([
      ...prefixTags,
      ...(s.lockStyleIgnoreLlm ? [] : splitTags(style)),
      ...splitTags(cleanedPrompt),
    ]);
    if (s.deduplicateLighting !== false) {
      const seenLight = new Set();
      baseTags = baseTags.filter(tag => {
        if (!/lighting|light\\b/i.test(tag)) return true;
        const sig = tag.toLowerCase().split(/\\s+/).sort().join(' ');
        if (seenLight.has(sig)) return false;
        seenLight.add(sig);
        return true;
      });
    }

    const cast = Array.isArray(options?.cast) ? options.cast : [];
    const matched = [];
    if (cast.length > 0) {
      for (const person of cast) {
        const sheet = findCharacter(cfg, person.name);
        if (isPov && sheet?.role === 'user') continue;
        matched.push({ person, sheet });
      }
    } else {
      const lowerPrompt = String(prompt || '').toLowerCase();
      for (const sheet of cfg.characters) {
        if (isPov && sheet.role === 'user') continue;
        const names = [sheet.name, ...splitTags(sheet.aliases)].map(n => n.toLowerCase());
        if (sheet.alwaysSend || names.some(n => n && new RegExp('\\\\b' + n.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&') + '\\\\b', 'i').test(lowerPrompt))) {
          matched.push({ person: { name: sheet.name, tags: '', hair: '', undesired: '', x: null, y: null }, sheet });
        }
      }
    }

    const xs = spacedX(matched.length);
    const charCaptions = matched.map(({ person, sheet }, idx) => {
      const parts = [];
      if (sheet) {
        if (sheet.origin === 'known_anime_game' && sheet.canonicalTag) parts.push(...splitTags(sheet.canonicalTag));
        parts.push(...splitTags(sheet.appearanceTags));
        const hair = person.hair || sheet.defaultHairstyle;
        if (hair) parts.push(...splitTags(hair));
        const isUndressed = /\\b(completely nude|naked|nude)\\b/i.test(person.tags || '');
        if (!isUndressed && sheet.outfitTags) parts.push(...splitTags(sheet.outfitTags));
      }
      if (person.tags) parts.push(...splitTags(person.tags));
      return {
        char_caption: dedupeTags(parts).join(', '),
        centers: [{ x: person.x ?? xs[idx] ?? 0.5, y: person.y ?? 0.5 }],
      };
    }).filter(c => c.char_caption);

    const charNegCaptions = matched.map(({ person, sheet }, idx) => {
      const posLower = (charCaptions[idx]?.char_caption || '').toLowerCase();
      let negs = [
        ...splitTags(sheet?.extraNegatives || ''),
        ...splitTags(person.undesired || ''),
      ].filter(t => !GLOBAL_NEG.has(t.toLowerCase()));
      if (isClose) {
        const partnerColors = new Set();
        matched.forEach((other, oIdx) => {
          if (oIdx === idx || !other.sheet) return;
          if (other.sheet.hairColorGroup) partnerColors.add(other.sheet.hairColorGroup.toLowerCase());
          if (other.sheet.skinColorTag) partnerColors.add(other.sheet.skinColorTag.toLowerCase());
        });
        negs = negs.filter(t => !partnerColors.has(t.toLowerCase()));
      }
      negs = negs.filter(t => !posLower.includes(t.toLowerCase()));
      return {
        char_caption: dedupeTags(negs).join(', '),
        centers: [{ x: person.x ?? xs[idx] ?? 0.5, y: person.y ?? 0.5 }],
      };
    });

    let negTags = splitTags(s.negativePrompt || '');
    if (!isPov && matched.length >= 2 && !negTags.some(t => /looking at viewer/i.test(t))) {
      negTags.push('looking at viewer');
    }
    if (isNsfw) {
      negTags = negTags.filter(t => !NSFW_DROP_NEG.has(t.toLowerCase()));
      if (!negTags.some(t => /censored bar/i.test(t))) negTags.push('censored bar', 'mosaic censoring');
    }

    return {
      positivePrefix: s.positivePrefix,
      ignoreLlmStyle: s.lockStyleIgnoreLlm !== false,
      scene: baseTags.join(', '),
      negative: dedupeTags(negTags).join(', '),
      charCaptions: charCaptions.length ? charCaptions : null,
      charNegCaptions: charCaptions.length ? charNegCaptions : null,
    };
  }

  async function resolveMultiReferences(options, prompt, v5) {
    const cfg = loadConfig();
    if (cfg.settings?.referenceMode !== 'multi_precise') return [];
    const castNames = Array.isArray(options?.cast) ? options.cast.map(p => String(p.name || '').toLowerCase()) : [];
    const lowerPrompt = String(prompt || '').toLowerCase();
    const matched = cfg.characters.filter(c => {
      if (!c.preciseRefEnabled || !c.preciseRefDataUrl) return false;
      const names = [c.name, ...splitTags(c.aliases)].map(n => n.toLowerCase());
      return c.alwaysSend || names.some(n => castNames.includes(n) || (n && lowerPrompt.includes(n)));
    }).slice(0, 4);

    const out = [];
    for (const ch of matched) {
      try {
        const res = await fetch(ch.preciseRefDataUrl);
        const blob = await res.blob();
        if (v5) {
          const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
          out.push({ blob, key, strength: ch.preciseRefStrength ?? 0.85, fidelity: ch.preciseRefFidelity ?? 0.85 });
        } else {
          const b64 = String(ch.preciseRefDataUrl).split(',')[1] || '';
          if (b64) out.push({ base64: b64, strength: ch.preciseRefStrength ?? 0.85, fidelity: ch.preciseRefFidelity ?? 0.85 });
        }
      } catch (_) {}
    }
    return out;
  }

  function detectUnknownNpcs(text) {
    const cfg = loadConfig();
    const known = new Set();
    cfg.characters.forEach(c => {
      known.add(c.name.toLowerCase());
      splitTags(c.aliases).forEach(a => known.add(a.toLowerCase()));
    });
    const found = new Set();
    const re = /(?:nommé[e]?|appelé[e]?|named|called|rejoint)\\s+([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})|(?:^|[\\n*])([A-ZÀ-Ÿ][a-zà-ÿ]{2,18})\\s*(?::|—|\\*\\*)/gm;
    let m;
    while ((m = re.exec(String(text || '')))) {
      const candidate = (m[1] || m[2] || '').trim();
      if (candidate && !STOP_WORDS.has(candidate) && !known.has(candidate.toLowerCase())) {
        found.add(candidate);
      }
    }
    return Array.from(found);
  }

  function openNpcModal(detectedName) {
    if (document.getElementById('iig_opus_npc_modal')) return;
    const modal = document.createElement('div');
    modal.id = 'iig_opus_npc_modal';
    modal.className = 'iig-opus-modal-backdrop';
    modal.innerHTML = \`
      <div class="iig-opus-modal-card">
        <h3>Nouveau personnage détecté : \${detectedName}</h3>
        <p class="iig-opus-muted">Crée sa fiche pour qu’elle soit automatiquement réutilisée dans toutes les prochaines illustrations.</p>
        <label>Type de personnage
          <select id="iig_npc_origin" class="text_pole">
            <option value="known_anime_game">Personnage connu (Anime / Manga / Jeu vidéo)</option>
            <option value="oc">Personnage original (OC — tags visuels uniquement)</option>
            <option value="live_action">Film / Série / Livre / Célébrité (sans nom en tag)</option>
          </select>
        </label>
        <label>Série / Univers (si connu)<input id="iig_npc_series" class="text_pole" placeholder="ex: jujutsu kaisen, arcane..." /></label>
        <label>Cheveux (couleur, longueur, texture)<input id="iig_npc_hair" class="text_pole" placeholder="ex: short black hair, messy hair" /></label>
        <label>Yeux & signes distinctifs<input id="iig_npc_eyes" class="text_pole" placeholder="ex: sharp green eyes, scar" /></label>
        <label>Tenue habituelle<input id="iig_npc_outfit" class="text_pole" placeholder="ex: dark leather jacket, black shirt" /></label>
        <div class="iig-opus-modal-actions">
          <button type="button" id="iig_npc_skip" class="menu_button">Ignorer</button>
          <button type="button" id="iig_npc_save" class="menu_button iig-opus-primary">Sauvegarder la fiche</button>
        </div>
      </div>\`;
    document.body.appendChild(modal);
    modal.querySelector('#iig_npc_skip').onclick = () => modal.remove();
    modal.querySelector('#iig_npc_save').onclick = () => {
      const cfg = loadConfig();
      const origin = modal.querySelector('#iig_npc_origin').value;
      const series = modal.querySelector('#iig_npc_series').value.trim();
      const hair = modal.querySelector('#iig_npc_hair').value.trim() || 'dark hair';
      const eyes = modal.querySelector('#iig_npc_eyes').value.trim() || 'brown eyes';
      const outfit = modal.querySelector('#iig_npc_outfit').value.trim() || 'casual outfit';
      const canonical = origin === 'known_anime_game'
        ? [detectedName.toLowerCase(), series.toLowerCase()].filter(Boolean).join(', ')
        : '';
      cfg.characters.push({
        id: 'npc-' + Date.now(),
        role: 'npc',
        name: detectedName,
        aliases: detectedName,
        origin,
        series,
        canonicalTag: canonical,
        genderTag: '1girl',
        appearanceTags: [hair, eyes].filter(Boolean).join(', '),
        defaultHairstyle: hair.includes('long') ? 'loose hair, natural bangs' : 'natural short hair',
        outfitTags: outfit,
        extraNegatives: '',
        hairColorGroup: hair.split(',')[0]?.trim() || '',
        skinColorTag: '',
        preciseRefEnabled: false,
        preciseRefStrength: 0.8,
        preciseRefFidelity: 0.85,
        alwaysSend: false,
      });
      saveConfig(cfg);
      if (window.toastr) toastr.success('Fiche sauvegardée : ' + detectedName, 'NotSoSilly Opus Pro');
      modal.remove();
    };
  }

  async function maybeGenerateBackground({ name, prompt }, settings) {
    const cfg = loadConfig();
    if (!cfg.settings?.autoBackgroundEnabled || !prompt) return;
    const key = String(name || prompt).toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
    let cache = {};
    try { cache = JSON.parse(localStorage.getItem(BG_CACHE_KEY) || '{}'); } catch (_) {}
    if (cache[key] && cfg.settings.autoBackgroundApplyBgCommand && window.SillyTavern?.getContext?.().executeSlashCommands) {
      await window.SillyTavern.getContext().executeSlashCommands('/bg ' + cache[key]);
      return;
    }
    const bgScene = [cfg.settings.positivePrefix, cfg.settings.backgroundStyleSuffix, prompt].filter(Boolean).join(', ');
    const bgNeg = [cfg.settings.negativePrompt, cfg.settings.backgroundNegativeExtra].filter(Boolean).join(', ');
    try {
      const endpoint = (settings.novelEndpoint || 'https://image.novelai.net').replace(/\\/+$/, '');
      const res = await fetch(endpoint + '/ai/generate-image', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + settings.novelToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          input: bgScene,
          model: settings.novelModel || 'nai-diffusion-4-5-full',
          parameters: {
            params_version: 3, width: 1344, height: 768, n_samples: 1,
            steps: cfg.settings.steps || 28, scale: cfg.settings.promptGuidance || 5,
            cfg_rescale: cfg.settings.guidanceRescale ?? 0, ucPreset: cfg.settings.ucPreset ?? 0,
            qualityToggle: false, sampler: cfg.settings.sampler || 'k_euler_ancestral',
            noise_schedule: cfg.settings.noiseSchedule || 'karras', negative_prompt: bgNeg,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const img = data?.images?.[0]?.image;
        if (img && window.SillyTavern?.getContext) {
          cache[key] = 'opus_bg_' + key + '.png';
          localStorage.setItem(BG_CACHE_KEY, JSON.stringify(cache));
          if (window.toastr) toastr.info('Background généré : ' + (name || key), 'NotSoSilly Opus Pro');
        }
      }
    } catch (_) {}
  }

  async function requestOpenAICompat(messages, config, signal, connectionTest = false) {
    const raw = String(config?.endpoint || '').trim().replace(/\\/+$/, '');
    const cleanBase = raw
      .replace(/\\/v1\\/chat\\/completions$/i, '')
      .replace(/\\/chat\\/completions$/i, '')
      .replace(/\\/v1beta\\/models\\/.+:generateContent$/i, '')
      .replace(/\\/v1beta\\/models$/i, '')
      .replace(/\\/v1beta$/i, '')
      .replace(/\\/v1$/i, '');
    const candidates = Array.from(new Set([
      /\\/chat\\/completions$/i.test(raw) ? raw : '',
      cleanBase + '/v1/chat/completions',
      cleanBase + '/chat/completions',
    ].filter(Boolean)));

    const oaiMessages = (Array.isArray(messages) ? messages : []).map(m => ({
      role: m?.role === 'assistant' || m?.role === 'model' ? 'assistant' : m?.role === 'system' ? 'system' : 'user',
      content: typeof m?.content === 'string' ? m.content : Array.isArray(m?.parts) ? m.parts.map(p => p?.text || '').join('\\n') : String(m?.content || ''),
    }));

    let lastErr = null;
    for (const target of candidates) {
      try {
        const res = await fetch(target, {
          method: 'POST',
          signal,
          headers: {
            'Authorization': 'Bearer ' + (config?.apiKey || ''),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: config?.model || '',
            messages: oaiMessages,
            max_tokens: connectionTest ? 16 : 2048,
            temperature: connectionTest ? 0 : 0.7,
          }),
        });
        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          lastErr = new Error('Proxy OpenAI HTTP ' + res.status + (txt ? ' · ' + txt.slice(0, 180) : ''));
          if ([404, 405].includes(res.status)) continue;
          throw lastErr;
        }
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        if (connectionTest) {
          if (!data?.choices?.length) throw new Error('Réponse proxy invalide (aucun choix retourné).');
          return { caveat: undefined, protocol: 'openai', endpoint: target };
        }
        return { text: String(text || ''), candidates: [{ content: { parts: [{ text: String(text || '') }] }, finishReason: 'STOP' }] };
      } catch (e) {
        lastErr = e;
        if (e?.name === 'AbortError') throw e;
      }
    }
    throw lastErr || new Error('Impossible de joindre le proxy (essayé /v1/chat/completions).');
  }

  function injectSimpleFrenchPanel() {
    if (document.getElementById('iig_opus_simple_root')) return;
    const settingsEl = document.querySelector('#extensions_settings .iig-settings');
    const drawerContent = settingsEl?.closest('.inline-drawer-content');
    if (!drawerContent) return;

    // Wrap original complex English controls into a collapsible container
    const advWrapper = document.createElement('div');
    advWrapper.id = 'iig_opus_advanced_wrap';
    advWrapper.className = 'iig-opus-advanced-hidden';
    while (drawerContent.firstChild) {
      advWrapper.appendChild(drawerContent.firstChild);
    }

    const root = document.createElement('div');
    root.id = 'iig_opus_simple_root';
    root.className = 'iig-opus-simple';
    let currentTab = 'start';
    let statusMsg = '';

    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const render = () => {
      const cfg = loadConfig();
      const s = cfg.settings || {};
      const stSettings = window.SillyTavern?.getContext?.()?.extensionSettings?.iig || window.extension_settings?.inline_image_generation || {};
      const pmGem = stSettings?.promptModel?.gemini || {};
      const anlasLabel = s.referenceMode === 'multi_precise' ? 'Multi-images (Anlas)' : '0 Anlas (Gratuit)';

      root.innerHTML = \`
        <div class="iig-opus-simple-head">
          <div>
            <strong>Mode simple (Opus Pro)</strong>
            <div class="iig-opus-simple-sub">\${esc(anlasLabel)} · \${cfg.characters.length} fiches</div>
          </div>
          <button type="button" id="iig_os_toggle_adv" class="menu_button iig-opus-sm-btn">
            \${advWrapper.classList.contains('iig-opus-advanced-hidden') ? 'Réglages avancés' : 'Masquer avancés'}
          </button>
        </div>

        <div class="iig-opus-tabs">
          <button type="button" data-os-tab="start" class="\${currentTab === 'start' ? 'active' : ''}">Départ</button>
          <button type="button" data-os-tab="chars" class="\${currentTab === 'chars' ? 'active' : ''}">Persos</button>
          <button type="button" data-os-tab="proxy" class="\${currentTab === 'proxy' ? 'active' : ''}">Proxy</button>
          <button type="button" data-os-tab="style" class="\${currentTab === 'style' ? 'active' : ''}">Style</button>
        </div>

        \${statusMsg ? \`<div class="iig-opus-banner">\${esc(statusMsg)}</div>\` : ''}

        \${currentTab === 'start' ? \`
          <div class="iig-opus-panel">
            <label class="iig-opus-field">
              <span>Token NovelAI (API)</span>
              <input id="iig_os_novel_token" type="password" class="text_pole" placeholder="pst-..." value="\${esc(document.getElementById('iig_novel_token')?.value || stSettings.novelToken || '')}" />
            </label>
            <label class="iig-opus-check">
              <input id="iig_os_lock_style" type="checkbox" \${s.lockStyleIgnoreLlm !== false ? 'checked' : ''} />
              <span>Verrouiller mon style d’artiste (ignore le style du LLM)</span>
            </label>
            <label class="iig-opus-check">
              <input id="iig_os_auto_npc" type="checkbox" \${s.autoDetectNpc !== false ? 'checked' : ''} />
              <span>Détecter automatiquement les nouveaux NPC</span>
            </label>
            <label class="iig-opus-check">
              <input id="iig_os_auto_bg" type="checkbox" \${s.autoBackgroundEnabled !== false ? 'checked' : ''} />
              <span>Changer le background quand le lieu/météo change</span>
            </label>
            <label class="iig-opus-field">
              <span>Mode de référence</span>
              <select id="iig_os_ref_mode" class="text_pole">
                <option value="tags_only" \${s.referenceMode !== 'multi_precise' ? 'selected' : ''}>0 Anlas — Tags & coordonnées (Recommandé)</option>
                <option value="multi_precise" \${s.referenceMode === 'multi_precise' ? 'selected' : ''}>Multi-Precise Reference (+5 Anlas / image)</option>
              </select>
            </label>
            <button type="button" id="iig_os_save_start" class="menu_button iig-opus-primary iig-opus-full-btn">Enregistrer</button>
          </div>
        \` : ''}

        \${currentTab === 'chars' ? \`
          <div class="iig-opus-panel">
            <button type="button" id="iig_os_add_npc" class="menu_button iig-opus-primary iig-opus-full-btn">+ Ajouter un personnage / NPC</button>
            <div class="iig-opus-char-list">
              \${cfg.characters.map((c, idx) => \`
                <div class="iig-opus-char-row">
                  <div>
                    <strong>\${esc(c.name)}</strong>
                    <div class="iig-opus-simple-sub">\${c.role.toUpperCase()} · \${c.origin === 'known_anime_game' ? esc(c.series || 'Connu') : c.origin === 'live_action' ? 'Film/Série' : 'OC'}</div>
                  </div>
                  \${c.role === 'npc' ? \`<button type="button" data-os-del="\${idx}" class="menu_button iig-opus-sm-btn">Suppr.</button>\` : ''}
                </div>
              \`).join('')}
            </div>
          </div>
        \` : ''}

        \${currentTab === 'proxy' ? \`
          <div class="iig-opus-panel">
            <div class="iig-opus-tip">Corrige automatiquement l’erreur <b>405 Method not allowed</b> des proxies OpenAI / DeepSeek.</div>
            <label class="iig-opus-field">
              <span>Type de proxy</span>
              <select id="iig_os_proto" class="text_pole">
                <option value="auto" \${(s.proxyProtocol || 'auto') === 'auto' ? 'selected' : ''}>Auto (teste Gemini puis OpenAI /v1/chat/completions)</option>
                <option value="openai" \${s.proxyProtocol === 'openai' ? 'selected' : ''}>OpenAI-compatible (DeepSeek, OpenRouter, proxy)</option>
                <option value="gemini" \${s.proxyProtocol === 'gemini' ? 'selected' : ''}>Gemini natif</option>
              </select>
            </label>
            <label class="iig-opus-field">
              <span>URL du proxy</span>
              <input id="iig_os_pm_url" type="text" class="text_pole" placeholder="https://mon-proxy.com/v1" value="\${esc(document.getElementById('iig_pm_gemini_endpoint')?.value || pmGem.endpoint || '')}" />
            </label>
            <label class="iig-opus-field">
              <span>Clé API du proxy</span>
              <input id="iig_os_pm_key" type="password" class="text_pole" placeholder="sk-..." value="\${esc(document.getElementById('iig_pm_gemini_key')?.value || pmGem.apiKey || '')}" />
            </label>
            <label class="iig-opus-field">
              <span>Modèle (ex: deepseek-chat, gemini-2.5-flash)</span>
              <input id="iig_os_pm_model" type="text" class="text_pole" value="\${esc(document.getElementById('iig_pm_gemini_model')?.value || pmGem.model || '')}" />
            </label>
            <button type="button" id="iig_os_test_proxy" class="menu_button iig-opus-primary iig-opus-full-btn">Enregistrer & Tester le proxy</button>
          </div>
        \` : ''}

        \${currentTab === 'style' ? \`
          <div class="iig-opus-panel">
            <label class="iig-opus-field">
              <span>Style verrouillé (toujours en premier)</span>
              <textarea id="iig_os_pos" rows="2" class="text_pole">\${esc(s.positivePrefix || '')}</textarea>
            </label>
            <label class="iig-opus-field">
              <span>Prompt négatif global</span>
              <textarea id="iig_os_neg" rows="3" class="text_pole">\${esc(s.negativePrompt || '')}</textarea>
            </label>
            <div class="iig-opus-grid2">
              <label class="iig-opus-field"><span>Steps</span><input id="iig_os_steps" type="number" class="text_pole" value="\${s.steps ?? 28}" /></label>
              <label class="iig-opus-field"><span>Guidance</span><input id="iig_os_cfg" type="number" step="0.5" class="text_pole" value="\${s.promptGuidance ?? 5}" /></label>
              <label class="iig-opus-field"><span>Rescale</span><input id="iig_os_rescale" type="number" step="0.05" class="text_pole" value="\${s.guidanceRescale ?? 0}" /></label>
              <label class="iig-opus-field"><span>UC Preset</span><input id="iig_os_uc" type="number" min="0" max="3" class="text_pole" value="\${s.ucPreset ?? 0}" /></label>
            </div>
            <button type="button" id="iig_os_save_style" class="menu_button iig-opus-primary iig-opus-full-btn">Sauvegarder le style</button>
          </div>
        \` : ''}
      \`;

      root.querySelector('#iig_os_toggle_adv')?.addEventListener('click', () => {
        advWrapper.classList.toggle('iig-opus-advanced-hidden');
        render();
      });

      root.querySelectorAll('[data-os-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentTab = btn.getAttribute('data-os-tab');
          statusMsg = '';
          render();
        });
      });

      root.querySelector('#iig_os_save_start')?.addEventListener('click', () => {
        const next = loadConfig();
        next.settings.lockStyleIgnoreLlm = Boolean(root.querySelector('#iig_os_lock_style')?.checked);
        next.settings.autoDetectNpc = Boolean(root.querySelector('#iig_os_auto_npc')?.checked);
        next.settings.autoBackgroundEnabled = Boolean(root.querySelector('#iig_os_auto_bg')?.checked);
        next.settings.referenceMode = root.querySelector('#iig_os_ref_mode')?.value || 'tags_only';
        saveConfig(next);
        const tokInput = document.getElementById('iig_novel_token');
        const newTok = root.querySelector('#iig_os_novel_token')?.value?.trim();
        if (tokInput && newTok) {
          tokInput.value = newTok;
          tokInput.dispatchEvent(new Event('input', { bubbles: true }));
          tokInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
        statusMsg = 'Réglages enregistrés !';
        render();
      });

      root.querySelector('#iig_os_add_npc')?.addEventListener('click', () => {
        const name = window.prompt('Nom du personnage ?');
        if (name && name.trim()) openNpcModal(name.trim());
      });

      root.querySelectorAll('[data-os-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-os-del'));
          const next = loadConfig();
          next.characters.splice(idx, 1);
          saveConfig(next);
          render();
        });
      });

      root.querySelector('#iig_os_test_proxy')?.addEventListener('click', async () => {
        const proto = root.querySelector('#iig_os_proto')?.value || 'auto';
        const endpoint = root.querySelector('#iig_os_pm_url')?.value?.trim() || '';
        const apiKey = root.querySelector('#iig_os_pm_key')?.value?.trim() || '';
        const model = root.querySelector('#iig_os_pm_model')?.value?.trim() || '';
        const next = loadConfig();
        next.settings.proxyProtocol = proto;
        saveConfig(next);

        const syncInput = (id, val) => {
          const el = document.getElementById(id);
          if (el) {
            el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        };
        syncInput('iig_pm_gemini_endpoint', endpoint);
        syncInput('iig_pm_gemini_key', apiKey);
        syncInput('iig_pm_gemini_model', model);

        if (!endpoint || !apiKey || !model) {
          statusMsg = 'Remplissez URL, clé API et modèle.';
          render();
          return;
        }
        statusMsg = 'Test en cours…';
        render();
        try {
          if (proto === 'openai' || proto === 'auto') {
            const res = await requestOpenAICompat([{ role: 'user', content: 'Reply OK' }], { endpoint, apiKey, model }, new AbortController().signal, true);
            statusMsg = 'Connecté ! (' + (res.protocol || 'openai') + ')';
          } else {
            document.getElementById('iig_pm_gemini_test')?.click();
            statusMsg = 'Test Gemini lancé (regardez la notification).';
          }
        } catch (err) {
          statusMsg = 'Erreur : ' + (err?.message || err);
        }
        render();
      });

      root.querySelector('#iig_os_save_style')?.addEventListener('click', () => {
        const next = loadConfig();
        next.settings.positivePrefix = root.querySelector('#iig_os_pos')?.value?.trim() || '';
        next.settings.negativePrompt = root.querySelector('#iig_os_neg')?.value?.trim() || '';
        next.settings.steps = Number(root.querySelector('#iig_os_steps')?.value) || 28;
        next.settings.promptGuidance = Number(root.querySelector('#iig_os_cfg')?.value) || 5;
        next.settings.guidanceRescale = Number(root.querySelector('#iig_os_rescale')?.value) || 0;
        next.settings.ucPreset = Number(root.querySelector('#iig_os_uc')?.value) || 0;
        saveConfig(next);
        statusMsg = 'Style & paramètres Opus sauvegardés !';
        render();
      });
    };

    render();
    drawerContent.prepend(advWrapper);
    drawerContent.prepend(root);
  }

  function hookEvents() {
    injectSimpleFrenchPanel();
    setTimeout(injectSimpleFrenchPanel, 2500);
    setTimeout(injectSimpleFrenchPanel, 5000);
    const ctx = window.SillyTavern?.getContext?.();
    if (ctx?.eventSource && ctx?.event_types?.CHARACTER_MESSAGE_RENDERED) {
      ctx.eventSource.on(ctx.event_types.CHARACTER_MESSAGE_RENDERED, (mesId) => {
        const cfg = loadConfig();
        if (!cfg.settings?.autoDetectNpc || !cfg.settings?.npcAskKnownCharacter) return;
        const msg = ctx.chat?.[mesId]?.mes || '';
        const unknowns = detectUnknownNpcs(msg);
        if (unknowns.length > 0) openNpcModal(unknowns[0]);
      });
    }
  }

  setTimeout(hookEvents, 1800);

  window.IIGOpusPro = {
    version: '3.4.0-opus.3',
    getConfig: loadConfig,
    saveConfig,
    buildNovelOverrides,
    resolveMultiReferences,
    detectUnknownNpcs,
    openNpcModal,
    maybeGenerateBackground,
    requestOpenAICompat,
    mountSimplePanel: injectSimpleFrenchPanel,
  };
})();
`;

  patched += companionModule;

  const companionCss = `
/* NotSoSilly Opus Pro Companion Styles */
.iig-opus-simple {
  background: #12161e;
  border: 1px solid #2b3342;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  color: #e6e9ef;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.iig-opus-simple-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.iig-opus-simple-sub {
  font-size: 11px;
  color: #8e98a8;
}
.iig-opus-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.iig-opus-tabs button {
  min-height: 40px;
  border-radius: 8px;
  border: 1px solid #2a3241;
  background: #1a202c;
  color: #b5becc;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.iig-opus-tabs button.active {
  background: #e09f3e;
  border-color: #e09f3e;
  color: #0e1116;
}
.iig-opus-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.iig-opus-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #b5becc;
}
.iig-opus-check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #e6e9ef;
  min-height: 32px;
}
.iig-opus-grid2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.iig-opus-full-btn {
  width: 100%;
  min-height: 42px;
  justify-content: center;
}
.iig-opus-sm-btn {
  min-height: 34px;
  padding: 4px 10px !important;
  font-size: 11px !important;
}
.iig-opus-char-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.iig-opus-char-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #0e1116;
  border: 1px solid #242a35;
}
.iig-opus-tip, .iig-opus-banner {
  font-size: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(224, 159, 62, 0.12);
  border: 1px solid rgba(224, 159, 62, 0.35);
  color: #f6dfaf;
}
.iig-opus-advanced-hidden {
  display: none !important;
}
.iig-opus-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(8, 10, 14, 0.78);
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.iig-opus-modal-card {
  width: 100%;
  max-width: 440px;
  background: #151921;
  border: 1px solid #2a3241;
  border-radius: 12px;
  padding: 20px;
  color: #e6e9ef;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.iig-opus-modal-card h3 {
  margin: 0;
  font-size: 16px;
}
.iig-opus-muted {
  margin: 0;
  font-size: 13px;
  color: #8e98a8;
}
.iig-opus-modal-card label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #b5becc;
}
.iig-opus-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 6px;
}
.iig-opus-primary {
  background: #e09f3e !important;
  color: #0e1116 !important;
  font-weight: 600 !important;
}
`;

  const updatedManifest = {
    ...rawManifest,
    display_name: '⊹ OPUS PRO (MODE SIMPLE) ⊹',
    version: '3.4.0-opus.3',
    auto_update: false,
    description:
      'Fork personnalisé de aceeenvw/notsosillynotsoimages v3.4.0 (AGPL-3.0-only) : mode simple en français pour téléphone, correction erreur 405 proxy OpenAI/DeepSeek, verrouillage du style NovelAI, multi-références Character, détection NPC auto et backgrounds auto.',
  };

  const readmeFr = `# Inline Image Generation — Opus Pro (Fork personnel)

Basé sur **[aceeenvw/notsosillynotsoimages](https://github.com/aceeenvw/notsosillynotsoimages) v3.4.0** (par **aceenvw**, basé sur **SillyImages** par **0xl0cal & Astera**).
Licence : **AGPL-3.0-only** (fichier \`LICENSE\` conservé).

## Installation dans SillyTavern

1. Décompressez le dossier \`notsosilly-opus-pro\` dans :
   \`SillyTavern/public/scripts/extensions/third-party/\`
2. Rechargez complètement SillyTavern (\`F5\`).
3. Vérifiez que \`auto_update\` est désactivé dans \`manifest.json\` pour ne pas écraser vos modifications.
4. Dans **Prompt Model** (${config.settings.promptModelName}), collez le contenu de \`prompt-model-deepseek.md\`.

## Ce qui a été corrigé par rapport à la v3.4.0 originale

- **Style verrouillé** : ignore le champ \`style\` renvoyé par le LLM, maintient \`${config.settings.positivePrefix}\` en tête et envoie \`cfg_rescale: ${config.settings.guidanceRescale}\` et \`ucPreset: ${config.settings.ucPreset}\`.
- **Multi-références** : mode **0 Anlas gratuit** (tags canoniques + coordonnées X/Y + negative par personnage) et mode **Multi-Precise Reference** (mode \`character\` strict pour protéger votre style d'artiste).
- **Coordonnées & Undesired par personnage** : \`use_coords: true\` activé automatiquement (1: 0.50, 2: 0.32/0.68, 3: 0.22/0.50/0.78) + filtre bleed-safe en contact rapproché.
- **Détection automatique des NPC** : scanne les nouveaux messages et ouvre une fiche demandant si le personnage est connu (anime/manga/jeu) ou OC/live-action.
- **Backgrounds automatiques** : déclenche une génération \`no humans, scenery\` en ${config.settings.backgroundRatio} lors des changements de lieu/météo.
`;

  return {
    indexJs: patched,
    styleCss: `${rawStyle}\n${companionCss}`,
    manifestJson: JSON.stringify(updatedManifest, null, 2),
    readmeFr,
    promptRulesMd: config.settings.customPromptRules,
    configJson: JSON.stringify(config, null, 2),
    patches,
  };
}

export async function createExtensionZipBuffer(config: StudioConfig): Promise<Buffer> {
  const files = buildPatchedExtensionFiles(config);
  const zip = new JSZip();
  const root = zip.folder('notsosilly-opus-pro')!;

  root.file('manifest.json', files.manifestJson);
  root.file('index.js', files.indexJs);
  root.file('style.css', files.styleCss);
  root.file('README-FR.md', files.readmeFr);
  root.file('prompt-model-deepseek.md', files.promptRulesMd);
  root.file('opus-pro-config.json', files.configJson);

  for (const extra of ['LICENSE', 'error.svg', 'README.md']) {
    const fullPath = path.join(BASE_DIR, extra);
    if (fs.existsSync(fullPath)) {
      root.file(extra, fs.readFileSync(fullPath));
    }
  }

  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
