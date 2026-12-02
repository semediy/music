# Zvonček

Bezplatná mobilná webová aplikácia: vyberte si hudobný tón a zatraste telefónom, aby zaznel zvonček. Tón si môžete vypočuť aj stlačením tlačidla. Aplikácia funguje v prehliadači bez knižníc a servera.

## Spustenie

Otvorte `index.html` v modernom prehliadači. Ak chcete používať snímač pohybu, otvorte zverejnenú stránku cez HTTPS v telefóne a stlačte „Zapnúť zvonenie zatrasením“. Na iPhone prehliadač požiada o povolenie. Niektoré prehliadače povoľujú snímač pohybu iba cez HTTPS.

## Publikovanie cez GitHub Pages

1. V tomto repozitári otvorte **Settings → Pages**.
2. V časti **Build and deployment** vyberte zdroj **GitHub Actions**.
3. Workflow automaticky zverejní stránku po nahratí zmien do vetvy `main`.
4. Po dokončení publikovania otvorte adresu uvedenú na stránke Pages v telefóne.

## Súbory

- `index.html` — rozhranie a výber tónu.
- `styles.css` — dizajn prispôsobený mobilom.
- `app.js` — tvorba zvuku a reakcia na snímač pohybu.
- `.github/workflows/pages.yml` — automatické publikovanie cez GitHub Pages.

Vytvorené pomocou ChatGPT na školskú úlohu z informatiky.
