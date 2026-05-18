// primitives.jsx — Field Vision branded primitives + mixed-media kit.

// Field Vision brand palette — DARK mode (Heritage Green bg)
const PALETTE = /*EDITMODE-BEGIN*/{
  "bg": "#213621",
  "ink": "#f9efdc",
  "cream": "#efead3",
  "taupe": "#b9a98f",
  "gold": "#c6a972",
  "red": "#a5db5d",
  "lime": "#c6a972",
  "soundOn": true
}/*EDITMODE-END*/;

const FONTS = {
  // Monument Extended substitute (free Google Fonts) — wide, condensed display
  display: '"Big Shoulders Display", "Anton", Impact, sans-serif',
  body: '"Poppins", "Inter", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
};

// ── Type primitives ────────────────────────────────────────────────────────

function StompWord({ text, x, y, size = 220, color, rotate = 0, delay = 0, tracking = '0em', weight = 900, entryDur = 0.5, exitDur = 0.5 }) {
  const { localTime, duration } = useSprite();
  const t = Math.max(0, localTime - delay);
  const exitStart = Math.max(0, duration - exitDur);
  const inT = Easing.easeOutCubic(clamp(t / entryDur, 0, 1));
  const exitT = duration > 0 ? Easing.easeInCubic(clamp((localTime - exitStart) / exitDur, 0, 1)) : 0;
  const scale = (1.18 - 0.18 * inT) * (1 - exitT * 0.04);
  const opacity = clamp(t / 0.18, 0, 1) * (1 - exitT);
  const ty = (1 - inT) * 24 - exitT * 12;
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      transform: `translate(-50%, calc(-50% + ${ty}px)) rotate(${rotate}deg) scale(${scale})`,
      transformOrigin: 'center',
      fontFamily: FONTS.display,
      fontWeight: weight,
      fontStretch: '125%',
      fontSize: size,
      lineHeight: 0.85,
      color: color || PALETTE.ink,
      letterSpacing: tracking,
      whiteSpace: 'pre',
      opacity,
      textTransform: 'uppercase',
      willChange: 'transform, opacity',
    }}>
      {text}
    </div>
  );
}

function Caption({ text, x, y, size = 50, color, weight = 500, delay = 0, align = 'center', maxWidth = 920, italic = false, mono = false, rotate = 0, nowrap = false }) {
  const { localTime, duration } = useSprite();
  const t = Math.max(0, localTime - delay);
  const inT = Easing.easeOutCubic(clamp(t / 0.4, 0, 1));
  const exitT = duration > 0 ? Easing.easeInCubic(clamp((localTime - (duration - 0.3)) / 0.3, 0, 1)) : 0;
  const opacity = inT * (1 - exitT);
  const ty = (1 - inT) * 18 - exitT * 8;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      transform: `translate(${tx}, ${ty}px) rotate(${rotate}deg)`,
      maxWidth,
      fontFamily: mono ? FONTS.mono : FONTS.body,
      fontWeight: weight,
      fontSize: size,
      fontStyle: italic ? 'italic' : 'normal',
      lineHeight: 1.15,
      color: color || PALETTE.ink,
      letterSpacing: mono ? '0.04em' : '-0.01em',
      textAlign: align,
      opacity,
      willChange: 'transform, opacity',
      whiteSpace: nowrap ? 'nowrap' : 'pre-line',
    }}>
      {text}
    </div>
  );
}

// Chapter number ("01", "02"…) — huge, brand graphical element
function NumberMarker({ n, x = 80, y = 1700, color, size = 360, delay = 0, accent }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const inT = Easing.easeOutQuart(clamp(t / 0.5, 0, 1));
  const opacity = clamp(t / 0.2, 0, 1);
  const ty = (1 - inT) * 30;
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      transform: `translate(0, ${ty}px)`,
      opacity,
      fontFamily: FONTS.display,
      fontSize: size,
      fontWeight: 900,
      fontStretch: '125%',
      color: color || PALETTE.ink,
      lineHeight: 0.8,
      letterSpacing: '-0.04em',
      pointerEvents: 'none',
    }}>
      <span>{String(n).padStart(2, '0').slice(0, 1)}</span>
      <span style={{ color: accent || color || PALETTE.ink }}>{String(n).padStart(2, '0').slice(1)}</span>
    </div>
  );
}

// Section tag — "— THE BRIEF" upper-left chip
function SectionTag({ text, x = 80, y = 140, color }) {
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      display: 'flex', alignItems: 'center', gap: 16,
      fontFamily: FONTS.mono,
      fontSize: 26,
      fontWeight: 600,
      letterSpacing: '0.22em',
      color: color || PALETTE.ink,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 48, height: 3, background: 'currentColor', flexShrink: 0 }}/>
      <span style={{ whiteSpace: 'nowrap' }}>{text}</span>
    </div>
  );
}

// ── Mixed-media kit ─────────────────────────────────────────────────────────

// Hand-drawn-looking marker strikethrough using SVG (animates draw)
function ScribbleStrike({ x, y, width, color, delay = 0, drawDur = 0.4, thickness = 10, rotate = -2 }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const prog = Easing.easeOutQuart(clamp(t / drawDur, 0, 1));
  const w = width;
  const h = 40;
  // Slight zigzag path so it feels hand-drawn
  const path = `M ${h/2} ${h/2} Q ${w*0.25} ${h*0.35}, ${w*0.5} ${h*0.5} T ${w - h/2} ${h*0.55}`;
  const len = w * 1.1;
  return (
    <svg
      style={{
        position: 'absolute', left: x, top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
        pointerEvents: 'none',
      }}
      width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={path} stroke={color || PALETTE.red} strokeWidth={thickness} fill="none"
            strokeLinecap="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - prog)} />
    </svg>
  );
}

// Hand-drawn arrow (animates draw)
function MarkerArrow({ x, y, endX, endY, color, delay = 0, drawDur = 0.5, thickness = 8, curve = 0.3 }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const prog = Easing.easeOutQuart(clamp(t / drawDur, 0, 1));
  // Wrap the line in an SVG sized to fit its bounding box
  const minX = Math.min(x, endX) - 60;
  const minY = Math.min(y, endY) - 60;
  const w = Math.abs(endX - x) + 120;
  const h = Math.abs(endY - y) + 120;
  const sx = x - minX, sy = y - minY;
  const ex = endX - minX, ey = endY - minY;
  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  // Perpendicular offset for curve
  const dx = ex - sx, dy = ey - sy;
  const dist = Math.sqrt(dx*dx + dy*dy);
  const nx = -dy / dist, ny = dx / dist;
  const cx = mx + nx * dist * curve;
  const cy = my + ny * dist * curve;
  const path = `M ${sx} ${sy} Q ${cx} ${cy}, ${ex} ${ey}`;
  // Arrowhead — only draw after main path is mostly done
  const headProg = clamp((prog - 0.7) / 0.3, 0, 1);
  const angle = Math.atan2(ey - cy, ex - cx);
  const headLen = 26;
  const h1x = ex - Math.cos(angle - Math.PI / 6) * headLen * headProg;
  const h1y = ey - Math.sin(angle - Math.PI / 6) * headLen * headProg;
  const h2x = ex - Math.cos(angle + Math.PI / 6) * headLen * headProg;
  const h2y = ey - Math.sin(angle + Math.PI / 6) * headLen * headProg;
  return (
    <svg
      style={{ position: 'absolute', left: minX, top: minY, pointerEvents: 'none', overflow: 'visible' }}
      width={w} height={h}>
      <path d={path}
            stroke={color || PALETTE.red}
            strokeWidth={thickness}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={dist * 1.5}
            strokeDashoffset={dist * 1.5 * (1 - prog)} />
      {headProg > 0 && (
        <React.Fragment>
          <line x1={ex} y1={ey} x2={h1x} y2={h1y} stroke={color || PALETTE.red} strokeWidth={thickness} strokeLinecap="round"/>
          <line x1={ex} y1={ey} x2={h2x} y2={h2y} stroke={color || PALETTE.red} strokeWidth={thickness} strokeLinecap="round"/>
        </React.Fragment>
      )}
    </svg>
  );
}

// Hand-drawn circle around something (animates)
function MarkerCircle({ x, y, rx = 220, ry = 100, color, delay = 0, drawDur = 0.6, thickness = 8, rotate = -3 }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const prog = Easing.easeOutQuart(clamp(t / drawDur, 0, 1));
  const w = rx * 2 + 40;
  const h = ry * 2 + 40;
  const cx = w / 2;
  const cy = h / 2;
  // Open-ended ellipse using path with small overshoot
  const path = `M ${cx + rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx*0.95} ${cy - ry*0.1}`;
  const circumference = Math.PI * (rx + ry);
  return (
    <svg
      style={{
        position: 'absolute', left: x, top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
        pointerEvents: 'none',
      }}
      width={w} height={h}>
      <path d={path} stroke={color || PALETTE.red} strokeWidth={thickness} fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - prog)} />
    </svg>
  );
}

// Marker highlight block (yellow highlighter feel)
function Marker({ x, y, width, height, color, delay = 0 }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const draw = Easing.easeOutQuart(clamp(t / 0.45, 0, 1));
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      width: width * draw,
      height,
      background: color || PALETTE.lime,
      transform: 'translate(-50%, -50%) skew(-6deg)',
      transformOrigin: 'left center',
      opacity: 0.78,
    }}/>
  );
}

// Masking tape strip
function TapeStrip({ x, y, width = 140, height = 30, rotate = -3, color = 'rgba(245, 222, 130, 0.78)', delay = 0 }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const opacity = clamp(t / 0.3, 0, 1);
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      width, height,
      transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
      background: `linear-gradient(90deg, transparent 0%, ${color} 8%, ${color} 92%, transparent 100%)`,
      opacity,
      boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
      pointerEvents: 'none',
    }}/>
  );
}

// Halftone dot overlay — gives photos a printed-editorial feel
function HalftoneOverlay({ opacity = 0.18, size = 6, color = '#213621' }) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      backgroundImage: `radial-gradient(${color} 1px, transparent 1.4px)`,
      backgroundSize: `${size}px ${size}px`,
      opacity,
      mixBlendMode: 'multiply',
      pointerEvents: 'none',
    }}/>
  );
}

// ── Polaroid: a framed image-slot the user can drag a photo onto ───────────

function Polaroid({
  slotId,
  x, y,
  imgWidth = 600, imgHeight = 760,
  rotate = -2,
  tape = 'top',
  caption,
  delay = 0,
  bw = true,
  placeholder = 'Drop B&W photo',
  noFrame = false,
}) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const inT = Easing.easeOutCubic(clamp(t / 0.65, 0, 1));
  const scale = 0.94 + 0.06 * inT;
  const opacity = clamp(t / 0.3, 0, 1);
  const padding = noFrame ? 0 : 16;
  const captionH = caption ? 40 : 0;
  const frameW = imgWidth + padding * 2;
  const frameH = imgHeight + padding * 2 + captionH;
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
      transformOrigin: 'center',
      opacity,
      width: frameW,
      background: noFrame ? 'transparent' : '#fafaf2',
      padding: noFrame ? 0 : padding,
      paddingBottom: noFrame ? 0 : padding + captionH,
      boxShadow: noFrame ? 'none' : '0 16px 36px rgba(33, 54, 33, 0.22), 0 2px 4px rgba(0,0,0,0.08)',
      willChange: 'transform, opacity',
    }}>
      <div style={{ position: 'relative', width: imgWidth, height: imgHeight }}>
        <image-slot
          id={slotId}
          shape="rect"
          placeholder={placeholder}
          style={{
            width: `${imgWidth}px`,
            height: `${imgHeight}px`,
            display: 'block',
            filter: bw ? 'grayscale(1) contrast(1.06)' : 'none',
          }}
        />
        <HalftoneOverlay opacity={0.12} size={5}/>
      </div>
      {caption && (
        <div style={{
          marginTop: 14,
          fontFamily: FONTS.mono,
          fontSize: 16,
          fontWeight: 600,
          color: PALETTE.ink,
          textAlign: 'left',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          opacity: 0.7,
        }}>{caption}</div>
      )}
      {tape && (
        <div style={{
          position: 'absolute',
          ...(tape === 'top' ? { top: -14, left: '50%', transform: 'translateX(-50%) rotate(-3deg)' }
              : tape === 'tl' ? { top: -16, left: 20, transform: 'rotate(-12deg)' }
              : tape === 'tr' ? { top: -16, right: 20, transform: 'rotate(8deg)' }
              : { top: -14, left: '50%', transform: 'translateX(-50%)' }),
          width: 110, height: 28,
          background: 'linear-gradient(90deg, transparent 0%, rgba(245, 222, 130, 0.78) 8%, rgba(245, 222, 130, 0.78) 92%, transparent 100%)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
          pointerEvents: 'none',
        }}/>
      )}
    </div>
  );
}

// Full-bleed background image-slot for hero shots
function BackgroundPhoto({ slotId, opacity = 0.5, delay = 0, bw = true, placeholder = 'Background photo' }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const fade = Easing.easeOutCubic(clamp(t / 0.6, 0, 1));
  const scale = 1.04 - 0.04 * fade;
  return (
    <div style={{
      position: 'absolute', inset: 0,
      opacity: fade * opacity,
      transform: `scale(${scale})`,
      pointerEvents: 'none',
    }}>
      <image-slot
        id={slotId}
        shape="rect"
        placeholder={placeholder}
        style={{
          width: '100%', height: '100%', display: 'block',
          filter: bw ? 'grayscale(1) contrast(1.08)' : 'none',
        }}
      />
      <HalftoneOverlay opacity={0.18} size={7}/>
    </div>
  );
}

// ── Iconographic primitives (kept from v1 for transitions) ─────────────────

// A simple geometric TV
function TVPictogram({ x, y, size = 320, withStatic = false, color }) {
  const { localTime } = useSprite();
  const cells = React.useMemo(() => {
    const c = [];
    for (let r = 0; r < 9; r++) for (let i = 0; i < 14; i++) c.push({ r, i, key: `${r}-${i}` });
    return c;
  }, []);
  const tick = Math.floor(localTime * 12);
  const seedFn = (k) => ((k * 9301 + tick * 49297) % 233280) / 233280;
  const w = size, h = size * 0.72;
  const inkC = color || PALETTE.ink;
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      transform: 'translate(-50%, -50%)',
      width: w, height: h + 60,
    }}>
      <div style={{ position: 'absolute', left: '50%', top: 0, width: 4, height: 60, background: inkC, transform: 'translateX(-12px) rotate(-18deg)', transformOrigin: 'bottom' }}/>
      <div style={{ position: 'absolute', left: '50%', top: 0, width: 4, height: 60, background: inkC, transform: 'translateX(8px) rotate(18deg)', transformOrigin: 'bottom' }}/>
      <div style={{
        position: 'absolute', left: 0, top: 50,
        width: w, height: h,
        background: inkC,
        borderRadius: 14,
        padding: 14, boxSizing: 'border-box',
      }}>
        <div style={{
          width: '100%', height: '100%',
          background: '#1a1a1c',
          borderRadius: 6,
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(14, 1fr)',
          gridTemplateRows: 'repeat(9, 1fr)',
        }}>
          {withStatic && cells.map(c => {
            const v = seedFn(c.r * 31 + c.i);
            return <div key={c.key} style={{ background: `rgba(255,255,255,${v * 0.5})` }}/>;
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: w * 0.18, top: 50 + h, width: 6, height: 24, background: inkC, transform: 'rotate(20deg)', transformOrigin: 'top' }}/>
      <div style={{ position: 'absolute', left: w * 0.82 - 6, top: 50 + h, width: 6, height: 24, background: inkC, transform: 'rotate(-20deg)', transformOrigin: 'top' }}/>
    </div>
  );
}

// Speech bubble
function SpeechBubble({ x, y, text, color, bg, size = 32, delay = 0, tail = 'left' }) {
  const { localTime } = useSprite();
  const t = Math.max(0, localTime - delay);
  const inT = Easing.easeOutBack(clamp(t / 0.3, 0, 1));
  const scale = 0.6 + 0.4 * inT;
  const opacity = clamp(t / 0.15, 0, 1);
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      transform: `translate(-50%, -100%) scale(${scale})`,
      opacity,
      background: bg || PALETTE.ink,
      color: color || PALETTE.bg,
      padding: '14px 24px',
      borderRadius: 22,
      fontFamily: FONTS.body,
      fontWeight: 600,
      fontSize: size,
      whiteSpace: 'nowrap',
      transformOrigin: tail === 'left' ? 'bottom left' : 'bottom right',
    }}>
      {text}
      <div style={{
        position: 'absolute',
        bottom: -8, [tail]: 16,
        width: 0, height: 0,
        borderLeft: '10px solid transparent',
        borderRight: '10px solid transparent',
        borderTop: `12px solid ${bg || PALETTE.ink}`,
      }}/>
    </div>
  );
}

Object.assign(window, {
  PALETTE, FONTS,
  StompWord, Caption, NumberMarker, SectionTag,
  ScribbleStrike, MarkerArrow, MarkerCircle, Marker, TapeStrip, HalftoneOverlay,
  Polaroid, BackgroundPhoto,
  TVPictogram, SpeechBubble,
});
