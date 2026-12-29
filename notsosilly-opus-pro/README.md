# Opus Pro v4.0.0 — Extension SillyTavern refaite à zéro

Extension autonome en français, conçue spécialement pour téléphone et **NovelAI Opus**.
Inspirée par **aceeenvw/notsosillynotsoimages** & **0xl0cal/sillyimages** (licence **AGPL-3.0-only**).

## Nouveautés v4.0.0

- **Détection automatique** de **Mon Persona** et du **Bot** actifs dans SillyTavern (avec avatar + description).
- **Fiches cliquables** pour Persona, Bot et chaque NPC : prompt positif, prompt négatif individuel (Undesired bleed-safe), position X, coiffure, tenue, et image de référence optionnelle.
- **Prompts Character natifs NovelAI V4.5 / V5** : `base_caption` + `v4_prompt.caption.char_captions` + `v4_negative_prompt.caption.char_captions`.
- **Inspecteur de prompt au clic sur chaque image** : bouton **Voir le prompt** + **Régénérer** dans la visionneuse plein écran.
- **Générateur de Background dédié** : son propre artiste (optionnel), son propre prompt décor, ratio 16:9, application directe au fond du chat + tentative de sauvegarde dans `/api/backgrounds/upload`.
- **Proxy OpenAI/DeepSeek réparé** : utilise `/v1/chat/completions` en mode Auto pour éliminer définitivement l’erreur **405 Method not allowed**.
