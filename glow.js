const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchOnly = matchMedia('(hover: none)').matches;

const RESUME_DELAY = 1500;

const moveGlow = (x, y) => {
  root.style.setProperty('--glow-x', `${x}px`);
  root.style.setProperty('--glow-y', `${y}px`);
};

const followMouse = () => {
  window.addEventListener('mousemove', (e) => moveGlow(e.clientX, e.clientY));
};

const drift = () => {
  let position = null;
  let finger = null;
  let resumeAt = 0;

  const path = (time) => ({
    x: window.innerWidth * (0.5 + 0.4 * Math.sin(time / 2600 - 1)),
    y: window.innerHeight * (0.48 + 0.32 * Math.sin(time / 4100 - 1)),
  });

  const trackFinger = (e) => {
    finger = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const releaseFinger = () => {
    resumeAt = performance.now() + RESUME_DELAY;
  };

  const step = (time) => {
    if (finger && resumeAt && time > resumeAt) {
      finger = null;
    }
    const target = finger || path(time);
    position = position || target;
    const ease = finger ? 0.25 : 0.05;
    position.x += (target.x - position.x) * ease;
    position.y += (target.y - position.y) * ease;
    moveGlow(position.x, position.y);
    requestAnimationFrame(step);
  };

  window.addEventListener('touchstart', (e) => { resumeAt = 0; trackFinger(e); }, { passive: true });
  window.addEventListener('touchmove', trackFinger, { passive: true });
  window.addEventListener('touchend', releaseFinger);
  window.addEventListener('touchcancel', releaseFinger);
  requestAnimationFrame(step);
};

if (!reducedMotion) {
  if (touchOnly) {
    drift();
  } else {
    followMouse();
  }
}
