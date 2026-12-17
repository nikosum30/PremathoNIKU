import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import './styles.css';


const RSVP_API = 'https://script.google.com/macros/s/AKfycbwvGEIx3en8flVLpmQ5dT70_cXF4W0jSg3MjaQGD_qrjb__EianQkkm-a00SEvDO_5R/exec';

const SCENES = [
  { id: 'hero-scene', src: './assets/01-hero.webp', alt: 'Nithin and Kusuma — Join our wedding reception', aspect: 941 / 1672 },
  { id: 'gallery-scene', src: './assets/gallery-background.webp', aspect: 9 / 16, alt: 'The Beginning of Forever — wedding photographs' },
  { id: 'city-scene', src: './assets/02-charlotte.webp', alt: 'Charlotte, North Carolina — Where our story began', aspect: 941 / 1672 },
  { id: 'invitation-scene', src: './assets/03-invitation.webp', alt: 'Wedding reception invitation — January 9, 2027 at 7:00 PM', aspect: 941 / 1671 },
  { id: 'venue-scene', src: './assets/04-venue.webp', alt: 'Utsav Event Spaces — 5533 Westpark Drive, Charlotte, North Carolina', aspect: 941 / 1671 },
  { id: 'dress-scene', src: './assets/05-dress.webp', alt: 'Dress code — An Evening to Shine, Indian or Western attire', aspect: 941 / 1672 },
  { id: 'rsvp-scene', src: './assets/06-rsvp.webp', alt: 'RSVP form', aspect: 824 / 1908 },
];

function StarField() {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const state = useRef({ stars: [], scrollY: 0, w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: true });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function build() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? 62 : 125;
      const stars = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.4 + Math.random() * 1.0,
        a: 0.16 + Math.random() * 0.42,
        depth: i % 3 === 0 ? 0.025 : i % 3 === 1 ? 0.055 : 0.095,
        tw: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      }));
      state.current = { ...state.current, stars, w, h };
    }

    function draw(t) {
      const { stars, w, h, scrollY } = state.current;
      ctx.clearRect(0, 0, w, h);
      const time = t / 1000;
      for (const s of stars) {
        const y = ((s.y - scrollY * s.depth) % h + h) % h;
        const twinkle = reduced ? 1 : 0.82 + Math.sin(time * s.tw + s.phase) * 0.10;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,236,205,${Math.max(0.08, s.a * twinkle)})`;
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafRef.current = requestAnimationFrame(draw);
    }

    build();
    const onResize = () => build();
    const onScroll = () => { state.current.scrollY = window.scrollY; };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <canvas ref={canvasRef} className="star-field" aria-hidden="true" />;
}

function ShootingStar() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer;

    const launch = () => {
      const x = 5 + Math.random() * 50;
      const y = 5 + Math.random() * 24;
      gsap.set(el, { left: `${x}%`, top: `${y}%`, opacity: 0, x: 0, y: 0, rotate: -28 });
      gsap.timeline()
        .to(el, { opacity: 0.62, duration: 0.10 })
        .to(el, { x: 180, y: 90, opacity: 0, duration: 0.9, ease: 'power2.out' });
      timer = window.setTimeout(launch, 14000 + Math.random() * 10000);
    };

    timer = window.setTimeout(launch, 5000);
    return () => window.clearTimeout(timer);
  }, []);

  return <div ref={ref} className="shooting-star" aria-hidden="true" />;
}

function Scene({ scene, index, children }) {
  return (
    <div
      id={scene.id}
      className="scene"
      style={{ '--scene-z': index + 1, '--scene-aspect': scene.aspect }}
    >
      <img className="scene-backdrop" src={scene.src} alt="" aria-hidden="true" draggable="false" />
      <div className="art-frame">
        <img
          className="section-art"
          src={scene.src}
          alt={scene.alt}
          draggable="false"
          loading={index < 2 ? 'eager' : 'lazy'}
          fetchPriority={index === 0 ? 'high' : 'auto'}
        />
        {children}
      </div>
      <div className="scene-vignette" />
    </div>
  );
}

function VenueHotspot({ enabled }) {
  return (
    <a
      className={`map-hotspot ${enabled ? 'is-enabled' : ''}`}
      href="https://www.google.com/maps/search/?api=1&query=5533+Westpark+Dr+Charlotte+NC+28217"
      target="_blank"
      rel="noreferrer"
      aria-label="Open Utsav Event Spaces in Google Maps"
      tabIndex={enabled ? 0 : -1}
    >
      <span className="sr-only">View map</span>
    </a>
  );
}

function RSVPOverlay({ enabled }) {
  const [attendance, setAttendance] = useState('Attending');
  const [guestName, setGuestName] = useState('');
  const [adults, setAdults] = useState('1');
  const [children, setChildren] = useState('0');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!guestName.trim()) {
      setStatus('error');
      setMessage('Please enter your name.');
      return;
    }

    setStatus('loading');
    setMessage('');
    const payload = {
      guestName: guestName.trim(),
      attendance,
      adults: attendance === 'Attending' ? Number(adults || 0) : 0,
      children: attendance === 'Attending' ? Number(children || 0) : 0,
      phone: phone.trim(),
      email: email.trim(),
    };

    try {
      try {
        const res = await fetch(RSVP_API, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
        if (res.type !== 'opaque') {
          const json = await res.json().catch(() => null);
          if (json && json.success === false) throw new Error(json.message || 'Unable to save RSVP.');
        }
      } catch (firstError) {
        await fetch(RSVP_API, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
      }

      setStatus('success');
      setMessage(attendance === 'Attending'
        ? "We're so happy you'll be joining us. We can't wait to celebrate this special evening together."
        : "We'll miss having you with us, but your love and wishes mean just as much.");
    } catch (error) {
      setStatus('error');
      setMessage(error?.message || 'We could not save your RSVP. Please try again.');
    }
  }

  if (status === 'success') {
    return (
      <div className={`rsvp-success ${enabled ? 'is-enabled' : ''}`} aria-live="polite">
        <div className="success-status">{attendance === 'Attending' ? 'RSVP Confirmed' : 'Response Received'}</div>
        <div className="success-star" aria-hidden="true">✦</div>
        <strong>{attendance === 'Attending' ? 'See you in Charlotte!' : "Near or far, you're in our hearts."}</strong>
        <p>{message}</p>
        <button type="button" tabIndex={enabled ? 0 : -1} onClick={() => setStatus('idle')}>Edit RSVP</button>
        <div className="success-signature">
          <span>With love,</span>
          <span className="success-names">Nithin &amp; Kusuma</span>
          <span className="success-hashtag">#premathoNIKU</span>
        </div>
      </div>
    );
  }

  return (
    <form className={`rsvp-overlay ${enabled ? 'is-enabled' : ''}`} onSubmit={submit} aria-label="Wedding reception RSVP">
      <div className="rsvp-choice-group" role="radiogroup" aria-label="Attendance">
        <label className={`rsvp-choice ${attendance === 'Attending' ? 'selected' : ''}`}>
          <input
            type="radio"
            name="attendance"
            value="Attending"
            checked={attendance === 'Attending'}
            onChange={() => setAttendance('Attending')}
            tabIndex={enabled ? 0 : -1}
          />
          <span className="choice-dot" aria-hidden="true" />
          <span>I’ll be attending</span>
        </label>
        <label className={`rsvp-choice ${attendance === 'Not Attending' ? 'selected' : ''}`}>
          <input
            type="radio"
            name="attendance"
            value="Not Attending"
            checked={attendance === 'Not Attending'}
            onChange={() => setAttendance('Not Attending')}
            tabIndex={enabled ? 0 : -1}
          />
          <span className="choice-dot" aria-hidden="true" />
          <span>I’m not attending</span>
        </label>
      </div>

      <div className="rsvp-field">
        <label htmlFor="guestName">Guest Name</label>
        <input
          id="guestName"
          className="rsvp-control"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          tabIndex={enabled ? 0 : -1}
        />
      </div>

      {attendance === 'Attending' && (
        <div className="rsvp-count-row">
          <div className="rsvp-field">
            <label htmlFor="adults">Adults</label>
            <select
              id="adults"
              className="rsvp-control"
              value={adults}
              onChange={(e) => setAdults(e.target.value)}
              tabIndex={enabled ? 0 : -1}
            >
              {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          <div className="rsvp-field">
            <label htmlFor="children">Children</label>
            <select
              id="children"
              className="rsvp-control"
              value={children}
              onChange={(e) => setChildren(e.target.value)}
              tabIndex={enabled ? 0 : -1}
            >
              {[0,1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="rsvp-field">
        <label htmlFor="phone">Phone Number</label>
        <input
          id="phone"
          className="rsvp-control"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Your phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          tabIndex={enabled ? 0 : -1}
        />
      </div>

      <div className="rsvp-field">
        <label htmlFor="email">Email Address</label>
        <input
          id="email"
          className="rsvp-control"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="youremail@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          tabIndex={enabled ? 0 : -1}
        />
      </div>

      <button
        className="rsvp-submit"
        type="submit"
        disabled={!enabled || status === 'loading'}
        tabIndex={enabled ? 0 : -1}
      >
        {status === 'loading' ? 'SENDING…' : 'SUBMIT RSVP'}
      </button>

      {status === 'error' && <div className="rsvp-error" role="alert">{message}</div>}
    </form>
  );
}

function WeddingGallery() {
  const [active, setActive] = useState(0);
  const [missing, setMissing] = useState({});
  const gesture = useRef(null);
  const wheelTime = useRef(0);
  const photos = [1, 2, 3, 4];
  const move = (direction) => setActive(i => (i + direction + photos.length) % photos.length);
  useEffect(() => {
    // Reset on a full page load or a browser back-forward cache restore.
    const reset = () => setActive(0);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);
  function start(e) {
    if (e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function end(e) {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.25) move(dx < 0 ? 1 : -1);
  }
  return (
    <div id="gallery-scene" className="gallery-page">
      <img className="gallery-backdrop" src="./assets/gallery-background.webp" alt="" aria-hidden="true" draggable="false" />
      <div className="gallery-art-frame">
        <img className="gallery-art" src="./assets/gallery-background.webp" alt="Our Story — The Beginning of Forever — November 26, 2026. One beautiful day. A lifetime of memories." draggable="false" />
        <div className="gallery-frame-matte" aria-hidden="true" />
        <div className="gallery-frame" role="region" aria-roledescription="carousel" aria-label="Four wedding photographs" tabIndex={0}
          onPointerDown={start} onPointerUp={end} onPointerCancel={() => { gesture.current = null; }}
          onWheel={e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 18 && Date.now() - wheelTime.current > 400) { wheelTime.current = Date.now(); move(e.deltaX > 0 ? 1 : -1); } }}
          onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); } }}>
          {photos.map((n, i) => <div className="gallery-photo" key={n} hidden={i !== active} role="group" aria-label={`Photograph ${n} of 4`}>
            {missing[n] ? <div className="gallery-placeholder"><span>✦</span><p>Wedding photograph {n}</p></div> :
              <>
                <img className="gallery-photo-fill" src={`./assets/wedding-${n}.jpg`} alt="" aria-hidden="true" draggable="false" />
                <div className="gallery-photo-shade" aria-hidden="true" />
                <img className="gallery-photo-main" src={`./assets/wedding-${n}.jpg`} alt={`Nithin and Kusuma — wedding photograph ${n}`} draggable="false" onError={() => setMissing(old => ({ ...old, [n]: true }))} />
              </>}
          </div>)}
          <button type="button" className="gallery-arrow gallery-prev" aria-label="Previous photograph" onClick={() => move(-1)}>‹</button>
          <button type="button" className="gallery-arrow gallery-next" aria-label="Next photograph" onClick={() => move(1)}>›</button>
        </div>
        <div className="gallery-dots" aria-label="Choose photograph">
          {photos.map((n,i) => <button type="button" key={n} aria-label={`Show photograph ${n}`} aria-current={active === i ? 'true' : undefined} onClick={() => setActive(i)}><span /></button>)}
        </div>
        <span className="sr-only" aria-live="polite">Photograph {active + 1} of 4</span>
      </div>
    </div>
  );
}

function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sceneRefs = useRef([]);

  // Standard/native scrolling. No Lenis and no scroll-scrubbed GSAP timeline.
  // IntersectionObserver is used only to determine which chapter owns the
  // interactive controls and to add a very short visual emphasis transition.
  useEffect(() => {
    const nodes = sceneRefs.current.filter(Boolean);
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length) {
          const index = Number(visible[0].target.dataset.sceneIndex || 0);
          setActiveIndex(index);
        }
      },
      {
        root: null,
        rootMargin: '-18% 0px -18% 0px',
        threshold: [0.18, 0.35, 0.5, 0.7],
      }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="celestial-layer" aria-hidden="true">
        <StarField />
        <ShootingStar />
      </div>

      <main className="standard-story" aria-label="Nithin and Kusuma wedding reception invitation">
        {SCENES.map((scene, index) => (
          <section
            key={scene.id}
            ref={(node) => { sceneRefs.current[index] = node; }}
            data-scene-index={index}
            className={`standard-scene ${activeIndex === index ? 'is-active' : ''}`}
            aria-label={scene.alt}
          >
            {scene.id === 'gallery-scene' ? <WeddingGallery /> : <Scene scene={scene} index={index}>
              {scene.id === 'venue-scene' && <VenueHotspot enabled={activeIndex === index} />}
              {scene.id === 'rsvp-scene' && <>
                <div className="rsvp-art-mask" aria-hidden="true" />
                <RSVPOverlay enabled={activeIndex === index} />
              </>}
            </Scene>}
          </section>
        ))}
      </main>
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);
