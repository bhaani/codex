---
name: talking-head-montage
description: Montage professionnel d'une vidéo « talking head » (face caméra, ex. avatar HeyGen) en format vertical 9:16 avec Remotion — sous-titres karaoké arabe/darija (RTL), motion graphics chiffrées, zooms in/out, cartes-questions de transition avec pause (freeze) pour laisser lire, effets sonores et musique de fond synthétisés, export 1080×1920 HD. Use when the user sends a talking-head / HeyGen video plus its script and asks for a montage / edit with motion graphics, transitions, titles, subtitles, zooms, sound effects or text overlays (Reels, TikTok, Shorts), especially in Arabic / Tunisian dialect.
---

# Montage « talking head » vertical (Remotion)

Recette éprouvée sur une vidéo HeyGen de 3 min en darija tunisienne (fiscalité / patente).
Résultat : 1080×1920, sous-titres mot à mot, 15+ cartes chiffrées animées, 5 questions-transitions
figées 5–7,5 s, SFX + musique ducked. Les scripts de `scripts/` ont été testés de bout en bout.

**Avant tout : charger la skill `remotion-best-practices`** (règles Remotion : pas d'animations CSS, `interpolate`, `<Sequence>`, `staticFile`, `@remotion/media`).

## Entrées attendues
- La vidéo source (souvent 1280×720 avec métadonnée de rotation → en réalité verticale ; `ffmpeg` la redresse automatiquement).
- Le **script exact** prononcé (indispensable : il sert de transcription).
- Optionnel : les questions de transition, une musique fournie par l'utilisateur.

## Contraintes d'environnement connues (cloud Claude Code)
- **Bloqués** : huggingface.co, openaipublic (Whisper), ggml, `remotion.media` (SFX + Chrome Headless Shell). → Pas d'ASR : on aligne le script sur les pauses (`align.py`). SFX et musique sont **synthétisés** (`sfx.py`, `music.py`).
- Rendu Remotion : toujours passer `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (vérifier le chemin avec `ls /opt/pw-browsers`).
- `pip install scipy` pour `music.py` (numpy déjà présent).
- GitHub refuse les fichiers > 100 Mo : envoyer la version HQ via SendUserFile, committer une copie réencodée (`-crf 20 -preset slow`).

## Pipeline (dans un dossier de travail du scratchpad)

```bash
SK=.claude/skills/talking-head-montage
# 1. Projet Remotion
npx -y create-video@latest --yes --blank --no-tailwind edit && cd edit
npm i @remotion/media @remotion/fonts @fontsource/cairo
mkdir -p public/fonts public/sfx && cp node_modules/@fontsource/cairo/files/cairo-{arabic,latin}-{700,900}-normal.woff2 public/fonts/
rm src/Composition.tsx; cp $SK/template/src/*.tsx $SK/template/src/index.ts src/

# 2. Source HQ (débruitage léger + upscale lanczos + netteté), GOP court pour le seek
ffmpeg -i SRC.mp4 -vf "hqdn3d=1.2:1.2:4:4,scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int,unsharp=5:5:0.7:5:5:0.0,eq=contrast=1.03:saturation=1.06" \
  -c:v libx264 -preset slow -crf 12 -g 10 -pix_fmt yuv420p -c:a aac -b:a 256k public/video_hq.mp4
ffmpeg -i SRC.mp4 -ac 1 -ar 16000 ../audio.wav

# 3. Alignement script ↔ audio (écrire numbers.json : chiffre → forme parlée, voir examples/)
python3 $SK/scripts/align.py --script ../script.txt --audio ../audio.wav --numbers ../numbers.json --out ../phrases.json
#    → vérifier que les pauses tombent sur la ponctuation ; la ligne "pauses" liste les points de freeze possibles
python3 $SK/scripts/subs.py --phrases ../phrases.json --out src/subs.json --keywords "mots clés à colorer"

# 4. Questions-transitions figées : holds.json = [{"srcF": frame d'une pause (s*25), "q": "texte"}]
python3 $SK/scripts/timeline.py --holds ../holds.json --src-frames $(python3 -c "print(round(DUREE*25))") --out src/timeline.json
python3 $SK/scripts/freeze.py --timeline src/timeline.json --video public/video_hq.mp4 --outdir public/freeze

# 5. Audio synthétique
python3 $SK/scripts/sfx.py public/sfx
python3 $SK/scripts/music.py --timeline src/timeline.json --voice ../audio.wav --out public/music.wav

# 6. Vérifier par stills (planche contact), puis rendu final
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx remotion still Main out.jpg --frame=N --scale=0.4 --browser-executable=$B
npx remotion render Main ../montage.mp4 --browser-executable=$B --concurrency=4 --codec=h264 \
  --image-format=png --crf=14 --x264-preset=slow --audio-bitrate=320k
```

## Ce qu'il faut adapter dans `template/src/Main.tsx` (sections marquées par vidéo)
Le template est la version finale de la vidéo « patente » : garder la mécanique, remplacer le contenu.
Tous les temps des overlays/SFX/zooms sont en **temps source** (secondes de la vidéo d'origine) ; `outOf()`/`srcOf()` gèrent le décalage des pauses.
1. `SECTIONS` : étiquette de partie en haut à droite ; mettre `s` = temps source des pauses.
2. `PHRASE_STARTS` (débuts de phrases → zoom alterné 1.0/1.14/1.06/1.22) et `PUNCH` (zooms appuyés sur les moments forts), + tableau des secousses `shakeT` dans `Main`.
3. `SFX` : pop à chaque apparition de ligne, whoosh aux changements de carte, impact sur les chiffres choc, riser+cash sur les compteurs, ding sur les dates/check-list, alert sur les risques.
4. `Overlays` : l'accroche (0–5 s) puis les `Card` (navy translucide + bordure accent) avec `Row` (apparition décalée calée sur le mot prononcé), `Count` (compteur animé), barres, calendrier, tampon, check-list, CTA final. Positionner les cartes sur le torse (top ≈ 950–1000) pour ne pas cacher le visage ; sous-titres à top 1560.
5. Les cartes qui débutent juste après une pause doivent commencer après le `src` de la pause.

## Règles de style (ce qui a plu)
- Palette : navy `rgba(9,18,38,.9)`, jaune `#FFC928`, rouge `#FF3B4E`, vert `#2EE07A`. Police Cairo 700/900 + Noto Color Emoji.
- Sous-titres : 4 mots max, mot actif sur pastille rouge, mots-clés/chiffres en jaune, contour noir.
- Questions : carte blanche plein écran, badge « ❓ سؤال n / N », mots qui apparaissent un à un, **vidéo et voix figées** pendant la lecture (5–7,5 s selon la longueur), barre jaune de temps de lecture, fond flouté + zoom lent, balayage diagonal jaune à l'entrée, blanc + flash à la sortie. Numéroter dans l'ordre d'apparition.
- Musique : à −27 dB moyen environ, ducking automatique sous la voix (~0,2), remontée dans les silences et pendant les pauses (batterie coupée).

## Pièges déjà rencontrés
- **Bidi RTL** : les mots latins consécutifs (« Contrôle fiscal ») s'inversent → `mergeLatin()` + `unicodeBidi: "isolate"` ; séparer la ponctuation arabe (؟ ،) collée au mot latin.
- **Nombres** : « 10 000 » avec espace s'affiche « 000 10 » en RTL → séparateur point (`10.000`).
- Ne pas mettre l'accroche trop bas : elle masquait le front (top ≈ 90).
- Images intermédiaires JPEG = perte de qualité → `--image-format=png` pour le rendu final.
- Rendu ≈ 15–30 min pour 3–4 min de vidéo sur 4 CPU : lancer en arrière-plan.

## Livraison
- Envoyer la vidéo avec SendUserFile (display `render`), en signalant que les sous-titres mot à mot sont estimés (pas d'ASR) et que la qualité reste limitée par la source.
- Proposer une description de publication (en dialecte demandé) avec chapitres horodatés = temps de sortie des cartes-questions (`outF/25`), points clés, CTA et hashtags.
