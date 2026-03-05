import { useState, useEffect, useRef, useCallback } from "react";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0A0A0A; overflow: hidden; }

  ::selection { background: rgba(127,155,170,0.3); }

  @keyframes scanline {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }

  @keyframes flicker {
    0%, 100% { opacity: 1; }
    92% { opacity: 1; }
    93% { opacity: 0.8; }
    94% { opacity: 1; }
    96% { opacity: 0.6; }
    97% { opacity: 1; }
  }

  @keyframes glitchShift {
    0%, 100% { transform: translate(0, 0); }
    20% { transform: translate(-2px, 1px); }
    40% { transform: translate(2px, -1px); }
    60% { transform: translate(-1px, 2px); }
    80% { transform: translate(1px, -2px); }
  }

  @keyframes noiseMove {
    0% { background-position: 0 0; }
    100% { background-position: 100% 100%; }
  }

  @keyframes powerOn {
    0% { transform: scaleY(0.01) scaleX(0.5); filter: brightness(10); }
    40% { transform: scaleY(0.01) scaleX(1); filter: brightness(5); }
    60% { transform: scaleY(1) scaleX(1); filter: brightness(2); }
    80% { transform: scaleY(1) scaleX(1); filter: brightness(1.2); }
    100% { transform: scaleY(1) scaleX(1); filter: brightness(1); }
  }

  @keyframes vhsTrack {
    0%, 100% { transform: translateX(0); opacity: 0; }
    10% { transform: translateX(10px); opacity: 0.7; }
    11% { transform: translateX(-5px); opacity: 0; }
    50% { transform: translateX(0); opacity: 0; }
    51% { transform: translateX(-8px); opacity: 0.5; }
    52% { transform: translateX(3px); opacity: 0; }
  }

  @keyframes rgbSplit {
    0%, 100% { text-shadow: -1px 0 #ff0000, 1px 0 #00ffff; }
    25% { text-shadow: -2px 0 #ff0000, 2px 0 #00ffff; }
    50% { text-shadow: 0 0 #ff0000, 0 0 #00ffff; }
    75% { text-shadow: 1px 0 #ff0000, -1px 0 #00ffff; }
  }

  @keyframes fadeInLate {
    0%, 80% { opacity: 0; transform: translateY(10px); }
    100% { opacity: 1; transform: translateY(0); }
  }

  @keyframes staticNoise {
    0% { opacity: 0.03; }
    50% { opacity: 0.06; }
    100% { opacity: 0.03; }
  }
`;

const PERSONAS = [
  { id: "01", name: "Pro Trader", color: "#C44B3F", hue: 0 },
  { id: "02", name: "DeFi Native", color: "#5A7A64", hue: 140 },
  { id: "03", name: "NFT Collector", color: "#8B6DB0", hue: 270 },
  { id: "04", name: "Whale", color: "#4A7A9B", hue: 200 },
  { id: "05", name: "Builder", color: "#B08C5A", hue: 35 },
  { id: "06", name: "Explorer", color: "#7F9BAA", hue: 195 },
  { id: "07", name: "HODLer", color: "#6B8F5E", hue: 100 },
  { id: "08", name: "Yield Farmer", color: "#9B8A4A", hue: 48 },
  { id: "09", name: "Degen", color: "#B05A6B", hue: 340 },
];

const gambarino = "'Gambarino', Georgia, serif";
const spaceMono = "'Space Mono', monospace";

/* ─── Noise canvas for CRT static ─── */
function NoiseOverlay({ intensity = 0.04 }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 200;
    canvas.height = 200;
    let frame;
    const draw = () => {
      const imageData = ctx.createImageData(200, 200);
      for (let i = 0; i < imageData.data.length; i += 4) {
        const v = Math.random() * 255;
        imageData.data[i] = v;
        imageData.data[i + 1] = v;
        imageData.data[i + 2] = v;
        imageData.data[i + 3] = Math.random() * 30;
      }
      ctx.putImageData(imageData, 0, 0);
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute", inset: 0, width: "100%", height: "100%",
        opacity: intensity, pointerEvents: "none", mixBlendMode: "screen",
      }}
    />
  );
}

/* ─── Single CRT TV ─── */
function CRTScreen({ persona, index, onEnter }) {
  const [hovered, setHovered] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const delay = index * 0.15;

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setGlitching(true);
        setTimeout(() => setGlitching(false), 150 + Math.random() * 200);
      }
    }, 2000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onEnter(persona)}
      style={{
        position: "relative",
        borderRadius: "8px",
        overflow: "hidden",
        cursor: "pointer",
        animation: `powerOn 0.6s ease-out ${delay}s both`,
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        transform: hovered ? "scale(1.03)" : "scale(1)",
        boxShadow: hovered
          ? `0 0 30px rgba(${hexToRgb(persona.color)}, 0.3), inset 0 0 60px rgba(0,0,0,0.5)`
          : "inset 0 0 60px rgba(0,0,0,0.5)",
      }}
    >
      {/* TV outer frame */}
      <div style={{
        background: "linear-gradient(145deg, #1a1a1a 0%, #0d0d0d 50%, #1a1a1a 100%)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "8px",
        padding: "12px",
      }}>
        {/* Screen bezel */}
        <div style={{
          position: "relative",
          background: "#000",
          borderRadius: "6px",
          overflow: "hidden",
          aspectRatio: "4/3",
          border: `1px solid ${hovered ? `rgba(${hexToRgb(persona.color)}, 0.3)` : "rgba(255,255,255,0.04)"}`,
          transition: "border-color 0.3s ease",
        }}>
          {/* Color wash background */}
          <div style={{
            position: "absolute", inset: 0,
            background: `radial-gradient(ellipse at center, rgba(${hexToRgb(persona.color)}, ${hovered ? 0.15 : 0.06}) 0%, rgba(0,0,0,0.9) 70%)`,
            transition: "all 0.5s ease",
          }} />

          {/* Persona label */}
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column",
            justifyContent: "center", alignItems: "center",
            gap: "8px", zIndex: 2,
            animation: glitching ? "glitchShift 0.1s steps(2) infinite" : "none",
          }}>
            <span style={{
              fontFamily: spaceMono, fontSize: "9px",
              color: persona.color, letterSpacing: "3px",
              opacity: 0.6,
            }}>#{persona.id}</span>
            <span style={{
              fontFamily: gambarino, fontSize: "clamp(16px, 2vw, 22px)",
              color: "#F0EDE6",
              textAlign: "center",
              lineHeight: 1.2,
              padding: "0 8px",
              animation: hovered ? "rgbSplit 0.3s steps(4) infinite" : "none",
              textShadow: glitching ? "-2px 0 #ff0000, 2px 0 #00ffff" : "none",
              transition: "text-shadow 0.1s",
            }}>{persona.name}</span>
          </div>

          {/* Scanlines */}
          <div style={{
            position: "absolute", inset: 0, zIndex: 3,
            background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)",
            pointerEvents: "none",
          }} />

          {/* Moving scanline */}
          <div style={{
            position: "absolute", left: 0, right: 0, height: "2px", zIndex: 4,
            background: `linear-gradient(90deg, transparent 0%, rgba(${hexToRgb(persona.color)}, 0.3) 50%, transparent 100%)`,
            animation: "scanline 3s linear infinite",
            pointerEvents: "none",
          }} />

          {/* VHS tracking line */}
          <div style={{
            position: "absolute",
            top: `${30 + Math.random() * 40}%`,
            left: 0, right: 0, height: "3px", zIndex: 4,
            background: "rgba(255,255,255,0.08)",
            animation: `vhsTrack ${4 + Math.random() * 3}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 5}s`,
            pointerEvents: "none",
          }} />

          {/* Noise */}
          <NoiseOverlay intensity={hovered ? 0.08 : 0.04} />

          {/* Screen curvature highlight */}
          <div style={{
            position: "absolute", inset: 0, zIndex: 5,
            background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.03) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />

          {/* Glitch bar */}
          {glitching && (
            <div style={{
              position: "absolute",
              top: `${Math.random() * 80}%`,
              left: 0, right: 0,
              height: `${4 + Math.random() * 12}px`,
              background: `rgba(${hexToRgb(persona.color)}, 0.15)`,
              zIndex: 6,
              transform: `translateX(${(Math.random() - 0.5) * 20}px)`,
            }} />
          )}

          {/* Corner flicker */}
          <div style={{
            position: "absolute", bottom: "8px", right: "10px", zIndex: 5,
            fontFamily: spaceMono, fontSize: "7px",
            color: "rgba(255,255,255,0.15)",
            letterSpacing: "1px",
            animation: "flicker 4s infinite",
            animationDelay: `${Math.random() * 3}s`,
          }}>REC ●</div>
        </div>

        {/* TV bottom strip */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "center", marginTop: "8px", padding: "0 4px",
        }}>
          <div style={{
            width: "6px", height: "6px", borderRadius: "50%",
            background: hovered ? persona.color : "rgba(255,255,255,0.08)",
            transition: "all 0.3s ease",
            boxShadow: hovered ? `0 0 8px ${persona.color}` : "none",
          }} />
          <span style={{
            fontFamily: spaceMono, fontSize: "7px",
            color: "rgba(255,255,255,0.1)", letterSpacing: "1px",
          }}>CH.{persona.id}</span>
        </div>
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

/* ─── Main Component ─── */
export default function GraviiTVGrid() {
  const [entered, setEntered] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState(null);

  const handleEnter = useCallback((persona) => {
    setSelectedPersona(persona);
    setTimeout(() => setEntered(true), 800);
  }, []);

  if (entered) {
    return (
      <div style={{
        background: "#0A0A0A", minHeight: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: spaceMono, color: "#F0EDE6",
      }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: "10px", color: "#7F9BAA", letterSpacing: "3px", marginBottom: "16px" }}>
            ENTERING APP
          </p>
          <p style={{ fontFamily: gambarino, fontSize: "32px" }}>
            {selectedPersona?.name}
          </p>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "12px" }}>
            → app.gravii.io loads here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: "#0A0A0A", minHeight: "100vh",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden",
    }}>
      <style>{STYLES}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link href="https://fonts.googleapis.com/css2?family=Gambarino&display=swap" rel="stylesheet" />

      {/* Global noise overlay */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        opacity: 0.015, pointerEvents: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundRepeat: "repeat",
        animation: "staticNoise 0.5s steps(3) infinite",
      }} />

      {/* Header */}
      <div style={{
        position: "absolute", top: "32px", left: "40px", right: "40px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        zIndex: 10,
        animation: "fadeInLate 2s ease-out both",
      }}>
        <span style={{
          fontFamily: gambarino, fontSize: "22px",
          color: "#F0EDE6", letterSpacing: "-0.5px",
        }}>Gravii</span>
        <span style={{
          fontFamily: spaceMono, fontSize: "9px",
          color: "rgba(255,255,255,0.15)", letterSpacing: "2px",
        }}>SELECT PERSONA //</span>
      </div>

      {/* TV Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "16px",
        maxWidth: "820px",
        width: "90%",
        padding: "80px 0 60px",
        position: "relative",
        zIndex: 1,
      }}>
        {PERSONAS.map((persona, i) => (
          <CRTScreen key={persona.id} persona={persona} index={i} onEnter={handleEnter} />
        ))}
      </div>

      {/* Bottom text */}
      <div style={{
        position: "absolute", bottom: "28px",
        textAlign: "center", zIndex: 10,
        animation: "fadeInLate 2.5s ease-out both",
      }}>
        <p style={{
          fontFamily: spaceMono, fontSize: "9px",
          color: "rgba(255,255,255,0.12)", letterSpacing: "2px",
        }}>
          CLICK A SCREEN TO ENTER  ·  9 OF 20 TYPES
        </p>
      </div>

      {/* Ambient glow behind grid */}
      <div style={{
        position: "absolute",
        top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: "600px", height: "400px",
        background: "radial-gradient(ellipse, rgba(127,155,170,0.04) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
      }} />
    </div>
  );
}
