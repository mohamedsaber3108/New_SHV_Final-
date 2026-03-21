const GridBackground = () => (
  <div
    className="fixed inset-0 z-[0] pointer-events-none grid-bg-container"
    style={{
      backgroundImage: `radial-gradient(circle, hsl(var(--primary) / 0.04) 1px, transparent 1px)`,
      backgroundSize: "40px 40px",
      transform: "perspective(1000px) rotateX(2deg)",
      transformOrigin: "center center",
    }}
  />
);

export default GridBackground;
