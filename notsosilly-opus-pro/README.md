# Opus Pro v4.5.0 — Extension SillyTavern

Extension autonome en français, conçue spécialement pour téléphone et **NovelAI Opus**.
Inspirée par **aceeenvw/notsosillynotsoimages** & **0xl0cal/sillyimages** (licence **AGPL-3.0-only**).

## Nouveautés v4.5.0

- **Sauvegarde permanente des images (IndexedDB)** : chaque illustration générée est conservée automatiquement même si Android recharge l’onglet SillyTavern. Fini les icônes d’image cassée !
- **Versions multiples (swipes `‹ 1 / 3 ›`)** : cliquer sur **Régénérer** garde toutes les images précédentes et vous permet de naviguer librement entre elles dans le chat ou en plein écran.
- **Suppression manuelle sécurisée** : bouton **Suppr.** (double confirmation) pour ne retirer que la version affichée quand vous le décidez.

## Nouveautés v4.4.0

- **Design chaleureux et humain** : refonte complète de l’interface (palette encre sombre / crème / terre cuite, onglets soulignés, typographie éditoriale, zéro look « tableau de bord IA »).
- **Fini les doubles images** : verrou par message + file d’attente séquentielle pour NovelAI. Le décor est généré proprement après la scène sans collision.
- **Analyse complète des tenues & coiffures** : lit les 4 derniers messages du chat et remplace automatiquement la tenue/coiffure par défaut dès que la scène les change (pyjama, torse nu, cheveux attachés/mouillés, etc.).
- **Avatar Persona réparé** : détecte la vraie image sélectionnée dans SillyTavern (avec secours propre sur initiales).
- **Chronomètre animé** : barre et carte de chargement animées avec compteur en temps réel (`0.0s`, `1.2s`…).
- **Onglet Journal (Diagnostic)** : liste l’état de chaque composant et les dernières erreurs (sans aucune clé API) avec bouton **Copier le rapport**.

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
