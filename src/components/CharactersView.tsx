import { useState, type ChangeEvent } from 'react';
import { Plus, Search, Trash2, Upload, UserPlus, X } from 'lucide-react';
import { detectNewNpcsFromText, draftNpcCharacter } from '../lib/payloadBuilder';
import type { CharacterOrigin, CharacterProfile, CharacterRole } from '../types';

interface CharactersViewProps {
  characters: CharacterProfile[];
  referenceMode: 'tags_only' | 'multi_precise';
  onChangeCharacters: (next: CharacterProfile[]) => void;
  onChangeReferenceMode: (mode: 'tags_only' | 'multi_precise') => void;
}

const ROLE_LABELS: Record<CharacterRole, string> = {
  user: 'Mon persona',
  bot: 'Bot principal',
  npc: 'NPC',
};

const ORIGIN_LABELS: Record<CharacterOrigin, string> = {
  known_anime_game: 'Connu (Anime / Manga / Jeu)',
  oc: 'Original (OC — sans nom en tag)',
  live_action: 'Film / Série / Célébrité (visuel uniquement)',
};

const SAMPLE_RP_SNIPPET = `La pluie battait contre la vitrine du café quand la porte s'ouvrit en carillonnant. Un homme nommé Kenji entra en secouant son parapluie noir, suivi de près par une jeune femme aux cheveux argentés.
Kenji : « Désolé pour le retard, la ligne de métro était bloquée à cause de l'orage. »
Yuna regarda la salle d'un air méfiant avant de s'asseoir au fond.`;

export function CharactersView({
  characters,
  referenceMode,
  onChangeCharacters,
  onChangeReferenceMode,
}: CharactersViewProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | CharacterRole>('all');
  const [selectedId, setSelectedId] = useState<string>(characters[0]?.id ?? '');
  const [rpSample, setRpSample] = useState(SAMPLE_RP_SNIPPET);
  const [detectedNames, setDetectedNames] = useState<string[]>([]);
  const [modalName, setModalName] = useState<string | null>(null);
  const [draftOrigin, setDraftOrigin] = useState<CharacterOrigin>('known_anime_game');
  const [draftSeries, setDraftSeries] = useState('');
  const [draftGender, setDraftGender] = useState<CharacterProfile['genderTag']>('1boy');
  const [draftHair, setDraftHair] = useState('short black hair, messy hair');
  const [draftEyes, setDraftEyes] = useState('amber eyes');
  const [draftOutfit, setDraftOutfit] = useState('dark trench coat, black shirt');

  const filtered =
    roleFilter === 'all' ? characters : characters.filter((c) => c.role === roleFilter);
  const selected =
    characters.find((c) => c.id === selectedId) ?? filtered[0] ?? characters[0] ?? null;

  const updateChar = (id: string, patch: Partial<CharacterProfile>) => {
    onChangeCharacters(characters.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleImageUpload = (id: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateChar(id, { preciseRefDataUrl: reader.result, preciseRefEnabled: true });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateBlank = () => {
    const created: CharacterProfile = {
      id: `npc-${Date.now()}`,
      role: 'npc',
      name: `Nouveau NPC ${characters.filter((c) => c.role === 'npc').length + 1}`,
      aliases: '',
      origin: 'oc',
      series: '',
      canonicalTag: '',
      genderTag: '1girl',
      appearanceTags: '1girl, brown eyes, dark hair',
      defaultHairstyle: 'loose hair, natural bangs',
      outfitTags: 'casual jacket, dark pants',
      extraNegatives: '',
      hairColorGroup: 'dark hair',
      skinColorTag: '',
      preciseRefEnabled: false,
      preciseRefStrength: 0.8,
      preciseRefFidelity: 0.85,
      alwaysSend: false,
    };
    onChangeCharacters([...characters, created]);
    setSelectedId(created.id);
    setRoleFilter('all');
  };

  const handleDelete = (id: string) => {
    const target = characters.find((c) => c.id === id);
    if (!target || target.role !== 'npc') return;
    const next = characters.filter((c) => c.id !== id);
    onChangeCharacters(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const handleScanRp = () => {
    const found = detectNewNpcsFromText(rpSample, characters);
    setDetectedNames(found);
    if (found.length > 0) {
      setModalName(found[0]);
      setDraftOrigin('known_anime_game');
      setDraftSeries('');
    }
  };

  const handleSaveDetectedNpc = () => {
    if (!modalName) return;
    const created = draftNpcCharacter({
      name: modalName,
      origin: draftOrigin,
      series: draftSeries,
      gender: draftGender,
      hair: draftHair,
      eyes: draftEyes,
      outfit: draftOutfit,
    });
    const next = [...characters, created];
    onChangeCharacters(next);
    setDetectedNames((prev) => prev.filter((n) => n !== modalName));
    setSelectedId(created.id);
    setModalName(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#242A35] pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold text-[#E6E9EF]">
            Personnages, références et NPCs automatiques
          </h1>
          <p className="text-sm text-[#8E98A8]">
            Une fiche dédiée pour votre persona, votre bot et chaque NPC. Sauvegarde persistante et réutilisation
            automatique à chaque scène.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#151921] border border-[#242A35] rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onChangeReferenceMode('tags_only')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              referenceMode === 'tags_only'
                ? 'bg-[#E09F3E] text-[#0E1116]'
                : 'text-[#8E98A8] hover:text-[#E6E9EF]'
            }`}
          >
            0 Anlas (Tags & Coords)
          </button>
          <button
            type="button"
            onClick={() => onChangeReferenceMode('multi_precise')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              referenceMode === 'multi_precise'
                ? 'bg-[#E09F3E] text-[#0E1116]'
                : 'text-[#8E98A8] hover:text-[#E6E9EF]'
            }`}
          >
            Multi-Precise (+5 Anlas/réf.)
          </button>
        </div>
      </div>

      {/* Automatic NPC Detection Sandbox */}
      <section className="border border-[#242A35] rounded-xl bg-[#151921] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#E6E9EF]">
              Testeur de détection automatique des NPC
            </h2>
            <p className="text-xs text-[#8E98A8] mt-0.5">
              Collez un extrait de RP : l’algorithme embarqué dans l’extension repère les nouveaux personnages et
              ouvre la fenêtre « Personnage connu ? ».
            </p>
          </div>
          <button
            type="button"
            onClick={handleScanRp}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0E1116] bg-[#E09F3E] rounded-lg hover:bg-[#EBB055] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            Analyser l’extrait
          </button>
        </div>

        <textarea
          value={rpSample}
          onChange={(e) => setRpSample(e.target.value)}
          rows={3}
          className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3.5 py-2.5 text-sm text-[#E6E9EF] placeholder:text-[#646E7E] focus:outline-none focus:border-[#E09F3E]"
          placeholder="Collez un message de RP ici..."
        />

        {detectedNames.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="text-xs text-[#8E98A8]">Nouveaux personnages repérés :</span>
            {detectedNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setModalName(name)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6E9EF] bg-[#1B202B] border border-[#323B4A] rounded-md hover:border-[#E09F3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#E09F3E]" />
                Créer fiche : {name}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Main Split Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 border border-[#242A35] rounded-xl bg-[#151921] overflow-hidden">
          <div className="p-3 border-b border-[#242A35] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {(['all', 'user', 'bot', 'npc'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    roleFilter === r
                      ? 'bg-[#242A35] text-[#E6E9EF] font-medium'
                      : 'text-[#8E98A8] hover:text-[#E6E9EF]'
                  }`}
                >
                  {r === 'all' ? 'Tous' : r === 'user' ? 'User' : r === 'bot' ? 'Bot' : 'NPC'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCreateBlank}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#E09F3E] hover:text-[#EBB055] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter
            </button>
          </div>

          <div className="divide-y divide-[#242A35]">
            {filtered.map((char) => {
              const active = selected?.id === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => setSelectedId(char.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#1D2330]' : 'hover:bg-[#191E28]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {char.preciseRefDataUrl ? (
                      <img
                        src={char.preciseRefDataUrl}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-[#323B4A] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#0E1116] border border-[#242A35] flex items-center justify-center text-xs font-mono font-semibold text-[#8E98A8] shrink-0">
                        {char.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#E6E9EF] truncate">{char.name}</div>
                      <div className="text-xs text-[#8E98A8] truncate">
                        {ROLE_LABELS[char.role]} ·{' '}
                        {char.origin === 'known_anime_game'
                          ? char.series || 'Connu'
                          : char.origin === 'live_action'
                          ? 'Live-action'
                          : 'OC'}
                      </div>
                    </div>
                  </div>
                  {referenceMode === 'multi_precise' && char.preciseRefEnabled && (
                    <span className="text-[11px] font-mono text-[#E09F3E] shrink-0">Réf.</span>
                  )}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-6 text-center text-xs text-[#8E98A8]">
                Aucun personnage dans cette catégorie.
              </div>
            )}
          </div>
        </div>

        {/* Right Form */}
        {selected ? (
          <div className="lg:col-span-8 border border-[#242A35] rounded-xl bg-[#151921] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#242A35] pb-4">
              <div>
                <div className="text-xs text-[#8E98A8]">{ROLE_LABELS[selected.role]}</div>
                <h3 className="font-display text-lg font-semibold text-[#E6E9EF] mt-0.5">
                  {selected.name}
                </h3>
              </div>
              {selected.role === 'npc' && (
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#F87171] hover:bg-[#F87171]/10 rounded-md transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Supprimer
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Nom affiché</span>
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) => updateChar(selected.id, { name: e.target.value })}
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>

              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Alias (séparés par virgule)</span>
                <input
                  type="text"
                  value={selected.aliases}
                  onChange={(e) => updateChar(selected.id, { aliases: e.target.value })}
                  placeholder="ex: Satoru, Gojo"
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>

              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Origine (Règle 1)</span>
                <select
                  value={selected.origin}
                  onChange={(e) =>
                    updateChar(selected.id, { origin: e.target.value as CharacterOrigin })
                  }
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                >
                  {Object.entries(ORIGIN_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Genre</span>
                <select
                  value={selected.genderTag}
                  onChange={(e) =>
                    updateChar(selected.id, {
                      genderTag: e.target.value as CharacterProfile['genderTag'],
                    })
                  }
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                >
                  <option value="1girl">1girl</option>
                  <option value="1boy">1boy</option>
                  <option value="other">Autre</option>
                </select>
              </label>
            </div>

            {selected.origin === 'known_anime_game' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs text-[#B5BECC]">
                  <span>Série / Manga / Jeu vidéo</span>
                  <input
                    type="text"
                    value={selected.series || ''}
                    onChange={(e) => updateChar(selected.id, { series: e.target.value })}
                    placeholder="ex: jujutsu kaisen"
                    className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                  />
                </label>
                <label className="space-y-1.5 text-xs text-[#B5BECC]">
                  <span>Tag Danbooru canonique</span>
                  <input
                    type="text"
                    value={selected.canonicalTag || ''}
                    onChange={(e) => updateChar(selected.id, { canonicalTag: e.target.value })}
                    placeholder="ex: gojo satoru, jujutsu kaisen"
                    className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                  />
                </label>
              </div>
            ) : (
              <p className="text-xs text-[#8E98A8] border border-[#242A35] rounded-lg px-3.5 py-2.5 bg-[#0E1116]">
                Règle 1 active : le nom « {selected.name} » et tout nom d’acteur ne seront jamais envoyés dans
                le prompt NovelAI. Seuls les traits visuels ci-dessous sont utilisés.
              </p>
            )}

            <label className="block space-y-1.5 text-xs text-[#B5BECC]">
              <span>Traits visuels (apparence, yeux, cheveux, carnation, âge apparent, morphologie)</span>
              <textarea
                rows={2}
                value={selected.appearanceTags}
                onChange={(e) => updateChar(selected.id, { appearanceTags: e.target.value })}
                className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Coiffure par défaut (Règle 9 — continuité)</span>
                <input
                  type="text"
                  value={selected.defaultHairstyle}
                  onChange={(e) => updateChar(selected.id, { defaultHairstyle: e.target.value })}
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>

              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Tenue habituelle (Règle 6 — couleurs exactes)</span>
                <input
                  type="text"
                  value={selected.outfitTags}
                  onChange={(e) => updateChar(selected.id, { outfitTags: e.target.value })}
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>

              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Couleur cheveux (anti-bavure contact rapproché)</span>
                <input
                  type="text"
                  value={selected.hairColorGroup}
                  onChange={(e) => updateChar(selected.id, { hairColorGroup: e.target.value })}
                  placeholder="ex: white hair"
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>

              <label className="space-y-1.5 text-xs text-[#B5BECC]">
                <span>Undesired individuel (jamais anatomie globale)</span>
                <input
                  type="text"
                  value={selected.extraNegatives}
                  onChange={(e) => updateChar(selected.id, { extraNegatives: e.target.value })}
                  placeholder="ex: blonde hair, blue eyes"
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 font-mono text-xs text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>
            </div>

            <div className="border-t border-[#242A35] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#E6E9EF]">
                  Référence image optionnelle (mode Multi-Precise « character » strict)
                </div>
                <p className="text-xs text-[#8E98A8]">
                  Jamais envoyée en « character&style » afin de préserver votre style d’artiste angrymiloras.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <label className="inline-flex items-center gap-2 text-xs text-[#E6E9EF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.preciseRefEnabled}
                    onChange={(e) =>
                      updateChar(selected.id, { preciseRefEnabled: e.target.checked })
                    }
                    className="accent-[#E09F3E]"
                  />
                  Activer
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6E9EF] bg-[#1B202B] border border-[#323B4A] rounded-md hover:border-[#E09F3E] transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Importer PNG/JPG
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(selected.id, e)}
                  />
                </label>
              </div>
            </div>

            {selected.preciseRefEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <label className="space-y-1.5 text-xs text-[#B5BECC]">
                  <div className="flex justify-between">
                    <span>Force (Strength)</span>
                    <span className="font-mono tabular-nums text-[#E6E9EF]">
                      {selected.preciseRefStrength.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={selected.preciseRefStrength}
                    onChange={(e) =>
                      updateChar(selected.id, { preciseRefStrength: Number(e.target.value) })
                    }
                    className="w-full accent-[#E09F3E]"
                  />
                </label>

                <label className="space-y-1.5 text-xs text-[#B5BECC]">
                  <div className="flex justify-between">
                    <span>Fidélité (Fidelity)</span>
                    <span className="font-mono tabular-nums text-[#E6E9EF]">
                      {selected.preciseRefFidelity.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={selected.preciseRefFidelity}
                    onChange={(e) =>
                      updateChar(selected.id, { preciseRefFidelity: Number(e.target.value) })
                    }
                    className="w-full accent-[#E09F3E]"
                  />
                </label>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Known Character Modal (mirrors the SillyTavern modal injected into index.js) */}
      {modalName && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-[#151921] border border-[#323B4A] p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#E09F3E]">Nouveau personnage détecté dans le RP</div>
                <h3 className="font-display text-lg font-semibold text-[#E6E9EF] mt-0.5">
                  Créer la fiche de « {modalName} »
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalName(null)}
                className="text-[#8E98A8] hover:text-[#E6E9EF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1 text-xs text-[#B5BECC]">
                <span>Est-ce un personnage connu ?</span>
                <select
                  value={draftOrigin}
                  onChange={(e) => setDraftOrigin(e.target.value as CharacterOrigin)}
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                >
                  <option value="known_anime_game">Oui — Anime, manga ou jeu vidéo (tag canonique)</option>
                  <option value="live_action">Oui — Film, série, livre ou célébrité (traits visuels uniquement)</option>
                  <option value="oc">Non — Personnage original (OC)</option>
                </select>
              </label>

              {draftOrigin !== 'oc' && (
                <label className="block space-y-1 text-xs text-[#B5BECC]">
                  <span>Nom de la série / film / jeu / univers</span>
                  <input
                    type="text"
                    value={draftSeries}
                    onChange={(e) => setDraftSeries(e.target.value)}
                    placeholder="ex: chainsaw man, arcane, harry potter..."
                    className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                  />
                </label>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs text-[#B5BECC]">
                  <span>Genre</span>
                  <select
                    value={draftGender}
                    onChange={(e) =>
                      setDraftGender(e.target.value as CharacterProfile['genderTag'])
                    }
                    className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                  >
                    <option value="1boy">1boy</option>
                    <option value="1girl">1girl</option>
                    <option value="other">Autre</option>
                  </select>
                </label>

                <label className="block space-y-1 text-xs text-[#B5BECC]">
                  <span>Yeux & signes distinctifs</span>
                  <input
                    type="text"
                    value={draftEyes}
                    onChange={(e) => setDraftEyes(e.target.value)}
                    className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs text-[#B5BECC]">
                <span>Cheveux (couleur, longueur, texture)</span>
                <input
                  type="text"
                  value={draftHair}
                  onChange={(e) => setDraftHair(e.target.value)}
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>

              <label className="block space-y-1 text-xs text-[#B5BECC]">
                <span>Tenue par défaut</span>
                <input
                  type="text"
                  value={draftOutfit}
                  onChange={(e) => setDraftOutfit(e.target.value)}
                  className="w-full rounded-lg bg-[#0E1116] border border-[#242A35] px-3 py-2 text-sm text-[#E6E9EF] focus:outline-none focus:border-[#E09F3E]"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalName(null)}
                className="px-4 py-2 text-xs font-medium text-[#B5BECC] hover:text-[#E6E9EF] cursor-pointer"
              >
                Ignorer
              </button>
              <button
                type="button"
                onClick={handleSaveDetectedNpc}
                className="px-4 py-2 text-xs font-semibold text-[#0E1116] bg-[#E09F3E] rounded-lg hover:bg-[#EBB055] cursor-pointer"
              >
                Générer et sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
