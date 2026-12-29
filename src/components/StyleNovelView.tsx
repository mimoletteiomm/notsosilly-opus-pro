import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  NOVEL_MODEL_LABELS,
  NOVEL_RATIOS,
  NOVEL_SAMPLERS,
  NOVEL_SCHEDULES,
} from '../data/defaults';
import type { BackgroundPreset, NovelOpusSettings } from '../types';

interface StyleNovelViewProps {
  settings: NovelOpusSettings;
  backgrounds: BackgroundPreset[];
  onChangeSettings: (patch: Partial<NovelOpusSettings>) => void;
  onChangeBackgrounds: (next: BackgroundPreset[]) => void;
}

export function StyleNovelView({
  settings,
  backgrounds,
  onChangeSettings,
  onChangeBackgrounds,
}: StyleNovelViewProps) {
  const handleAddBg = () => {
    const item: BackgroundPreset = {
      id: `bg-${Date.now()}`,
      name: 'Nouveau lieu',
      keywords: 'plage, mer, sunset, beach',
      prompt: 'outdoors, quiet beach at sunset, calm waves, warm golden sky, reflections on water',
      weather: 'Clair',
      timeOfDay: 'Coucher de soleil',
    };
    onChangeBackgrounds([...backgrounds, item]);
  };

  const updateBg = (id: string, patch: Partial<BackgroundPreset>) => {
    onChangeBackgrounds(backgrounds.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const deleteBg = (id: string) => {
    onChangeBackgrounds(backgrounds.filter((b) => b.id !== id));
  };

  const resetToUserDefaults = () => {
    onChangeSettings({
      steps: DEFAULT_SETTINGS.steps,
      promptGuidance: DEFAULT_SETTINGS.promptGuidance,
      guidanceRescale: DEFAULT_SETTINGS.guidanceRescale,
      ucPreset: DEFAULT_SETTINGS.ucPreset,
      positivePrefix: DEFAULT_SETTINGS.positivePrefix,
      negativePrompt: DEFAULT_SETTINGS.negativePrompt,
      lockStyleIgnoreLlm: true,
      stripMuddyPainterlyTags: true,
      deduplicateLighting: true,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#242A35] pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold text-[#E6E9EF]">
            Style verrouillé, NovelAI Opus et décors
          </h1>
          <p className="text-sm text-[#8E98A8]">
            Empêche le LLM d’écraser votre tag d’artiste et force vos paramètres exacts (Steps 28, Prompt
            guidance 5, Guidance rescale 0, UC preset 0).
          </p>
        </div>

        <button
          type="button"
          onClick={resetToUserDefaults}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#E6E9EF] bg-[#151921] border border-[#2A3241] rounded-lg hover:bg-[#1B202B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Rétablir mes réglages Opus
        </button>
      </div>

      {/* Style Lock Section */}
      <section className="border border-[#242A35] rounded-xl bg-[#151921] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-[#E6E9EF]">
            Verrouillage du style artistique
          </h2>
          <p className="text-xs text-[#8E98A8]">
            Dans la v3.4.0 originale, la ligne <span className="font-mono text-[#B5BECC]">[activeStyle?.text, style, prompt]</span> injectait le style inventé par le LLM juste après votre tag.
          </p>
        </div>

        <label className="block space-y-1.5 text-xs text-[#B5BECC]">
          <span>Préfixe positif verrouillé (toujours en tête)</span>
          <textarea
            rows={2}
            value={settings.positivePrefix}
            onChange={(e) => onChangeSettings({ positivePrefix: e.target.value })}
            className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3.5 py-2.5 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
          />
        </label>

        <label className="block space-y-1.5 text-xs text-[#B5BECC]">
          <span>Prompt négatif global (Undesired Content)</span>
          <textarea
            rows={3}
            value={settings.negativePrompt}
            onChange={(e) => onChangeSettings({ negativePrompt: e.target.value })}
            className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3.5 py-2.5 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#0E1116] border border-[#242A35] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.lockStyleIgnoreLlm}
              onChange={(e) => onChangeSettings({ lockStyleIgnoreLlm: e.target.checked })}
              className="mt-0.5 accent-[#E09F3E]"
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium text-[#E6E9EF]">Ignorer le champ style du LLM</span>
              <span className="block text-[11px] text-[#8E98A8]">
                Bloque toute dérive de style venue du modèle texte.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#0E1116] border border-[#242A35] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.stripMuddyPainterlyTags}
              onChange={(e) => onChangeSettings({ stripMuddyPainterlyTags: e.target.checked })}
              className="mt-0.5 accent-[#E09F3E]"
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium text-[#E6E9EF]">Retirer tags « painterly »</span>
              <span className="block text-[11px] text-[#8E98A8]">
                Supprime oil painting / soft painterly shading (Règle 7).
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#0E1116] border border-[#242A35] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.deduplicateLighting}
              onChange={(e) => onChangeSettings({ deduplicateLighting: e.target.checked })}
              className="mt-0.5 accent-[#E09F3E]"
            />
            <span className="space-y-0.5">
              <span className="block text-xs font-medium text-[#E6E9EF]">Dédupliquer le lighting</span>
              <span className="block text-[11px] text-[#8E98A8]">
                Évite les doublons qui délavent les couleurs (Règle 2).
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* NovelAI Opus Exact Parameters */}
      <section className="border border-[#242A35] rounded-xl bg-[#151921] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-[#E6E9EF]">
            Paramètres exacts NovelAI Opus
          </h2>
          <p className="text-xs text-[#8E98A8]">
            Envoyés tels quels dans chaque requête API V4.5 et V5 (la v3.4.0 oubliait <span className="font-mono text-[#B5BECC]">cfg_rescale</span> et forçait <span className="font-mono text-[#B5BECC]">ucPreset: 3</span> sur V5).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Modèle NovelAI</span>
            <select
              value={settings.model}
              onChange={(e) =>
                onChangeSettings({ model: e.target.value as NovelOpusSettings['model'] })
              }
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              {Object.entries(NOVEL_MODEL_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Steps (Opus gratuit ≤ 28)</span>
            <input
              type="number"
              min={1}
              max={50}
              value={settings.steps}
              onChange={(e) => onChangeSettings({ steps: Number(e.target.value) || 28 })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono tabular-nums text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            />
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Prompt guidance (scale)</span>
            <input
              type="number"
              min={0}
              max={10}
              step={0.5}
              value={settings.promptGuidance}
              onChange={(e) => onChangeSettings({ promptGuidance: Number(e.target.value) })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono tabular-nums text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            />
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Guidance rescale (cfg_rescale)</span>
            <input
              type="number"
              min={0}
              max={1}
              step={0.05}
              value={settings.guidanceRescale}
              onChange={(e) => onChangeSettings({ guidanceRescale: Number(e.target.value) })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono tabular-nums text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            />
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>UC preset</span>
            <select
              value={settings.ucPreset}
              onChange={(e) => onChangeSettings({ ucPreset: Number(e.target.value) })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              <option value={0}>0 — Heavy (votre réglage)</option>
              <option value={1}>1 — Light</option>
              <option value={2}>2 — Furry Focus</option>
              <option value={3}>3 — None</option>
            </select>
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Sampler</span>
            <select
              value={settings.sampler}
              onChange={(e) => onChangeSettings({ sampler: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              {Object.entries(NOVEL_SAMPLERS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Noise schedule</span>
            <select
              value={settings.noiseSchedule}
              onChange={(e) => onChangeSettings({ noiseSchedule: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              {Object.entries(NOVEL_SCHEDULES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Format par défaut</span>
            <select
              value={settings.defaultRatio}
              onChange={(e) => onChangeSettings({ defaultRatio: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              {NOVEL_RATIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC] sm:col-span-2 lg:col-span-4">
            <span>Protocole Proxy Prompt Model (corrige l’erreur 405 Method Not Allowed)</span>
            <select
              value={settings.proxyProtocol}
              onChange={(e) =>
                onChangeSettings({
                  proxyProtocol: e.target.value as NovelOpusSettings['proxyProtocol'],
                })
              }
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              <option value="auto">Auto (recommandé — essaie Gemini puis OpenAI /v1/chat/completions sur 405)</option>
              <option value="openai">OpenAI-compatible direct (DeepSeek, OpenRouter, proxies tiers)</option>
              <option value="gemini">Gemini natif uniquement</option>
            </select>
          </label>
        </div>
      </section>

      {/* Auto Backgrounds Section */}
      <section className="border border-[#242A35] rounded-xl bg-[#151921] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#E6E9EF]">
              Génération & changement automatique de Backgrounds
            </h2>
            <p className="text-xs text-[#8E98A8]">
              Crée un décor sans personnage (<span className="font-mono text-[#B5BECC]">no humans, scenery</span>) dès qu’un lieu ou une météo change, et garde le même style d’artiste.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-2 text-xs text-[#E6E9EF] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoBackgroundEnabled}
                onChange={(e) => onChangeSettings({ autoBackgroundEnabled: e.target.checked })}
                className="accent-[#E09F3E]"
              />
              Activer
            </label>
            <button
              type="button"
              onClick={handleAddBg}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E09F3E] border border-[#323B4A] rounded-md hover:border-[#E09F3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter un lieu
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <label className="inline-flex items-center gap-2 text-xs text-[#E6E9EF] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.backgroundKeepMainArtist !== false}
              onChange={(e) => onChangeSettings({ backgroundKeepMainArtist: e.target.checked })}
              className="accent-[#E09F3E]"
            />
            Utiliser le même artiste que les personnages pour les backgrounds
          </label>
          {settings.backgroundKeepMainArtist === false && (
            <label className="block space-y-1.5 text-xs text-[#B5BECC]">
              <span>Artiste / préfixe propre aux backgrounds</span>
              <textarea
                rows={2}
                value={settings.backgroundArtistPrefix || ''}
                onChange={(e) => onChangeSettings({ backgroundArtistPrefix: e.target.value })}
                placeholder="ex: 0.9::artist:autre_artiste::, very aesthetic, masterpiece, no text"
                className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3.5 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
              />
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Format des backgrounds</span>
            <select
              value={settings.backgroundRatio}
              onChange={(e) => onChangeSettings({ backgroundRatio: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            >
              {['16:9', '3:2', '4:3', '1:1'].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Suffixe de décor</span>
            <input
              type="text"
              value={settings.backgroundStyleSuffix}
              onChange={(e) => onChangeSettings({ backgroundStyleSuffix: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            />
          </label>

          <label className="space-y-1.5 text-xs text-[#B5BECC]">
            <span>Négatif supplémentaire (sans humains)</span>
            <input
              type="text"
              value={settings.backgroundNegativeExtra}
              onChange={(e) => onChangeSettings({ backgroundNegativeExtra: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
            />
          </label>
        </div>

        <div className="divide-y divide-[#242A35] border border-[#242A35] rounded-lg overflow-hidden bg-[#0E1116]">
          {backgrounds.map((bg) => (
            <div key={bg.id} className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <input
                  type="text"
                  value={bg.name}
                  onChange={(e) => updateBg(bg.id, { name: e.target.value })}
                  className="md:col-span-3 rounded-md bg-[#151921] border border-[#242A35] px-3 py-1.5 text-sm font-medium text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
                <input
                  type="text"
                  value={bg.keywords}
                  onChange={(e) => updateBg(bg.id, { keywords: e.target.value })}
                  placeholder="mots-clés déclencheurs..."
                  className="md:col-span-4 rounded-md bg-[#151921] border border-[#242A35] px-3 py-1.5 text-xs text-[#B5BECC] focus:outline-none focus:border-[#E09F3E]"
                />
                <input
                  type="text"
                  value={bg.weather}
                  onChange={(e) => updateBg(bg.id, { weather: e.target.value })}
                  placeholder="météo"
                  className="md:col-span-2 rounded-md bg-[#151921] border border-[#242A35] px-3 py-1.5 text-xs text-[#B5BECC] focus:outline-none focus:border-[#E09F3E]"
                />
                <input
                  type="text"
                  value={bg.timeOfDay}
                  onChange={(e) => updateBg(bg.id, { timeOfDay: e.target.value })}
                  placeholder="moment"
                  className="md:col-span-2 rounded-md bg-[#151921] border border-[#242A35] px-3 py-1.5 text-xs text-[#B5BECC] focus:outline-none focus:border-[#E09F3E]"
                />
                <button
                  type="button"
                  onClick={() => deleteBg(bg.id)}
                  className="md:col-span-1 flex justify-end text-[#8E98A8] hover:text-[#F87171] cursor-pointer"
                  aria-label="Supprimer ce lieu"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={bg.prompt}
                onChange={(e) => updateBg(bg.id, { prompt: e.target.value })}
                className="w-full rounded-md bg-[#151921] border border-[#242A35] px-3 py-1.5 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
