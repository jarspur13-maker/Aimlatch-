# Aimlatch – webová prezentace

## Nasazení na Render
- Build Command: `npm install`
- Start Command: `npm start`
- Environment variable: `ADMIN_PASSWORD` = soukromé heslo správce. Ponechat nastavené v Renderu a neposílat ho nikomu.

## Soubory
- `index.html` – veřejná responzivní prezentace
- `aimlatch-hero.png` – hlavní obrázek produktu
- `server.js` – Node.js server, anonymní počítání zobrazení a nezávazných zájmů, soukromá administrace
- `package.json` – nastavení a start serveru

## Funkční adresy
- `/` – veřejný web
- `/admin` – administrace chráněná HTTP Basic Auth; uživatelské jméno může být libovolné, heslo je hodnota `ADMIN_PASSWORD`
- `/health` – kontrola dostupnosti serveru
- `POST /api/view` – zaznamená zobrazení stránky
- `POST /api/interest` – anonymně zaznamená vybranou tloušťku (`0,6 mm`, `0,8 mm` nebo `1,0 mm`)

## Co je zapnuté a vypnuté
- Responzivní web a mobilní navigace.
- Výběr tloušťky a tlačítko nezávazného zájmu.
- Soukromá administrace s počty zobrazení a zájmů.
- Objednávky, nákupní košík a platby jsou vypnuté.
- Sleva 5 % je popsána jako nabídka pouze na první uskutečněný nákup zákazníka. Automatické ověřování a uplatňování slevy zatím není aktivní.
- Žádné lepidlo není zákazníkům na webu slíbeno; vhodné odnímatelné řešení pro TPU a plast myši je nutné nejdřív otestovat.

## Cena
Na webu je uvedena orientační cílová cena 129 Kč za kompletní sadu bez dopravy a cenový strop 130 Kč bez dopravy. Před spuštěním prodeje je nutné ověřit skutečné náklady na materiál, výrobu a balení.

## Statistiky
Statistiky jsou nyní pouze v paměti běžící instance. Po restartu nebo novém nasazení se vynulují. Nejde o unikátní návštěvníky ani o objednávky. Pro trvalé ukládání bude potřeba databáze nebo persistentní úložiště.
