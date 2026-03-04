"use client";
import { useState, useEffect, useRef } from "react";
import * as THREE from "three";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ═══════════════ SVG LOGO ═══════════════ */
function Logo({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="lg1"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00ffaa" />
          <stop offset="100%" stopColor="#00ccff" />
        </linearGradient>
        <linearGradient
          id="lg2"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00ffaa" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#00ccff" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {/* Rounded square bg */}
      <rect width="32" height="32" rx="9" fill="url(#lg2)" />
      <rect
        width="32"
        height="32"
        rx="9"
        stroke="url(#lg1)"
        strokeWidth="1"
        strokeOpacity="0.3"
      />
      {/* Stylised C + database stack */}
      {/* Outer C arc */}
      <path
        d="M22 10.5C19.8 8.9 17 8 14 8C9.6 8 6 11.6 6 16C6 20.4 9.6 24 14 24C17 24 19.8 23.1 22 21.5"
        stroke="url(#lg1)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Inner horizontal lines suggesting DB layers */}
      <line
        x1="10"
        y1="13.5"
        x2="19"
        y2="13.5"
        stroke="url(#lg1)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <line
        x1="10"
        y1="16"
        x2="21"
        y2="16"
        stroke="url(#lg1)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="10"
        y1="18.5"
        x2="19"
        y2="18.5"
        stroke="url(#lg1)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      {/* Top-right dot accent */}
      <circle cx="25" cy="9" r="2.5" fill="#00ffaa" opacity="0.9" />
      <circle cx="25" cy="9" r="1.2" fill="#000" opacity="0.6" />
    </svg>
  );
}

/* ═══════════════ CUSTOM CURSOR (desktop only) ═══════════════ */
function Cursor() {
  const dot = useRef(null),
    ring = useRef(null);
  const s = useRef({
    mx: -100,
    my: -100,
    rx: -100,
    ry: -100,
    hover: false,
    txt: "",
    clicking: false,
    raf: null,
  });

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return; // skip on touch
    const c = s.current;
    const onMove = (e) => {
      c.mx = e.clientX;
      c.my = e.clientY;
    };
    const onOver = (e) => {
      const t = e.target.closest("[data-cursor]");
      c.hover = !!t;
      c.txt = t?.dataset.cursor || "";
    };
    const onDown = () => {
      c.clicking = true;
    };
    const onUp = () => {
      c.clicking = false;
    };

    const loop = () => {
      c.rx += (c.mx - c.rx) * 0.12;
      c.ry += (c.my - c.ry) * 0.12;
      if (dot.current) {
        dot.current.style.left = c.mx + "px";
        dot.current.style.top = c.my + "px";
        dot.current.style.width = c.clicking ? "6px" : "8px";
        dot.current.style.height = c.clicking ? "6px" : "8px";
        dot.current.style.background = c.hover ? "#00ffaa" : "#fff";
      }
      if (ring.current) {
        ring.current.style.left = c.rx + "px";
        ring.current.style.top = c.ry + "px";
        ring.current.style.width = c.hover ? "60px" : "32px";
        ring.current.style.height = c.hover ? "60px" : "32px";
        ring.current.style.borderColor = c.hover
          ? "#00ffaa"
          : "rgba(255,255,255,.35)";
        ring.current.style.borderRadius = c.hover ? "14px" : "50%";
        ring.current.style.transform = `translate(-50%,-50%) rotate(${c.hover ? "6deg" : "0"}) scale(${c.clicking ? 0.85 : 1})`;
        const label = ring.current.querySelector("span");
        if (label) {
          label.textContent = c.txt;
          label.style.opacity = c.hover ? "1" : "0";
        }
      }
      c.raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    c.raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(c.raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <>
      <div
        ref={dot}
        style={{
          width: 8,
          height: 8,
          background: "#fff",
          borderRadius: "50%",
          position: "fixed",
          pointerEvents: "none",
          zIndex: 99999,
          transform: "translate(-50%,-50%)",
          mixBlendMode: "difference",
          willChange: "left, top",
        }}
      />
      <div
        ref={ring}
        style={{
          width: 32,
          height: 32,
          border: "1.5px solid rgba(255,255,255,.35)",
          borderRadius: "50%",
          position: "fixed",
          pointerEvents: "none",
          zIndex: 99998,
          transform: "translate(-50%,-50%)",
          transition:
            "width .4s cubic-bezier(.16,1,.3,1),height .4s cubic-bezier(.16,1,.3,1),border-color .3s,border-radius .3s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          willChange: "left, top",
        }}
      >
        <span
          style={{
            fontSize: 7,
            color: "#00ffaa",
            textTransform: "uppercase",
            letterSpacing: 2,
            fontWeight: 700,
            fontFamily: F,
            opacity: 0,
            transition: "opacity .3s",
          }}
        />
      </div>
    </>
  );
}

/* ═══════════════ WEBGL LIQUID BG ═══════════════ */
function LiquidBG({ scroll }) {
  const ref = useRef(null),
    scrollRef = useRef(0);
  useEffect(() => {
    scrollRef.current = scroll;
  }, [scroll]);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const vert = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}`;
    const frag = `precision mediump float;
uniform float uTime,uScroll;uniform vec2 uRes,uMouse;varying vec2 vUv;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return mod289(((x*34.)+1.)*x);}
float noise(vec3 p){vec3 a=floor(p),d=p-a;d=d*d*(3.-2.*d);vec4 b=a.xxyy+vec4(0,1,0,1);vec4 k1=perm(b.xyxy),k2=perm(k1.xyxy+b.zzww);vec4 c2=k2+a.zzzz;vec4 k3=perm(c2),k4=perm(c2+1.);vec4 o1=fract(k3*(1./41.)),o2=fract(k4*(1./41.));vec4 o3=o2*d.z+o1*(1.-d.z);vec2 o4=o3.yw*d.x+o3.xz*(1.-d.x);return o4.y*d.y+o4.x*(1.-d.y);}
float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.+100.;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 p=uv*2.-1.;p.x*=uRes.x/uRes.y;
float t=uTime*.12,sc=uScroll*.0003;
vec3 q=vec3(p*1.2,t);float f=fbm(q+fbm(q+fbm(q)));
vec3 r=vec3(p*1.8+vec2(f*.4),t*.7+sc);float g=fbm(r+fbm(r));
vec3 c1=vec3(0,1,.67),c2=vec3(0,.8,1),c3=vec3(.49,.36,.99);
vec3 col=mix(c1,c2,f);col=mix(col,c3,g*.7);
vec2 mp=uMouse*2.-1.;mp.x*=uRes.x/uRes.y;
float mg=smoothstep(.8,0.,length(p-mp))*.12;
float i2=f*g*1.6+mg;i2=smoothstep(.05,.65,i2);col*=i2*.28;
col*=1.-length(uv-.5)*1.1;
col+=(noise(vec3(gl_FragCoord.xy*.5,t*10.))-.5)*.025;
gl_FragColor=vec4(col,1.);}`;

    const dpr = Math.min(devicePixelRatio, 1.5);
    const renderer = new THREE.WebGLRenderer({
      canvas: c,
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(dpr);
    const scene = new THREE.Scene(),
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uRes: { value: new THREE.Vector2(innerWidth, innerHeight) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    const clock = new THREE.Clock();
    let id,
      mx = 0.5,
      my = 0.5,
      cmx = 0.5,
      cmy = 0.5;
    const anim = () => {
      cmx += (mx - cmx) * 0.05;
      cmy += (my - cmy) * 0.05;
      mat.uniforms.uTime.value = clock.getElapsedTime();
      mat.uniforms.uScroll.value = scrollRef.current;
      mat.uniforms.uMouse.value.set(cmx, cmy);
      renderer.render(scene, camera);
      id = requestAnimationFrame(anim);
    };
    const onR = () => {
      renderer.setSize(innerWidth, innerHeight);
      mat.uniforms.uRes.value.set(innerWidth, innerHeight);
    };
    const onM = (e) => {
      mx = e.clientX / innerWidth;
      my = 1 - e.clientY / innerHeight;
    };
    addEventListener("resize", onR, { passive: true });
    addEventListener("mousemove", onM, { passive: true });
    anim();
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("resize", onR);
      removeEventListener("mousemove", onM);
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
      <canvas
        ref={ref}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px)",
          backgroundSize: "70px 70px",
          maskImage:
            "linear-gradient(to bottom,transparent 5%,black 25%,black 55%,transparent 90%)",
          WebkitMaskImage:
            "linear-gradient(to bottom,transparent 5%,black 25%,black 55%,transparent 90%)",
          opacity: 0.4,
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

/* ═══════════════ HELPERS ═══════════════ */
function MagBtn({ children, style: s = {}, ...p }) {
  const ref = useRef(null),
    [o, setO] = useState({ x: 0, y: 0 });
  const mv = (e) => {
    const r = ref.current.getBoundingClientRect();
    setO({
      x: (e.clientX - r.left - r.width / 2) * 0.2,
      y: (e.clientY - r.top - r.height / 2) * 0.2,
    });
  };
  return (
    <button
      ref={ref}
      onMouseMove={mv}
      onMouseLeave={() => setO({ x: 0, y: 0 })}
      style={{
        transform: `translate(${o.x}px,${o.y}px)`,
        transition: o.x
          ? "transform .15s"
          : "transform .5s cubic-bezier(.16,1,.3,1)",
        willChange: "transform",
        ...s,
      }}
      {...p}
    >
      {children}
    </button>
  );
}

function Reveal({ children, delay = 0, style: st = {} }) {
  const ref = useRef(null),
    [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setV(true),
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        opacity: v ? 1 : 0,
        transform: v ? "translateY(0)" : "translateY(40px)",
        transition: `all .8s cubic-bezier(.16,1,.3,1) ${delay}s`,
        ...st,
      }}
    >
      {children}
    </div>
  );
}

function Glass({ children, style: s = {}, hover = true, ...p }) {
  const [h, setH] = useState(false);
  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background:
          h && hover ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.02)",
        border: `1px solid ${h && hover ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.05)"}`,
        borderRadius: 20,
        backdropFilter: "blur(12px)",
        transition: "all .35s ease",
        ...s,
      }}
      {...p}
    >
      {children}
    </div>
  );
}

/* ═══════════════ PRODUCT MOCKUP ═══════════════ */
function HeroMockup() {
  const [v, setV] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    setTimeout(() => setV(true), 600);
    setIsMobile(window.innerWidth < 640);
    const onR = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onR);
    return () => window.removeEventListener("resize", onR);
  }, []);

  if (isMobile) {
    // Mobile: stacked single card, no absolute floats
    return (
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          margin: "40px auto 0",
          opacity: v ? 1 : 0,
          transform: v ? "translateY(0)" : "translateY(30px)",
          transition: "all 1s cubic-bezier(.16,1,.3,1) .2s",
        }}
      >
        <Glass style={{ padding: 0, overflow: "hidden" }} hover={false}>
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid rgba(255,255,255,.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 6 }}>
              {["#ff5f57", "#ffbd2e", "#28c840"].map((c) => (
                <div
                  key={c}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: c,
                    opacity: 0.7,
                  }}
                />
              ))}
            </div>
            <span
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,.2)",
                fontFamily: F,
              }}
            >
              cocodb dashboard
            </span>
            <div />
          </div>
          <div style={{ padding: "16px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#fff",
                  fontFamily: F,
                }}
              >
                my-saas-prod
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: "#00ffaa",
                  fontFamily: F,
                  background: "rgba(0,255,170,.1)",
                  padding: "3px 10px",
                  borderRadius: 100,
                  fontWeight: 600,
                }}
              >
                ● Healthy
              </span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
                marginBottom: 12,
              }}
            >
              {[
                { l: "Queries/s", v: "2,847", c: "#00ffaa" },
                { l: "Latency", v: "1.2ms", c: "#00ccff" },
                { l: "Storage", v: "4.2 GB", c: "#7c5cfc" },
                { l: "Cost", v: "$0.04", c: "#ffb347" },
              ].map((s, i) => (
                <div
                  key={i}
                  style={{
                    background: "rgba(255,255,255,.02)",
                    borderRadius: 10,
                    padding: "10px 12px",
                    border: "1px solid rgba(255,255,255,.04)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 9,
                      color: "rgba(255,255,255,.3)",
                      fontFamily: F,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      marginBottom: 4,
                    }}
                  >
                    {s.l}
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: s.c,
                      fontFamily: F,
                    }}
                  >
                    {s.v}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                height: 50,
                background: "rgba(255,255,255,.015)",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,.04)",
                overflow: "hidden",
              }}
            >
              <svg
                width="100%"
                height="50"
                viewBox="0 0 440 60"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00ffaa" stopOpacity=".3" />
                    <stop offset="100%" stopColor="#00ffaa" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,45 C40,42 80,35 120,30 C160,25 200,38 240,28 C280,18 320,22 360,15 C400,10 430,8 440,5 L440,60 L0,60Z"
                  fill="url(#cg)"
                />
                <path
                  d="M0,45 C40,42 80,35 120,30 C160,25 200,38 240,28 C280,18 320,22 360,15 C400,10 430,8 440,5"
                  fill="none"
                  stroke="#00ffaa"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </Glass>
        {/* Inline pill stats instead of floating cards */}
        <div
          style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}
        >
          <Glass
            hover={false}
            style={{
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 12,
              flex: 1,
              minWidth: 140,
            }}
          >
            <span style={{ fontSize: 14 }}>🚀</span>
            <div>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#fff",
                  fontFamily: F,
                }}
              >
                Deployed
              </div>
              <div style={{ fontSize: 9, color: "#00ffaa", fontFamily: F }}>
                us-east-1
              </div>
            </div>
          </Glass>
          <Glass
            hover={false}
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              flex: 1,
              minWidth: 120,
            }}
          >
            <div
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,.3)",
                fontFamily: F,
                marginBottom: 2,
              }}
            >
              Monthly savings
            </div>
            <div style={{ fontSize: 20, color: "#00ffaa", fontFamily: S }}>
              $133
            </div>
          </Glass>
        </div>
      </div>
    );
  }

  // Desktop: original floating layout
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 800,
        height: 420,
        margin: "60px auto 0",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          transform: `translateX(-50%) ${v ? "translateY(0)" : "translateY(30px)"}`,
          opacity: v ? 1 : 0,
          transition: "all 1s cubic-bezier(.16,1,.3,1) .2s",
          width: 480,
          zIndex: 2,
        }}
      >
        <Glass style={{ padding: 0, overflow: "hidden" }} hover={false}>
          <div
            style={{
              padding: "12px 16px",
              borderBottom: "1px solid rgba(255,255,255,.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 6 }}>
              {["#ff5f57", "#ffbd2e", "#28c840"].map((c) => (
                <div
                  key={c}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: c,
                    opacity: 0.7,
                  }}
                />
              ))}
            </div>
            <span
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,.2)",
                fontFamily: F,
              }}
            >
              cocodb dashboard
            </span>
            <div />
          </div>
          <div style={{ padding: "20px 20px 24px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#fff",
                  fontFamily: F,
                }}
              >
                my-saas-prod
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: "#00ffaa",
                  fontFamily: F,
                  background: "rgba(0,255,170,.1)",
                  padding: "3px 10px",
                  borderRadius: 100,
                  fontWeight: 600,
                }}
              >
                ● Healthy
              </span>
            </div>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              {[
                { l: "Queries/s", v: "2,847", c: "#00ffaa" },
                { l: "Latency", v: "1.2ms", c: "#00ccff" },
                { l: "Storage", v: "4.2 GB", c: "#7c5cfc" },
                { l: "Cost today", v: "$0.04", c: "#ffb347" },
              ].map((s, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,.02)",
                    borderRadius: 10,
                    padding: "10px 12px",
                    border: "1px solid rgba(255,255,255,.04)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 9,
                      color: "rgba(255,255,255,.3)",
                      fontFamily: F,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      marginBottom: 4,
                    }}
                  >
                    {s.l}
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: s.c,
                      fontFamily: F,
                    }}
                  >
                    {s.v}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                height: 60,
                background: "rgba(255,255,255,.015)",
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,.04)",
                overflow: "hidden",
              }}
            >
              <svg
                width="100%"
                height="60"
                viewBox="0 0 440 60"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00ffaa" stopOpacity=".3" />
                    <stop offset="100%" stopColor="#00ffaa" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,45 C40,42 80,35 120,30 C160,25 200,38 240,28 C280,18 320,22 360,15 C400,10 430,8 440,5 L440,60 L0,60Z"
                  fill="url(#cg2)"
                />
                <path
                  d="M0,45 C40,42 80,35 120,30 C160,25 200,38 240,28 C280,18 320,22 360,15 C400,10 430,8 440,5"
                  fill="none"
                  stroke="#00ffaa"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </Glass>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 60,
          transform: v
            ? "translateX(0) rotate(-2deg)"
            : "translateX(-20px) rotate(-2deg)",
          opacity: v ? 1 : 0,
          transition: "all 1s cubic-bezier(.16,1,.3,1) .5s",
          zIndex: 3,
          animation: v ? "floatA 6s ease-in-out infinite" : "none",
          willChange: "transform",
        }}
      >
        <Glass style={{ padding: "14px 18px", width: 220 }} hover={false}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "rgba(0,255,170,.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
              }}
            >
              🚀
            </div>
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#fff",
                  fontFamily: F,
                }}
              >
                Deployed
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.3)",
                  fontFamily: F,
                }}
              >
                2 seconds ago
              </div>
            </div>
          </div>
          <div style={{ fontSize: 10, color: "#00ffaa", fontFamily: F }}>
            us-east-1 · branch/main
          </div>
        </Glass>
      </div>
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 100,
          transform: v
            ? "translateX(0) rotate(1.5deg)"
            : "translateX(20px) rotate(1.5deg)",
          opacity: v ? 1 : 0,
          transition: "all 1s cubic-bezier(.16,1,.3,1) .7s",
          zIndex: 3,
          animation: v ? "floatB 7s ease-in-out infinite" : "none",
          willChange: "transform",
        }}
      >
        <Glass style={{ padding: "14px 18px", width: 200 }} hover={false}>
          <div
            style={{
              fontSize: 9,
              color: "rgba(255,255,255,.3)",
              fontFamily: F,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 6,
            }}
          >
            Monthly savings
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 400,
              fontFamily: S,
              color: "#00ffaa",
            }}
          >
            $133
          </div>
          <div
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,.25)",
              fontFamily: F,
              marginTop: 2,
            }}
          >
            vs AWS RDS equivalent
          </div>
        </Glass>
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -10,
          marginLeft: -120,
          transform: v ? "translateY(0)" : "translateY(20px)",
          opacity: v ? 1 : 0,
          transition: "all 1s cubic-bezier(.16,1,.3,1) .9s",
          zIndex: 3,
          animation: v ? "floatC 5s ease-in-out infinite" : "none",
          willChange: "transform",
        }}
      >
        <Glass
          style={{
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
          hover={false}
        >
          <span
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,.4)",
              fontFamily: F,
            }}
          >
            SELECT * FROM users
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#00ccff",
              fontFamily: F,
            }}
          >
            0.8ms
          </span>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#00ffaa",
            }}
          />
        </Glass>
      </div>
    </div>
  );
}

/* ═══════════════ ANIMATED TERMINAL ═══════════════ */
function Terminal() {
  const lines = [
    { t: "❯ cocodb deploy --name my-saas-prod", c: "#fff", d: 0 },
    { t: "  ✓ Provisioning Postgres 16 instance...", c: "#00ffaa", d: 800 },
    { t: "  ✓ Region: us-east-1 (auto-selected)", c: "#00ffaa", d: 1400 },
    { t: "  ✓ Connection pooling enabled", c: "#00ffaa", d: 1800 },
    { t: "", c: "", d: 2100 },
    { t: "  Your connection string:", c: "rgba(255,255,255,.4)", d: 2400 },
    {
      t: "  postgresql://user:****@my-saas-prod.cocodb.io/main",
      c: "#00ccff",
      d: 2800,
    },
    { t: "", c: "", d: 3100 },
    {
      t: "  Dashboard: https://app.cocodb.io/my-saas-prod",
      c: "#7c5cfc",
      d: 3400,
    },
    {
      t: "  Deploy time: 1.8s | est: $0.00 (scale-to-zero)",
      c: "#00ffaa",
      d: 3800,
    },
  ];
  const [n, setN] = useState(0),
    ref = useRef(null),
    [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVis(true),
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!vis) return;
    const t = lines.map((l, i) => setTimeout(() => setN(i + 1), l.d));
    return () => t.forEach(clearTimeout);
  }, [vis]);

  return (
    <div
      ref={ref}
      data-cursor="copy"
      style={{ position: "relative", maxWidth: 620, margin: "0 auto" }}
    >
      <div
        style={{
          position: "absolute",
          inset: -1,
          borderRadius: 21,
          overflow: "hidden",
          opacity: 0.5,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-50%",
            left: "-50%",
            width: "200%",
            height: "200%",
            background:
              "conic-gradient(from 0deg,#00ffaa,#00ccff,#7c5cfc,#ff6b9d,#00ffaa)",
            animation: "spin 6s linear infinite",
            willChange: "transform",
          }}
        />
      </div>
      <div
        style={{
          position: "relative",
          background: "rgba(4,4,12,.92)",
          borderRadius: 20,
          overflow: "hidden",
          backdropFilter: "blur(20px)",
        }}
      >
        <div
          style={{
            padding: "12px 16px",
            borderBottom: "1px solid rgba(255,255,255,.05)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          {["#ff5f57", "#ffbd2e", "#28c840"].map((c) => (
            <div
              key={c}
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: c,
                opacity: 0.7,
              }}
            />
          ))}
          <span
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: 10,
              color: "rgba(255,255,255,.2)",
              fontFamily: F,
            }}
          >
            cocodb-cli v3.1
          </span>
        </div>
        <div
          style={{ padding: "20px 22px", minHeight: 280, overflowX: "auto" }}
        >
          {lines.slice(0, n).map((l, i) => (
            <div
              key={i}
              style={{
                color: l.c,
                fontFamily: F,
                fontSize: 12.5,
                lineHeight: 1.8,
                minHeight: l.t ? 22 : 10,
                animation: "termIn .3s ease",
                whiteSpace: "nowrap",
              }}
            >
              {l.t}
            </div>
          ))}
          {n < lines.length && (
            <span
              style={{
                display: "inline-block",
                width: 7,
                height: 16,
                background: "#00ffaa",
                animation: "blink 1s step-end infinite",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════ MOBILE NAV ═══════════════ */
function MobileMenu({ open, onClose }) {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(0,0,0,.95)",
        backdropFilter: "blur(20px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          background: "none",
          border: "1px solid rgba(255,255,255,.1)",
          color: "#fff",
          borderRadius: 8,
          padding: "6px 12px",
          fontFamily: F,
          fontSize: 11,
          cursor: "pointer",
        }}
      >
        ✕ close
      </button>
      {["Features", "How it works", "Pricing"].map((t) => (
        <a
          key={t}
          href={`#${t.toLowerCase().replace(/ /g, "-")}`}
          onClick={onClose}
          style={{
            color: "rgba(255,255,255,.6)",
            fontSize: 24,
            textDecoration: "none",
            fontFamily: S,
            fontWeight: 400,
            letterSpacing: "-.01em",
          }}
        >
          {t}
        </a>
      ))}
      <button
        style={{
          background: "#fff",
          color: "#000",
          border: "none",
          borderRadius: 10,
          padding: "13px 40px",
          fontSize: 13,
          fontWeight: 700,
          fontFamily: F,
          letterSpacing: 1,
          marginTop: 8,
        }}
      >
        GET STARTED
      </button>
    </div>
  );
}

/* ═══════════════ MAIN APP ═══════════════ */
export default function CocoDB() {
  const [scroll, setScroll] = useState(0),
    [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setLoaded(true);
    let ticking = false;
    const fn = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScroll(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };
    addEventListener("scroll", fn, { passive: true });
    return () => removeEventListener("scroll", fn);
  }, []);

  const heroOp = Math.max(0, 1 - scroll / 700);

  return (
    <div
      style={{
        background: "#000",
        color: "#fff",
        minHeight: "100vh",
        cursor: "none",
        overflowX: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        body{cursor:none!important}
        @media(pointer:coarse){body,*,a,button{cursor:auto!important}}
        a,button{cursor:none!important}
        @keyframes blink{0%,50%{opacity:1}51%,100%{opacity:0}}
        @keyframes termIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
        @keyframes floatA{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-10px) rotate(-1deg)}}
        @keyframes floatB{0%,100%{transform:translateY(0) rotate(1.5deg)}50%{transform:translateY(-8px) rotate(2.5deg)}}
        @keyframes floatC{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        ::selection{background:#00ffaa30;color:#fff}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(255,255,255,.08);border-radius:4px}

        /* ── Responsive grid overrides ── */
        .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .nav-links { display: flex; }
        .hamburger { display: none; }
        .hero-cta { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

        @media(max-width: 768px) {
          .grid-3 { grid-template-columns: 1fr !important; }
          .grid-2 { grid-template-columns: 1fr !important; }
          .nav-links { display: none !important; }
          .hamburger { display: flex !important; }
          .footer-grid { flex-direction: column !important; gap: 32px !important; }
          .footer-cols { display: none !important; }
          .hero-cta button, .hero-cta a { width: 100%; justify-content: center; }
          .hero-cta { flex-direction: column; align-items: stretch; padding: 0 12px; }
        }
        @media(max-width: 480px) {
          .terminal-scroll { font-size: 11px !important; }
        }
      `}</style>

      <Cursor />
      <LiquidBG scroll={scroll} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* ═══ NAV ═══ */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "0 24px",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: scroll > 60 ? "rgba(0,0,0,.55)" : "transparent",
          backdropFilter: scroll > 60 ? "blur(24px) saturate(140%)" : "none",
          borderBottom:
            scroll > 60 ? "1px solid rgba(255,255,255,.04)" : "none",
          transition: "all .4s",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 10 }}
          data-cursor="home"
        >
          <Logo size={28} />
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              fontFamily: F,
              letterSpacing: 2,
            }}
          >
            COCODB
          </span>
        </div>
        {/* Desktop links */}
        <div className="nav-links" style={{ alignItems: "center", gap: 28 }}>
          {["Features", "How it works", "Pricing"].map((t) => (
            <a
              key={t}
              href={`#${t.toLowerCase().replace(/ /g, "-")}`}
              data-cursor="go"
              style={{
                color: "rgba(255,255,255,.35)",
                fontSize: 11,
                textDecoration: "none",
                letterSpacing: 1.5,
                fontFamily: F,
                textTransform: "uppercase",
                fontWeight: 500,
                transition: "color .3s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#fff")}
              onMouseLeave={(e) =>
                (e.target.style.color = "rgba(255,255,255,.35)")
              }
            >
              {t}
            </a>
          ))}
          <MagBtn
            data-cursor="start"
            style={{
              background: "#fff",
              color: "#000",
              border: "none",
              borderRadius: 8,
              padding: "7px 18px",
              fontSize: 11,
              fontWeight: 700,
              fontFamily: F,
              letterSpacing: 1,
            }}
          >
            GET STARTED
          </MagBtn>
        </div>
        {/* Hamburger */}
        <button
          className="hamburger"
          onClick={() => setMenuOpen(true)}
          style={{
            background: "none",
            border: "1px solid rgba(255,255,255,.1)",
            color: "#fff",
            borderRadius: 8,
            padding: "6px 12px",
            fontFamily: F,
            fontSize: 11,
            display: "none",
            alignItems: "center",
            gap: 6,
          }}
        >
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <line
              x1="0"
              y1="1"
              x2="16"
              y2="1"
              stroke="white"
              strokeWidth="1.5"
            />
            <line
              x1="0"
              y1="6"
              x2="16"
              y2="6"
              stroke="white"
              strokeWidth="1.5"
            />
            <line
              x1="0"
              y1="11"
              x2="16"
              y2="11"
              stroke="white"
              strokeWidth="1.5"
            />
          </svg>
          menu
        </button>
      </nav>

      {/* ═══ HERO ═══ */}
      <header
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "120px 24px 60px",
        }}
      >
        <div
          style={{
            opacity: loaded ? heroOp : 0,
            transform: `translateY(${scroll * 0.12}px)`,
            transition: loaded ? "opacity .05s" : "opacity 1s .3s",
            willChange: "transform, opacity",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "5px 16px",
              borderRadius: 100,
              border: "1px solid rgba(0,255,170,.15)",
              background: "rgba(0,255,170,.04)",
              marginBottom: 36,
              animation: loaded
                ? "fadeUp .8s cubic-bezier(.16,1,.3,1) both"
                : "none",
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: "#00ffaa",
                boxShadow: "0 0 10px #00ffaa",
              }}
            />
            <span
              style={{
                fontSize: 10,
                letterSpacing: 2,
                color: "rgba(255,255,255,.45)",
                fontFamily: F,
                fontWeight: 500,
                textTransform: "uppercase",
              }}
            >
              Now in public beta
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(36px,7.5vw,88px)",
              fontWeight: 400,
              fontFamily: S,
              lineHeight: 1,
              letterSpacing: "-.03em",
              marginBottom: 24,
              animation: loaded
                ? "fadeUp .8s cubic-bezier(.16,1,.3,1) .1s both"
                : "none",
            }}
          >
            <span style={{ color: "#fff" }}>Serverless Postgres</span>
            <br />
            <span
              style={{
                fontStyle: "italic",
                background: "linear-gradient(135deg,#00ffaa,#00ccff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              hosting, simplified
            </span>
          </h1>

          <p
            style={{
              fontSize: "clamp(13px,1.5vw,16px)",
              color: "rgba(255,255,255,.35)",
              maxWidth: 480,
              margin: "0 auto 40px",
              lineHeight: 1.8,
              fontFamily: F,
              animation: loaded
                ? "fadeUp .8s cubic-bezier(.16,1,.3,1) .2s both"
                : "none",
              padding: "0 8px",
            }}
          >
            Deploy production Postgres in seconds. Scale to zero when idle. 10×
            cheaper than Neon, zero DevOps required.
          </p>

          <div
            className="hero-cta"
            style={{
              animation: loaded
                ? "fadeUp .8s cubic-bezier(.16,1,.3,1) .3s both"
                : "none",
            }}
          >
            <MagBtn
              data-cursor="deploy"
              style={{
                background: "#fff",
                color: "#000",
                border: "none",
                borderRadius: 10,
                padding: "13px 32px",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: F,
                letterSpacing: 0.5,
              }}
            >
              Start building — it's free →
            </MagBtn>
            <MagBtn
              data-cursor="read"
              style={{
                background: "transparent",
                color: "rgba(255,255,255,.5)",
                border: "1px solid rgba(255,255,255,.1)",
                borderRadius: 10,
                padding: "13px 32px",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: F,
              }}
            >
              Documentation
            </MagBtn>
          </div>

          <HeroMockup />
        </div>
      </header>

      {/* ═══ MARQUEE ═══ */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          padding: "32px 0",
          borderTop: "1px solid rgba(255,255,255,.03)",
          borderBottom: "1px solid rgba(255,255,255,.03)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            animation: "marquee 35s linear infinite",
            width: "max-content",
            willChange: "transform",
          }}
        >
          {[0, 1].map((ri) => (
            <div key={ri} style={{ display: "flex", alignItems: "center" }}>
              {[
                "Next.js",
                "Prisma",
                "Drizzle",
                "Django",
                "Laravel",
                "Rails",
                "Hasura",
                "Supabase Client",
                "TypeORM",
                "Sequelize",
              ].map((n) => (
                <span
                  key={n + ri}
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    fontFamily: F,
                    color: "rgba(255,255,255,.12)",
                    letterSpacing: 2,
                    textTransform: "uppercase",
                    padding: "0 32px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {n}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div
          style={{
            textAlign: "center",
            marginTop: 12,
            fontSize: 10,
            color: "rgba(255,255,255,.15)",
            fontFamily: F,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          Works with every Postgres-compatible tool
        </div>
      </div>

      {/* ═══ THE PROBLEM ═══ */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "100px 20px",
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <span
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 6,
                color: "rgba(255,100,100,.5)",
                fontFamily: F,
                fontWeight: 600,
              }}
            >
              The problem
            </span>
            <h2
              style={{
                fontSize: "clamp(28px,5vw,56px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.02em",
                marginTop: 16,
                lineHeight: 1.15,
              }}
            >
              Postgres hosting shouldn't
              <br />
              <span
                style={{ fontStyle: "italic", color: "rgba(255,255,255,.25)" }}
              >
                cost you a fortune
              </span>
            </h2>
          </div>
        </Reveal>
        <div className="grid-3">
          {[
            {
              icon: "💸",
              title: "Overpriced tiers",
              desc: "AWS RDS charges $145/mo for a basic instance. Neon's free tier caps at 0.5GB. You're paying for idle compute 90% of the time.",
            },
            {
              icon: "🔧",
              title: "DevOps overhead",
              desc: "Provisioning, scaling, backups, failover — you didn't become an engineer to babysit infrastructure all day.",
            },
            {
              icon: "🔒",
              title: "Vendor lock-in",
              desc: "Proprietary forks, custom APIs, non-standard SQL. When you want to leave, your data is held hostage.",
            },
          ].map((item, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <Glass
                data-cursor="read"
                style={{ padding: "28px 24px", height: "100%" }}
              >
                <div style={{ fontSize: 24, marginBottom: 16 }}>
                  {item.icon}
                </div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#fff",
                    fontFamily: F,
                    marginBottom: 10,
                    letterSpacing: 0.3,
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,.3)",
                    fontFamily: F,
                    lineHeight: 1.7,
                  }}
                >
                  {item.desc}
                </p>
              </Glass>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ THE SOLUTION ═══ */}
      <section
        id="features"
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 20px 100px",
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <span
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 6,
                color: "#00ffaa",
                fontFamily: F,
                fontWeight: 600,
              }}
            >
              The solution
            </span>
            <h2
              style={{
                fontSize: "clamp(28px,5vw,56px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.02em",
                marginTop: 16,
                lineHeight: 1.15,
              }}
            >
              Meet CocoDB — Postgres hosting
              <br />
              <span
                style={{ fontStyle: "italic", color: "rgba(255,255,255,.25)" }}
              >
                that actually makes sense
              </span>
            </h2>
          </div>
        </Reveal>
        <div className="grid-2">
          {[
            {
              icon: "⚡",
              title: "Scale to zero",
              desc: "No traffic? No charges. Your instance sleeps when idle and wakes in under 500ms. Pay only for actual compute.",
              color: "#00ffaa",
            },
            {
              icon: "🌍",
              title: "Global edge replicas",
              desc: "Read replicas across 12+ regions. Queries automatically route to the nearest node for sub-5ms reads.",
              color: "#00ccff",
            },
            {
              icon: "🔀",
              title: "Instant branching",
              desc: "Create copy-on-write branches of your database for every PR. Test against production data safely.",
              color: "#7c5cfc",
            },
            {
              icon: "🐘",
              title: "Pure Postgres",
              desc: "We host vanilla Postgres 16. No proprietary fork. Your ORMs, extensions, and migrations just work.",
              color: "#ffb347",
            },
            {
              icon: "📊",
              title: "Built-in analytics",
              desc: "Query performance, cost attribution, slow query detection — all in a clean dashboard. No third-party tools.",
              color: "#ff6b9d",
            },
            {
              icon: "🔐",
              title: "Security first",
              desc: "SOC2 ready. Row-level security. Encrypted at rest and in transit. Role-based access out of the box.",
              color: "#00ffaa",
            },
          ].map((f, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <Glass
                data-cursor="explore"
                style={{ padding: "28px 24px", display: "flex", gap: 16 }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: `${f.color}10`,
                    border: `1px solid ${f.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    flexShrink: 0,
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#fff",
                      fontFamily: F,
                      marginBottom: 6,
                    }}
                  >
                    {f.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: "rgba(255,255,255,.3)",
                      fontFamily: F,
                      lineHeight: 1.7,
                    }}
                  >
                    {f.desc}
                  </p>
                </div>
              </Glass>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section
        id="how-it-works"
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 20px 100px",
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <span
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 6,
                color: "#00ccff",
                fontFamily: F,
                fontWeight: 600,
              }}
            >
              How it works
            </span>
            <h2
              style={{
                fontSize: "clamp(28px,5vw,56px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.02em",
                marginTop: 16,
                lineHeight: 1.15,
              }}
            >
              From zero to production
              <br />
              <span
                style={{ fontStyle: "italic", color: "rgba(255,255,255,.25)" }}
              >
                in three steps
              </span>
            </h2>
          </div>
        </Reveal>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            {
              n: "1",
              title: "Deploy your instance",
              desc: "One command or one click. Pick a region, name your project, and CocoDB provisions a serverless Postgres 16 instance in under 2 seconds.",
            },
            {
              n: "2",
              title: "Grab your connection string",
              desc: "Use the standard postgresql:// connection string with any tool — Prisma, Drizzle, Django, Rails, raw pg. No SDK required.",
            },
            {
              n: "3",
              title: "Ship and forget",
              desc: "CocoDB handles scaling, backups, failover, and connection pooling. You focus on your product.",
            },
          ].map((step, i) => (
            <Reveal key={i} delay={i * 0.12}>
              <Glass
                data-cursor="step"
                style={{
                  padding: "24px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 20,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: "linear-gradient(135deg,#00ffaa15,#00ccff10)",
                    border: "1px solid rgba(0,255,170,.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 400,
                    fontFamily: S,
                    color: "#00ffaa",
                    flexShrink: 0,
                  }}
                >
                  {step.n}
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: "#fff",
                      fontFamily: F,
                      marginBottom: 6,
                    }}
                  >
                    {step.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,.3)",
                      fontFamily: F,
                      lineHeight: 1.7,
                    }}
                  >
                    {step.desc}
                  </p>
                </div>
              </Glass>
            </Reveal>
          ))}
        </div>
        <div style={{ marginTop: 48 }}>
          <Terminal />
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section
        id="pricing"
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 20px 100px",
          maxWidth: 960,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <span
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 6,
                color: "rgba(255,255,255,.25)",
                fontFamily: F,
                fontWeight: 600,
              }}
            >
              Pricing
            </span>
            <h2
              style={{
                fontSize: "clamp(28px,5vw,56px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.02em",
                marginTop: 16,
                lineHeight: 1.15,
              }}
            >
              Simple,{" "}
              <span
                style={{ fontStyle: "italic", color: "rgba(255,255,255,.25)" }}
              >
                honest
              </span>{" "}
              pricing
            </h2>
            <p
              style={{
                fontSize: 14,
                color: "rgba(255,255,255,.25)",
                fontFamily: F,
                marginTop: 12,
              }}
            >
              No surprise bills. Scale-to-zero on every plan.
            </p>
          </div>
        </Reveal>
        <div className="grid-3">
          {[
            {
              name: "Hobby",
              price: "0",
              unit: "forever free",
              color: "rgba(255,255,255,.3)",
              features: [
                "1 Postgres instance",
                "5 GB storage",
                "100K row reads/mo",
                "Scale to zero",
                "Community support",
              ],
            },
            {
              name: "Pro",
              price: "12",
              unit: "/month",
              color: "#00ffaa",
              pop: true,
              features: [
                "Unlimited instances",
                "50 GB included",
                "Unlimited reads/writes",
                "Branching",
                "Priority support",
              ],
            },
            {
              name: "Scale",
              price: "49",
              unit: "/month",
              color: "#00ccff",
              features: [
                "Everything in Pro",
                "500 GB included",
                "Dedicated compute",
                "Global replicas",
                "SOC2 + HIPAA ready",
              ],
            },
          ].map((t, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <Glass
                data-cursor={t.pop ? "best value" : "select"}
                style={{
                  padding: "32px 28px",
                  position: "relative",
                  overflow: "hidden",
                  border: t.pop ? "1px solid rgba(0,255,170,.2)" : undefined,
                }}
              >
                {t.pop && (
                  <div
                    style={{
                      position: "absolute",
                      top: 14,
                      right: 14,
                      fontSize: 9,
                      textTransform: "uppercase",
                      letterSpacing: 2,
                      color: "#000",
                      background: t.color,
                      padding: "3px 10px",
                      borderRadius: 100,
                      fontWeight: 700,
                      fontFamily: F,
                    }}
                  >
                    Popular
                  </div>
                )}
                <div
                  style={{
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: 3,
                    color: t.color,
                    fontFamily: F,
                    fontWeight: 600,
                    marginBottom: 16,
                  }}
                >
                  {t.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 4,
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 48,
                      fontWeight: 400,
                      fontFamily: S,
                      color: "#fff",
                      lineHeight: 1,
                    }}
                  >
                    ${t.price}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      color: "rgba(255,255,255,.2)",
                      fontFamily: F,
                    }}
                  >
                    {t.unit}
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 1,
                    background: `linear-gradient(90deg,transparent,${t.color}25,transparent)`,
                    margin: "20px 0",
                  }}
                />
                {t.features.map((f, j) => (
                  <div
                    key={j}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "7px 0",
                      fontSize: 13,
                      color: "rgba(255,255,255,.4)",
                      fontFamily: F,
                    }}
                  >
                    <span style={{ color: t.color, fontSize: 8 }}>◆</span>
                    {f}
                  </div>
                ))}
                <MagBtn
                  data-cursor="click"
                  style={{
                    width: "100%",
                    marginTop: 24,
                    padding: "12px 0",
                    borderRadius: 10,
                    border: t.pop ? "none" : "1px solid rgba(255,255,255,.08)",
                    background: t.pop ? t.color : "transparent",
                    color: t.pop ? "#000" : "rgba(255,255,255,.5)",
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: F,
                    letterSpacing: 1,
                    cursor: "pointer",
                  }}
                >
                  {t.price === "0" ? "START FREE" : "GET STARTED"}
                </MagBtn>
              </Glass>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 20px 140px",
          maxWidth: 800,
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <Reveal>
          <h2
            style={{
              fontSize: "clamp(32px,6vw,72px)",
              fontFamily: S,
              fontWeight: 400,
              letterSpacing: "-.03em",
              lineHeight: 1.1,
              marginBottom: 20,
            }}
          >
            Stop overpaying
            <br />
            <span
              style={{ fontStyle: "italic", color: "rgba(255,255,255,.2)" }}
            >
              for Postgres hosting.
            </span>
          </h2>
          <p
            style={{
              fontSize: 15,
              color: "rgba(255,255,255,.25)",
              fontFamily: F,
              marginBottom: 40,
              lineHeight: 1.7,
            }}
          >
            Deploy your first instance in under 30 seconds. No credit card
            required.
          </p>
          <MagBtn
            data-cursor="let's go"
            style={{
              background: "linear-gradient(135deg,#00ffaa,#00ccff)",
              color: "#000",
              border: "none",
              borderRadius: 12,
              padding: "16px 48px",
              fontSize: 15,
              fontWeight: 700,
              fontFamily: F,
              letterSpacing: 1,
              boxShadow:
                "0 0 60px rgba(0,255,170,.15),0 0 120px rgba(0,204,255,.08)",
            }}
          >
            DEPLOY YOUR INSTANCE →
          </MagBtn>
          <div
            style={{
              marginTop: 16,
              fontSize: 11,
              color: "rgba(255,255,255,.12)",
              fontFamily: F,
              letterSpacing: 2,
            }}
          >
            FREE TIER INCLUDED · NO CREDIT CARD
          </div>
        </Reveal>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer
        style={{
          position: "relative",
          zIndex: 1,
          borderTop: "1px solid rgba(255,255,255,.04)",
          padding: "40px 20px 28px",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        <div
          className="footer-grid"
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 40,
            marginBottom: 40,
          }}
        >
          <div style={{ maxWidth: 240 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Logo size={22} />
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: F,
                  letterSpacing: 2,
                }}
              >
                COCODB
              </span>
            </div>
            <p
              style={{
                fontSize: 12,
                color: "rgba(255,255,255,.18)",
                fontFamily: F,
                lineHeight: 1.7,
              }}
            >
              Serverless Postgres hosting for engineers who ship fast.
            </p>
          </div>
          <div
            className="footer-cols"
            style={{ display: "flex", gap: 48, flexWrap: "wrap" }}
          >
            {[
              {
                t: "Product",
                i: ["Features", "Pricing", "Docs", "Status", "Changelog"],
              },
              { t: "Company", i: ["About", "Blog", "Careers", "Contact"] },
              { t: "Legal", i: ["Privacy", "Terms", "SLA"] },
            ].map((col) => (
              <div key={col.t}>
                <div
                  style={{
                    fontSize: 9,
                    letterSpacing: 3,
                    color: "rgba(255,255,255,.18)",
                    fontFamily: F,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    marginBottom: 16,
                  }}
                >
                  {col.t}
                </div>
                {col.i.map((item) => (
                  <a
                    key={item}
                    href="#"
                    data-cursor="go"
                    style={{
                      display: "block",
                      fontSize: 12,
                      fontFamily: F,
                      color: "rgba(255,255,255,.13)",
                      textDecoration: "none",
                      padding: "4px 0",
                      transition: "color .3s",
                    }}
                    onMouseEnter={(e) => (e.target.style.color = "#fff")}
                    onMouseLeave={(e) =>
                      (e.target.style.color = "rgba(255,255,255,.13)")
                    }
                  >
                    {item}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,.04)",
            paddingTop: 20,
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            fontSize: 10,
            color: "rgba(255,255,255,.1)",
            fontFamily: F,
          }}
        >
          <span>© 2025 CocoDB. All rights reserved.</span>
          <span>
            Built by <span style={{ color: "#00ffaa" }}>Patrick</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
