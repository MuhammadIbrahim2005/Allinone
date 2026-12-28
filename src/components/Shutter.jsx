const Shutter = ({ onHonk }) => {
  return (
    <div id="shutter" className="shutter">
      <div className="flower" />
      <p className="big name">Shaadi<br />Mubarak</p>
      <button id="horn" className="btn honk-btn" onClick={onHonk}>
        Honk the horn to open
      </button>
    </div>
  );
};

export default Shutter;
