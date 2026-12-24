# Hotel Świerkowa Grań — Strona Demo (połączona z DesignStron CRM)

Luksusowa strona fikcyjnego butikowego hotelu w Zakopanem, w pełni zintegrowana na żywo z systemem **`designstron-crm`** (sprawdzanie wolnych pokoi na wybrane doby, sesje SPA oraz zapis rezerwacji prosto do `Grafiku pokoi` w CRM).

## Uruchomienie lokalne

```bash
pnpm install
pnpm dev
```

Strona działa na `http://localhost:3001` i łączy się domyślnie z CRM na `http://localhost:3000`.

## Wdrożenie na Vercel (`hotel.designstron.pl`)

Ustaw zmienne środowiskowe:
- `NEXT_PUBLIC_CRM_URL=https://crm.designstron.pl` (lub `https://designstron-crm.vercel.app`)
- `NEXT_PUBLIC_CRM_ORG_SLUG=hotel-swierkowa-gran`
