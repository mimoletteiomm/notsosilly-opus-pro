# Opus Pro v4.3.0 — Extension SillyTavern refaite à zéro

Extension autonome en français, conçue spécialement pour téléphone et **NovelAI Opus**.
Inspirée par **aceeenvw/notsosillynotsoimages** & **0xl0cal/sillyimages** (licence **AGPL-3.0-only**).

## Nouveautés v4.3.0

- **Règles de prompt Manhwa BL & symboles d’émotion (manpu)** : ajoute automatiquement les effets visuels manga/manhwa (*anger vein*, *floating hearts*, *sweatdrop*, *trembling*, *motion lines*, *steam*, *gloom*, *exclamation/question mark*, *sparkles*, *rose petals*, *bokeh*) ainsi qu’une direction visuelle **BL manhwa** soignée sans toucher à votre artiste verrouillé.

## Nouveautés v4.2.0

- **Description SillyTavern modifiable & complète** : la box *Description détectée dans SillyTavern* n’est plus coupée et peut être modifiée librement (avec bouton **Recharger ST** pour Bot et Persona).
- **Fermeture sans quitter l’extension** : fermer une fiche personnage, l’inspecteur de prompt ou la visionneuse vous garde dans le panneau **Extensions** au lieu de vous renvoyer dans le chat.
- **Analyse approfondie manuelle (série / film / jeu)** : bouton dédié dans chaque fiche personnage qui passe **uniquement** par votre proxy séparé pour détecter l’œuvre d’origine, le tag canonique, l’apparence, la tenue et les négatifs.

## Fonctionnalités clés

- **Détection automatique** de **Mon Persona** et du **Bot** actifs dans SillyTavern (avec avatar + description).
- **Fiches cliquables** pour Persona, Bot et chaque NPC : prompt positif, prompt négatif individuel (Undesired bleed-safe), position X, coiffure, tenue, et image de référence optionnelle.
- **Prompts Character natifs NovelAI V4.5 / V5** : `base_caption` + `v4_prompt.caption.char_captions` + `v4_negative_prompt.caption.char_captions`.
- **Inspecteur de prompt au clic sur chaque image** : bouton **Voir le prompt** + **Régénérer** dans la visionneuse plein écran.
- **Générateur de Background dédié** : analyse auto à chaque nouveau message du bot via le proxy séparé, son propre artiste (optionnel), ratio 16:9 et application directe au fond du chat.
- **Proxy OpenAI/DeepSeek réparé** : utilise `/v1/chat/completions` en mode Auto pour éliminer définitivement l’erreur **405 Method not allowed**.
