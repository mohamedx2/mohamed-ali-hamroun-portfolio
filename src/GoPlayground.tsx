import { useState, useEffect, loadGoWasm, callWasmFunction } from 'baraqex';

type Line = { kind: 'in' | 'out' | 'err' | 'sys'; text: string };
type Bench = { n: number; go: { count: number; ms: number }; js: { count: number; ms: number } };
type Status = 'loading' | 'ready' | 'error';

const WASM_URL = '/dbgo.wasm';
const INPUT_ID = 'go-console-input';
const BENCH_N = 5_000_000;
const EXAMPLES = ['KEYS', 'SET skill go', 'INCR visits', 'BEGIN', 'WAL', 'STATS'];

// Module-level so the console survives Baraqex re-renders.
let history: Line[] = [
  { kind: 'sys', text: 'DBGO-lite — a key-value engine written in Go, running in your browser via WebAssembly.' },
  { kind: 'sys', text: 'Type HELP for commands.' }
];
let wasmPromise: Promise<unknown> | null = null;

function jsSieve(n: number) {
  const composite = new Uint8Array(n);
  let count = 0;
  for (let i = 2; i < n; i++) {
    if (!composite[i]) {
      count++;
      for (let j = i * i; j < n; j += i) composite[j] = 1;
    }
  }
  return count;
}

function focusInput() {
  // Baraqex re-creates DOM nodes on update, so focus the fresh input after paint.
  setTimeout(() => (document.getElementById(INPUT_ID) as HTMLInputElement | null)?.focus(), 0);
}

export function GoPlayground() {
  const [status, setStatus] = useState<Status>('loading');
  const [lines, setLines] = useState<Line[]>(history);
  const [runtime, setRuntime] = useState('');
  const [bench, setBench] = useState<Bench | null>(null);
  const [benching, setBenching] = useState(false);

  useEffect(() => {
    // The Go runtime is ~700 KB gzipped, so only fetch it when the section is
    // about to scroll into view. A window scroll listener is used because
    // Baraqex re-creates DOM nodes, which would orphan an IntersectionObserver.
    const boot = () => {
      if (!wasmPromise) wasmPromise = loadGoWasm(WASM_URL);
      wasmPromise
        .then(() => {
          setRuntime(String(callWasmFunction('goInfo')));
          setStatus('ready');
        })
        .catch((err: Error) => {
          console.error(err);
          setStatus('error');
        });
    };
    const near = () => {
      const el = document.getElementById('go');
      return !!el && el.getBoundingClientRect().top < window.innerHeight * 1.5;
    };
    if (wasmPromise || near()) {
      boot();
      return;
    }
    const onScroll = () => {
      if (!near()) return;
      window.removeEventListener('scroll', onScroll);
      boot();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd || status !== 'ready') return;
    let next: Line[];
    if (cmd.toUpperCase() === 'CLS') {
      next = [];
    } else {
      const out = String(callWasmFunction('goExec', cmd));
      next = [...history, { kind: 'in', text: cmd }, { kind: out.startsWith('ERR') ? 'err' : 'out', text: out }];
    }
    history = next.slice(-60);
    setLines(history);
    focusInput();
    setTimeout(() => {
      const log = document.getElementById('go-console-log');
      if (log) log.scrollTop = log.scrollHeight;
    }, 0);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    const input = e.target as HTMLInputElement;
    const value = input.value;
    input.value = '';
    run(value);
  };

  const runBench = () => {
    if (status !== 'ready' || benching) return;
    setBenching(true);
    // Let the "running…" state paint before blocking the main thread.
    setTimeout(() => {
      const go = callWasmFunction('goSieve', BENCH_N) as { count: number; ms: number };
      const t = performance.now();
      const count = jsSieve(BENCH_N);
      const js = { count, ms: performance.now() - t };
      setBench({ n: BENCH_N, go: { count: go.count, ms: go.ms }, js });
      setBenching(false);
    }, 30);
  };

  const max = bench ? Math.max(bench.go.ms, bench.js.ms) : 1;
  const ready = status === 'ready';

  return (
    <div className="go-grid">
      <div className="card terminal">
        <div className="demo-bar mono dim">
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
          dbgo.wasm
          <span className={`status ${status}`}>
            {status === 'loading' ? 'booting Go runtime…' : status === 'ready' ? runtime : 'failed to load'}
          </span>
        </div>
        <div
          className="term-log mono"
          id="go-console-log"
          role="log"
          aria-live="polite"
          aria-label="DBGO console output"
          tabindex="0"
        >
          {lines.map((l, i) => (
            <pre key={i} className={`term-line ${l.kind}`}>
              {l.kind === 'in' ? <span className="prompt">dbgo&gt; </span> : null}
              {l.text}
            </pre>
          ))}
        </div>
        <div className="term-input mono">
          <label className="prompt" for={INPUT_ID}>
            dbgo&gt;
          </label>
          <input
            id={INPUT_ID}
            type="text"
            autocomplete="off"
            spellcheck="false"
            aria-label="DBGO command — press Enter to run"
            enterkeyhint="send"
            autocapitalize="off"
            placeholder={ready ? 'SET name value' : 'loading…'}
            disabled={!ready}
            onKeyDown={onKeyDown}
          />
        </div>
        <div className="term-examples" role="group" aria-label="Example commands">
          {EXAMPLES.map((ex) => (
            <button key={ex} className="chip-btn mono" disabled={!ready} onClick={() => run(ex)}>
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div className="card bench">
        <p className="mono tag">Benchmark</p>
        <h3>Sieve of Eratosthenes</h3>
        <p className="dim">
          Count the primes below {BENCH_N.toLocaleString()} — once in Go compiled to WebAssembly, once in plain
          JavaScript, on your machine.
        </p>
        <button className="btn btn-solid" disabled={!ready || benching} onClick={runBench}>
          {benching ? 'running…' : bench ? 'Run again' : 'Run benchmark'}
        </button>
        {bench ? (
          <div className="bars" aria-live="polite">
            {[
              { label: 'Go → WASM', r: bench.go, cls: 'go' },
              { label: 'JavaScript', r: bench.js, cls: 'js' }
            ].map((b) => (
              <div className="bar-row" key={b.label}>
                <div className="bar-head mono">
                  <span>{b.label}</span>
                  <span>{b.r.ms.toFixed(1)} ms</span>
                </div>
                <div className="bar-track">
                  <div className={`bar-fill ${b.cls}`} style={{ width: `${Math.max(4, (b.r.ms / max) * 100)}%` }} />
                </div>
              </div>
            ))}
            <p className="mono dim small">
              {bench.go.count.toLocaleString()} primes found by both
              {bench.go.count === bench.js.count ? ' ✓' : ' — mismatch!'} · timings vary by browser & CPU
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
