"use client";
import { useState, useEffect, useRef } from "react";
import * as THREE from "three";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ═══════════════════════════════════════════════
   LOGO  — identical to home
═══════════════════════════════════════════════ */
function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00ffaa" /><stop offset="100%" stopColor="#00ccff" />
        </linearGradient>
        <linearGradient id="lg2" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00ffaa" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#00ccff" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#lg2)" />
      <rect width="32" height="32" rx="9" stroke="url(#lg1)" strokeWidth="1" strokeOpacity="0.3" />
      <path d="M22 10.5C19.8 8.9 17 8 14 8C9.6 8 6 11.6 6 16C6 20.4 9.6 24 14 24C17 24 19.8 23.1 22 21.5"
        stroke="url(#lg1)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <line x1="10" y1="13.5" x2="19" y2="13.5" stroke="url(#lg1)" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.6" />
      <line x1="10" y1="16" x2="21" y2="16" stroke="url(#lg1)" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="10" y1="18.5" x2="19" y2="18.5" stroke="url(#lg1)" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.6" />
      <circle cx="25" cy="9" r="2.5" fill="#00ffaa" opacity="0.9" />
      <circle cx="25" cy="9" r="1.2" fill="#000" opacity="0.6" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════
   CUSTOM CURSOR  — identical to home
═══════════════════════════════════════════════ */
function Cursor() {
  const dot = useRef(null), ring = useRef(null);
  const s = useRef({ mx: -100, my: -100, rx: -100, ry: -100, hover: false, txt: "", clicking: false, raf: null });
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const c = s.current;
    const onMove = (e) => { c.mx = e.clientX; c.my = e.clientY; };
    const onOver = (e) => { const t = e.target.closest("[data-cursor]"); c.hover = !!t; c.txt = t?.dataset.cursor || ""; };
    const onDown = () => { c.clicking = true; };
    const onUp = () => { c.clicking = false; };
    const loop = () => {
      c.rx += (c.mx - c.rx) * 0.12; c.ry += (c.my - c.ry) * 0.12;
      if (dot.current) {
        dot.current.style.left = c.mx + "px"; dot.current.style.top = c.my + "px";
        dot.current.style.width = c.clicking ? "6px" : "8px"; dot.current.style.height = c.clicking ? "6px" : "8px";
        dot.current.style.background = c.hover ? "#00ffaa" : "#fff";
      }
      if (ring.current) {
        ring.current.style.left = c.rx + "px"; ring.current.style.top = c.ry + "px";
        ring.current.style.width = c.hover ? "60px" : "32px"; ring.current.style.height = c.hover ? "60px" : "32px";
        ring.current.style.borderColor = c.hover ? "#00ffaa" : "rgba(255,255,255,.35)";
        ring.current.style.borderRadius = c.hover ? "14px" : "50%";
        ring.current.style.transform = `translate(-50%,-50%) rotate(${c.hover ? "6deg" : "0"}) scale(${c.clicking ? 0.85 : 1})`;
        const label = ring.current.querySelector("span");
        if (label) { label.textContent = c.txt; label.style.opacity = c.hover ? "1" : "0"; }
      }
      c.raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    c.raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(c.raf); window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseover", onOver); window.removeEventListener("mousedown", onDown); window.removeEventListener("mouseup", onUp); };
  }, []);
  return (<>
    <div ref={dot} style={{ width: 8, height: 8, background: "#fff", borderRadius: "50%", position: "fixed", pointerEvents: "none", zIndex: 99999, transform: "translate(-50%,-50%)", mixBlendMode: "difference", willChange: "left, top" }} />
    <div ref={ring} style={{ width: 32, height: 32, border: "1.5px solid rgba(255,255,255,.35)", borderRadius: "50%", position: "fixed", pointerEvents: "none", zIndex: 99998, transform: "translate(-50%,-50%)", transition: "width .4s cubic-bezier(.16,1,.3,1),height .4s cubic-bezier(.16,1,.3,1),border-color .3s,border-radius .3s", display: "flex", alignItems: "center", justifyContent: "center", willChange: "left, top" }}>
      <span style={{ fontSize: 7, color: "#00ffaa", textTransform: "uppercase", letterSpacing: 2, fontWeight: 700, fontFamily: F, opacity: 0, transition: "opacity .3s" }} />
    </div>
  </>);
}

/* ═══════════════════════════════════════════════
   WEBGL LIQUID BG  — identical to home
═══════════════════════════════════════════════ */
function LiquidBG() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const vert = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}`;
    const frag = `precision mediump float;
uniform float uTime;uniform vec2 uRes,uMouse;varying vec2 vUv;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return mod289(((x*34.)+1.)*x);}
float noise(vec3 p){vec3 a=floor(p),d=p-a;d=d*d*(3.-2.*d);vec4 b=a.xxyy+vec4(0,1,0,1);vec4 k1=perm(b.xyxy),k2=perm(k1.xyxy+b.zzww);vec4 c2=k2+a.zzzz;vec4 k3=perm(c2),k4=perm(c2+1.);vec4 o1=fract(k3*(1./41.)),o2=fract(k4*(1./41.));vec4 o3=o2*d.z+o1*(1.-d.z);vec2 o4=o3.yw*d.x+o3.xz*(1.-d.x);return o4.y*d.y+o4.x*(1.-d.y);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.+100.;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 p=uv*2.-1.;p.x*=uRes.x/uRes.y;
float t=uTime*.12;
vec3 q=vec3(p*1.2,t);float f=fbm(q+fbm(q+fbm(q)));
vec3 r=vec3(p*1.8+vec2(f*.4),t*.7);float g=fbm(r+fbm(r));
vec3 c1=vec3(0,1,.67),c2=vec3(0,.8,1),c3=vec3(.49,.36,.99);
vec3 col=mix(c1,c2,f);col=mix(col,c3,g*.7);
vec2 mp=uMouse*2.-1.;mp.x*=uRes.x/uRes.y;
float mg=smoothstep(.8,0.,length(p-mp))*.12;
float i2=f*g*1.6+mg;i2=smoothstep(.05,.65,i2);col*=i2*.28;
col*=1.-length(uv-.5)*1.1;
col+=(noise(vec3(gl_FragCoord.xy*.5,t*10.))-.5)*.025;
gl_FragColor=vec4(col,1.);}`;
    const dpr = Math.min(devicePixelRatio, 1.5);
    const renderer = new THREE.WebGLRenderer({ canvas: c, alpha: false, antialias: false, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(dpr);
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag,
      uniforms: { uTime: { value: 0 }, uRes: { value: new THREE.Vector2(innerWidth, innerHeight) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) } }
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    const clock = new THREE.Clock(); let id, mx = 0.5, my = 0.5, cmx = 0.5, cmy = 0.5;
    const anim = () => { cmx += (mx - cmx) * 0.05; cmy += (my - cmy) * 0.05; mat.uniforms.uTime.value = clock.getElapsedTime(); mat.uniforms.uMouse.value.set(cmx, cmy); renderer.render(scene, camera); id = requestAnimationFrame(anim); };
    const onR = () => { renderer.setSize(innerWidth, innerHeight); mat.uniforms.uRes.value.set(innerWidth, innerHeight); };
    const onM = (e) => { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; };
    addEventListener("resize", onR, { passive: true }); addEventListener("mousemove", onM, { passive: true }); anim();
    return () => { cancelAnimationFrame(id); removeEventListener("resize", onR); removeEventListener("mousemove", onM); renderer.dispose(); };
  }, []);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
      <canvas ref={ref} style={{ display: "block", width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px)", backgroundSize: "70px 70px", maskImage: "linear-gradient(to bottom,transparent 5%,black 25%,black 55%,transparent 90%)", WebkitMaskImage: "linear-gradient(to bottom,transparent 5%,black 25%,black 55%,transparent 90%)", opacity: 0.4, pointerEvents: "none" }} />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   HELPERS  — identical to home
═══════════════════════════════════════════════ */
function MagBtn({ children, style: s = {}, ...p }) {
  const ref = useRef(null), [o, setO] = useState({ x: 0, y: 0 });
  const mv = (e) => { const r = ref.current.getBoundingClientRect(); setO({ x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.2 }); };
  return (
    <button ref={ref} onMouseMove={mv} onMouseLeave={() => setO({ x: 0, y: 0 })}
      style={{ transform: `translate(${o.x}px,${o.y}px)`, transition: o.x ? "transform .15s" : "transform .5s cubic-bezier(.16,1,.3,1)", willChange: "transform", ...s }} {...p}>
      {children}
    </button>
  );
}

function Reveal({ children, delay = 0, style: st = {} }) {
  const ref = useRef(null), [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setV(true), { threshold: 0.1 });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(40px)", transition: `all .8s cubic-bezier(.16,1,.3,1) ${delay}s`, ...st }}>
      {children}
    </div>
  );
}

function Glass({ children, style: s = {}, hover = true, ...p }) {
  const [h, setH] = useState(false);
  return (
    <div onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ background: h && hover ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.02)", border: `1px solid ${h && hover ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.05)"}`, borderRadius: 20, backdropFilter: "blur(12px)", transition: "all .35s ease", ...s }} {...p}>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   LIVE NETWORK CANVAS
   Nodes = contact teams. Packets travel the graph.
   Clicking a node routes the form to that team.
═══════════════════════════════════════════════ */
const NODES = [
  { id: 0, label: "Support",    sub: "24h reply",      x: 0.50, y: 0.14, color: "#00ffaa", icon: "✉️" },
  { id: 1, label: "Sales",      sub: "Enterprise",     x: 0.84, y: 0.40, color: "#00ccff", icon: "💼" },
  { id: 2, label: "DevRel",     sub: "Community",      x: 0.70, y: 0.82, color: "#7c5cfc", icon: "🤝" },
  { id: 3, label: "Billing",    sub: "Invoices",       x: 0.28, y: 0.82, color: "#ffb347", icon: "💳" },
  { id: 4, label: "Infra",      sub: "Incidents",      x: 0.16, y: 0.40, color: "#ff6b9d", icon: "⚡" },
];
const EDGES = [[0,1],[0,4],[1,2],[2,3],[3,4],[1,3],[0,2],[0,3]];

function NetworkCanvas({ activeNode, onNodeClick }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(activeNode);
  const raf = useRef(null);
  useEffect(() => { activeRef.current = activeNode; }, [activeNode]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H, hoveredNode = -1;

    const resize = () => {
      const pr = Math.min(devicePixelRatio, 2);
      W = canvas.offsetWidth; H = canvas.offsetHeight;
      canvas.width = W * pr; canvas.height = H * pr;
      ctx.scale(pr, pr);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    const nodePos = (nd) => ({ x: nd.x * W, y: nd.y * H });

    // spawn packets
    const packets = [];
    const spawn = (from, to) => packets.push({
      from, to, t: Math.random(),
      speed: 0.003 + Math.random() * 0.003,
      col: NODES[from].color,
      size: 2 + Math.random() * 1.5,
      trail: [],
    });
    EDGES.forEach(([a, b]) => { spawn(a, b); spawn(b, a); });

    // hex color → rgba
    const hex2rgba = (hex, a) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${a})`;
    };

    let tick = 0;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // edges
      EDGES.forEach(([a, b]) => {
        const pa = nodePos(NODES[a]), pb = nodePos(NODES[b]);
        const active = activeRef.current === a || activeRef.current === b;
        const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
        grad.addColorStop(0, hex2rgba(NODES[a].color, active ? 0.22 : 0.07));
        grad.addColorStop(1, hex2rgba(NODES[b].color, active ? 0.22 : 0.07));
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = grad; ctx.lineWidth = active ? 1.5 : 0.8; ctx.stroke();
      });

      // packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const pk = packets[i]; pk.t += pk.speed;
        if (pk.t >= 1) { packets.splice(i, 1); spawn(pk.to, pk.from); continue; }
        const pa = nodePos(NODES[pk.from]), pb = nodePos(NODES[pk.to]);
        const x = pa.x + (pb.x - pa.x) * pk.t, y = pa.y + (pb.y - pa.y) * pk.t;
        pk.trail.push({ x, y }); if (pk.trail.length > 16) pk.trail.shift();
        const isActive = activeRef.current === pk.from || activeRef.current === pk.to;
        const alpha = isActive ? 0.9 : 0.35;
        for (let j = 1; j < pk.trail.length; j++) {
          const a = (j / pk.trail.length) * alpha * 0.6;
          ctx.beginPath(); ctx.moveTo(pk.trail[j-1].x, pk.trail[j-1].y); ctx.lineTo(pk.trail[j].x, pk.trail[j].y);
          ctx.strokeStyle = hex2rgba(pk.col, a); ctx.lineWidth = pk.size * (j / pk.trail.length); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(x, y, pk.size, 0, Math.PI * 2);
        ctx.fillStyle = hex2rgba(pk.col, alpha);
        ctx.shadowBlur = isActive ? 10 : 4; ctx.shadowColor = pk.col; ctx.fill(); ctx.shadowBlur = 0;
      }

      // nodes
      NODES.forEach(nd => {
        const p = nodePos(nd);
        const isActive = activeRef.current === nd.id;
        const isHovered = hoveredNode === nd.id;
        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.04 + nd.id * 1.3);

        // outer glow ring
        if (isActive || isHovered) {
          ctx.beginPath(); ctx.arc(p.x, p.y, 28 + pulse * 5, 0, Math.PI * 2);
          ctx.strokeStyle = hex2rgba(nd.color, isActive ? 0.2 : 0.1); ctx.lineWidth = 1; ctx.stroke();
        }

        // bg fill
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, isActive ? 28 : 18);
        grd.addColorStop(0, hex2rgba(nd.color, isActive ? 0.18 : 0.08));
        grd.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(p.x, p.y, isActive ? 28 : 18, 0, Math.PI * 2);
        ctx.fillStyle = grd; ctx.fill();

        // circle
        ctx.beginPath(); ctx.arc(p.x, p.y, isActive ? 16 : 11, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,0,0,.85)"; ctx.fill();
        ctx.strokeStyle = hex2rgba(nd.color, isActive ? 0.9 : 0.45);
        ctx.lineWidth = isActive ? 2 : 1.2; ctx.stroke();

        // center dot
        ctx.beginPath(); ctx.arc(p.x, p.y, isActive ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = nd.color; ctx.shadowBlur = isActive ? 12 : 0; ctx.shadowColor = nd.color;
        ctx.fill(); ctx.shadowBlur = 0;

        // label
        ctx.textAlign = "center";
        ctx.font = `${isActive ? 600 : 500} ${isActive ? 11.5 : 10}px 'IBM Plex Mono',monospace`;
        ctx.fillStyle = isActive ? "#fff" : `rgba(255,255,255,${isHovered ? 0.65 : 0.3})`;
        ctx.fillText(nd.label, p.x, p.y + (isActive ? 32 : 26));
        ctx.font = `400 9px 'IBM Plex Mono',monospace`;
        ctx.fillStyle = isActive ? nd.color : "rgba(255,255,255,.15)";
        ctx.fillText(nd.sub, p.x, p.y + (isActive ? 44 : 37));
      });

      tick++; raf.current = requestAnimationFrame(draw);
    };
    raf.current = requestAnimationFrame(draw);

    const hit = (mx, my) => {
      for (const nd of NODES) {
        const p = nodePos(nd), dx = mx - p.x, dy = my - p.y;
        if (Math.sqrt(dx*dx+dy*dy) < 20) return nd.id;
      }
      return -1;
    };
    const onMove = (e) => { const r = canvas.getBoundingClientRect(); hoveredNode = hit(e.clientX - r.left, e.clientY - r.top); canvas.style.cursor = hoveredNode >= 0 ? "pointer" : "default"; };
    const onClick = (e) => { const r = canvas.getBoundingClientRect(); const h = hit(e.clientX - r.left, e.clientY - r.top); if (h >= 0) onNodeClick(h); };
    canvas.addEventListener("mousemove", onMove, { passive: true });
    canvas.addEventListener("click", onClick);
    return () => { cancelAnimationFrame(raf.current); canvas.removeEventListener("mousemove", onMove); canvas.removeEventListener("click", onClick); ro.disconnect(); };
  }, [onNodeClick]);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

/* ═══════════════════════════════════════════════
   ANIMATED TYPING TERMINAL  — same style as home
═══════════════════════════════════════════════ */
function ContactTerminal({ team }) {
  const lines = [
    { t: `❯ cocodb message --team ${team.toLowerCase()}`, c: "#fff", d: 0 },
    { t: "  connecting to support gateway...", c: "rgba(255,255,255,.35)", d: 600 },
    { t: "  ✓ authenticated", c: "#00ffaa", d: 1100 },
    { t: "  ✓ channel open", c: "#00ffaa", d: 1500 },
    { t: "", c: "", d: 1800 },
    { t: `  routing to: ${team} team`, c: "rgba(255,255,255,.4)", d: 2000 },
    { t: "  expected reply: < 24h", c: "#00ccff", d: 2400 },
    { t: "  ready to receive message ↓", c: "#00ffaa", d: 2900 },
  ];
  const [n, setN] = useState(0);
  const ref = useRef(null), [vis, setVis] = useState(false);

  // reset when team changes
  useEffect(() => { setN(0); setVis(false); setTimeout(() => setVis(true), 80); }, [team]);

  useEffect(() => {
    if (!vis) return;
    const ts = lines.map((l, i) => setTimeout(() => setN(i + 1), l.d));
    return () => ts.forEach(clearTimeout);
  }, [vis, team]);

  return (
    <div ref={ref} data-cursor="copy" style={{ position: "relative" }}>
      {/* spinning border — same as home terminal */}
      <div style={{ position: "absolute", inset: -1, borderRadius: 21, overflow: "hidden", opacity: 0.5 }}>
        <div style={{ position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: "conic-gradient(from 0deg,#00ffaa,#00ccff,#7c5cfc,#ff6b9d,#00ffaa)", animation: "spin 6s linear infinite", willChange: "transform" }} />
      </div>
      <div style={{ position: "relative", background: "rgba(4,4,12,.92)", borderRadius: 20, overflow: "hidden", backdropFilter: "blur(20px)" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,.05)", display: "flex", alignItems: "center", gap: 8 }}>
          {["#ff5f57","#ffbd2e","#28c840"].map(c => <div key={c} style={{ width: 9, height: 9, borderRadius: "50%", background: c, opacity: 0.7 }} />)}
          <span style={{ flex: 1, textAlign: "center", fontSize: 10, color: "rgba(255,255,255,.2)", fontFamily: F }}>cocodb-gateway · {team.toLowerCase()}</span>
        </div>
        <div style={{ padding: "20px 22px", minHeight: 190, overflowX: "auto" }}>
          {lines.slice(0, n).map((l, i) => (
            <div key={`${team}-${i}`} style={{ color: l.c, fontFamily: F, fontSize: 12.5, lineHeight: 1.8, minHeight: l.t ? 22 : 10, animation: "termIn .3s ease", whiteSpace: "nowrap" }}>
              {l.t}
            </div>
          ))}
          {n < lines.length && <span style={{ display: "inline-block", width: 7, height: 16, background: "#00ffaa", animation: "blink 1s step-end infinite" }} />}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   FORM COMPONENTS
═══════════════════════════════════════════════ */
function Field({ label, id, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label htmlFor={id} style={{ display: "block", fontSize: 9, fontWeight: 600, color: "rgba(255,255,255,.3)", fontFamily: F, textTransform: "uppercase", letterSpacing: 2.5, marginBottom: 7 }}>
        {label}
      </label>
      {children}
    </div>
  );
}
function FInput({ id, name, type = "text", placeholder, required, value, onChange }) {
  const [f, setF] = useState(false);
  return (
    <input id={id} name={name} type={type} placeholder={placeholder} required={required} value={value} onChange={onChange}
      onFocus={() => setF(true)} onBlur={() => setF(false)}
      style={{ width: "100%", padding: "11px 16px", borderRadius: 10, outline: "none", background: f ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.022)", border: `1px solid ${f ? "rgba(0,255,170,.35)" : "rgba(255,255,255,.08)"}`, color: "#fff", fontFamily: F, fontSize: 12.5, boxShadow: f ? "0 0 0 3px rgba(0,255,170,.06)" : "none", transition: "all .2s" }}
    />
  );
}
function FTextarea({ id, name, rows = 5, value, onChange }) {
  const [f, setF] = useState(false);
  return (
    <textarea id={id} name={name} rows={rows} value={value} onChange={onChange}
      onFocus={() => setF(true)} onBlur={() => setF(false)}
      style={{ width: "100%", padding: "11px 16px", borderRadius: 10, outline: "none", resize: "vertical", background: f ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.022)", border: `1px solid ${f ? "rgba(0,255,170,.35)" : "rgba(255,255,255,.08)"}`, color: "#fff", fontFamily: F, fontSize: 12.5, boxShadow: f ? "0 0 0 3px rgba(0,255,170,.06)" : "none", transition: "all .2s" }}
    />
  );
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
export default function ContactPage() {
  const [scroll, setScroll] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [activeNode, setActiveNode] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setLoaded(true);
    let ticking = false;
    const fn = () => { if (!ticking) { requestAnimationFrame(() => { setScroll(window.scrollY); ticking = false; }); ticking = true; } };
    addEventListener("scroll", fn, { passive: true });
    return () => removeEventListener("scroll", fn);
  }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const filled = [form.name, form.email, form.subject, form.message].filter(Boolean).length;
  const team = NODES[activeNode];

  const handleSubmit = async (e) => {
    e.preventDefault(); setSending(true);
    await new Promise(r => setTimeout(r, 1400));
    setSending(false); setSent(true);
  };

  return (
    <div style={{ background: "#000", color: "#fff", minHeight: "100vh", cursor: "none", overflowX: "hidden" }}>
      <style>{STYLES}</style>
      <Cursor />
      <LiquidBG />

      {/* ══ NAV — identical to home ══ */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", background: scroll > 60 ? "rgba(0,0,0,.55)" : "transparent", backdropFilter: scroll > 60 ? "blur(24px) saturate(140%)" : "none", borderBottom: scroll > 60 ? "1px solid rgba(255,255,255,.04)" : "none", transition: "all .4s" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }} data-cursor="home">
          <Logo size={28} />
          <span style={{ fontSize: 15, fontWeight: 700, fontFamily: F, letterSpacing: 2 }}>COCODB</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }} className="ct-nav-links">
          {["Features","Pricing","Docs"].map(t => (
            <a key={t} href="#" data-cursor="go" style={{ color: "rgba(255,255,255,.35)", fontSize: 11, textDecoration: "none", letterSpacing: 1.5, fontFamily: F, textTransform: "uppercase", fontWeight: 500, transition: "color .3s" }}
              onMouseEnter={e => e.target.style.color = "#fff"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.35)"}>{t}</a>
          ))}
          <MagBtn data-cursor="start" style={{ background: "#fff", color: "#000", border: "none", borderRadius: 8, padding: "7px 18px", fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: 1 }}>
            GET STARTED
          </MagBtn>
        </div>
      </nav>

      {/* ══ HERO HEADER ══ */}
      <header style={{ position: "relative", zIndex: 1, paddingTop: 130, paddingBottom: 0, textAlign: "center", padding: "130px 24px 0" }}>
        <div style={{ opacity: loaded ? 1 : 0, transition: "opacity 1s .3s" }}>
          {/* badge — same style as home "Now in public beta" */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "5px 16px", borderRadius: 100, border: "1px solid rgba(0,255,170,.15)", background: "rgba(0,255,170,.04)", marginBottom: 36, animation: loaded ? "fadeUp .8s cubic-bezier(.16,1,.3,1) both" : "none" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#00ffaa", boxShadow: "0 0 10px #00ffaa" }} />
            <span style={{ fontSize: 10, letterSpacing: 2, color: "rgba(255,255,255,.45)", fontFamily: F, fontWeight: 500, textTransform: "uppercase" }}>We read every message</span>
          </div>

          <h1 style={{ fontSize: "clamp(36px,7vw,84px)", fontWeight: 400, fontFamily: S, lineHeight: 1.0, letterSpacing: "-.03em", marginBottom: 24, animation: loaded ? "fadeUp .8s cubic-bezier(.16,1,.3,1) .1s both" : "none" }}>
            <span style={{ color: "#fff" }}>Get in touch.</span><br />
            <span style={{ fontStyle: "italic", background: "linear-gradient(135deg,#00ffaa,#00ccff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Route your signal.</span>
          </h1>

          <p style={{ fontSize: "clamp(13px,1.5vw,16px)", color: "rgba(255,255,255,.35)", maxWidth: 480, margin: "0 auto 20px", lineHeight: 1.8, fontFamily: F, animation: loaded ? "fadeUp .8s cubic-bezier(.16,1,.3,1) .2s both" : "none", padding: "0 8px" }}>
            Click a node on the live network below to route your message to the right team. Every signal reaches a human.
          </p>
        </div>
      </header>

      {/* ══ MAIN CONTENT ══ */}
      <main style={{ position: "relative", zIndex: 1, maxWidth: 1060, margin: "0 auto", padding: "48px 20px 140px" }}>

        {/* ── NETWORK + FORM ── */}
        <div className="ct-layout">

          {/* LEFT — canvas + terminal */}
          <div className="ct-col">
            <Reveal>
              {/* Canvas with spinning border — same technique as terminal */}
              <div style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", maxWidth: 440, margin: "0 auto" }}>
                <div style={{ position: "absolute", inset: -1, borderRadius: 25, overflow: "hidden", opacity: .4 }}>
                  <div style={{ position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: `conic-gradient(from 0deg,${team.color},#00ccff,#7c5cfc,${team.color})`, animation: "spin 10s linear infinite", willChange: "transform" }} />
                </div>
                <Glass style={{ position: "relative", borderRadius: 24, overflow: "hidden", padding: 0, height: "100%" }} hover={false}>
                  <NetworkCanvas activeNode={activeNode} onNodeClick={setActiveNode} />
                  <div style={{ position: "absolute", top: 12, left: 14, fontSize: 9, fontFamily: F, color: "rgba(255,255,255,.14)", textTransform: "uppercase", letterSpacing: 2, pointerEvents: "none" }}>live network</div>
                  <div style={{ position: "absolute", bottom: 12, right: 14, fontSize: 9, fontFamily: F, color: "#00ffaa", opacity: .4, textTransform: "uppercase", letterSpacing: 2, pointerEvents: "none", animation: "blink 2.5s step-end infinite" }}>● transmitting</div>
                </Glass>
              </div>
            </Reveal>

            {/* active node info card */}
            <Reveal delay={0.1} style={{ marginTop: 16 }}>
              <Glass data-cursor="route" style={{ padding: "18px 20px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${team.color}12`, border: `1px solid ${team.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{team.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#fff", fontFamily: F }}>{team.label}</span>
                    <span style={{ fontSize: 9, color: team.color, fontFamily: F, background: `${team.color}15`, padding: "2px 8px", borderRadius: 100, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{team.sub}</span>
                  </div>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,.3)", fontFamily: F, lineHeight: 1.6, marginBottom: 6 }}>
                    {{
                      Support: "General questions, bug reports, feature requests.",
                      Sales: "Custom plans, volume pricing, dedicated infrastructure.",
                      DevRel: "Docs, integrations, partnerships, open source.",
                      Billing: "Invoices, plan changes, refunds, payment issues.",
                      Infra: "Uptime incidents, latency issues, region reports.",
                    }[team.label]}
                  </p>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,.15)", fontFamily: F, textTransform: "uppercase", letterSpacing: 2 }}>← tap another node to reroute</div>
                </div>
              </Glass>
            </Reveal>

            {/* terminal — same component style as home */}
            <Reveal delay={0.18} style={{ marginTop: 16 }}>
              <ContactTerminal team={team.label} />
            </Reveal>
          </div>

          {/* RIGHT — form */}
          <div className="ct-col">
            <Reveal delay={0.08}>
              <div style={{ position: "relative" }}>
                {/* spinning border on card */}
                <div style={{ position: "absolute", inset: -1, borderRadius: 25, overflow: "hidden", opacity: .18 }}>
                  <div style={{ position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: `conic-gradient(from 180deg,${team.color},#00ccff,#7c5cfc,${team.color})`, animation: "spin 14s linear infinite", willChange: "transform" }} />
                </div>

                <Glass style={{ position: "relative", borderRadius: 24, padding: "36px 32px" }} hover={false}>
                  {sent ? (
                    /* ── Success ── */
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "48px 20px" }}>
                      <div style={{ position: "relative", width: 64, height: 64, marginBottom: 20 }}>
                        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `1px solid ${team.color}`, animation: "successPing 1.5s ease-out forwards" }} />
                        <div style={{ width: 64, height: 64, borderRadius: "50%", background: `${team.color}0f`, border: `1px solid ${team.color}33`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M5 13l4 4L19 7" stroke={team.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </div>
                      <h3 style={{ fontSize: 24, fontFamily: S, fontWeight: 400, color: "#fff", letterSpacing: "-.02em", marginBottom: 10 }}>Signal transmitted.</h3>
                      <p style={{ fontSize: 12.5, color: "rgba(255,255,255,.28)", fontFamily: F, lineHeight: 1.85, maxWidth: 260 }}>
                        Your message was routed to the <span style={{ color: team.color }}>{team.label}</span> team. We'll reply within 24 hours.
                      </p>
                      <button onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }} data-cursor="again"
                        style={{ marginTop: 28, fontSize: 10, color: "rgba(255,255,255,.2)", fontFamily: F, background: "none", border: "none", cursor: "none", textTransform: "uppercase", letterSpacing: 2, transition: "color .2s" }}
                        onMouseEnter={e => e.target.style.color = team.color} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.2)"}>
                        Send another →
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* form header */}
                      <div style={{ marginBottom: 24 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5, flexWrap: "wrap", gap: 8 }}>
                          <h3 style={{ fontSize: 22, fontFamily: S, fontWeight: 400, color: "#fff", letterSpacing: "-.02em" }}>Send a message</h3>
                          <span style={{ fontSize: 9, color: team.color, fontFamily: F, background: `${team.color}12`, padding: "3px 10px", borderRadius: 100, textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>→ {team.label}</span>
                        </div>
                        <p style={{ fontSize: 11.5, color: "rgba(255,255,255,.2)", fontFamily: F }}>Routing to {team.label} · {team.sub}</p>
                      </div>

                      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
                        <div className="ct-row2">
                          <Field label="Name" id="name"><FInput id="name" name="name" placeholder="Full name" required value={form.name} onChange={set("name")} /></Field>
                          <Field label="Email" id="email"><FInput id="email" name="email" type="email" placeholder="you@domain.com" required value={form.email} onChange={set("email")} /></Field>
                        </div>
                        <Field label="Subject" id="subject"><FInput id="subject" name="subject" placeholder="What's this about?" required value={form.subject} onChange={set("subject")} /></Field>
                        <Field label="Message" id="message"><FTextarea id="message" name="message" rows={6} value={form.message} onChange={set("message")} /></Field>

                        {/* completion bar — thin accent line like pricing dividers on home */}
                        <div style={{ marginBottom: 20, height: 2, background: "rgba(255,255,255,.05)", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", borderRadius: 2, background: `linear-gradient(90deg,${team.color},#00ccff)`, width: `${filled * 25}%`, transition: "width .5s cubic-bezier(.16,1,.3,1)", boxShadow: `0 0 10px ${team.color}55` }} />
                        </div>

                        {/* MagBtn — same as home CTAs */}
                        <MagBtn type="submit" disabled={sending} data-cursor="send"
                          style={{ width: "100%", padding: "14px 0", borderRadius: 10, border: "none", background: sending ? "rgba(255,255,255,.06)" : `linear-gradient(135deg,${team.color},#00ccff)`, color: sending ? "rgba(255,255,255,.2)" : "#000", fontFamily: F, fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", cursor: sending ? "not-allowed" : "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .3s", boxShadow: sending ? "none" : `0 0 40px ${team.color}20,0 0 80px rgba(0,204,255,.06)` }}>
                          {sending ? <><span className="ct-spinner" /> Transmitting…</> : "Transmit message →"}
                        </MagBtn>

                        <p style={{ textAlign: "center", marginTop: 16, fontSize: 10, color: "rgba(255,255,255,.1)", fontFamily: F }}>
                          Prefer email?{" "}
                          <a href="mailto:hello@cocodb.io" data-cursor="mail" style={{ color: `${team.color}50`, textDecoration: "none", transition: "color .2s" }}
                            onMouseEnter={e => e.target.style.color = team.color} onMouseLeave={e => e.target.style.color = `${team.color}50`}>
                            hello@cocodb.io →
                          </a>
                        </p>
                      </form>
                    </>
                  )}
                </Glass>
              </div>
            </Reveal>

            {/* stat pills — same language as hero floating cards */}
            <div className="ct-pills">
              {[
                { label: "Avg. response time", value: "< 4h",  color: "#00ffaa" },
                { label: "Issues resolved",    value: "99.1%", color: "#00ccff" },
                { label: "Team size",          value: "24/7",  color: "#7c5cfc" },
              ].map((s, i) => (
                <Reveal key={i} delay={0.2 + i * 0.08}>
                  <Glass style={{ padding: "14px 18px", textAlign: "center" }}>
                    <div style={{ fontSize: 9, color: "rgba(255,255,255,.2)", fontFamily: F, textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontSize: 22, fontWeight: 400, fontFamily: S, color: s.color }}>{s.value}</div>
                  </Glass>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

      </main>

      {/* ══ FOOTER — identical to home ══ */}
      <footer style={{ position: "relative", zIndex: 1, borderTop: "1px solid rgba(255,255,255,.04)", padding: "40px 20px 28px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 40, marginBottom: 40 }}>
          <div style={{ maxWidth: 240 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <Logo size={22} />
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: F, letterSpacing: 2 }}>COCODB</span>
            </div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,.18)", fontFamily: F, lineHeight: 1.7 }}>Serverless Postgres hosting for engineers who ship fast.</p>
          </div>
          <div className="ct-footer-cols" style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
            {[{ t: "Product", i: ["Features","Pricing","Docs","Status","Changelog"] }, { t: "Company", i: ["About","Blog","Careers","Contact"] }, { t: "Legal", i: ["Privacy","Terms","SLA"] }].map(col => (
              <div key={col.t}>
                <div style={{ fontSize: 9, letterSpacing: 3, color: "rgba(255,255,255,.18)", fontFamily: F, fontWeight: 600, textTransform: "uppercase", marginBottom: 16 }}>{col.t}</div>
                {col.i.map(item => <a key={item} href="#" data-cursor="go" style={{ display: "block", fontSize: 12, fontFamily: F, color: "rgba(255,255,255,.13)", textDecoration: "none", padding: "4px 0", transition: "color .3s" }} onMouseEnter={e => e.target.style.color = "#fff"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.13)"}>{item}</a>)}
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,.04)", paddingTop: 20, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, fontSize: 10, color: "rgba(255,255,255,.1)", fontFamily: F }}>
          <span>© 2025 CocoDB. All rights reserved.</span>
          <span>Built by <span style={{ color: "#00ffaa" }}>Patrick</span></span>
        </div>
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   STYLES — same keyframes as home, plus layout
═══════════════════════════════════════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{cursor:none!important}
  @media(pointer:coarse){body,*,a,button{cursor:auto!important}}
  a,button{cursor:none!important}

  @keyframes blink   {0%,50%{opacity:1}51%,100%{opacity:0}}
  @keyframes termIn  {from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin    {to{transform:rotate(360deg)}}
  @keyframes fadeUp  {from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
  @keyframes successPing{0%{transform:scale(1);opacity:.6}100%{transform:scale(2.4);opacity:0}}

  /* layout */
  .ct-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    align-items: start;
  }
  .ct-col { disgit config pull.rebase false play: flex; flex-direction: column; gap: 0; }
  .ct-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .ct-pills { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 16px; }

  /* nav */
  .ct-nav-links { display: flex; align-items: center; gap: 28px; }

  /* spinner */
  .ct-spinner {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(0,0,0,.2);
    border-top-color: #000;
    border-radius: 50%;
    animation: ctSpin .6s linear infinite;
    flex-shrink: 0;
  }
  @keyframes ctSpin { to { transform: rotate(360deg); } }

  /* inputs */
  input::placeholder, textarea::placeholder { color:rgba(255,255,255,.15); font-family:'IBM Plex Mono',monospace; font-size:12.5px; }
  textarea { font-family:'IBM Plex Mono',monospace; }
  input:-webkit-autofill, input:-webkit-autofill:focus { -webkit-box-shadow:0 0 0 1000px rgb(8,8,14) inset!important; -webkit-text-fill-color:#fff!important; }

  ::selection{background:#00ffaa30;color:#fff}
  ::-webkit-scrollbar{width:4px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.08);border-radius:4px}

  /* responsive */
  @media(max-width:860px){
    .ct-layout { grid-template-columns: 1fr !important; }
    .ct-pills { grid-template-columns: 1fr 1fr 1fr !important; }
  }
  @media(max-width:600px){
    .ct-nav-links { display: none !important; }
    .ct-row2 { grid-template-columns: 1fr !important; }
    .ct-pills { grid-template-columns: 1fr 1fr !important; }
    .ct-footer-cols { display: none !important; }
  }
`;