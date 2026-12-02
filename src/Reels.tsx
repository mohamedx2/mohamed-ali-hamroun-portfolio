import { asset, reels } from './data';

/*
 * Vertical video "reels" for teaching & training moments.
 *
 * Baraqex rebuilds the whole DOM on any state change, so a <video> element is
 * recreated whenever something else on the page updates (a filter click, the
 * menu…). To keep playback smooth, everything lives outside Baraqex state:
 *   - playback position and mute state are kept per reel in `memory` and
 *     restored onto each fresh <video>;
 *   - the mute button toggles the element directly instead of calling setState;
 *   - a window scroll listener plays reels in view and pauses the rest.
 * Videos only start when visible and never autoplay with reduced motion.
 */

type Memory = { time: number; muted: boolean };
const memory = new Map<string, Memory>();
const remember = (id: string): Memory => {
  let m = memory.get(id);
  if (!m) memory.set(id, (m = { time: 0, muted: true }));
  return m;
};

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function inView(el: Element) {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.height > 0;
}

/** Play reels that are on screen, pause the others. */
function syncReels() {
  if (reducedMotion()) return;
  document.querySelectorAll<HTMLVideoElement>('video.reel-video').forEach((v) => {
    if (inView(v)) {
      if (v.paused) v.play().catch(() => {});
    } else if (!v.paused) {
      v.pause();
    }
  });
}

let listening = false;
function listen() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      syncReels();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  // Baraqex swaps in a fresh DOM tree on re-render; <body> survives, so watch
  // it and re-sync once the new <video> elements are actually attached.
  new MutationObserver(onScroll).observe(document.body, { childList: true, subtree: true });
}

function setupVideo(id: string) {
  return (v: HTMLVideoElement | null) => {
    if (!v) return;
    const m = remember(id);
    // Script-created <video> ignores the `muted` attribute, so set the property
    // (required for autoplay) before any playback starts.
    v.defaultMuted = true;
    v.muted = m.muted;
    v.addEventListener('loadedmetadata', () => {
      if (m.time > 0 && m.time < v.duration) v.currentTime = m.time;
    }, { once: true });
    v.addEventListener('timeupdate', () => (m.time = v.currentTime));
    listen();
  };
}

function toggleSound(id: string, e: MouseEvent) {
  const button = e.currentTarget as HTMLButtonElement;
  const video = button.closest('.reel')?.querySelector('video');
  if (!video) return;
  const m = remember(id);
  m.muted = !m.muted;
  video.muted = m.muted;
  if (!m.muted) {
    // Only one reel plays sound at a time.
    document.querySelectorAll<HTMLElement>('.reel').forEach((reel) => {
      const other = reel.querySelector('video');
      const otherId = reel.dataset.reel;
      if (!other || other === video || !otherId) return;
      remember(otherId).muted = true;
      other.muted = true;
      const b = reel.querySelector('.reel-sound');
      b?.setAttribute('aria-pressed', 'false');
      b?.setAttribute('aria-label', 'Unmute video');
      b?.classList.remove('on');
    });
    if (video.paused) video.play().catch(() => {});
  }
  button.setAttribute('aria-pressed', m.muted ? 'false' : 'true');
  button.setAttribute('aria-label', m.muted ? 'Unmute video' : 'Mute video');
  button.classList.toggle('on', !m.muted);
}

export function Reels() {
  const rm = reducedMotion();
  return (
    <div className="reels">
      {reels.map((r) => {
        const m = remember(r.id);
        return (
          <article className="card reel" key={r.id} data-reel={r.id}>
            <div className="reel-media">
              <video
                className="reel-video"
                ref={setupVideo(r.id)}
                src={asset(r.video)}
                loop
                playsinline
                preload="metadata"
                controls={rm}
                aria-label={`Video: ${r.title}`}
              />
              <span className="reel-badge mono" aria-hidden="true">
                <i /> Reel
              </span>
              {rm ? null : (
                <button
                  className={m.muted ? 'reel-sound' : 'reel-sound on'}
                  aria-pressed={m.muted ? 'false' : 'true'}
                  aria-label={m.muted ? 'Unmute video' : 'Mute video'}
                  onClick={(e: MouseEvent) => toggleSound(r.id, e)}
                >
                  <span className="icon-sound" aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="reel-body">
              <p className="mono tag">{r.kind}</p>
              <h3>{r.title}</h3>
              <p className="dim mono small">{r.date}</p>
              <p className="reel-detail">{r.detail}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
