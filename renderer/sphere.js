/* Painel da esfera: mesma ideia do holo-graph. */
(function () {
  const TYPES = {
    execution: { chip: 'Sistema', color: '#3f6fa8' },
    asset: { chip: 'Arte', color: '#7d5ba6' },
    design: { chip: 'Design', color: '#c9a227' },
    muted: { chip: 'Diárias', color: '#8a8478' },
    note: { chip: null, color: '#7b9a78' },
  };

  /* paleta sage/original: nós sólidos na cor do tipo com halo suave,
     grade e arestas em tom bege quente */
  const EDGE_TAN = '174, 164, 128';

  const state = {
    nodes: [],
    edges: [],
    yaw: 0.4,
    pitch: -0.2,
    spin: 0.0022,
    zoom: 1,
    drag: null,
    visible: { execution: true, asset: true, design: true, muted: true, note: true },
    tags: [],
    tagNames: new Set(),
    tagVisible: {},
    chipsEl: null,
    onTagMenu: null,
    onTagDelete: null,
    hover: null,
    onOpen: null,
    mounted: false,
  };

  let canvas, ctx, dpr = 1, w = 0, h = 0, raf = null;

  function mount(cv, opts) {
    if (state.mounted) {
      state.onOpen = opts.onOpen;
      state.onTagMenu = opts.onTagMenu;
      state.onTagDelete = opts.onTagDelete;
      state.chipsEl = opts.chips;
      buildChips();
      return;
    }
    state.mounted = true;
    canvas = cv;
    ctx = cv.getContext('2d');
    state.onOpen = opts.onOpen;
    state.onTagMenu = opts.onTagMenu;
    state.onTagDelete = opts.onTagDelete;
    state.chipsEl = opts.chips;
    buildChips();
    resize();
    new ResizeObserver(resize).observe(cv.parentElement);

    cv.addEventListener('pointerdown', (e) => {
      state.drag = { x: e.clientX, y: e.clientY, yaw: state.yaw, pitch: state.pitch };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', (e) => {
      if (state.drag) {
        state.yaw = state.drag.yaw + (e.clientX - state.drag.x) * 0.006;
        state.pitch = Math.max(-1.2, Math.min(1.2, state.drag.pitch + (e.clientY - state.drag.y) * 0.006));
        return;
      }
      const p = pick(e);
      state.hover = p ? p.node : null;
      cv.style.cursor = p ? 'pointer' : 'grab';
    });
    const end = () => (state.drag = null);
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('click', (e) => {
      if (state.drag && Math.abs(e.clientX - state.drag.x) + Math.abs(e.clientY - state.drag.y) > 6) return;
      const p = pick(e);
      if (p && state.onOpen) state.onOpen(p.node.path);
    });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      state.zoom = Math.max(0.6, Math.min(1.8, state.zoom * (e.deltaY > 0 ? 0.94 : 1.06)));
    }, { passive: false });

    if (!raf) loop();
  }

  function buildChips() {
    const container = state.chipsEl;
    if (!container) return;
    container.innerHTML = '';
    for (const [key, def] of Object.entries(TYPES)) {
      if (!def.chip) continue;
      const b = document.createElement('button');
      b.className = 'holo-chip';
      b.dataset.type = key;
      b.innerHTML = '<i style="background:' + def.color + '"></i><span class="holo-chip-label">' + def.chip + '</span>';
      b.onclick = () => {
        state.visible[key] = !state.visible[key];
        b.classList.toggle('off', !state.visible[key]);
      };
      container.appendChild(b);
    }
    for (const tag of state.tags) {
      const b = document.createElement('button');
      const off = state.tagVisible[tag.name] === false;
      b.className = 'holo-chip mod-tag' + (off ? ' off' : '');
      b.title = 'Filtro #' + tag.name + ' — clique liga ou desliga, × apaga';
      b.innerHTML = '<i style="background:' + tag.color + '"></i><span class="holo-chip-label">' + tag.name + '</span><span class="holo-chip-x" title="Apagar filtro">×</span>';
      b.onclick = () => {
        state.tagVisible[tag.name] = !(state.tagVisible[tag.name] !== false);
        b.classList.toggle('off', state.tagVisible[tag.name] === false);
      };
      const x = b.querySelector('.holo-chip-x');
      x.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (state.onTagDelete) state.onTagDelete(tag.name);
      };
      b.oncontextmenu = (e) => {
        e.preventDefault();
        if (state.onTagMenu) state.onTagMenu(tag.name, e.clientX, e.clientY);
      };
      container.appendChild(b);
    }
  }

  function setTags(list) {
    state.tags = (list || [])
      .filter((t) => t && t.name)
      .map((t) => ({ name: t.name, color: t.color || '#7b9a78' }));
    state.tagNames = new Set(state.tags.map((t) => t.name));
    for (const t of state.tags) {
      if (state.tagVisible[t.name] === undefined) state.tagVisible[t.name] = true;
    }
    buildChips();
  }

  /* cor do nó: a cor da tag do usuário, quando o nó tem uma; senão a cor do tipo */
  function nodeColor(node) {
    for (const name of node.tags || []) {
      if (!state.tagNames.has(name)) continue;
      const def = state.tags.find((t) => t.name === name);
      if (def) return def.color;
    }
    return TYPES[node.type].color;
  }

  /* um nó aparece se o tipo dele está ligado e, quando ele tem tags de filtro,
     pelo menos uma dessas tags está ligada */
  function nodeVisible(node) {
    if (!state.visible[node.type]) return false;
    const tags = node.tags || [];
    const custom = tags.filter((t) => state.tagNames.has(t));
    if (!custom.length) return true;
    return custom.some((t) => state.tagVisible[t] !== false);
  }

  function setData(nodes, edges) {
    const born = performance.now();
    state.nodes = nodes.map((n, idx) => {
      // distribuição de Fibonacci na esfera
      const k = idx + 0.5;
      const phi = Math.acos(1 - (2 * k) / Math.max(1, nodes.length));
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      return {
        ...n,
        born: born + idx * 45,
        x: Math.cos(theta) * Math.sin(phi),
        y: Math.cos(phi),
        z: Math.sin(theta) * Math.sin(phi),
      };
    });
    state.edges = edges || [];
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
  }

  function rotate(p) {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    let x = p.x * cy - p.z * sy;
    let z = p.x * sy + p.z * cy;
    let y = p.y * cp - z * sp;
    z = p.y * sp + z * cp;
    return { x, y, z };
  }

  function project(p) {
    const r = rotate(p);
    const radius = Math.min(w, h) * 0.44 * state.zoom;
    const fov = 2.6;
    const scale = fov / (fov - r.z);
    return {
      x: w / 2 + r.x * radius * scale,
      y: h / 2 + r.y * radius * scale,
      z: r.z,
      scale,
    };
  }

  let positions = [];
  let t0 = performance.now();

  function draw(now) {
    if (!ctx) return;
    const time = ((now || performance.now()) - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // corpo da esfera: dá o volume que o grafo sozinho não tem
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.44 * state.zoom;
    const breathe = 1 + Math.sin(time * 0.9) * 0.012;
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.08, cx, cy, R * breathe);
    body.addColorStop(0, 'rgba(210, 205, 175, 0.1)');
    body.addColorStop(0.72, 'rgba(180, 175, 140, 0.05)');
    body.addColorStop(1, 'rgba(150, 155, 120, 0.04)');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, R * breathe, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 150, 120, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    positions = state.nodes.map((n) => ({ node: n, ...project(n) }));
    const byPath = new Map(positions.map((p) => [p.node.path, p]));

    // grade da esfera, com pulso lento
    const gridPulse = 0.1 + (Math.sin(time * 0.7) + 1) * 0.04;
    ctx.strokeStyle = 'rgba(' + EDGE_TAN + ', ' + gridPulse.toFixed(3) + ')';
    ctx.lineWidth = 0.8;
    const ring = (pts) => {
      let started = false;
      ctx.beginPath();
      for (const pt of pts) {
        const p = project(pt);
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    };
    const step = Math.PI / 18;
    for (let lat = -60; lat <= 60; lat += 30) {
      const phi = (lat * Math.PI) / 180;
      const pts = [];
      for (let a = 0; a <= Math.PI * 2 + step; a += step) {
        pts.push({ x: Math.cos(a) * Math.cos(phi), y: Math.sin(phi), z: Math.sin(a) * Math.cos(phi) });
      }
      ring(pts);
    }
    for (let lon = 0; lon < 180; lon += 30) {
      const t = (lon * Math.PI) / 180;
      const pts = [];
      for (let a = 0; a <= Math.PI * 2 + step; a += step) {
        pts.push({ x: Math.cos(a) * Math.cos(t), y: Math.sin(a), z: Math.cos(a) * Math.sin(t) });
      }
      ring(pts);
    }

    // arestas: brilho vermelho que respira junto com o tempo
    ctx.lineWidth = 1;
    for (const [a, b] of state.edges) {
      const pa = byPath.get(a), pb = byPath.get(b);
      if (!pa || !pb) continue;
      if (!nodeVisible(pa.node) || !nodeVisible(pb.node)) continue;
      const depth = (pa.z + pb.z) / 2;
      const alpha = Math.max(0.06, 0.2 + depth * 0.12 + Math.sin(time * 1.4 + depth * 3) * 0.05);
      ctx.strokeStyle = 'rgba(' + EDGE_TAN + ', ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    positions.sort((a, b) => a.z - b.z);

    for (const p of positions) {
      if (!nodeVisible(p.node)) continue;
      const color = nodeColor(p.node);
      const depthA = 0.5 + (p.z + 1) * 0.25;
      // entrada escalonada: nó nasce pequeno e cresce
      const grow = Math.max(0, Math.min(1, ((now || performance.now()) - p.node.born) / 420));
      const ease = 1 - Math.pow(1 - grow, 3);
      if (grow <= 0) continue;
      const r = (2.1 + (p.z + 1) * 1.4) * p.scale * state.zoom * (0.2 + 0.8 * ease);
      const pulse = 1 + Math.sin(time * 2.2 + p.node.path.length) * 0.14;
      const hovered = p.node === state.hover;
      const hr = r * (hovered ? 1.5 : pulse);

      // halo suave na cor do tipo, pulsando
      ctx.globalAlpha = Math.min(1, depthA * (0.45 + (Math.sin(time * 2.2 + p.node.path.length) + 1) * 0.15) * ease);
      ctx.shadowColor = color;
      ctx.shadowBlur = (hovered ? 20 : 10) * p.scale;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, hr, 0, Math.PI * 2);
      ctx.fill();

      // núcleo sólido na cor do tipo
      ctx.globalAlpha = Math.min(1, depthA + 0.15);
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, hr * 0.9), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // rótulos: os mais próximos da câmera
    const labels = positions
      .filter((p) => nodeVisible(p.node) && p.z > 0.45 && p.y < h - 90 && p.y > 22)
      .slice(-6);
    ctx.globalAlpha = 1;
    ctx.font = '10px "Fira Code", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#e8e2d2';
    for (const p of labels) {
      const name = p.node.name;
      const half = ctx.measureText(name).width / 2;
      const x = Math.max(half + 4, Math.min(w - half - 4, p.x));
      const y = Math.max(10, Math.min(h - 90, p.y + 12));
      ctx.strokeText(name, x, y);
      ctx.fillStyle = p.node === state.hover ? '#3a5a35' : '#3b3320';
      ctx.fillText(name, x, y);
    }
    ctx.globalAlpha = 1;
  }

  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (!state.drag) state.yaw += state.spin;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (Math.abs(rect.width - w) > 1 || Math.abs(rect.height - h) > 1) resize();
    draw(ts);
  }

  function pick(e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let best = null;
    let bestDist = 14;
    for (const p of positions) {
      if (!nodeVisible(p.node)) continue;
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  window.Sphere = {
    mount,
    setData,
    setTags,
    types: TYPES,
  };
})();
