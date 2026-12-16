const host = document.querySelector('#p5-background');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (host && window.p5) {
  const sketch = p => {
    let particles = [];
    let observer;
    let inView = true;
    let userPaused = false;

    p.setup = () => {
      const canvas = p.createCanvas(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
      canvas.elt.setAttribute('aria-hidden', 'true');
      p.pixelDensity(1);
      p.frameRate(30);
      createParticles();
      observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncMotion();
      });
      observer.observe(host);
      document.addEventListener('visibilitychange', syncMotion);
      reducedMotion.addEventListener('change', syncMotion);
      window.addEventListener('portfolio-motion-change', event => {
        userPaused = Boolean(event.detail?.paused);
        syncMotion();
      });
      syncMotion();
    };

    function createParticles() {
      const count = Math.max(24, Math.min(72, Math.floor((p.width * p.height) / 21000)));
      particles = Array.from({ length: count }, (_, index) => ({
        x: ((index * 0.61803398875) % 1) * p.width,
        y: ((index * 0.7548776662) % 1) * p.height,
        phase: index * 0.73,
        speed: 0.12 + (index % 5) * 0.025
      }));
    }

    function syncMotion() {
      if (reducedMotion.matches || document.hidden || !inView || userPaused) p.noLoop();
      else p.loop();
    }

    p.draw = () => {
      p.clear();
      const t = p.frameCount * 0.006;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        const drift = p.noise(a.phase, t) - 0.5;
        a.x += a.speed + drift * 0.45;
        a.y += Math.sin(t + a.phase) * 0.16;
        if (a.x > p.width + 8) a.x = -8;
        if (a.y < -4) a.y = p.height + 4;
        if (a.y > p.height + 4) a.y = -4;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const d = p.dist(a.x, a.y, b.x, b.y);
          if (d < 112) {
            p.stroke(119, 184, 255, p.map(d, 0, 112, 34, 0));
            p.strokeWeight(0.7);
            p.line(a.x, a.y, b.x, b.y);
          }
        }
        p.noStroke();
        p.fill(142, 227, 194, 72 + 35 * Math.sin(t * 2 + a.phase));
        p.circle(a.x, a.y, i % 7 === 0 ? 2.8 : 1.6);
      }
    };

    p.windowResized = () => {
      p.resizeCanvas(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
      createParticles();
      if (reducedMotion.matches) p.redraw();
    };
  };
  new p5(sketch, host);
}
