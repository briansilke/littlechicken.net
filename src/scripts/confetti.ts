// A burst of confetti over [host], in the game's colours, gone in 2 seconds.
const colours = [
  "#ffb300",
  "#d5503f",
  "#5aacdf",
  "#8cc152",
  "#f5a7b8",
  "#ffffff",
  "#e8792b",
];

export function confetti(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:5";
  host.append(canvas);
  const { width, height } = host.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d")!;
  const speed = Math.sqrt(2 * 900 * height * 0.8);
  const pieces = Array.from({ length: 120 }, (_, i) => ({
    x: width / 2,
    y: height * 0.9,
    vx: (Math.random() - 0.5) * width * 1.3,
    vy: -speed * (0.55 + 0.45 * Math.random()),
    turn: Math.random() * 6,
    spin: (Math.random() - 0.5) * 14,
    colour: colours[i % colours.length],
  }));
  const start = performance.now();
  const frame = (now: number) => {
    const t = (now - start) / 1000;
    if (t > 2.2 || !canvas.isConnected) return canvas.remove();
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    context.globalAlpha = Math.min(1, (2.2 - t) / 0.6);
    for (const piece of pieces) {
      context.save();
      context.translate(
        piece.x + piece.vx * t * (1 - t / 6),
        piece.y + piece.vy * t + 450 * t * t,
      );
      context.rotate(piece.turn + piece.spin * t);
      context.scale(1, Math.cos(piece.turn + piece.spin * t * 1.3));
      context.fillStyle = piece.colour;
      context.fillRect(-5, -3.5, 10, 7);
      context.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
