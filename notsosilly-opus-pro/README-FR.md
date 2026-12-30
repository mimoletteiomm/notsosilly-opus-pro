# Opus Pro v4.8.6 — Extension SillyTavern

Extension autonome en français, conçue spécialement pour téléphone et **NovelAI Opus**.
Inspirée par **aceeenvw/notsosillynotsoimages** & **0xl0cal/sillyimages** (licence **AGPL-3.0-only**).

## Nouveautés v4.8.6

- **Isolation totale des fiches par Bot, Persona & NPC** :
  - Chaque Bot et chaque Persona garde désormais sa propre fiche enregistrée (apparence, univers, versions/transformations, négatifs) sans jamais déborder sur un nouveau bot ou un nouveau RP.
  - Les NPC ajoutés dans un bot restent propres à ce bot et ne polluent pas les nouveaux RP avec d’autres bots.

## Nouveautés v4.8.5

- **Priorité CSS `!important` & récupération des anciens décors** :
  - Force l’affichage sur `#bg1` et `#bg_custom` avec priorité `!important` pour qu’aucun thème SillyTavern ne masque le décor actif.
  - Permet de récupérer en 1 clic les **Anciens décors sans bot** dans l’onglet **Décor** et détaille l’état du décor dans l’onglet **Journal**.

## Nouveautés v4.8.4

- **Affichage automatique garanti à l’entrée du chat** :
  - Récupère et migre automatiquement les anciens décors (créés avant la 4.8.3) vers leur bot correspondant.
  - Empêche SillyTavern d’écraser le décor après le chargement du chat grâce à une surveillance directe de `#bg1` et `#bg_custom` (active uniquement tant que tu es dans le bot).
  - Réutilise automatiquement un décor du bot si les messages récents du chat correspondent à un lieu déjà enregistré.

## Nouveautés v4.8.3

- **Décors 100 % isolés par bot (jamais globaux ni hors bot)** :
  - Chaque décor généré est lié uniquement au bot actif (`botKey`) — changer de bot ou revenir sur l’écran d’accueil de SillyTavern retire proprement le décor précédent (`clearChatBackgroundCss()`) et n’étend plus jamais le décor d’un bot aux autres écrans.
- **Réutilisation automatique par lieu (0 Anlas)** :
  - Tous les décors créés pour un bot sont conservés dans sa liste **Décors enregistrés pour <Bot>** (onglet **Décor**).
  - Quand le RP retourne dans un lieu déjà visité (même endroit et même moment/météo), Opus Pro réapplique l’image existante instantanément sans en régénérer une nouvelle.

## Nouveautés v4.8.2

- **Restauration permanente du décor (background)** : les décors sont désormais restaurés depuis **IndexedDB** (plus aucune limite `localStorage` de 5 Mo) au démarrage, après chargement de SillyTavern, au changement de chat et avec le bouton **Recharger les images** dans **Journal** (avec passes décalées à 400 ms / 1500 ms pour que SillyTavern n’écrase plus le fond).

## Nouveautés v4.8.1

- **Tenues du chat prioritaires à 100 % sur les vêtements par défaut** :
  - Suppression automatique des lignes `Outfit: ...` copiées depuis SillyTavern dans l’apparence quand le chat décrit une autre tenue ou un déshabillage.
  - Suppression automatique des vêtements par défaut (nœud papillon, bretelles, costume…) injectés en négatif individuel si la scène change de tenue — indispensable pour empêcher les tags canoniques (ex. *Husk*) de remettre le costume de série.
- **Prompt DeepSeek mis à jour (Règle 13 + Règles 6 & 9)** : demande explicitement à DeepSeek de lire les 12 derniers messages en priorité pour les vêtements/coiffures et de choisir la bonne `version/transformation` (`Humain`, `Chat`…).

## Nouveautés v4.8.0

- **Versions & Transformations nommées par personnage** : dans chaque fiche (Persona, Bot, NPC), créez autant de versions que vous voulez (*Humain*, *Chat*, *Transformation*, *Démon*…) avec un bouton **+ Ajouter** toujours accessible.
- **Version 100 % texte (0 Anlas) OU image de référence cachée (+5 Anlas)** : chaque version possède son propre prompt positif, sa coiffure, sa tenue, son prompt négatif et une consigne (« quand l’utiliser »), avec choix **Remplace la fiche de base** vs **S’ajoute à la fiche de base**. L’import d’images de référence reste caché derrière un bouton dédié jusqu’à ce que vous cliquiez dessus.
- **Choix automatique par le proxy séparé** : en lisant les 12 derniers messages du RP, le modèle détecte dans quelle forme chaque personnage se trouve et injecte la bonne version (texte et/ou image active) dans NovelAI.

## Nouveautés v4.7.0

- **Décors réparés sur NovelAI V5** : corrige l’erreur **HTTP 500 Internal Server Error** lors de la génération de background en envoyant `v4_prompt` et `v4_negative_prompt` (avec `char_captions: []`).
- **Analyse profonde des tenues & coiffures (12 messages)** : les balises inline `<img data-iig-instruction>` écrites par le modèle de RP ne sont plus utilisées aveuglément — dès que votre proxy séparé est configuré, tout passe par lui avec les 12 derniers messages du RP pour suivre fidèlement les vêtements, déshabillages et coiffures.
- **Bouton « Prompt » bien visible & toujours au-dessus de l’image** : corrige le `z-index` (`100020` > `99999`) et les variables CSS dans la visionneuse plein écran et les cartes du chat, avec bouton **Télécharger** intégré.
- **Images de référence masquées par défaut** : chaque fiche perso reste claire et légère — le bloc de références n’apparaît que lorsque vous appuyez sur **Utiliser des images de référence**.

## Nouveautés v4.6.0

- **Avatars Persona & Bot réparés** : la fiche Persona n’affiche plus l’image du bot (suppression du sélecteur `#avatar_load_preview` et séparation stricte `/User Avatars/` vs `/characters/`).
- **Onglet « Images » (Images générées)** : galerie permanente (scènes + décors) conservée même après fermeture de SillyTavern. Touchez une image pour voir le prompt positif, négatif, les prompts des personnages, le modèle, les réglages, le seed et la date, avec boutons **Copier le prompt**, **Télécharger** et **Supprimer**.
- **Images de référence par personnage en sections nommées** : importez plusieurs images dans des sections nommées (ex. *Humain*, *Transformation*), stockées séparément pour chaque Bot, Persona et NPC dans IndexedDB. Choisissez l’image active sans supprimer les autres, activez/désactivez facilement, basculez en mode texte seul (0 Anlas), et laissez le modèle choisir la bonne section automatiquement.
- **Precise Reference V4.5 & V5 vérifié** : recadrage/padding PNG automatique (`1024×1536`, `1536×1024` ou `1472×1472`), fidélité inversée correctement (`1 - fidelity`), envoi JSON (V4.5) et `multipart/form-data` + `director_reference_images_cached` (V5).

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
