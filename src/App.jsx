import { useState, useEffect, useRef } from 'react';
import './index.css';

const $ = (id) => document.getElementById(id);

const bloom = (x, y, r, c) => `<g transform="translate(${x} ${y})">${[-80, -40, 0, 40, 80].map((a, i) =>
  `<ellipse transform="rotate(${a})" cy="${-r * 0.55}" rx="${r * 0.42}" ry="${r * 0.65}" fill="${i % 2 ? '#f7bdd6' : c}" stroke="#fff"/>`).join('')}</g>`;

const sprig = (x, flip) => `<g transform="translate(${x} 140) scale(${flip} 1)" stroke="#5f9e6e" fill="#9fd3a8"><path d="M0 0Q10-70 60-110" fill="none" stroke-width="2"/>${[[8, -42, -50], [14, -55, 40], [25, -78, -35], [36, -86, 50], [52, -103, -10]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="7" ry="14" transform="rotate(${r} ${a} ${b})"/>`).join('')}</g>`;

const art = `<svg class="flowers" viewBox="0 0 400 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sprig(45, 1)}${sprig(355, -1)}${sprig(70, -1)}${sprig(320, 1)}${bloom(115, 140, 55, '#d9588a')}${bloom(285, 140, 45, '#e877a4')}${bloom(200, 145, 75, '#ef8fb8')}${bloom(160, 150, 40, '#c94678')}</svg>`;

const Flower = () => <div dangerouslySetInnerHTML={{ __html: art }} />;

const events = [
  ['Mehndi', '2027-01-21T19:00', '2027-01-21T22:00', 'Dehleez Marquee', 'Thursday, 21 January', '7 pm'],
  ['Barat', '2027-01-22T18:00', '2027-01-22T22:00', 'Montreal Marquee', 'Friday, 22 January', '6 pm', 'Islamabad Expy, near Gulberg Greens, Interchange, Islamabad'],
  ['Walima', '2027-01-23T19:00', '2027-01-23T22:00', 'Dehleez Marquee', 'Saturday, 23 January', '7 pm']
];

const date = (t) => new Date(t + ':00+05:00');
const utc = (t) => date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');

export default function App() {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState('');
  const [label, setLabel] = useState('until the next celebration');
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const stepRef = useRef(0);

  const bass = [50, 45, 47, 42, 43, 38, 43, 45];
  const chords = [[62, 66, 69], [61, 64, 69], [62, 66, 71], [61, 66, 69], [59, 62, 67], [57, 62, 66], [59, 62, 67], [61, 64, 69]];
  const violin = [78, 76, 74, 73, 71, 69, 71, 73, 74, 73, 71, 69, 67, 66, 67, 64];

  useEffect(() => {
    if (!playing) return;
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current.resume();
    beat();
    timerRef.current = setInterval(beat, 1600);
    return () => clearInterval(timerRef.current);
  }, [playing]);

  const note = (m, at, len, vol) => {
    const o = ctxRef.current.createOscillator();
    const g = ctxRef.current.createGain();
    const t = ctxRef.current.currentTime + at;
    o.type = 'triangle';
    o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ctxRef.current.destination);
    o.start(t);
    o.stop(t + len);
  };

  const beat = () => {
    const i = stepRef.current % 8;
    note(bass[i], 0, 1.8, 0.12);
    chords[i].forEach((m, k) => note(m, k * 0.4, 1.2, 0.07));
    note(violin[stepRef.current % 16], 0, 1.7, 0.12);
    stepRef.current++;
  };

  const toggleMusic = () => {
    const on = !playing;
    setPlaying(on);
    const btn = $('mute');
    if (btn) btn.textContent = on ? 'Pause music' : 'Play music';
    if (!on) {
      clearInterval(timerRef.current);
    }
  };

  const handleOpen = () => {
    setOpened(true);
    window.scrollTo(0, 0);
    try { toggleMusic(); } catch (e) {}
    const petalInterval = setInterval(() => {
      if (document.hidden) return;
      const p = document.createElement('i');
      p.className = 'petal';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.animationDuration = 6 + Math.random() * 5 + 's';
      p.onanimationend = () => p.remove();
      document.body.append(p);
    }, 600);
    return () => clearInterval(petalInterval);
  };

  useEffect(() => {
    const countdown = () => {
      const next = events.find((x) => date(x[1]) > Date.now());
      const s = next ? (date(next[1]) - Date.now()) / 1000 : 0;
      setCount(`${s / 86400 | 0}d ${s / 3600 % 24 | 0}h ${s / 60 % 60 | 0}m ${s % 60 | 0}s`);
      setLabel(next ? 'until the next celebration' : 'Thank you for your prayers');
    };
    countdown();
    const id = setInterval(countdown, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!opened) return;
    const observer = new IntersectionObserver((list) => {
      list.forEach((x) => x.target.classList.toggle('seen', x.isIntersecting));
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((c) => observer.observe(c));
    const onScroll = () => {
      const bar = $('bar');
      if (bar) bar.style.width = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100 + '%';
    };
    window.addEventListener('scroll', onScroll);
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [opened]);

  if (!opened) {
    return (
      <div id="cover" className="cover">
        <div className="card w-full max-w-sm">
          <Flower />
          <h1 className="serif names">Ahmed<br />&amp; Bushra</h1>
          <button id="open" className="btn mt-6" onClick={handleOpen}>Open invitation</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div id="bar"></div>
      <main className="max-w-4xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-2 items-start">
        <section className="card reveal md:col-span-2 w-full max-w-md mx-auto">
          <Flower />
          <p className="font-bold">You are invited<br />to the wedding of our son</p>
          <h2 className="serif names my-6">Ahmed Asif Ali<br />&amp; Bushra Afzaal</h2>
          <p>With love,<br /><b>Mr. &amp; Mrs. Asif Mehmood</b></p>
        </section>
        <section className="card reveal">
          <Flower />
          <h3 className="serif text-3xl">Countdown</h3>
          <p id="count" className="serif italic text-3xl mt-6">{count}</p>
          <p id="label" className="mt-3">{label}</p>
        </section>
        <div id="events" className="contents">
          {events.map(([n, s, e, v, d, t, a]) => (
            <section key={n} className="card reveal">
              <Flower />
              <h3 className="serif italic text-5xl">{n}</h3>
              <p className="mt-4 font-bold">{d} 2027<br />{t}</p>
              <div className="my-4">
                <p className="serif text-2xl">{v}</p>
                {a && <p className="text-sm mt-1">{a}</p>}
              </div>
              <a className="btn m-1" target="_blank" rel="noopener" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a ? `${v}, ${a}` : v)}`}>View map</a>
              <a className="btn m-1" target="_blank" rel="noopener" href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${n}+of+Ahmed+and+Bushra&dates=${utc(s)}/${utc(e)}&location=${encodeURIComponent(a ? `${v}, ${a}` : v)}`}>Add to calendar</a>
            </section>
          ))}
        </div>
        <section className="card reveal md:col-span-2 w-full max-w-md mx-auto">
          <Flower />
          <h3 className="serif italic text-5xl">THANK<br />YOU!</h3>
          <p className="mt-4">Your presence and prayers will complete our joy.</p>
        </section>
      </main>
      <button id="mute" className="btn fixed bottom-3 right-3 z-10" onClick={toggleMusic}>
        {playing ? 'Pause music' : 'Play music'}
      </button>
    </>
  );
}
