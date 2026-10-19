# 🍽️ Restaurant Manager

Éttermi menedzsment és vendégkiszolgáló webalkalmazás (React 19 + TypeScript + Vite frontend és Spring Boot Java backend).

---

## 🚀 Frontend Futtatása (Fejlesztői környezet)

A frontend a `frontend` mappában található. A futtatáshoz kövesd az alábbi egyszerű lépéseket a terminálban:

### 1. Navigálj a frontend mappába:
```bash
cd frontend
```

### 2. Függőségek telepítése (csak az első alkalommal vagy csomagfrissítéskor szükséges):
```bash
npm install
```

### 3. Fejlesztői szerver (Dev Server) elindítása:
```bash
npm run dev
```

### 4. Megnyitás a böngészőben:
A terminálban megjelenő helyi URL-en éred el az alkalmazást:
👉 **[http://localhost:5173/](http://localhost:5173/)**

*(A Vite automatikusan támogatja a Hot Module Replacement [HMR] funkciót, így a kódban végzett módosítások azonnal láthatóvá válnak a böngészőben oldalújratöltés nélkül).*

---

## 🛠️ További hasznos frontend parancsok

A `frontend` mappában kiadva:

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
* **Automatikus Fallback (Mock Adatok):**
  Amennyiben a Spring Boot backend még nem fut a gépeden, vagy a `GET /api/menu` végpont még az üres listát adja vissza, a frontend **észrevétlenül és automatikusan beépített mintaadatokkal (dummy data)** tölti fel az étlapot és a kategóriákat, így a felület azonnal megtekinthető, tesztelhető és fejleszthető.
