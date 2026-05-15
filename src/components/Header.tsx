export function Header() {
  const today = new Date()
    .toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })
    .toUpperCase();
  return (
    <header>
      <div className="header-meta-left">
        <div>SVC-NWS · 2.5km gridpoint</div>
        <div>USGS · WGS-84</div>
      </div>
      <h1>
        Cascade Corn
        <span className="sub">VOLCANO · SKI · MOUNTAINEERING · PLANNER</span>
      </h1>
      <div className="header-meta-right">
        <div>{today}</div>
        <div>PNW · CASCADES</div>
      </div>
    </header>
  );
}
