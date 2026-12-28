import { useEffect, useRef, useState } from 'react';
import Shutter from './components/Shutter';
import EventCard from './components/EventCard';
import Countdown from './components/Countdown';
import './index.css';

const EVENTS = [
  ['Mehndi', '2027-01-21T19:00', '2027-01-21T22:00', 'Dehleez Marquee', '#00775a', '7 to 10 pm', 'Thursday'],
  ['Barat', '2027-01-22T18:00', '2027-01-22T22:00', 'Montreal Marquee', '#c4122f', '6 pm', 'Friday'],
  ['Walima', '2027-01-23T19:00', '2027-01-23T22:00', 'Dehleez Marquee', '#7b1fa2', '7 pm', 'Saturday'],
];

const TUNE = [69, 73, 76, 73, 78, 76, 73, 71, 69, 71, 73, 76, 74, 73, 71, 69];

const date = (t) => new Date(t + ':00+05:00');
const utc = (t) => date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');

const sound = (ctx, f, at, len, vol, type, end) => {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len);
};

const App = () => {
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const stepRef = useRef(0);
  const playingRef = useRef(false);
  const [opened, setOpened] = useState(false);
  const [shareText, setShareText] = useState('Share invitation');

  const music = (on) => {
    playingRef.current = on;
    if (!on) {
      clearInterval(timerRef.current);
      document.getElementById('mute')?.textContent?.replace?.('Pause music', 'Play music');
      const btn = document.getElementById('mute');
      if (btn) btn.textContent = 'Play music';
      return;
    }
    ctxRef.current = ctxRef.current || new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current.resume();
    timerRef.current = setInterval(() => {
      const s = stepRef.current++ % 16;
      sound(ctxRef.current, 440 * 2 ** ((TUNE[s] - 69) / 12), 0, 0.25, 0.1, 'triangle');
      if (s % 4 === 0 || s % 8 === 3) sound(ctxRef.current, 150, 0, 0.25, 0.3, 'sine', 50);
      if (s % 4 === 2) sound(ctxRef.current, 320, 0, 0.08, 0.12, 'triangle', 190);
    }, 240);
    const btn = document.getElementById('mute');
    if (btn) btn.textContent = 'Pause music';
  };

  const handleHonk = () => {
    document.body.classList.add('shutter-open');
    window.scrollTo(0, 0);
    try {
      music(true);
      [0, 0.25, 0.5].forEach((at, i) =>
        [392, 494].forEach((f) => sound(ctxRef.current, f * (i === 1 ? 1.25 : 1), at, 0.22, 0.08, 'sawtooth'))
      );
      setTimeout(() => setOpened(true), 600);
    } catch (e) {
      setOpened(true);
    }
  };

  const handleMute = () => {
    music(!playingRef.current);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url: location.href });
      } else {
        await navigator.clipboard.writeText(location.href);
        setShareText('Link copied');
        setTimeout(() => setShareText('Share invitation'), 2000);
      }
    } catch (e) {}
  };

  // Scroll reveal observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={opened ? 'shutter-open' : ''}>
      {!opened && <Shutter onHonk={handleHonk} />}

      <div className="band" />
      <main className="max-w-3xl mx-auto px-5 py-10 space-y-12">
        <header className="board rise scroll-reveal" style={{ background: '#00775a' }}>
          <div className="flower" />
          <p className="text-xl mt-4">
            Mr. &amp; Mrs. Asif Mehmood<br /> invite you to the wedding of their son
          </p>
          <h1 className="big name mt-4">Ahmed Asif Ali</h1>
          <p className="text-2xl font-bold">with</p>
          <h2 className="big name">Bushra Afzaal</h2>
        </header>

        <div id="events" className="space-y-12">
          {EVENTS.map((event, index) => (
            <EventCard key={index} event={event} index={index} />
          ))}
        </div>

        <Countdown />

        <button id="share" className="btn mt-8" onClick={handleShare}>
          {shareText}
        </button>
        <p className="big text-3xl">Duaon mein yaad rakhna</p>
      </main>
      <div className="band" />

      <button id="mute" className="btn mute-btn" onClick={handleMute}>
        Pause music
      </button>
    </div>
  );
};

export default App;
