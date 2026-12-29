import { ArrowRight, Check, Download, FileCode2, ShieldCheck } from 'lucide-react';
import { NOVEL_MODEL_LABELS, ORIGINAL_EXTENSION_BUGS } from '../data/defaults';
import { computeAnlasEstimate } from '../lib/payloadBuilder';
import type { StudioConfig } from '../types';

interface OverviewViewProps {
  config: StudioConfig;
  onNavigate: (tab: 'overview' | 'characters' | 'style' | 'simulator' | 'export') => void;
  onExportZip: () => void;
  isExporting: boolean;
}

export function OverviewView({
  config,
  onNavigate,
  onExportZip,
  isExporting,
}: OverviewViewProps) {
  const activePreciseCount = config.characters.filter((c) => c.preciseRefEnabled).length;
  const anlasEstimate = computeAnlasEstimate(config.settings, activePreciseCount);
  const npcCount = config.characters.filter((c) => c.role === 'npc').length;

  const bugTargetTab: Record<string, 'style' | 'characters' | 'simulator'> = {
    'bug-style-drift': 'style',
    'bug-single-ref': 'characters',
    'bug-coords-uc': 'simulator',
    'bug-npc-detect': 'characters',
    'bug-no-bg': 'style',
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-[#242A35] pb-7">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs text-[#8E98A8]">
            Base : aceeenvw/notsosillynotsoimages v3.4.0 · Licence AGPL-3.0-only conservée · Fork personnel
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#E6E9EF] [text-wrap:balance]">
            Votre extension SillyTavern corrigée pour NovelAI Opus
          </h1>
          <p className="text-sm text-[#8E98A8] leading-relaxed">
            Cinq correctifs appliqués directement au code source réel : verrouillage du style d’artiste,
            multi-références (User, Bot et NPCs), coordonnées X/Y bleed-safe, détection automatique des
            personnages connus et génération de décors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="px-4 py-2 text-sm font-medium text-[#E6E9EF] bg-[#151921] border border-[#2A3241] rounded-lg hover:bg-[#1B202B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tester le payload
          </button>
          <button
            type="button"
            onClick={onExportZip}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0E1116] bg-[#E09F3E] rounded-lg hover:bg-[#EBB055] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Génération…' : 'Télécharger .zip'}
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-[#242A35] pb-7 gap-6">
        <div className="space-y-1">
          <div className="text-xs text-[#8E98A8]">Coût estimé par image</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-[#E6E9EF]">
            {anlasEstimate === 0 ? '0 Anlas' : `${anlasEstimate} Anlas`}
          </div>
          <div className="text-xs text-[#646E7E]">
            {config.settings.referenceMode === 'tags_only'
              ? 'Opus gratuit · Tags & coords'
              : `Multi-Precise (${activePreciseCount} réf.)`}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs text-[#8E98A8]">Modèle & réglages</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-[#E6E9EF]">
            {config.settings.steps} steps
          </div>
          <div className="text-xs text-[#646E7E]">
            {NOVEL_MODEL_LABELS[config.settings.model]} · CFG {config.settings.promptGuidance} · UC {config.settings.ucPreset}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs text-[#8E98A8]">Fiches personnages</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-[#E6E9EF]">
            {config.characters.length} fiches
          </div>
          <div className="text-xs text-[#646E7E]">
            User + Bot + {npcCount} NPC sauvegarde{npcCount > 1 ? 's' : ''}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs text-[#8E98A8]">Décors automatiques</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-[#E6E9EF]">
            {config.backgrounds.length} lieux
          </div>
          <div className="text-xs text-[#646E7E]">
            {config.settings.autoBackgroundEnabled ? `Actif · ${config.settings.backgroundRatio}` : 'Désactivé'}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#E6E9EF]">
              Diagnostic réel du code original (v3.4.0)
            </h2>
            <p className="text-xs text-[#8E98A8] mt-1">
              Chaque problème signalé a été localisé dans index.js avant d’être corrigé dans le module exportable.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E09F3E] hover:text-[#EBB055] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Voir le diff code
          </button>
        </div>

        <div className="border border-[#242A35] rounded-xl bg-[#151921] divide-y divide-[#242A35] overflow-hidden">
          {ORIGINAL_EXTENSION_BUGS.map((bug) => (
            <div
              key={bug.id}
              className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start hover:bg-[#191E28] transition-colors"
            >
              <div className="lg:col-span-4 space-y-1">
                <div className="font-mono text-xs text-[#E09F3E]">{bug.lineRef}</div>
                <div className="text-sm font-semibold text-[#E6E9EF]">{bug.title}</div>
                <div className="text-xs text-[#8E98A8]">{bug.symptom}</div>
              </div>
              <div className="lg:col-span-3 space-y-1">
                <div className="text-xs font-medium text-[#646E7E]">Cause</div>
                <p className="text-xs text-[#B5BECC] leading-relaxed">{bug.cause}</p>
              </div>
              <div className="lg:col-span-4 space-y-1">
                <div className="text-xs font-medium text-[#22C55E] inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Correctif appliqué
                </div>
                <p className="text-xs text-[#E6E9EF] leading-relaxed">{bug.fix}</p>
              </div>
              <div className="lg:col-span-1 flex lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate(bugTargetTab[bug.id] || 'style')}
                  className="inline-flex items-center gap-1 text-xs text-[#8E98A8] hover:text-[#E09F3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ouvrir
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        <div className="border border-[#242A35] rounded-xl bg-[#151921] p-5 space-y-2">
          <div className="font-mono text-xs text-[#8E98A8]">01</div>
          <div className="text-sm font-semibold text-[#E6E9EF]">Configurez vos fiches et votre style</div>
          <p className="text-xs text-[#8E98A8] leading-relaxed">
            Renseignez votre persona, votre bot, vos NPCs (ou testez la détection auto) et vérifiez votre tag
            d’artiste verrouillé.
          </p>
        </div>

        <div className="border border-[#242A35] rounded-xl bg-[#151921] p-5 space-y-2">
          <div className="font-mono text-xs text-[#8E98A8]">02</div>
          <div className="text-sm font-semibold text-[#E6E9EF]">Installez depuis votre téléphone</div>
          <p className="text-xs text-[#8E98A8] leading-relaxed">
            Pas d’ordinateur ? Suivez le guide pas à pas (commande Termux unique, réglage sans fichier ou URL GitHub).
          </p>
          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="text-xs font-medium text-[#E09F3E] hover:text-[#EBB055] cursor-pointer"
          >
            Voir le guide téléphone →
          </button>
        </div>

        <div className="border border-[#242A35] rounded-xl bg-[#151921] p-5 space-y-2">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#22C55E]">
            <ShieldCheck className="w-3.5 h-3.5" />
            03
          </div>
          <div className="text-sm font-semibold text-[#E6E9EF]">Collez vos règles Prompt Model</div>
          <p className="text-xs text-[#8E98A8] leading-relaxed">
            Utilisez le fichier <span className="font-mono text-[#E6E9EF]">prompt-model-deepseek.md</span> inclus
            dans le ZIP pour {config.settings.promptModelName}.
          </p>
        </div>
      </section>
    </div>
  );
}
