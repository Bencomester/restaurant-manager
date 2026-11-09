# Frontend Service Réteg (`src/services/`)

Ez a mappa felelős a **Spring Boot Backend REST API-val** történő teljes hálózati kommunikációért.

## Szabályok a csapat számára:
1. **Minden API végpont lekérdezést ide szervezünk:** A React komponensek nem végezhetnek közvetlen `fetch()` hívásokat; ehelyett az itteni service függvényeket importálják.
2. **Központi kliens:** Használd a [api.ts](file:///c:/xampp/htdocs/restaurant-manager/frontend/src/services/api.ts) fájlban található `request<T>()` segédfüggvényt minden híváshoz, ami kezeli a headereket, a JSON parsingot és a válasz-hibákat.
3. **Valós adatok:** Ne használjunk hardkódolt dummy/mock adathalmazokat; a hívások a backend valódi REST végpontjaira (`/api/...`) fussanak be.

