import { useEffect, useState } from 'react';

const EVENTS = [
  ['Mehndi', '2027-01-21T19:00', '2027-01-21T22:00', 'Dehleez Marquee', '#00775a', '7 to 10 pm', 'Thursday'],
  ['Barat', '2027-01-22T18:00', '2027-01-22T22:00', 'Montreal Marquee', '#c4122f', '6 pm', 'Friday'],
  ['Walima', '2027-01-23T19:00', '2027-01-23T22:00', 'Dehleez Marquee', '#7b1fa2', '7 pm', 'Saturday'],
];

const Countdown = () => {
  const [label, setLabel] = useState('');
  const [count, setCount] = useState('');

  const date = (t) => new Date(t + ':00+05:00');

  const update = () => {
    const next = EVENTS.find((x) => date(x[1]) > Date.now());
    setLabel(next ? `${next[0]} starts in` : 'Thank you for your prayers');
    const s = next ? (date(next[1]) - Date.now()) / 1000 : 0;
    setCount(
      next
        ? `${(s / 86400) | 0}d ${(s / 3600) % 24 | 0}h ${(s / 60) % 60 | 0}m ${s % 60 | 0}s`
        : ''
    );
  };

  useEffect(() => {
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="scroll-reveal delay-3">
      <h3 className="big text-3xl" id="label">
        {label}
      </h3>
      <p className="big text-4xl mt-2" id="count">
        {count}
      </p>
    </section>
  );
};

export default Countdown;
