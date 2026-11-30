# Alocano · Platforma značky

Jedno miesto pre všetkých, ktorí pracujú so značkou Alocano: tím, externí tvorcovia, agentúry aj AI nástroje.
Obsah vychádza z **Brand manuálu Alocano 2026, verzia 1.1 (29. 11. 2026)** a z dizajnového plátna s pracovnými návrhmi.

## Kapitoly (v poradí, ako idú za sebou)

| | Kapitola | Obsah |
|---|---|---|
| ⌂ | Úvod | prehľad platformy, Alocano v skratke, rozcestník úloh |
| 01 | Stratégia značky | trh, persony, CEP, pozícia, architektúra, osobnosť, komunita |
| 02 | Komunikácia | hlas, príklady, slovník, regulácia, obsah, DBA, pravidlá pre AI |
| 03 | Vizuálna identita | logo, farby, typografia, prvky, komponenty, šablóny |
| 04 | Kanály | web, aplikácia, X, Instagram, Threads, Discord, YouTube, newsletter |
| 05 | Návrhy webu | interaktívna homepage (desktop, mobil), CTA · pracovný návrh |
| 06 | Brand element Krivka | 7 artboardov · pracovný návrh |
| 07 | Nástroje | kontrola textu, checklist, merania |
| 08 | Stiahnuť podklady | celá stratégia v PDF navrchu, kapitoly, návrhy, logá, tokeny, balíky |
| B | Logo bonus – test | 3. kolo loga, mimo hlavného návrhu |

Každá kapitola má vlastnú farbu, rovnakú v menu, v nadpisoch aj na stránke Stiahnuť. Farby kapitol slúžia len na orientáciu v platforme, nie sú to farby značky.

Ovládanie: vyhľadávanie `/` alebo `Ctrl + K`, ďalšia a predchádzajúca stránka `→` `←`.

## Nasadenie na GitHub Pages

Žiadny súbor nemá viac ako 25 MB.

**Odporúčané: GitHub Desktop** (bez príkazového riadku)
1. *File → Clone repository*, vyber repozitár.
2. Do naklonovaného priečinka skopíruj celý obsah tohto priečinka (vrátane skrytého `.nojekyll`).
3. *Commit to main* → *Push origin*.

**Cez web** (*Add file → Upload files*): GitHub prijme naraz max. 100 súborov a pri veľkom objeme dát commit niekedy zlyhá. Nahrávaj po častiach, každú časť samostatným *Commit changes*:
1. koreňové súbory + `fonts/` + `thumbs/` + `boards/`
2. `assets/`
3. `downloads/` bez podpriečinka `pdf` (manuál, logá, tokeny, balíky ZIP – ZIP-y aj po jednom)
4. `downloads/pdf/` bez `artboardy`
5. `downloads/pdf/artboardy/`

Potom *Settings → Pages → Deploy from a branch*, vetva `main`, priečinok `/ (root)`.

**Viditeľnosť:** GitHub Pages je verejný. Platforma obsahuje pracovné návrhy, persony a screenshoty lôg konkurencie (Krivka 07).

## Lokálne spustenie

```bash
python -m http.server 8000
```
a otvor `http://localhost:8000`.

## Štruktúra

```
index.html, app.css, app.js, data.js   platforma (všetky kapitoly, vyhľadávanie, nástroje)
boards/                                artboardy z dizajnového plátna (interaktívne)
manual.html                            brand manuál ako 44 slajdov
downloads/                             manuál, kapitoly v PDF, PDF návrhov, logá, tokeny, balíky ZIP
assets/, thumbs/, fonts/               obrázky, náhľady, písma (OFL)
```
