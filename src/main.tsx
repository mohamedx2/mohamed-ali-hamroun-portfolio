import { render, useState } from 'baraqex';
import './styles.css';
import { GoPlayground } from './GoPlayground';
import { Reels } from './Reels';
import {
  asset,
  profile,
  socials,
  projects,
  hackathons,
  education,
  recognition,
  skills,
  focus,
  type Category,
  type Project
} from './data';

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'wins', label: 'Wins' },
  { id: 'stack', label: 'Stack' },
  { id: 'go', label: 'Go/WASM' },
  { id: 'contact', label: 'Contact' }
];

function Arrow() {
  // CSS-masked icon (see .arrow) — inline SVG doesn't render under Baraqex.
  return <span className="arrow" aria-hidden="true" />;
}

function SectionHead({ index, title, kicker }: { index: string; title: string; kicker?: string }) {
  return (
    <header className="section-head">
      <span className="mono dim">{index}</span>
      <h2>{title}</h2>
      {kicker ? <p className="kicker">{kicker}</p> : null}
    </header>
  );
}

/* Monogram: an "M" stroke with a terminal cursor, on an amber tile (public/favicon.svg).
   Rendered as <img> because Baraqex creates <svg> in the HTML namespace, so inline SVG doesn't draw. */
function Logo() {
  return <img className="logo" src="/favicon.svg" alt="" width="32" height="32" />;
}

/* ───────────────────────── Nav ───────────────────────── */
function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="#top" className="brand" aria-label="Mohamed Ali Hamroun — home" onClick={() => setOpen(false)}>
          <Logo />
          <span className="brand-name">
            Mohamed Ali <span className="brand-last">Hamroun</span>
          </span>
        </a>
        <button
          className="menu-btn mono"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open ? 'true' : 'false'}
          aria-controls="nav-links"
          onClick={() => setOpen(!open)}
        >
          {open ? 'close' : 'menu'}
        </button>
        <ul id="nav-links" className={open ? 'nav-links open' : 'nav-links'}>
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} onClick={() => setOpen(false)}>
                {n.label}
              </a>
            </li>
          ))}
          <li>
            <a className="nav-cta" href="https://github.com/mohamedx2" target="_blank" rel="noopener noreferrer">
              GitHub <Arrow />
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
}

/* ───────────────────────── Hero ───────────────────────── */
function Hero() {
  const firsts = hackathons.filter((h) => h.place === 1).length;
  const podiums = hackathons.length;
  return (
    <section className="hero" id="top">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="mono badge">
            <span className="pulse" /> {profile.badge}
          </p>
          <h1 className="display">
            {profile.first}
            <br />
            <span className="outline">{profile.last}</span>
          </h1>
          <p className="hero-role">{profile.role}</p>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <a className="btn btn-solid" href="#work">
              See the work
            </a>
            <a className="btn btn-ghost" href="#contact">
              Get in touch
            </a>
          </div>
        </div>

        <figure className="hero-photo">
          <div className="photo-frame">
            <img src={asset(profile.photo)} alt={profile.name} width="800" height="1000" fetchpriority="high" decoding="async" />
          </div>
          <figcaption className="mono dim">
            fig. 01 — {profile.location}
          </figcaption>
        </figure>
      </div>

      <dl className="stats">
        <div>
          <dt className="mono dim">Projects shipped</dt>
          <dd>{projects.length}</dd>
        </div>
        <div>
          <dt className="mono dim">Hackathon podiums</dt>
          <dd>{podiums}</dd>
        </div>
        <div>
          <dt className="mono dim">First-place wins</dt>
          <dd>{firsts}</dd>
        </div>
        <div>
          <dt className="mono dim">Own framework</dt>
          <dd>1</dd>
        </div>
      </dl>
    </section>
  );
}

/* ───────────────────────── Projects ───────────────────────── */
const FILTERS: ('All' | Category)[] = ['All', 'Frameworks', 'Systems', 'AI', 'SaaS'];

function ProjectCard({ p }: { p: Project; key?: string }) {
  return (
    <article className={p.flagship ? 'card project flagship' : 'card project'}>
      <div className="project-media">
        <img
          src={asset(p.image)}
          alt={`${p.name} — ${p.subtitle}`}
          width="1280"
          height="720"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="project-body">
        <p className="mono tag">{p.tag}</p>
        <h3>
          {p.name}
          <span className="dim"> — {p.subtitle}</span>
        </h3>
        <p className="project-desc">{p.description}</p>
        <ul className="chips">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="project-links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link">
              {l.label} <Arrow />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

function Work() {
  const [filter, setFilter] = useState<'All' | Category>('All');
  const shown = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section className="section" id="work">
      <SectionHead
        index="01 / work"
        title="Selected projects"
        kicker="Frameworks, storage engines, local-first AI and real-time systems."
      />
      <div className="filters" role="group" aria-label="Filter projects by category">
        {FILTERS.map((f) => (
          <button
            key={f}
            aria-pressed={filter === f ? 'true' : 'false'}
            className={filter === f ? 'filter active' : 'filter'}
            onClick={() => setFilter(f)}
          >
            {f}
            <span className="count">
              {f === 'All' ? projects.length : projects.filter((p) => p.category === f).length}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? 'project' : 'projects'}
      </p>
      <div className="projects">
        {shown.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── About ───────────────────────── */
function About() {
  return (
    <section className="section" id="about">
      <SectionHead index="02 / about" title="Top to bottom of the stack" />
      <div className="about-grid">
        <div className="about-text">
          {profile.about.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <blockquote>“{profile.quote}”</blockquote>
        </div>
        <div className="focus">
          {focus.map((f) => (
            <div className="focus-item" key={f.n}>
              <span className="mono accent">{f.n}</span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="timeline">
        <h3 className="mono dim sub">Education</h3>
        {education.map((e) => (
          <div className="tl-row" key={e.school}>
            <div className="tl-place mono dim">{e.place}</div>
            <div>
              <p className="tl-title">{e.degree}</p>
              <p className="dim">
                {e.school}
                {e.note ? ` · ${e.note}` : ''}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Wins ───────────────────────── */
const medal = (n: number) => (n === 1 ? '1st' : n === 2 ? '2nd' : '3rd');

function Wins() {
  return (
    <section className="section" id="wins">
      <SectionHead
        index="03 / wins"
        title="Hackathons & recognition"
        kicker="Six podium finishes across hackathons and problem-solving competitions."
      />
      <ol className="podiums">
        {hackathons.map((h) => (
          <li key={h.name} className={`card podium p${h.place}`}>
            <div className="podium-media">
              <img
                src={asset(h.image)}
                alt={`${h.name} — ${medal(h.place)} place`}
                width="800"
                height="600"
                loading="lazy"
                decoding="async"
              />
              <span className="place display" aria-hidden="true">
                {medal(h.place)}
              </span>
            </div>
            <div className="podium-body">
              <p className="podium-name">
                {h.name}
                <span className="sr-only"> — {medal(h.place)} place</span>
              </p>
              <p className="dim mono small">
                {h.org} · {h.date}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className="mono dim sub reels-head">Teaching & training</h3>
      <Reels />

      <div className="recognition">
        {recognition.map((r) => (
          <div className="card rec" key={r.title}>
            <p className="mono tag">{r.kind}</p>
            <p className="rec-title">{r.title}</p>
            <p className="dim">{r.detail}</p>
            {r.href ? (
              <a className="link" href={r.href} target="_blank" rel="noopener noreferrer">
                View badge <Arrow />
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Stack + live Baraqex demo ───────────────────────── */
function LiveDemo() {
  const [count, setCount] = useState(0);

  return (
    <div className="card demo">
      <div className="demo-bar mono dim">
        <span className="dots">
          <i />
          <i />
          <i />
        </span>
        Counter.tsx — rendered live by Baraqex
      </div>
      <pre className="code mono">
        <code>
          <span className="k">import</span> {'{ useState }'} <span className="k">from</span>{' '}
          <span className="s">'baraqex'</span>;{'\n\n'}
          <span className="k">function</span> <span className="f">Counter</span>() {'{'}
          {'\n'}  <span className="k">const</span> [count, setCount] = <span className="f">useState</span>(
          <span className="n">0</span>);{'\n'}  <span className="k">return</span> {'<button onClick={() => setCount(count + 1)}>'}
          {'\n'}    {'{count}'}
          {'\n'}  {'</button>'};{'\n'}
          {'}'}
        </code>
      </pre>
      <div className="demo-out">
        <button className="btn btn-solid" aria-live="polite" onClick={() => setCount(count + 1)}>
          clicked {count} {count === 1 ? 'time' : 'times'}
        </button>
        <button className="btn btn-ghost" onClick={() => setCount(0)}>
          reset
        </button>
        <span className="mono dim small">state lives in useState</span>
      </div>
    </div>
  );
}

function Stack() {
  return (
    <section className="section" id="stack">
      <SectionHead
        index="04 / stack"
        title="Tools of the trade"
        kicker="This page is built with Baraqex — my own framework. The counter below is real."
      />
      <div className="stack-grid">
        <div className="skills">
          {skills.map((g) => (
            <div className="skill-group" key={g.group}>
              <h3 className="mono dim sub">{g.group}</h3>
              <ul className="chips big">
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <LiveDemo />
      </div>
    </section>
  );
}

/* ───────────────────────── Go → WebAssembly ───────────────────────── */
function GoSection() {
  return (
    <section className="section" id="go">
      <SectionHead
        index="05 / go × wasm"
        title="A Go database, in your browser"
        kicker="A miniature of DBGO — sorted keys, transactions and a write-ahead log — written in Go, compiled to WebAssembly and loaded with Baraqex's loadGoWasm()."
      />
      <GoPlayground />
    </section>
  );
}

/* ───────────────────────── Contact ───────────────────────── */
function Contact() {
  return (
    <section className="section contact" id="contact">
      <p className="mono dim">06 / contact</p>
      <h2 className="display contact-title">
        Let’s build something <span className="accent">from first principles.</span>
      </h2>
      <p className="kicker">Open to full-time roles, internships and interesting collaborations.</p>
      <ul className="socials">
        {socials.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noopener noreferrer">
              <span className="mono dim">{s.label}</span>
              <span className="handle">
                {s.handle} <Arrow />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer mono dim small">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <span>
        Built with{' '}
        <a href="https://www.baraqex.tech" target="_blank" rel="noopener noreferrer">
          Baraqex
        </a>
      </span>
    </footer>
  );
}

function App() {
  return (
    <div className="app">
      <a className="skip-link" href="#work">
        Skip to projects
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <About />
        <Wins />
        <Stack />
        <GoSection />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

const root = document.getElementById('root');
if (root) {
  render(<App />, root);
  setTimeout(() => document.documentElement.classList.add('settled'), 1400);
}
