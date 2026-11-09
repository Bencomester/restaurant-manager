# 🍽️ Restaurant Manager – Frontend

Éttermi menedzsment és vendégkiszolgáló webalkalmazás felhasználói felülete (React 19 + TypeScript + Vite).

---

## 🚀 Frontend Futtatása (Fejlesztői környezet)

A frontend mappa gyökerében állva a futtatáshoz kövesd az alábbi egyszerű lépéseket a terminálban:

### 1. Függőségek telepítése (csak az első alkalommal vagy csomagfrissítéskor szükséges):
```bash
npm install
```

### 2. Fejlesztői szerver (Dev Server) elindítása:
```bash
npm run dev
```

### 3. Megnyitás a böngészőben:
A terminálban megjelenő helyi URL-en éred el az alkalmazást:
👉 **[http://localhost:5173/](http://localhost:5173/)**

*(A Vite automatikusan támogatja a Hot Module Replacement [HMR] funkciót, így a kódban végzett módosítások azonnal láthatóvá válnak a böngészőben oldalújratöltés nélkül).*

---

## 🛠️ További hasznos frontend parancsok

* **Projekt ellenőrzése és buildelése (TypeScript + Vite):**
  ```bash
  npm run build
  ```
* **Kódminőség és linter ellenőrzés (Oxlint):**
  ```bash
  npm run lint
  ```
* **Buildelt produkciós változat helyi előnézete:**
  ```bash
  npm run preview
  ```

---

## 🔌 Backend Kapcsolat & API Integráció

* **Alapértelmezett Backend URL:** `http://localhost:8080`
* **Vite Proxy:** A `vite.config.ts` beállítás alapján minden `/api/*` kezdetű hívást a frontend fejlesztői szervere automatikusan átirányít (proxyz) a `http://localhost:8080`-ra, elkerülve a CORS hibákat.
* **Valós Backend Adatok:** A frontend közvetlenül a futó Spring Boot backend REST API végpontjaiból olvassa be az adatbázis adatait (dummy/mock adatok nélkül).

---

## 📡 Backend API Végpontok Lekérdezése – Csapat Szabályzat (`src/services/`)

> [!IMPORTANT]
> **Csapattagok Figyelmébe (Architektúrális Szabály):**
> Minden backend REST API végpont lekérdezést (`GET`, `POST`, `PUT`, `DELETE`) **kizárólag a `src/services/` mappába** kell elhelyezni!

### 1. Miért és hogyan használjuk a `services/` mappát?
* **Nincsenek közvetlen hívások a komponensekben:** Tilos a React komponensek belsejében (`useEffect`, gombkattintás, stb.) közvetlen, beágyazott `fetch()` vagy `axios` hívásokat tenni.
* **Központi hibakezelés és típusbiztonság:** Az API kommunikáció egy helyen történik az `src/services/api.ts` modul `request<T>()` segédfüggvényével.
* **Tiszta rétegek:**
  * `src/services/api.ts`: Alapértelmezett HTTP kliens (Fetch wrapper, JSON parse, hiba- és fejléckezelés).
  * `src/services/menuService.ts`: Az étlaphoz és kategóriákhoz tartozó végpontok (`/api/menu`, `/api/menu/{id}`).
  * `src/services/cartService.ts` / `orderService.ts` / `reservationService.ts`: Későbbi funkciókhoz (pl. kosár, rendelésfeladás, asztalfoglalás) ide hozandóak létre az új service fájlok.

### 2. Minta: Így hozz létre új lekérdezést a `services/` mappában:
```typescript
import { request } from './api';
import type { MenuItemDto } from '../types/menu';

export const exampleService = {
  // GET kérés
  async getItems(): Promise<MenuItemDto[]> {
    const response = await request<MenuItemDto[]>('/api/example');
    return response.data ?? [];
  },

  // POST kérés
  async createItem(dto: any): Promise<MenuItemDto> {
    const response = await request<MenuItemDto>('/api/example', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    return response.data!;
  },
};
```
