const EventCard = ({ event, index }) => {
  const [name, start, end, venue, color, time, day] = event;
  const date = (t) => new Date(t + ':00+05:00');
  const utc = (t) => date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');

  return (
    <article className="board rise scroll-reveal" style={{ background: color, animationDelay: `${index * 0.15}s` }}>
      <h3 className="big text-5xl">{name}</h3>
      <p className="text-2xl font-bold mt-2">
        {day}, {+start.slice(8, 10)} January 2027
      </p>
      <p className="text-2xl">{time} at {venue}</p>
      <div className="flex flex-wrap justify-center gap-4 mt-3">
        <a
          className="btn"
          target="_blank"
          rel="noopener"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`}
        >
          View map
        </a>
        <a
          className="btn"
          target="_blank"
          rel="noopener"
          href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${name}+of+Ahmed+and+Bushra&dates=${utc(start)}/${utc(end)}&location=${encodeURIComponent(venue)}`}
        >
          Add to calendar
        </a>
      </div>
    </article>
  );
};

export default EventCard;
