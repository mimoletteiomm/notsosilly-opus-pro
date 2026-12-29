import { useState } from 'react';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import { buildComparisonPayloads } from '../lib/payloadBuilder';
import type { CharacterProfile, NovelOpusSettings, SimulationState } from '../types';

interface SimulatorViewProps {
  settings: NovelOpusSettings;
  characters: CharacterProfile[];
  sim: SimulationState;
  onChangeSim: (patch: Partial<SimulationState>) => void;
}

export function SimulatorView({
  settings,
  characters,
  sim,
  onChangeSim,
}: SimulatorViewProps) {
  const [copied, setCopied] = useState(false);

  const { originalPayload, patchedPayload, bgPayload, checks, anlasEstimate } =
    buildComparisonPayloads(settings, characters, sim);

  const toggleCharacter = (id: string) => {
    const exists = sim.activeCharacterIds.includes(id);
    const next = exists
      ? sim.activeCharacterIds.filter((x) => x !== id)
      : [...sim.activeCharacterIds, id];
    onChangeSim({ activeCharacterIds: next.length ? next : [id] });
  };

  const toggleUndressed = (id: string) => {
    const exists = sim.undressedCharacterIds.includes(id);
    const next = exists
      ? sim.undressedCharacterIds.filter((x) => x !== id)
      : [...sim.undressedCharacterIds, id];
    onChangeSim({ undressedCharacterIds: next });
  };

  const copyPatchedJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(patchedPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const renderedChars = patchedPayload.parameters.v4_prompt.caption.char_captions;
  const activeRenderedProfiles = characters
    .filter((c) => sim.activeCharacterIds.includes(c.id))
    .filter((c) => (sim.cameraAngle === 'pov' ? c.role !== 'user' : true));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#242A35] pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold text-[#E6E9EF]">
            Simulateur Avant / Après du payload NovelAI
          </h1>
          <p className="text-sm text-[#8E98A8]">
            Comparez exactement ce qu’envoie <span className="font-mono text-[#B5BECC]">notsosillynotsoimages v3.4.0</span> face à la version corrigée sur une vraie scène.
          </p>
        </div>

        <button
          type="button"
          onClick={copyPatchedJson}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0E1116] bg-[#E09F3E] rounded-lg hover:bg-[#EBB055] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'JSON copié' : 'Copier payload corrigé'}
        </button>
      </div>

      {/* Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 border border-[#242A35] rounded-xl bg-[#151921] p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#B5BECC]">Personnages dans la scène</div>
            <div className="flex flex-wrap gap-2">
              {characters.map((c) => {
                const active = sim.activeCharacterIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCharacter(c.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#E09F3E]/15 border-[#E09F3E] text-[#E6E9EF]'
                        : 'bg-[#0E1116] border-[#242A35] text-[#8E98A8] hover:text-[#E6E9EF]'
                    }`}
                  >
                    {c.name} ({c.role})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 text-xs text-[#B5BECC]">
              <span>Cadrage (Règle 2)</span>
              <select
                value={sim.framing}
                onChange={(e) =>
                  onChangeSim({ framing: e.target.value as SimulationState['framing'] })
                }
                className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
              >
                <option value="close-up">close-up</option>
                <option value="portrait">portrait</option>
                <option value="upper body">upper body</option>
                <option value="cowboy shot">cowboy shot</option>
                <option value="full body">full body</option>
                <option value="wide shot">wide shot</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs text-[#B5BECC]">
              <span>Angle / POV</span>
              <select
                value={sim.cameraAngle}
                onChange={(e) =>
                  onChangeSim({ cameraAngle: e.target.value as SimulationState['cameraAngle'] })
                }
                className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
              >
                <option value="three-quarter view">three-quarter view</option>
                <option value="from side">from side</option>
                <option value="from above">from above / top-down</option>
                <option value="over the shoulder">over the shoulder</option>
                <option value="pov">POV (1re personne)</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs text-[#B5BECC]">
              <span>Lumière</span>
              <input
                type="text"
                value={sim.lightingText}
                onChange={(e) => onChangeSim({ lightingText: e.target.value })}
                className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-xs text-[#B5BECC]">
            <span>Test de style parasite renvoyé par le LLM (ce qui casse la v3.4.0)</span>
            <input
              type="text"
              value={sim.rogueLlmStyle}
              onChange={(e) => onChangeSim({ rogueLlmStyle: e.target.value })}
              className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#F59E0B] focus:outline-none focus:border-[#E09F3E]"
            />
          </label>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#E6E9EF] cursor-pointer">
              <input
                type="checkbox"
                checked={sim.closeContact}
                onChange={(e) => onChangeSim({ closeContact: e.target.checked })}
                className="accent-[#E09F3E]"
              />
              Contact rapproché (bleed-safe)
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#E6E9EF] cursor-pointer">
              <input
                type="checkbox"
                checked={sim.nsfwScene}
                onChange={(e) => onChangeSim({ nsfwScene: e.target.checked })}
                className="accent-[#E09F3E]"
              />
              Scène adulte (NSFW)
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#E6E9EF] cursor-pointer">
              <input
                type="checkbox"
                checked={sim.backgroundChanged}
                onChange={(e) => onChangeSim({ backgroundChanged: e.target.checked })}
                className="accent-[#E09F3E]"
              />
              Changement de lieu / pluie (/bg)
            </label>
            {activeRenderedProfiles.map((c) => (
              <label key={c.id} className="inline-flex items-center gap-2 text-xs text-[#8E98A8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sim.undressedCharacterIds.includes(c.id)}
                  onChange={() => toggleUndressed(c.id)}
                  className="accent-[#E09F3E]"
                />
                {c.name} déshabillé(e)
              </label>
            ))}
          </div>
        </div>

        {/* Coordinate Canvas Preview */}
        <div className="lg:col-span-4 border border-[#242A35] rounded-xl bg-[#151921] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium text-[#E6E9EF]">Placement X/Y (use_coords)</div>
            <div className="font-mono text-xs tabular-nums text-[#E09F3E]">
              {anlasEstimate === 0 ? '0 Anlas' : `${anlasEstimate} Anlas`}
            </div>
          </div>

          <div className="relative h-44 rounded-lg bg-[#0E1116] border border-[#242A35] overflow-hidden">
            {/* Subtle guide grid */}
            <div className="absolute inset-y-0 left-1/2 w-px bg-[#1E2430]" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-[#1E2430]" />

            {renderedChars.map((cap, idx) => {
              const x = cap.centers[0]?.x ?? 0.5;
              const y = cap.centers[0]?.y ?? 0.5;
              const label = activeRenderedProfiles[idx]?.name ?? `Perso ${idx + 1}`;
              return (
                <div
                  key={idx}
                  style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
                >
                  <div className="w-9 h-9 rounded-full border-2 border-[#E09F3E] bg-[#E09F3E]/15 flex items-center justify-center font-mono text-xs font-semibold text-[#F6DFAF]">
                    {idx + 1}
                  </div>
                  <div className="text-[11px] font-medium text-[#E6E9EF] whitespace-nowrap">
                    {label}
                  </div>
                  <div className="font-mono text-[10px] tabular-nums text-[#8E98A8]">
                    x:{x.toFixed(2)} y:{y.toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-[#8E98A8]">
            {sim.cameraAngle === 'pov'
              ? 'Mode POV : la fiche User est retirée automatiquement pour éviter les doublons de corps.'
              : renderedChars.length > 1
              ? 'Dans la v3.4.0 originale, tous les personnages étaient empilés sur x: 0.50, y: 0.50.'
              : 'Personnage centré à x: 0.50, y: 0.50.'}
          </p>
        </div>
      </section>

      {/* Rule Compliance Checks */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {checks.map((check) => (
          <div
            key={check.id}
            className="border border-[#242A35] rounded-xl bg-[#151921] p-4 flex items-start gap-3"
          >
            {check.status === 'pass' ? (
              <Check className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#E6E9EF]">{check.rule}</div>
              <p className="text-xs text-[#8E98A8] leading-relaxed">{check.detail}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Side-by-Side JSON Diff */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#242A35] rounded-xl bg-[#151921] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#242A35] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F87171]">
              Original v3.4.0 (buggé)
            </span>
            <span className="font-mono text-[11px] text-[#8E98A8]">use_coords: false</span>
          </div>
          <pre className="p-4 text-[11px] leading-relaxed font-mono text-[#B5BECC] overflow-x-auto max-h-[460px]">
            {JSON.stringify(originalPayload, null, 2)}
          </pre>
        </div>

        <div className="border border-[#E09F3E]/40 rounded-xl bg-[#151921] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#242A35] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#22C55E]">
              Opus Pro patché (corrigé)
            </span>
            <span className="font-mono text-[11px] text-[#E09F3E]">
              style verrouillé · ucPreset: {settings.ucPreset}
            </span>
          </div>
          <pre className="p-4 text-[11px] leading-relaxed font-mono text-[#E6E9EF] overflow-x-auto max-h-[460px]">
            {JSON.stringify(patchedPayload, null, 2)}
          </pre>
        </div>
      </section>

      {/* Auto Background Preview */}
      {bgPayload && (
        <section className="border border-[#242A35] rounded-xl bg-[#151921] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#242A35] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#E6E9EF]">
              Requête Background automatique déclenchée ({settings.backgroundRatio})
            </span>
            <span className="font-mono text-[11px] text-[#E09F3E]">{bgPayload.command}</span>
          </div>
          <pre className="p-4 text-[11px] leading-relaxed font-mono text-[#B5BECC] overflow-x-auto">
            {JSON.stringify(bgPayload, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}
