# Inline Image Generation — Opus Pro (Fork personnel)

Basé sur **[aceeenvw/notsosillynotsoimages](https://github.com/aceeenvw/notsosillynotsoimages) v3.4.0** (par **aceenvw**, basé sur **SillyImages** par **0xl0cal & Astera**).
Licence : **AGPL-3.0-only** (fichier `LICENSE` conservé).

## Installation dans SillyTavern

1. Décompressez le dossier `notsosilly-opus-pro` dans :
   `SillyTavern/public/scripts/extensions/third-party/`
2. Rechargez complètement SillyTavern (`F5`).
3. Vérifiez que `auto_update` est désactivé dans `manifest.json` pour ne pas écraser vos modifications.
4. Dans **Prompt Model** (DeepSeek v4.1 Flash), collez le contenu de `prompt-model-deepseek.md`.

## Ce qui a été corrigé par rapport à la v3.4.0 originale

- **Style verrouillé** : ignore le champ `style` renvoyé par le LLM, maintient `0.85::artist:angrymiloras::, very aesthetic, masterpiece, no text` en tête et envoie `cfg_rescale: 0` et `ucPreset: 0`.
- **Multi-références** : mode **0 Anlas gratuit** (tags canoniques + coordonnées X/Y + negative par personnage) et mode **Multi-Precise Reference** (mode `character` strict pour protéger votre style d'artiste).
- **Coordonnées & Undesired par personnage** : `use_coords: true` activé automatiquement (1: 0.50, 2: 0.32/0.68, 3: 0.22/0.50/0.78) + filtre bleed-safe en contact rapproché.
- **Détection automatique des NPC** : scanne les nouveaux messages et ouvre une fiche demandant si le personnage est connu (anime/manga/jeu) ou OC/live-action.
- **Backgrounds automatiques** : déclenche une génération `no humans, scenery` en 16:9 lors des changements de lieu/météo.
