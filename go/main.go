//go:build js && wasm

// DBGO-lite: a tiny in-memory key-value engine written in Go and compiled to
// WebAssembly. Baraqex's loadGoWasm() picks up every global function whose
// name starts with "go", so each export below is registered as go<Name>.
package main

import (
	"fmt"
	"runtime"
	"sort"
	"strconv"
	"strings"
	"syscall/js"
	"time"
)

// ── Storage engine ──────────────────────────────────────────────────────────

type entry struct {
	value   string
	version int
}

type store struct {
	data    map[string]entry
	wal     []string // append-only write-ahead log
	txn     map[string]*string
	inTxn   bool
	version int
}

func newStore() *store {
	return &store{data: map[string]entry{}}
}

func (s *store) log(op string) { s.wal = append(s.wal, op) }

func (s *store) set(k, v string) {
	if s.inTxn {
		s.txn[k] = &v
		return
	}
	s.version++
	s.data[k] = entry{value: v, version: s.version}
	s.log(fmt.Sprintf("SET %s %q", k, v))
}

func (s *store) del(k string) bool {
	if s.inTxn {
		_, staged := s.txn[k]
		_, live := s.data[k]
		s.txn[k] = nil
		return staged || live
	}
	if _, ok := s.data[k]; !ok {
		return false
	}
	delete(s.data, k)
	s.version++
	s.log("DEL " + k)
	return true
}

func (s *store) get(k string) (string, bool) {
	if s.inTxn {
		if v, ok := s.txn[k]; ok {
			if v == nil {
				return "", false
			}
			return *v, true
		}
	}
	e, ok := s.data[k]
	return e.value, ok
}

func (s *store) keys(prefix string) []string {
	out := []string{}
	for k := range s.data {
		if strings.HasPrefix(k, prefix) {
			out = append(out, k)
		}
	}
	sort.Strings(out)
	return out
}

var db = newStore()

const help = `commands:
  SET <key> <value>   store a value
  GET <key>           read a value
  DEL <key>           delete a key
  INCR <key>          atomically increment an integer
  KEYS [prefix]       list keys (sorted)
  BEGIN / COMMIT / ROLLBACK   transactions
  WAL                 show the write-ahead log
  STATS               engine stats
  CLEAR               wipe the store`

// exec parses and runs one command, returning the textual reply.
func exec(line string) string {
	f := strings.Fields(strings.TrimSpace(line))
	if len(f) == 0 {
		return ""
	}
	cmd := strings.ToUpper(f[0])
	args := f[1:]
	need := func(n int, usage string) string {
		if len(args) < n {
			return "ERR usage: " + usage
		}
		return ""
	}

	switch cmd {
	case "HELP":
		return help
	case "SET":
		if e := need(2, "SET <key> <value>"); e != "" {
			return e
		}
		db.set(args[0], strings.Join(args[1:], " "))
		return "OK"
	case "GET":
		if e := need(1, "GET <key>"); e != "" {
			return e
		}
		if v, ok := db.get(args[0]); ok {
			return strconv.Quote(v)
		}
		return "(nil)"
	case "DEL":
		if e := need(1, "DEL <key>"); e != "" {
			return e
		}
		if db.del(args[0]) {
			return "(integer) 1"
		}
		return "(integer) 0"
	case "INCR":
		if e := need(1, "INCR <key>"); e != "" {
			return e
		}
		cur, _ := db.get(args[0])
		if cur == "" {
			cur = "0"
		}
		n, err := strconv.Atoi(cur)
		if err != nil {
			return "ERR value is not an integer"
		}
		n++
		db.set(args[0], strconv.Itoa(n))
		return fmt.Sprintf("(integer) %d", n)
	case "KEYS":
		prefix := ""
		if len(args) > 0 {
			prefix = strings.TrimSuffix(args[0], "*")
		}
		ks := db.keys(prefix)
		if len(ks) == 0 {
			return "(empty)"
		}
		var b strings.Builder
		for i, k := range ks {
			fmt.Fprintf(&b, "%d) %s\n", i+1, k)
		}
		return strings.TrimRight(b.String(), "\n")
	case "BEGIN":
		if db.inTxn {
			return "ERR transaction already open"
		}
		db.inTxn, db.txn = true, map[string]*string{}
		return "OK (transaction started)"
	case "COMMIT":
		if !db.inTxn {
			return "ERR no transaction"
		}
		staged := db.txn
		db.inTxn, db.txn = false, nil
		db.log("BEGIN")
		for k, v := range staged {
			if v == nil {
				db.del(k)
			} else {
				db.set(k, *v)
			}
		}
		db.log("COMMIT")
		return fmt.Sprintf("OK (%d writes committed)", len(staged))
	case "ROLLBACK":
		if !db.inTxn {
			return "ERR no transaction"
		}
		n := len(db.txn)
		db.inTxn, db.txn = false, nil
		return fmt.Sprintf("OK (%d writes discarded)", n)
	case "WAL":
		if len(db.wal) == 0 {
			return "(empty log)"
		}
		start := 0
		if len(db.wal) > 12 {
			start = len(db.wal) - 12
		}
		var b strings.Builder
		for i := start; i < len(db.wal); i++ {
			fmt.Fprintf(&b, "%04d  %s\n", i+1, db.wal[i])
		}
		return strings.TrimRight(b.String(), "\n")
	case "STATS":
		var m runtime.MemStats
		runtime.ReadMemStats(&m)
		return fmt.Sprintf("keys=%d  version=%d  wal_entries=%d  txn_open=%v\nruntime=%s %s/%s  heap=%.1fKB",
			len(db.data), db.version, len(db.wal), db.inTxn,
			runtime.Version(), runtime.GOOS, runtime.GOARCH, float64(m.HeapAlloc)/1024)
	case "CLEAR":
		db = newStore()
		return "OK (store wiped)"
	default:
		return fmt.Sprintf("ERR unknown command %q — try HELP", f[0])
	}
}

// ── Benchmark ───────────────────────────────────────────────────────────────

// sieve counts primes below n with the Sieve of Eratosthenes.
func sieve(n int) int {
	if n < 2 {
		return 0
	}
	composite := make([]bool, n)
	count := 0
	for i := 2; i < n; i++ {
		if !composite[i] {
			count++
			for j := i * i; j < n; j += i {
				composite[j] = true
			}
		}
	}
	return count
}

// ── JS bindings ─────────────────────────────────────────────────────────────

func main() {
	js.Global().Set("goExec", js.FuncOf(func(_ js.Value, args []js.Value) any {
		if len(args) < 1 {
			return "ERR missing command"
		}
		return exec(args[0].String())
	}))

	js.Global().Set("goSieve", js.FuncOf(func(_ js.Value, args []js.Value) any {
		n := 1_000_000
		if len(args) > 0 {
			n = args[0].Int()
		}
		t := time.Now()
		c := sieve(n)
		return map[string]any{"count": c, "ms": float64(time.Since(t).Microseconds()) / 1000}
	}))

	js.Global().Set("goInfo", js.FuncOf(func(_ js.Value, _ []js.Value) any {
		return fmt.Sprintf("%s %s/%s", runtime.Version(), runtime.GOOS, runtime.GOARCH)
	}))

	// Seed a little data so the playground isn't empty.
	db.set("user:1", "Mohamed Ali")
	db.set("project:baraqex", "framework")
	db.set("project:dbgo", "database engine")

	select {} // keep the Go runtime alive
}
