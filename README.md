# Alocano · Brand hub

Jedno miesto pre všetkých, ktorí pracujú so značkou Alocano: tím, externí tvorcovia, agentúry aj AI nástroje.
Obsah vychádza z **Brand manuálu Alocano 2026, verzia 1.1 (29. 11. 2026)**.

## Čo v hube nájdeš

| Časť | Obsah |
|---|---|
| **Začni tu** | Alocano v skratke, rozcestník „Čo potrebuješ urobiť?“ |
| **Značka a stratégia** | trh a konkurencia, segmenty a persony, Category Entry Points, pozícia, architektúra, messaging, osobnosť, komunita |
| **Komunikácia** | tone of voice, príklady áno/nie, slovník a zápis, regulácia a disclaimer, obsah a kalendár, rozlišujúce prvky (DBA), brand prompt pre AI |
| **Vizuálna identita** | logo (s PNG na stiahnutie), farby (kopírovanie HEX, kontrola kontrastu), typografia, prvky, foto a grafy, komponenty a tokeny, šablóny |
| **Kanály** | web alocano.cz, aplikácia, X, Instagram, Threads, Discord, YouTube a newsletter |
| **Nástroje** | kontrola textu, checklist pred publikovaním, merania, na stiahnutie, verzia a zdroje |
| **Návrhy** (`/navrhy/`) | samostatná časť s pracovnými návrhmi: redizajn homepage, CTA, logo, brand element Krivka. Nie je to schválený štandard. |

Vyhľadávanie: klávesa `/` alebo `Ctrl + K`.

## Nasadenie na GitHub Pages

1. Na GitHube vytvor repozitár, napr. `alocano-brand`.
2. Nahraj **obsah** tohto priečinka do koreňa repozitára. Žiadny súbor nemá viac ako 25 MB.
   - **Cez web** (*Add file → Upload files*): GitHub prijme naraz max. 100 súborov, preto nahrávaj v dvoch kolách:
     1. všetko okrem priečinka `navrhy` (71 súborov vrátane `.nojekyll`) → *Commit changes*,
     2. priečinok `navrhy` celý (pretiahni priečinok, 65 súborov) → *Commit changes*.
   - **Cez `git push`** bez obmedzenia počtu súborov.
3. *Settings → Pages → Deploy from a branch*, vetva `main`, priečinok `/ (root)` → *Save*.
4. Web bude na `https://<ucet>.github.io/alocano-brand/`.

Súbor `.nojekyll` nemaž. Web nepotrebuje build, server ani externé služby; písma sú v priečinku `fonts/`.

**Viditeľnosť:** GitHub Pages je verejný. Hub obsahuje pracovné návrhy, persony a screenshoty lôg konkurencie (v časti Návrhy). Ak nemá byť verejný, zvaž súkromný hosting alebo vynechaj priečinok `navrhy/`.

## Lokálne spustenie

```bash
python -m http.server 8000
```
a otvor `http://localhost:8000`. (Hub funguje aj otvorením `index.html` priamo, časť Návrhy presnejšie meria výšku cez server.)

## Štruktúra

```
index.html, hub.css, hub.js   brand hub (všetky stránky, vyhľadávanie, nástroje)
manual.html                   brand manuál ako 44 slajdov
downloads/                    PDF, PowerPoint, logá (ZIP), tokeny, brand prompt
assets/                       logá, ukážky, šablóny, screenshoty
fonts/                        Bricolage Grotesque a Inter (licencia OFL)
navrhy/                       samostatná časť s pracovnými návrhmi
```

## Údržba

Obsah hubu je v `index.html` (sekcie `<article>`). Pri novej verzii manuálu aktualizuj aj PDF a PowerPoint v `downloads/` a dátum v pätičke menu.
Miesta označené `[DOPLNIŤ]` čakajú na údaje od tímu Alocano.
