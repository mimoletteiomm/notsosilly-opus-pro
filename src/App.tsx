import { useEffect, useState } from 'react';
import {
  Code2,
  Download,
  FlaskConical,
  LayoutGrid,
  Menu,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { DEFAULT_SIMULATION, DEFAULT_STUDIO_CONFIG } from './data/defaults';
import { OverviewView } from './components/OverviewView';
import { CharactersView } from './components/CharactersView';
import { StyleNovelView } from './components/StyleNovelView';
import { SimulatorView } from './components/SimulatorView';
import { PromptRulesExportView } from './components/PromptRulesExportView';
import type {
  BackgroundPreset,
  CharacterProfile,
  NovelOpusSettings,
  SimulationState,
  StudioConfig,
} from './types';

type TabId = 'overview' | 'characters' | 'style' | 'simulator' | 'export';

const STORAGE_KEY = 'notsosilly_opus_studio_v1';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutGrid },
  { id: 'characters', label: 'Personnages & NPC', icon: Users },
  { id: 'style', label: 'Style & Opus', icon: SlidersHorizontal },
  { id: 'simulator', label: 'Simulateur', icon: FlaskConical },
  { id: 'export', label: 'Règles & Export', icon: Code2 },
];

function loadSavedConfig(): StudioConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_CONFIG;
    const parsed = JSON.parse(raw) as Partial<StudioConfig>;
    return {
      settings: { ...DEFAULT_STUDIO_CONFIG.settings, ...(parsed.settings || {}) },
      characters: Array.isArray(parsed.characters)
        ? parsed.characters
        : DEFAULT_STUDIO_CONFIG.characters,
      backgrounds: Array.isArray(parsed.backgrounds)
        ? parsed.backgrounds
        : DEFAULT_STUDIO_CONFIG.backgrounds,
    };
  } catch {
    return DEFAULT_STUDIO_CONFIG;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [config, setConfig] = useState<StudioConfig>(loadSavedConfig);
  const [sim, setSim] = useState<SimulationState>(DEFAULT_SIMULATION);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota warnings when large reference images are attached.
    }
  }, [config]);

  const updateSettings = (patch: Partial<NovelOpusSettings>) => {
    setConfig((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const updateCharacters = (characters: CharacterProfile[]) => {
    setConfig((prev) => ({ ...prev, characters }));
  };

  const updateBackgrounds = (backgrounds: BackgroundPreset[]) => {
    setConfig((prev) => ({ ...prev, backgrounds }));
  };

  const updateSim = (patch: Partial<SimulationState>) => {
    setSim((prev) => ({ ...prev, ...patch }));
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    setExportMessage(null);
    try {
      const response = await fetch('/api/export-extension', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'notsosilly-opus-pro.zip';
      a.click();
      URL.revokeObjectURL(url);
      setExportMessage({
        kind: 'ok',
        text: 'Extension exportée (notsosilly-opus-pro.zip).',
      });
    } catch (err) {
      setExportMessage({
        kind: 'err',
        text:
          err instanceof Error
            ? `Échec de l’export : ${err.message}`
            : 'Échec de l’export ZIP.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center border-b border-[#242A35]">
        <span className="font-display text-base font-semibold tracking-tight text-[#E6E9EF] whitespace-nowrap shrink-0">
          NotSoSilly Opus
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#E09F3E]/12 text-[#E6E9EF]'
                  : 'text-[#8E98A8] hover:text-[#E6E9EF] hover:bg-[#191E28]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E09F3E]' : 'text-[#646E7E]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-[#242A35] space-y-1.5 text-[11px] text-[#646E7E] leading-relaxed">
        <div>
          Fork personnel basé sur{' '}
          <a
            href="https://github.com/aceeenvw/notsosillynotsoimages"
            target="_blank"
            rel="noreferrer"
            className="text-[#8E98A8] hover:text-[#E6E9EF] underline underline-offset-2"
          >
            notsosillynotsoimages
          </a>
        </div>
        <div>Crédits : aceenvw · 0xl0cal · Astera</div>
        <div>Licence AGPL-3.0-only</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0E1116] text-[#E6E9EF] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-[#242A35] bg-[#11151C] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-[#11151C] border-r border-[#242A35] h-full z-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 text-[#8E98A8] hover:text-[#E6E9EF] cursor-pointer"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-[#242A35] bg-[#0E1116]/95 backdrop-blur sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 text-[#8E98A8] hover:text-[#E6E9EF] cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#8E98A8] truncate">
              <span>NotSoSilly Opus</span>
              <span className="mx-2 text-[#323B4A]">/</span>
              <span className="text-[#E6E9EF] font-medium">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportZip}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0E1116] bg-[#E09F3E] rounded-lg hover:bg-[#EBB055] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? 'Export…' : 'Télécharger .zip'}
            </button>
          </div>
        </header>

        {exportMessage && (
          <div
            className={`px-4 sm:px-8 py-2.5 text-xs border-b border-[#242A35] flex items-center justify-between gap-4 ${
              exportMessage.kind === 'ok'
                ? 'bg-[#22C55E]/10 text-[#86EFAC]'
                : 'bg-[#F87171]/10 text-[#FCA5A5]'
            }`}
          >
            <span>{exportMessage.text}</span>
            <button
              type="button"
              onClick={() => setExportMessage(null)}
              className="hover:underline cursor-pointer"
            >
              Fermer
            </button>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8">
          {activeTab === 'overview' && (
            <OverviewView
              config={config}
              onNavigate={setActiveTab}
              onExportZip={handleExportZip}
              isExporting={isExporting}
            />
          )}

          {activeTab === 'characters' && (
            <CharactersView
              characters={config.characters}
              referenceMode={config.settings.referenceMode}
              onChangeCharacters={updateCharacters}
              onChangeReferenceMode={(mode) => updateSettings({ referenceMode: mode })}
            />
          )}

          {activeTab === 'style' && (
            <StyleNovelView
              settings={config.settings}
              backgrounds={config.backgrounds}
              onChangeSettings={updateSettings}
              onChangeBackgrounds={updateBackgrounds}
            />
          )}

          {activeTab === 'simulator' && (
            <SimulatorView
              settings={config.settings}
              characters={config.characters}
              sim={sim}
              onChangeSim={updateSim}
            />
          )}

          {activeTab === 'export' && (
            <PromptRulesExportView
              config={config}
              onChangePromptRules={(rules) => updateSettings({ customPromptRules: rules })}
              onImportConfig={setConfig}
              onExportZip={handleExportZip}
              isExporting={isExporting}
            />
          )}
        </main>
      </div>
    </div>
  );
}
