/* ── Shared JS for Haskell Site ── */

// Reading progress bar
(function() {
  const bar = document.getElementById('progress');
  if (!bar) return;
  function update() {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
})();

// Scroll-reveal
(function() {
  const els = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
})();

// Tabs
(function() {
  document.querySelectorAll('.tabs').forEach(tabs => {
    const btns = tabs.querySelectorAll('.tab-btn');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tabs.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        tabs.querySelector('.tab-panel[data-tab="' + target + '"]').classList.add('active');
      });
    });
  });
})();

// Mobile nav
(function() {
  const toggle = document.querySelector('.nav-toggle');
  const links  = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => links.classList.toggle('open'));
})();

// Mark active nav link
(function() {
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === current) a.classList.add('active');
  });
})();

/* ── Lambda Canvas Animation (Home page) ── */
function initLambdaCanvas() {
  const canvas = document.getElementById('lambda-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = 480;
  const H = canvas.height = 480;

  const symbols = ['λ', 'α', 'β', '→', '∀', '::', '⊢', '∘', '≡', 'IO', 'Maybe', 'Either', '[]'];
  const particles = Array.from({ length: 55 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    sym: symbols[Math.floor(Math.random() * symbols.length)],
    size: 10 + Math.random() * 14,
    alpha: 0.15 + Math.random() * 0.5,
    hue: Math.random() > 0.6 ? '#C7BCEE' : '#FFCB6B'
  }));

  // Central lambda
  function drawCenterLambda(t) {
    ctx.save();
    ctx.font = `bold ${100 + Math.sin(t * 0.5) * 6}px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(199,188,238,0.12)';
    ctx.fillText('λ', W/2, H/2);
    ctx.restore();
  }

  // Connections
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i+1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < 90) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(140,120,200,${0.12 * (1 - d/90)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  let t = 0;
  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawCenterLambda(t);
    drawConnections();
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.save();
      ctx.font = `${p.size}px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = p.hue;
      ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(t * 0.8 + p.x));
      ctx.fillText(p.sym, p.x, p.y);
      ctx.restore();
    });
    t += 0.016;
    requestAnimationFrame(animate);
  }
  animate();
}

/* ── Type Evaluator Animation ── */
function initTypeAnim() {
  const el = document.getElementById('type-anim');
  if (!el) return;
  const steps = [
    'map :: (a → b) → [a] → [b]',
    'map f []     = []',
    'map f (x:xs) = f x : map f xs',
    '-- e.g.',
    'map (+1) [1,2,3]',
    '→ [2,3,4]',
  ];
  let i = 0, ci = 0;
  el.textContent = '';
  function type() {
    if (i >= steps.length) { setTimeout(() => { el.textContent = ''; i = 0; ci = 0; type(); }, 2000); return; }
    const line = steps[i];
    if (ci <= line.length) {
      el.textContent = steps.slice(0, i).join('\n') + '\n' + line.slice(0, ci);
      ci++;
      setTimeout(type, ci === line.length + 1 ? 600 : 32);
    } else { i++; ci = 0; setTimeout(type, 80); }
  }
  type();
}

/* ── Monad Diagram ── */
function initMonadDiagram() {
  const canvas = document.getElementById('monad-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = canvas.offsetWidth  || 600;
  canvas.height = canvas.offsetHeight || 280;
  const W = canvas.width, H = canvas.height;

  const nodes = [
    { x: W*0.12, y: H*0.5,  label: 'a',     sub: 'pure value', col: '#82AAFF' },
    { x: W*0.38, y: H*0.5,  label: 'M a',   sub: 'in context', col: '#C792EA' },
    { x: W*0.65, y: H*0.5,  label: 'M b',   sub: 'chained',    col: '#FFCB6B' },
    { x: W*0.88, y: H*0.5,  label: 'M c',   sub: 'composed',   col: '#C3E88D' },
  ];
  const arrows = [
    { from: 0, to: 1, label: 'return / pure' },
    { from: 1, to: 2, label: '>>= (bind)' },
    { from: 2, to: 3, label: '>>= (bind)' },
  ];

  function drawArrow(x1,y1,x2,y2) {
    const ang = Math.atan2(y2-y1, x2-x1);
    const r = 32;
    const sx = x1 + r*Math.cos(ang), sy = y1 + r*Math.sin(ang);
    const ex = x2 - r*Math.cos(ang), ey = y2 - r*Math.sin(ang);
    ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,ey);
    ctx.stroke();
    ctx.save(); ctx.translate(ex,ey); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-10,5); ctx.lineTo(-10,-5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    // arrows
    arrows.forEach((ar, i) => {
      const n1 = nodes[ar.from], n2 = nodes[ar.to];
      ctx.strokeStyle = 'rgba(199,188,238,0.6)'; ctx.fillStyle = 'rgba(199,188,238,0.6)';
      ctx.lineWidth = 1.5; ctx.setLineDash([5,4]);
      drawArrow(n1.x, n1.y, n2.x, n2.y);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(199,188,238,0.55)';
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(ar.label, (n1.x+n2.x)/2, n1.y - 22);
    });
    // nodes
    nodes.forEach((n, i) => {
      const pulse = 1 + 0.04 * Math.sin(t * 1.2 + i);
      const r = 30 * pulse;
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2);
      ctx.fillStyle = n.col + '22'; ctx.fill();
      ctx.strokeStyle = n.col; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = n.col;
      ctx.font = `bold 15px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.label, n.x, n.y);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = `10px 'Crimson Text', serif`;
      ctx.fillText(n.sub, n.x, n.y + 46);
    });
  }

  let t = 0;
  function loop() { draw(t); t += 0.016; requestAnimationFrame(loop); }
  loop();
}

/* ── Lazy evaluation waterfall ── */
function initLazyAnim() {
  const canvas = document.getElementById('lazy-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth || 560;
  const H = canvas.height = 200;

  const list = Array.from({length: 12}, (_,i) => ({
    val: i+1, evaluated: false, pulse: 0
  }));
  let step = 0, timer = 0;

  function draw(t) {
    ctx.clearRect(0,0,W,H);
    const cellW = W / (list.length + 1);

    // "take 5" label
    ctx.fillStyle = '#FFCB6B';
    ctx.font = "bold 13px 'JetBrains Mono'";
    ctx.textAlign = 'left';
    ctx.fillText('take 5 [1..]', 12, 28);

    list.forEach((item, i) => {
      const x = cellW * (i + 0.5);
      const y = H/2 + 20;
      const evaluated = i < step;

      if (evaluated) item.pulse = Math.min(item.pulse + 0.08, 1);
      const scale = 0.6 + 0.4 * item.pulse;
      const col = i < 5 ? '#82AAFF' : '#7D8694';

      ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
      ctx.beginPath(); ctx.roundRect(-20,-20,40,40,5);
      ctx.fillStyle = evaluated ? col+'33' : 'rgba(255,255,255,0.04)';
      ctx.fill();
      ctx.strokeStyle = evaluated ? col : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5; ctx.stroke();

      ctx.fillStyle = evaluated ? col : 'rgba(255,255,255,0.2)';
      ctx.font = `bold 14px 'JetBrains Mono'`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(evaluated ? item.val : '?', 0, 0);
      ctx.restore();

      // connector
      if (i < list.length - 1) {
        ctx.strokeStyle = 'rgba(130,170,255,0.2)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x+22, y); ctx.lineTo(x+cellW-22, y); ctx.stroke();
      }
    });

    // "Only 5 evaluated!" note
    if (step >= 5) {
      ctx.fillStyle = '#C3E88D'; ctx.font = "12px 'JetBrains Mono'";
      ctx.textAlign = 'center';
      ctx.fillText('✓ Only 5 evaluated — rest stay thunks', W/2, H - 16);
    }

    timer++;
    if (timer % 28 === 0 && step < 5) step++;
    if (timer > 280) { step = 0; list.forEach(l => l.pulse = 0); timer = 0; }
    t += 0.016;
    requestAnimationFrame(() => draw(t));
  }
  draw(0);
}

/* ── Type class hierarchy diagram ── */
function initTypeClassDiagram() {
  const canvas = document.getElementById('typeclass-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = canvas.offsetWidth || 560;
  canvas.height = 320;
  const W = canvas.width, H = canvas.height;

  const nodes = [
    { id: 'Eq',        x: W*0.5,  y: 40,  col: '#82AAFF' },
    { id: 'Ord',       x: W*0.5,  y: 110, col: '#C792EA' },
    { id: 'Functor',   x: W*0.18, y: 110, col: '#FFCB6B' },
    { id: 'Foldable',  x: W*0.82, y: 110, col: '#89DDFF' },
    { id: 'Applicative',x:W*0.18, y: 195, col: '#C3E88D' },
    { id: 'Traversable',x:W*0.82, y: 195, col: '#89DDFF' },
    { id: 'Monad',     x: W*0.18, y: 270, col: '#F78C6C' },
    { id: 'Enum',      x: W*0.72, y: 175, col: '#C792EA' },
  ];
  const edges = [
    [0,1],[0,2],[0,3],[2,4],[4,6],[3,5],[1,7]
  ];

  function draw(t) {
    ctx.clearRect(0,0,W,H);
    edges.forEach(([a,b]) => {
      const n1=nodes[a], n2=nodes[b];
      ctx.beginPath(); ctx.moveTo(n1.x, n1.y+16); ctx.lineTo(n2.x, n2.y-16);
      ctx.strokeStyle = 'rgba(199,188,238,0.3)'; ctx.lineWidth = 1; ctx.stroke();
    });
    nodes.forEach((n,i) => {
      const glow = 0.85 + 0.15 * Math.sin(t*0.9+i*0.7);
      ctx.save(); ctx.shadowColor = n.col; ctx.shadowBlur = 8 * glow;
      ctx.fillStyle = n.col+'22'; ctx.strokeStyle = n.col; ctx.lineWidth = 1.5;
      const tw = ctx.measureText(n.id).width + 22;
      ctx.beginPath(); ctx.roundRect(n.x - tw/2, n.y-14, tw, 28, 4);
      ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = n.col;
      ctx.font = `bold 12px 'JetBrains Mono'`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.id, n.x, n.y);
    });
  }
  let t=0; function loop(){ draw(t); t+=0.016; requestAnimationFrame(loop); } loop();
}

// Init on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initLambdaCanvas();
  initTypeAnim();
  initMonadDiagram();
  initLazyAnim();
  initTypeClassDiagram();
});
