import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileJson, FileText, Smartphone } from 'lucide-react';
import type { StudioConfig } from '../types';

interface PatchInfo {
  id: string;
  title: string;
  target: string;
  applied: boolean;
  summary: string;
  beforeSnippet: string;
  afterSnippet: string;
}

interface PromptRulesExportViewProps {
  config: StudioConfig;
  onChangePromptRules: (rules: string) => void;
  onImportConfig: (cfg: StudioConfig) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

export function PromptRulesExportView({
  config,
  onChangePromptRules,
  onImportConfig,
  onExportZip,
  isExporting,
}: PromptRulesExportViewProps) {
  const [copiedRules, setCopiedRules] = useState(false);
  const [copiedTermux, setCopiedTermux] = useState(false);
  const [phoneTab, setPhoneTab] = useState<'termux' | 'nofiles' | 'github'>('termux');
  const [patches, setPatches] = useState<PatchInfo[]>([]);
  const [loadingDiff, setLoadingDiff] = useState(true);
  const [diffError, setDiffError] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const termuxCommand =
    'LATEST=$(ls -t ~/storage/downloads/notsosilly-opus-pro*.zip | head -n 1) && rm -rf ~/SillyTavern/public/scripts/extensions/third-party/notsosilly-opus-pro && unzip -o "$LATEST" -d ~/SillyTavern/public/scripts/extensions/third-party/ && grep version ~/SillyTavern/public/scripts/extensions/third-party/notsosilly-opus-pro/manifest.json';

  const copyTermux = async () => {
    await navigator.clipboard.writeText(termuxCommand);
    setCopiedTermux(true);
    setTimeout(() => setCopiedTermux(false), 1800);
  };

  useEffect(() => {
    let active = true;
    fetch('/api/patch-diff')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setPatches(Array.isArray(data.patches) ? data.patches : []);
        setLoadingDiff(false);
      })
      .catch((err) => {
        if (!active) return;
        setDiffError(err instanceof Error ? err.message : 'Erreur chargement diff');
        setLoadingDiff(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const copyRules = async () => {
    await navigator.clipboard.writeText(config.settings.customPromptRules);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 1600);
  };

  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StudioConfig;
        if (parsed?.settings && Array.isArray(parsed?.characters)) {
          onImportConfig(parsed);
          setImportFeedback('Preset importé avec succès.');
        } else {
          setImportFeedback('Format JSON invalide.');
        }
      } catch {
        setImportFeedback('Impossible de lire le fichier JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#242A35] pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold text-[#E6E9EF]">
            Règles Prompt Model, diff réel et export
          </h1>
          <p className="text-sm text-[#8E98A8]">
            Vos 10 règles Marinara-Engine converties au format exact de SillyTavern (<span className="font-mono text-[#B5BECC]">data-iig-instruction</span>) pour {config.settings.promptModelName}.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportZip}
          disabled={isExporting}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0E1116] bg-[#E09F3E] rounded-lg hover:bg-[#EBB055] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {isExporting ? 'Préparation du ZIP…' : 'Télécharger extension (.zip)'}
        </button>
      </div>

      {/* Download Actions Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onExportZip}
          disabled={isExporting}
          className="text-left p-5 border border-[#E09F3E]/40 rounded-xl bg-[#151921] hover:bg-[#191E28] transition-colors space-y-1.5 cursor-pointer"
        >
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#E09F3E]">
            <Download className="w-4 h-4" />
            notsosilly-opus-pro.zip
          </div>
          <p className="text-xs text-[#8E98A8]">
            Extension complète patchée avec vos fiches, style, décors et règles inclus.
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            downloadFile(
              'prompt-model-deepseek.md',
              config.settings.customPromptRules,
              'text/markdown;charset=utf-8'
            )
          }
          className="text-left p-5 border border-[#242A35] rounded-xl bg-[#151921] hover:bg-[#191E28] transition-colors space-y-1.5 cursor-pointer"
        >
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6E9EF]">
            <FileText className="w-4 h-4 text-[#B5BECC]" />
            prompt-model-deepseek.md
          </div>
          <p className="text-xs text-[#8E98A8]">
            À coller directement dans les instructions du Prompt Model dans SillyTavern.
          </p>
        </button>

        <div className="p-5 border border-[#242A35] rounded-xl bg-[#151921] space-y-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6E9EF]">
            <FileJson className="w-4 h-4 text-[#B5BECC]" />
            Sauvegarde Preset JSON
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  'opus-pro-preset.json',
                  JSON.stringify(config, null, 2),
                  'application/json'
                )
              }
              className="text-xs font-medium text-[#E09F3E] hover:text-[#EBB055] cursor-pointer"
            >
              Exporter JSON
            </button>
            <label className="text-xs font-medium text-[#B5BECC] hover:text-[#E6E9EF] cursor-pointer">
              Importer JSON
              <input type="file" accept="application/json" className="hidden" onChange={handleImportJson} />
            </label>
          </div>
          {importFeedback && <p className="text-[11px] text-[#22C55E]">{importFeedback}</p>}
        </div>
      </section>

      {/* Phone / No-PC Install Guide */}
      <section className="border border-[#242A35] rounded-xl bg-[#151921] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-[#E6E9EF]">
              <Smartphone className="w-4 h-4 text-[#E09F3E]" />
              Installer sur téléphone (sans ordinateur)
            </h2>
            <p className="text-xs text-[#8E98A8]">
              Choisissez comment vous utilisez SillyTavern sur votre téléphone.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0E1116] border border-[#242A35] rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setPhoneTab('termux')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phoneTab === 'termux'
                  ? 'bg-[#E09F3E] text-[#0E1116]'
                  : 'text-[#8E98A8] hover:text-[#E6E9EF]'
              }`}
            >
              Android (Termux)
            </button>
            <button
              type="button"
              onClick={() => setPhoneTab('nofiles')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phoneTab === 'nofiles'
                  ? 'bg-[#E09F3E] text-[#0E1116]'
                  : 'text-[#8E98A8] hover:text-[#E6E9EF]'
              }`}
            >
              Sans réinstaller
            </button>
            <button
              type="button"
              onClick={() => setPhoneTab('github')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phoneTab === 'github'
                  ? 'bg-[#E09F3E] text-[#0E1116]'
                  : 'text-[#8E98A8] hover:text-[#E6E9EF]'
              }`}
            >
              Via URL GitHub
            </button>
          </div>
        </div>

        {phoneTab === 'termux' && (
          <div className="space-y-4 text-xs text-[#B5BECC] leading-relaxed">
            <ol className="space-y-2 list-decimal list-inside">
              <li>
                Appuyez sur <strong className="text-[#E6E9EF]">Télécharger .zip</strong> ci-dessus. Le fichier va dans votre dossier <span className="font-mono text-[#E6E9EF]">Téléchargements</span>.
              </li>
              <li>
                Ouvrez <strong className="text-[#E6E9EF]">Termux</strong> (arrêtez SillyTavern avec <span className="font-mono text-[#E6E9EF]">Ctrl+C</span> ou ouvrez une nouvelle session).
              </li>
              <li>
                Si vous ne l’avez jamais fait, tapez une fois : <span className="font-mono text-[#E6E9EF]">termux-setup-storage</span> puis acceptez.
              </li>
              <li>
                Si <span className="font-mono text-[#E6E9EF]">unzip</span> n’est pas installé, tapez : <span className="font-mono text-[#E6E9EF]">pkg install unzip -y</span>.
              </li>
              <li>
                Copiez et collez cette commande unique dans Termux :
              </li>
            </ol>

            <div className="rounded-lg bg-[#0E1116] border border-[#242A35] p-3.5 space-y-2.5">
              <pre className="font-mono text-[11px] text-[#E6E9EF] whitespace-pre-wrap break-all">
                {termuxCommand}
              </pre>
              <button
                type="button"
                onClick={copyTermux}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0E1116] bg-[#E09F3E] rounded-md hover:bg-[#EBB055] cursor-pointer"
              >
                {copiedTermux ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedTermux ? 'Commande copiée' : 'Copier la commande Termux'}
              </button>
            </div>

            <p className="text-[11px] text-[#8E98A8]">
              Relancez ensuite SillyTavern, actualisez la page, et désactivez l’ancienne extension « Inline Image Generation » si vous en avez deux.
            </p>
          </div>
        )}

        {phoneTab === 'nofiles' && (
          <div className="space-y-3 text-xs text-[#B5BECC] leading-relaxed">
            <p>
              Si vous utilisez SillyTavern sur <strong className="text-[#E6E9EF]">iPhone</strong> ou via un hébergeur sans accès aux dossiers, vous pouvez déjà régler <strong className="text-[#E6E9EF]">80 % du problème de style</strong> tout de suite sans rien installer :
            </p>
            <ol className="space-y-2 list-decimal list-inside">
              <li>Ouvrez SillyTavern → icône Extensions (puzzle) → <strong className="text-[#E6E9EF]">Inline Image Generation</strong>.</li>
              <li>Dans <strong className="text-[#E6E9EF]">Prompt Library → Style</strong>, collez : <span className="font-mono text-[#E6E9EF]">{config.settings.positivePrefix}</span> et activez-le.</li>
              <li>Dans <strong className="text-[#E6E9EF]">Prompt Library → Negative</strong>, collez votre prompt négatif complet.</li>
              <li>Dans <strong className="text-[#E6E9EF]">Generation settings</strong>, mettez <span className="font-mono text-[#E6E9EF]">Steps: {config.settings.steps}</span> et <span className="font-mono text-[#E6E9EF]">Prompt guidance: {config.settings.promptGuidance}</span>.</li>
              <li>Copiez le <strong className="text-[#E6E9EF]">System Prompt</strong> ci-dessous dans <strong className="text-[#E6E9EF]">Prompt Model</strong> (et demandez-lui de ne <strong className="text-[#E6E9EF]">jamais</strong> inclure le champ <span className="font-mono text-[#E6E9EF]">&quot;style&quot;</span> dans le JSON).</li>
            </ol>
          </div>
        )}

        {phoneTab === 'github' && (
          <div className="space-y-3 text-xs text-[#B5BECC] leading-relaxed">
            <p>
              Pour installer la version patchée en un clic depuis le menu Extensions de SillyTavern (même sur iPhone ou hébergeur distant), elle doit être hébergée dans un dépôt GitHub public :
            </p>
            <ol className="space-y-2 list-decimal list-inside">
              <li>Créez un dépôt public sur <strong className="text-[#E6E9EF]">github.com</strong> (depuis votre navigateur téléphone).</li>
              <li>Décompressez le ZIP téléchargé sur votre téléphone puis importez les fichiers du dossier <span className="font-mono text-[#E6E9EF]">notsosilly-opus-pro</span> dans le dépôt (<span className="font-mono text-[#E6E9EF]">Add file → Upload files</span>).</li>
              <li>Dans SillyTavern → Extensions → <strong className="text-[#E6E9EF]">Installer depuis une URL</strong>, collez le lien de votre dépôt GitHub et appuyez sur <strong className="text-[#E6E9EF]">Installer</strong>.</li>
            </ol>
          </div>
        )}
      </section>

      {/* Editable Prompt Model Rules */}
      <section className="border border-[#242A35] rounded-xl bg-[#151921] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#242A35] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#E6E9EF]">
              System Prompt pour {config.settings.promptModelName}
            </h2>
            <p className="text-xs text-[#8E98A8]">
              Adapté de Marinara-Engine vers le format JSON exact de notsosillynotsoimages (+ bg_name, bg_prompt, x, y, undesired).
            </p>
          </div>
          <button
            type="button"
            onClick={copyRules}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6E9EF] bg-[#1B202B] border border-[#323B4A] rounded-md hover:border-[#E09F3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedRules ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedRules ? 'Copié' : 'Copier'}
          </button>
        </div>
        <textarea
          rows={14}
          value={config.settings.customPromptRules}
          onChange={(e) => onChangePromptRules(e.target.value)}
          className="w-full bg-[#0E1116] p-5 font-mono text-xs leading-relaxed text-[#E6E9EF] focus:outline-none"
        />
      </section>

      {/* Real Code Patch Diffs */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#E6E9EF]">
            Diff réel appliqué à aceeenvw/notsosillynotsoimages v3.4.0
          </h2>
          <p className="text-xs text-[#8E98A8] mt-1">
            Vérifié automatiquement côté serveur contre le fichier source original avant création du ZIP.
          </p>
        </div>

        {loadingDiff ? (
          <div className="p-6 border border-[#242A35] rounded-xl bg-[#151921] text-xs text-[#8E98A8]">
            Chargement des correctifs…
          </div>
        ) : diffError ? (
          <div className="p-6 border border-[#F87171]/40 rounded-xl bg-[#151921] text-xs text-[#F87171]">
            {diffError}
          </div>
        ) : (
          <div className="space-y-4">
            {patches.map((patch) => (
              <div
                key={patch.id}
                className="border border-[#242A35] rounded-xl bg-[#151921] overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-[#242A35] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#E6E9EF]">{patch.title}</div>
                    <div className="font-mono text-[11px] text-[#8E98A8]">{patch.target}</div>
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      patch.applied ? 'text-[#22C55E]' : 'text-[#F87171]'
                    }`}
                  >
                    {patch.applied ? 'Appliqué' : 'Non appliqué'}
                  </span>
                </div>
                <p className="px-5 pt-3 text-xs text-[#B5BECC]">{patch.summary}</p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-5">
                  <div className="rounded-lg bg-[#0E1116] border border-[#242A35] p-3.5 overflow-x-auto">
                    <div className="text-[11px] font-medium text-[#F87171] mb-2">Avant (v3.4.0)</div>
                    <pre className="font-mono text-[11px] text-[#8E98A8] leading-relaxed">
                      {patch.beforeSnippet}
                    </pre>
                  </div>
                  <div className="rounded-lg bg-[#0E1116] border border-[#22C55E]/25 p-3.5 overflow-x-auto">
                    <div className="text-[11px] font-medium text-[#22C55E] mb-2">Après (Opus Pro)</div>
                    <pre className="font-mono text-[11px] text-[#E6E9EF] leading-relaxed">
                      {patch.afterSnippet}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
