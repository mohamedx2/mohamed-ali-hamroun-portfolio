# Mohamed Ali Hamroun — Portfolio

Personal portfolio built with [Baraqex](https://www.npmjs.com/package/baraqex) + Vite.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/ (deploy to Vercel as-is)
npm run build:wasm  # recompile go/ → public/dbgo.wasm (needs Go installed)
```

- **Content:** edit `src/data.ts` (projects, wins, education, skills, links).
- **Components:** `src/main.tsx` · **Styles:** `src/styles.css`.
- **Images** currently load from the live site (`ASSET_BASE` in `src/data.ts`). To self-host,
  copy `profile.jpg`, `logo.png` and the project screenshots into `public/` and set `ASSET_BASE = ''`.

## Go × WebAssembly

`go/main.go` is **DBGO-lite**, a small key-value engine (sorted keys, transactions, write-ahead log)
plus a prime-sieve benchmark. `npm run build:wasm` compiles it to `public/dbgo.wasm` and copies Go's
`wasm_exec.js` runtime into `public/`. `src/GoPlayground.tsx` loads it with Baraqex's `loadGoWasm()`
and calls the exported `goExec`, `goSieve` and `goInfo` functions through `callWasmFunction()`.

The compiled `.wasm` is committed in `public/` so hosts without Go (e.g. Vercel) can build the site.
After editing the Go code, run `npm run build:wasm` again.
