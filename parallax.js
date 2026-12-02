const layers = Array.from(document.querySelectorAll("[data-depth]"), (element) => ({
  element,
  depth: Number(element.dataset.depth),
}));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const current = { x: 0, y: 0 };
const target = { x: 0, y: 0 };
let frame = 0;
let previousTime = 0;

function update(timestamp) {
  frame = 0;
  const elapsed = previousTime ? Math.min(timestamp - previousTime, 50) : 16;
  previousTime = timestamp;
  const fraction = 1 - Math.exp(-elapsed / 105);
  current.x += (target.x - current.x) * fraction;
  current.y += (target.y - current.y) * fraction;
  const settled = Math.hypot(target.x - current.x, target.y - current.y) < 0.001;
  if (settled) Object.assign(current, target);

  const distanceX = Math.min(innerWidth * 0.044, 86);
  const distanceY = Math.min(innerHeight * 0.043, 45);
  for (const { element, depth } of layers) {
    const x = -current.x * distanceX * depth;
    const y = -current.y * distanceY * depth;
    element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  }

  if (settled) previousTime = 0;
  else frame = requestAnimationFrame(update);
}

function setTarget(x, y) {
  if (reducedMotion.matches || document.hidden) return;
  target.x = Math.max(-1, Math.min(1, x));
  target.y = Math.max(-1, Math.min(1, y));
  if (!frame) frame = requestAnimationFrame(update);
}

// Lively forwards desktop mouse movement to the local web player.
window.addEventListener("mousemove", (event) => {
  setTarget(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1);
}, { passive: true });
document.documentElement.addEventListener("mouseleave", () => setTarget(0, 0), { passive: true });

reducedMotion.addEventListener("change", () => {
  cancelAnimationFrame(frame);
  frame = 0;
  previousTime = 0;
  current.x = current.y = target.x = target.y = 0;
  for (const { element } of layers) element.style.transform = "";
});
