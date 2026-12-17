/* Pixel homelab. Draws a small server closet in pixel art (a 120x120 grid of rects) and lights
   the machine that matches the feature row nearest the middle of the screen. Hovering a row lights it
   too. Past the last row everything is lit at once. */
(() => {
  const svg = document.getElementById("closet");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.append(n);
    return n;
  };
  const g = (cls, parent = svg) => el("g", cls ? { class: cls } : {}, parent);
  const R = (p, x, y, w, h, c, cls) => el("rect", cls ? { x, y, width: w, height: h, fill: c, class: cls } : { x, y, width: w, height: h, fill: c }, p);
  // a pixel line, one square per step (for cables)
  const line = (p, pts, c, t = 1) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      R(p, Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) || t, Math.abs(y2 - y1) || t, c);
    }
  };

  const C = {
    wall: "#121318", dot: "#1a1c23", floor: "#0c0d10", edge: "#22242c",
    frame: "#2c2f39", frameHi: "#3a3e4a", inner: "#08090b",
    body: "#353944", bodyHi: "#454a57", face: "#2a2d36", vent: "#1f2229",
    o: "#f26b2e", oDim: "#8a3d1a", g: "#32d74b", y: "#ffd60a", r: "#ff453a",
    pcb: "#1d6a3c", pcbHi: "#27894e", chip: "#16181d", tape: "#e9dcae", tapeSh: "#b9ab7c",
    cable: "#050507", cat: "#f2894a", catSh: "#c85a22", catHi: "#ffb27f", wood: "#3a2a20", woodHi: "#4c3829",
  };

  /* ---- static room ---- */
  const room = g("");
  R(room, 0, 0, 120, 120, C.wall);
  for (let y = 6; y < 104; y += 6) for (let x = (y / 6) % 2 ? 6 : 3; x < 120; x += 6) R(room, x, y, 1, 1, C.dot); // pegboard
  R(room, 0, 104, 120, 16, C.floor);
  R(room, 0, 104, 120, 1, C.edge);
  // wall shelf for the modem
  R(room, 6, 47, 26, 2, C.woodHi); R(room, 6, 49, 26, 1, C.wood);
  R(room, 9, 49, 1, 4, C.wood); R(room, 28, 49, 1, 4, C.wood);
  // little desk, bottom left
  R(room, 4, 88, 30, 3, C.woodHi); R(room, 4, 91, 30, 1, C.wood);
  R(room, 6, 92, 2, 12, C.wood); R(room, 30, 92, 2, 12, C.wood);
  // mug
  R(room, 25, 83, 5, 5, "#d8d8de"); R(room, 30, 84, 2, 3, "#d8d8de"); R(room, 31, 85, 1, 1, C.wall); R(room, 26, 83, 3, 1, "#6b4a32");
  // plant, bottom right
  R(room, 100, 96, 10, 8, C.oDim); R(room, 99, 96, 12, 2, C.o);
  [[104, 84, 2, 12], [101, 87, 3, 2], [99, 85, 2, 3], [106, 86, 3, 2], [108, 83, 2, 4], [103, 81, 2, 4]].forEach(([x, y, w, h]) => R(room, x, y, w, h, "#2f7a45"));

  /* ---- rack frame ---- */
  const rack = g("");
  R(rack, 40, 30, 42, 75, C.frame);
  R(rack, 40, 30, 42, 1, C.frameHi);
  R(rack, 43, 33, 36, 69, C.inner);
  for (let y = 34; y < 101; y += 3) { R(rack, 44, y, 1, 1, C.frameHi); R(rack, 77, y, 1, 1, C.frameHi); } // rail holes
  R(rack, 41, 105, 3, 2, C.frameHi); R(rack, 78, 105, 3, 2, C.frameHi); // feet

  /* ---- machines (each a group that lights up) ---- */
  const M = {};
  const tags = g("tags");

  // network: modem on the shelf, router/switch in the rack, cable between
  M.network = g("m");
  R(M.network, 10, 38, 16, 9, C.body); R(M.network, 10, 38, 16, 1, C.bodyHi);
  R(M.network, 12, 35, 1, 3, C.bodyHi); R(M.network, 23, 35, 1, 3, C.bodyHi); // antennas
  [13, 16, 19, 22].forEach((x, i) => R(M.network, x, 43, 2, 1, i === 3 ? C.o : C.g, "led"));
  R(M.network, 46, 35, 30, 6, C.body); R(M.network, 46, 35, 30, 1, C.bodyHi);
  for (let i = 0; i < 8; i++) { R(M.network, 48 + i * 3, 38, 2, 2, C.inner); R(M.network, 48 + i * 3, 37, 2, 1, i % 3 === 2 ? C.o : C.g, "led"); }
  line(M.network, [[26, 44], [34, 44], [34, 38], [46, 38]], C.o);

  // hosts: mini PC in the rack + the Pi taped to the wall (that's edge-pi from the preview)
  M.hosts = g("m");
  R(M.hosts, 46, 43, 30, 9, C.body); R(M.hosts, 46, 43, 30, 1, C.bodyHi);
  for (let x = 49; x < 66; x += 2) R(M.hosts, x, 45, 1, 5, C.vent);
  R(M.hosts, 70, 46, 2, 2, C.g, "led"); R(M.hosts, 73, 46, 1, 2, C.o, "led");
  // edge-pi taped to the wall, its disk LED yellow
  R(M.hosts, 92, 40, 16, 10, C.pcb); R(M.hosts, 92, 40, 16, 1, C.pcbHi);
  R(M.hosts, 95, 43, 5, 4, C.chip); R(M.hosts, 102, 42, 4, 2, "#9aa0ad"); R(M.hosts, 102, 46, 4, 2, "#9aa0ad");
  R(M.hosts, 93, 48, 1, 1, C.g, "led"); R(M.hosts, 95, 48, 1, 1, C.y, "led");
  R(M.hosts, 89, 38, 6, 2, C.tape); R(M.hosts, 90, 40, 4, 1, C.tapeSh);
  R(M.hosts, 105, 48, 6, 2, C.tape); R(M.hosts, 106, 50, 4, 1, C.tapeSh);
  line(M.hosts, [[100, 50], [100, 62], [82, 62]], C.cable); // power cable into the rack

  // docker: NAS with four drive bays, a container on each
  M.docker = g("m");
  R(M.docker, 46, 55, 30, 16, C.body); R(M.docker, 46, 55, 30, 1, C.bodyHi);
  for (let i = 0; i < 4; i++) {
    const x = 48 + i * 7;
    R(M.docker, x, 57, 5, 12, C.face); R(M.docker, x, 57, 5, 1, C.bodyHi);
    R(M.docker, x + 1, 59, 3, 3, i === 2 ? C.o : "#4b7fd1"); // a tiny container box per bay
    R(M.docker, x + 2, 67, 1, 1, i === 2 ? C.o : C.g, "led");
  }

  // k8s: three Raspberry Pis in a cluster case
  M.k8s = g("m");
  R(M.k8s, 46, 74, 30, 18, "#1b1d23"); R(M.k8s, 46, 74, 30, 1, C.frameHi);
  for (let i = 0; i < 3; i++) {
    const y = 76 + i * 5;
    R(M.k8s, 48, y, 26, 4, C.pcb); R(M.k8s, 48, y, 26, 1, C.pcbHi);
    R(M.k8s, 52, y + 1, 4, 2, C.chip); R(M.k8s, 60, y + 1, 3, 2, C.chip);
    R(M.k8s, 70, y + 1, 1, 1, C.g, "led"); R(M.k8s, 72, y + 1, 1, 1, i === 1 ? C.o : C.g, "led");
  }
  // UPS at the bottom, lit with the cluster
  R(M.k8s, 46, 94, 30, 7, C.body); R(M.k8s, 46, 94, 30, 1, C.bodyHi);
  R(M.k8s, 49, 96, 8, 3, "#0f2416"); R(M.k8s, 50, 97, 5, 1, C.g, "led");

  // alerts: phone on the desk with a notification
  M.alerts = g("m");
  R(M.alerts, 12, 76, 9, 12, "#4a4f5c"); R(M.alerts, 13, 77, 7, 10, "#16181d");
  R(M.alerts, 14, 79, 5, 2, C.o, "ping"); R(M.alerts, 14, 82, 4, 1, "#5a5f6b", "ping");
  R(M.alerts, 15, 86, 3, 1, "#5a5f6b");
  R(M.alerts, 22, 74, 1, 2, C.o, "led"); R(M.alerts, 23, 72, 1, 2, C.o, "led"); R(M.alerts, 10, 74, 1, 2, C.o, "led"); R(M.alerts, 9, 72, 1, 2, C.o, "led");

  /* ---- the cat, asleep on top of the rack (never dims) ---- */
  const cat = g("");
  // loaf body, rounded with stepped corners
  R(cat, 55, 25, 14, 5, C.cat); R(cat, 56, 24, 12, 1, C.cat); R(cat, 58, 23, 8, 1, C.cat);
  R(cat, 58, 25, 1, 3, C.catSh); R(cat, 61, 24, 1, 4, C.catSh); R(cat, 64, 24, 1, 4, C.catSh); R(cat, 67, 25, 1, 3, C.catSh); // stripes
  R(cat, 56, 29, 3, 1, C.catHi); // paw tucked in front
  // head, resting on the paws, facing left
  R(cat, 48, 25, 8, 5, C.cat); R(cat, 49, 24, 6, 1, C.cat);
  R(cat, 48, 22, 2, 2, C.cat); R(cat, 49, 23, 1, 1, C.cat); R(cat, 54, 22, 2, 2, C.cat); R(cat, 54, 23, 1, 1, C.cat); // ears
  R(cat, 49, 23, 1, 1, "#f5b3a0"); R(cat, 55, 23, 1, 1, "#f5b3a0"); // inner ears
  R(cat, 49, 27, 2, 1, C.catSh); R(cat, 53, 27, 2, 1, C.catSh); // closed eyes
  R(cat, 51, 28, 2, 1, "#f5b3a0"); // nose
  R(cat, 48, 29, 8, 1, C.catHi); // muzzle
  const tailAt = el("g", { transform: "translate(68 27)" }, cat);
  const tg = el("g", { class: "tail" }, tailAt);
  R(tg, 0, 0, 3, 2, C.cat); R(tg, 2, 1, 2, 6, C.cat); R(tg, 2, 5, 2, 2, C.catSh); R(tg, 1, 7, 2, 2, C.catSh);
  const zz = el("g", { class: "zzs" }, cat);
  [[45, 20], [41, 16]].forEach(([x, y], i) => {
    const t = el("text", { x, y, class: "zz", fill: C.catHi, "font-size": i ? 4 : 3, "font-family": "JetBrains Mono, monospace" }, zz);
    t.textContent = "z";
  });

  /* ---- labels: one small tag per machine, shown while it's lit ---- */
  const TAGS = {
    network: [[4, 28, "you → router → ISP  OK"]],
    hosts: [[86, 34, "edge-pi · disk 91%"], [83, 56, "← node-a ok"]],
    docker: [[84, 63, "7 containers · 1 restarting"]],
    k8s: [[84, 82, "k3s · 3 nodes · 14 pods"]],
    alerts: [[3, 69, "1 ping today. calm."]],
  };
  const tagEls = {};
  for (const k in TAGS) {
    tagEls[k] = TAGS[k].map(([x, y, text]) => {
      const t = el("g", { class: "tag" }, tags);
      const w = text.length * 1.63 + 4;
      const bx = Math.min(x, 118 - w);
      R(t, bx, y - 3.5, w, 5, "rgba(11,12,15,.92)");
      R(t, bx, y - 3.5, 1, 5, k === "alerts" ? C.o : C.g);
      const tx = el("text", { x: bx + 2.5, y: y - 0.1 }, t);
      tx.textContent = text;
      return t;
    });
  }
  svg.append(tags); // tags above everything

  /* ---- scroll + hover wiring ---- */
  const wrap = svg.parentElement;
  const rowsBox = document.querySelector("#what .rows");
  const rows = [...document.querySelectorAll("#what .row[data-m]")];
  let current = null, hovered = null;
  function show(k) {
    for (const key in M) {
      M[key].classList.toggle("on", key === k);
      tagEls[key].forEach((t) => t.classList.toggle("on", key === k));
    }
    wrap.classList.toggle("all", k === "all");
    rows.forEach((r) => r.classList.toggle("lit", r.dataset.m === k));
    rowsBox.classList.toggle("has-on", !!k && k !== "all");
  }
  function pick() {
    if (hovered) return show(hovered);
    const mid = innerHeight * 0.55;
    const last = rows[rows.length - 1].getBoundingClientRect();
    if (last.bottom < mid - 40) { current = "all"; return show("all"); }
    let best = null, bd = Infinity;
    for (const r of rows) {
      const b = r.getBoundingClientRect();
      const d = Math.abs((b.top + b.bottom) / 2 - mid);
      if (d < bd) { bd = d; best = r; }
    }
    const first = rows[0].getBoundingClientRect();
    current = first.top > mid + 60 ? null : best.dataset.m;
    show(current);
  }
  rows.forEach((r) => {
    r.addEventListener("mouseenter", () => { hovered = r.dataset.m; pick(); });
    r.addEventListener("mouseleave", () => { hovered = null; pick(); });
  });
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; pick(); });
  }, { passive: true });
  addEventListener("resize", pick);
  pick();
})();
