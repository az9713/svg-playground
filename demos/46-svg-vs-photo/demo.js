import { initDemo } from '../../shared/demo-contract.js';

const NS = 'http://www.w3.org/2000/svg';

// ─── Round definitions ────────────────────────────────────────────────────
// Each round has: title, description, and two builder functions:
//   buildSVG() → returns SVG element
//   buildRaster() → draws on a canvas and returns it

const ROUNDS = [
  // ── Round 1: Orange ────────────────────────────────────────────────────
  {
    id: 'orange',
    label: 'A Fresh Orange',
    question: 'Which image is the SVG recreation with gradients and filters?',
    buildSVG() {
      const svg = makeSVG(280, 220);
      svg.innerHTML = `
<defs>
  <radialGradient id="or-skin" cx="42%" cy="38%" r="55%">
    <stop offset="0%" stop-color="#ffe566"/>
    <stop offset="30%" stop-color="#ffaa00"/>
    <stop offset="70%" stop-color="#e06000"/>
    <stop offset="100%" stop-color="#a03000"/>
  </radialGradient>
  <radialGradient id="or-shine" cx="38%" cy="30%" r="35%">
    <stop offset="0%" stop-color="rgba(255,255,220,0.55)"/>
    <stop offset="100%" stop-color="rgba(255,255,220,0)"/>
  </radialGradient>
  <radialGradient id="or-shadow" cx="50%" cy="50%" r="50%">
    <stop offset="60%" stop-color="rgba(0,0,0,0)"/>
    <stop offset="100%" stop-color="rgba(0,0,0,0.35)"/>
  </radialGradient>
  <filter id="or-tex" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.65 0.5" numOctaves="4" seed="3" result="noise"/>
    <feColorMatrix type="saturate" values="0" result="gray"/>
    <feBlend in="SourceGraphic" in2="gray" mode="multiply" result="textured"/>
    <feComposite in="textured" in2="SourceGraphic" operator="in"/>
  </filter>
  <filter id="or-drop">
    <feDropShadow dx="6" dy="10" stdDeviation="6" flood-color="rgba(0,0,0,0.4)"/>
  </filter>
  <clipPath id="or-clip"><circle cx="140" cy="105" r="80"/></clipPath>
</defs>
<rect width="280" height="220" fill="#f0f8e8"/>
<ellipse cx="140" cy="205" rx="72" ry="10" fill="rgba(0,0,0,0.12)"/>
<circle cx="140" cy="105" r="80" fill="url(#or-skin)" filter="url(#or-drop)"/>
<circle cx="140" cy="105" r="80" fill="url(#or-tex)" clip-path="url(#or-clip)" opacity="0.4"/>
<circle cx="140" cy="105" r="80" fill="url(#or-shadow)"/>
<circle cx="140" cy="105" r="80" fill="url(#or-shine)"/>
<!-- Navel -->
<ellipse cx="140" cy="185" rx="8" ry="5" fill="rgba(120,40,0,0.35)"/>
<path d="M138,183 Q140,187 142,183" stroke="rgba(80,20,0,0.4)" stroke-width="1.2" fill="none"/>
<!-- Stem -->
<path d="M140,28 Q135,18 132,10" stroke="#4a7a20" stroke-width="3" fill="none" stroke-linecap="round"/>
<!-- Leaf -->
<path d="M132,10 Q120,8 118,20 Q125,16 132,22 Q130,14 132,10" fill="#5a8a25"/>
`;
      return svg;
    },
    buildRaster() {
      const canvas = makeCanvas(280, 220);
      const ctx = canvas.getContext('2d');
      // Background
      ctx.fillStyle = '#f0f8e8';
      ctx.fillRect(0, 0, 280, 220);
      // Shadow
      ctx.save();
      ctx.filter = 'blur(8px)';
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(140, 200, 72, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Orange body
      const grad = ctx.createRadialGradient(118, 85, 5, 140, 105, 80);
      grad.addColorStop(0, '#ffe566');
      grad.addColorStop(0.3, '#ffaa00');
      grad.addColorStop(0.7, '#e06000');
      grad.addColorStop(1, '#a03000');
      ctx.beginPath();
      ctx.arc(140, 105, 80, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      // Texture noise via pixel manipulation
      const img = ctx.getImageData(60, 25, 160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = (Math.random() - 0.5) * 18;
        img.data[i]     = Math.max(0, Math.min(255, img.data[i] + n));
        img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n * 0.7));
        img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n * 0.3));
      }
      ctx.putImageData(img, 60, 25);
      // Shine
      const shine = ctx.createRadialGradient(110, 75, 0, 110, 75, 48);
      shine.addColorStop(0, 'rgba(255,255,220,0.5)');
      shine.addColorStop(1, 'rgba(255,255,220,0)');
      ctx.beginPath();
      ctx.arc(140, 105, 80, 0, Math.PI * 2);
      ctx.fillStyle = shine;
      ctx.fill();
      // Stem
      ctx.strokeStyle = '#4a7a20';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(140, 28);
      ctx.quadraticCurveTo(135, 18, 132, 10);
      ctx.stroke();
      // Leaf
      ctx.fillStyle = '#5a8a25';
      ctx.beginPath();
      ctx.moveTo(132, 10);
      ctx.quadraticCurveTo(120, 8, 118, 20);
      ctx.quadraticCurveTo(125, 16, 132, 22);
      ctx.quadraticCurveTo(130, 14, 132, 10);
      ctx.fill();
      return canvas;
    },
  },

  // ── Round 2: Geometric Pattern ────────────────────────────────────────
  {
    id: 'geo',
    label: 'Geometric Pattern',
    question: 'Which one is built from pure SVG paths and gradients?',
    buildSVG() {
      const svg = makeSVG(280, 220);
      // Build hexagonal tile pattern with gradients
      const defs = `
<defs>
  <linearGradient id="geo-g1" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#00d4ff"/>
    <stop offset="100%" stop-color="#7b2fff"/>
  </linearGradient>
  <linearGradient id="geo-g2" x1="1" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#ff2d55"/>
    <stop offset="100%" stop-color="#ffaa00"/>
  </linearGradient>
  <linearGradient id="geo-g3" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0%" stop-color="#00b894"/>
    <stop offset="100%" stop-color="#00d4ff"/>
  </linearGradient>
  <filter id="geo-glow">
    <feGaussianBlur stdDeviation="2" result="blur"/>
    <feComposite in="SourceGraphic" in2="blur" operator="over"/>
  </filter>
</defs>
<rect width="280" height="220" fill="#0a0a1a"/>
`;
      // Generate hex grid
      const hexes = [];
      const R = 28;
      const h = R * Math.sqrt(3);
      const grads = ['url(#geo-g1)', 'url(#geo-g2)', 'url(#geo-g3)'];
      for (let row = -1; row < 5; row++) {
        for (let col = -1; col < 6; col++) {
          const cx = col * R * 1.5 + (row % 2 === 0 ? 0 : R * 0.75) + 28;
          const cy = row * h * 0.5 + 30;
          const pts = [];
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            pts.push(`${(cx + Math.cos(a) * (R - 2)).toFixed(1)},${(cy + Math.sin(a) * (R - 2)).toFixed(1)}`);
          }
          const gi = (row * 3 + col) % 3;
          const op = 0.5 + ((row + col) % 3) * 0.15;
          hexes.push(`<polygon points="${pts.join(' ')}" fill="${grads[gi]}" opacity="${op.toFixed(2)}"/>`);
        }
      }
      // Strokes
      const strokes = [];
      for (let row = -1; row < 5; row++) {
        for (let col = -1; col < 6; col++) {
          const cx = col * R * 1.5 + (row % 2 === 0 ? 0 : R * 0.75) + 28;
          const cy = row * h * 0.5 + 30;
          const pts = [];
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            pts.push(`${(cx + Math.cos(a) * (R - 2)).toFixed(1)},${(cy + Math.sin(a) * (R - 2)).toFixed(1)}`);
          }
          strokes.push(`<polygon points="${pts.join(' ')}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="0.8"/>`);
        }
      }
      svg.innerHTML = defs + hexes.join('\n') + strokes.join('\n');
      return svg;
    },
    buildRaster() {
      const canvas = makeCanvas(280, 220);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, 280, 220);
      const R = 28;
      const h = R * Math.sqrt(3);
      const gradDefs = [
        ['#00d4ff', '#7b2fff'],
        ['#ff2d55', '#ffaa00'],
        ['#00b894', '#00d4ff'],
      ];
      for (let row = -1; row < 5; row++) {
        for (let col = -1; col < 6; col++) {
          const cx = col * R * 1.5 + (row % 2 === 0 ? 0 : R * 0.75) + 28;
          const cy = row * h * 0.5 + 30;
          const gi = (row * 3 + col + 99) % 3;
          const op = 0.5 + ((row + col + 99) % 3) * 0.15;
          const grad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
          grad.addColorStop(0, gradDefs[gi][0]);
          grad.addColorStop(1, gradDefs[gi][1]);
          ctx.globalAlpha = op;
          ctx.fillStyle = grad;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            const px = cx + Math.cos(a) * (R - 2);
            const py = cy + Math.sin(a) * (R - 2);
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 0.12;
          ctx.strokeStyle = 'rgba(255,255,255,1)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      return canvas;
    },
  },

  // ── Round 3: Landscape Silhouette ─────────────────────────────────────
  {
    id: 'landscape',
    label: 'Landscape Silhouette',
    question: 'Layers of gradients and paths — which version is pure SVG?',
    buildSVG() {
      const svg = makeSVG(280, 220);
      svg.innerHTML = `
<defs>
  <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#0a0820"/>
    <stop offset="35%" stop-color="#1a1540"/>
    <stop offset="65%" stop-color="#3d1a60"/>
    <stop offset="85%" stop-color="#7a2040"/>
    <stop offset="100%" stop-color="#c04020"/>
  </linearGradient>
  <radialGradient id="ls-moon" cx="72%" cy="22%" r="12%">
    <stop offset="0%" stop-color="#fffbe6"/>
    <stop offset="40%" stop-color="#ffe566"/>
    <stop offset="100%" stop-color="rgba(255,220,80,0)"/>
  </radialGradient>
  <linearGradient id="ls-water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#1a0a30"/>
    <stop offset="100%" stop-color="#050510"/>
  </linearGradient>
  <filter id="ls-glow">
    <feGaussianBlur stdDeviation="3" result="b"/>
    <feComposite in="SourceGraphic" in2="b" operator="over"/>
  </filter>
</defs>
<!-- Sky -->
<rect width="280" height="220" fill="url(#ls-sky)"/>
<!-- Moon glow -->
<circle cx="202" cy="48" r="30" fill="url(#ls-moon)" opacity="0.8"/>
<!-- Moon disc -->
<circle cx="202" cy="48" r="14" fill="#fffbe6" filter="url(#ls-glow)"/>
<!-- Stars -->
<circle cx="30"  cy="20" r="1.2" fill="white" opacity="0.9"/>
<circle cx="80"  cy="35" r="0.8" fill="white" opacity="0.7"/>
<circle cx="55"  cy="12" r="1.0" fill="white" opacity="0.85"/>
<circle cx="140" cy="18" r="0.7" fill="white" opacity="0.8"/>
<circle cx="165" cy="30" r="1.1" fill="white" opacity="0.65"/>
<circle cx="240" cy="15" r="0.9" fill="white" opacity="0.75"/>
<circle cx="260" cy="38" r="0.7" fill="white" opacity="0.6"/>
<circle cx="10"  cy="40" r="1.0" fill="white" opacity="0.7"/>
<!-- Far mountains -->
<path d="M0,130 Q40,80 80,110 Q120,85 160,115 Q200,75 240,105 Q260,90 280,108 L280,180 L0,180 Z"
  fill="#120a28"/>
<!-- Mid mountains -->
<path d="M0,155 Q30,125 60,142 Q90,118 130,138 Q165,112 200,135 Q230,120 260,138 Q272,130 280,136 L280,180 L0,180 Z"
  fill="#1a0a38" opacity="0.85"/>
<!-- Water reflection area -->
<rect x="0" y="168" width="280" height="52" fill="url(#ls-water)"/>
<!-- Moon reflection -->
<ellipse cx="202" cy="190" rx="10" ry="4" fill="rgba(255,220,80,0.35)"/>
<line x1="198" y1="168" x2="195" y2="220" stroke="rgba(255,220,80,0.15)" stroke-width="3"/>
<line x1="202" y1="168" x2="202" y2="220" stroke="rgba(255,220,80,0.25)" stroke-width="5"/>
<line x1="206" y1="168" x2="209" y2="220" stroke="rgba(255,220,80,0.15)" stroke-width="3"/>
<!-- Foreground silhouette tree -->
<rect x="15" y="125" width="4" height="55" fill="#080415"/>
<path d="M17,130 Q5,115 12,100 Q17,112 17,100 Q22,115 29,100 Q22,112 17,130" fill="#080415"/>
<!-- Foreground silhouette tree right -->
<rect x="255" y="135" width="3" height="45" fill="#080415"/>
<path d="M256,140 Q246,126 253,112 Q256,124 256,112 Q260,126 267,112 Q260,124 256,140" fill="#080415"/>
`;
      return svg;
    },
    buildRaster() {
      const canvas = makeCanvas(280, 220);
      const ctx = canvas.getContext('2d');
      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, 220);
      sky.addColorStop(0, '#0a0820');
      sky.addColorStop(0.35, '#1a1540');
      sky.addColorStop(0.65, '#3d1a60');
      sky.addColorStop(0.85, '#7a2040');
      sky.addColorStop(1, '#c04020');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 280, 220);
      // Moon glow
      const moonGlow = ctx.createRadialGradient(202, 48, 0, 202, 48, 30);
      moonGlow.addColorStop(0, 'rgba(255,251,230,0.8)');
      moonGlow.addColorStop(0.4, 'rgba(255,229,102,0.6)');
      moonGlow.addColorStop(1, 'rgba(255,220,80,0)');
      ctx.fillStyle = moonGlow;
      ctx.fillRect(170, 20, 64, 56);
      // Moon disc
      ctx.save();
      ctx.filter = 'blur(2px)';
      ctx.fillStyle = '#fffbe6';
      ctx.beginPath();
      ctx.arc(202, 48, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Stars
      const stars = [[30,20,1.2],[80,35,0.8],[55,12,1],[140,18,0.7],[165,30,1.1],[240,15,0.9],[260,38,0.7],[10,40,1]];
      stars.forEach(([x,y,r]) => {
        ctx.fillStyle = 'white';
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // Far mountains
      ctx.fillStyle = '#120a28';
      ctx.beginPath();
      ctx.moveTo(0, 130);
      ctx.quadraticCurveTo(40, 80, 80, 110);
      ctx.quadraticCurveTo(120, 85, 160, 115);
      ctx.quadraticCurveTo(200, 75, 240, 105);
      ctx.quadraticCurveTo(260, 90, 280, 108);
      ctx.lineTo(280, 180); ctx.lineTo(0, 180);
      ctx.fill();
      // Mid mountains
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#1a0a38';
      ctx.beginPath();
      ctx.moveTo(0, 155);
      ctx.quadraticCurveTo(30, 125, 60, 142);
      ctx.quadraticCurveTo(90, 118, 130, 138);
      ctx.quadraticCurveTo(165, 112, 200, 135);
      ctx.quadraticCurveTo(230, 120, 260, 138);
      ctx.quadraticCurveTo(272, 130, 280, 136);
      ctx.lineTo(280, 180); ctx.lineTo(0, 180);
      ctx.fill();
      ctx.globalAlpha = 1;
      // Water
      const water = ctx.createLinearGradient(0, 168, 0, 220);
      water.addColorStop(0, '#1a0a30');
      water.addColorStop(1, '#050510');
      ctx.fillStyle = water;
      ctx.fillRect(0, 168, 280, 52);
      // Moon reflection
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = 'rgba(255,220,80,1)';
      ctx.beginPath();
      ctx.ellipse(202, 190, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // Trees
      ctx.fillStyle = '#080415';
      ctx.fillRect(15, 125, 4, 55);
      ctx.beginPath();
      ctx.moveTo(17, 130);
      ctx.quadraticCurveTo(5, 115, 12, 100);
      ctx.quadraticCurveTo(17, 112, 17, 100);
      ctx.quadraticCurveTo(22, 115, 29, 100);
      ctx.quadraticCurveTo(22, 112, 17, 130);
      ctx.fill();
      ctx.fillRect(255, 135, 3, 45);
      ctx.beginPath();
      ctx.moveTo(256, 140);
      ctx.quadraticCurveTo(246, 126, 253, 112);
      ctx.quadraticCurveTo(256, 124, 256, 112);
      ctx.quadraticCurveTo(260, 126, 267, 112);
      ctx.quadraticCurveTo(260, 124, 256, 140);
      ctx.fill();
      return canvas;
    },
  },

  // ── Round 4: Icon (Shield) ─────────────────────────────────────────────
  {
    id: 'icon',
    label: 'Glowing Shield Icon',
    question: 'Icons are naturally SVG territory — but which one actually is?',
    buildSVG() {
      const svg = makeSVG(280, 220);
      svg.innerHTML = `
<defs>
  <linearGradient id="sh-bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#1a1040"/>
    <stop offset="100%" stop-color="#0a0820"/>
  </linearGradient>
  <linearGradient id="sh-body" x1="0.3" y1="0" x2="0.7" y2="1">
    <stop offset="0%" stop-color="#5040c0"/>
    <stop offset="40%" stop-color="#3020a0"/>
    <stop offset="100%" stop-color="#201060"/>
  </linearGradient>
  <linearGradient id="sh-edge" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#9080ff"/>
    <stop offset="50%" stop-color="#c0b0ff"/>
    <stop offset="100%" stop-color="#7060d0"/>
  </linearGradient>
  <radialGradient id="sh-glow" cx="50%" cy="50%" r="55%">
    <stop offset="0%" stop-color="rgba(120,100,255,0.5)"/>
    <stop offset="100%" stop-color="rgba(60,40,180,0)"/>
  </radialGradient>
  <linearGradient id="sh-check" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#aaffcc"/>
    <stop offset="100%" stop-color="#00d464"/>
  </linearGradient>
  <filter id="sh-outer-glow">
    <feGaussianBlur stdDeviation="8" result="blur"/>
    <feComposite in="SourceGraphic" in2="blur" operator="over"/>
  </filter>
  <filter id="sh-inner-glow">
    <feGaussianBlur stdDeviation="3"/>
  </filter>
</defs>
<!-- Background -->
<rect width="280" height="220" fill="url(#sh-bg)"/>
<!-- Outer glow -->
<path d="M140,28 L190,52 L190,115 Q190,160 140,185 Q90,160 90,115 L90,52 Z"
  fill="rgba(100,80,255,0.3)" filter="url(#sh-outer-glow)"/>
<!-- Shield body -->
<path d="M140,32 L186,54 L186,114 Q186,156 140,180 Q94,156 94,114 L94,54 Z"
  fill="url(#sh-body)" stroke="url(#sh-edge)" stroke-width="2"/>
<!-- Inner glow overlay -->
<path d="M140,32 L186,54 L186,114 Q186,156 140,180 Q94,156 94,114 L94,54 Z"
  fill="url(#sh-glow)" opacity="0.7"/>
<!-- Shine stripe -->
<path d="M116,48 L152,60 L152,80 Q144,90 128,86 L116,74 Z"
  fill="rgba(255,255,255,0.12)"/>
<!-- Checkmark -->
<path d="M116,108 L132,126 L164,92"
  stroke="url(#sh-check)" stroke-width="8" fill="none"
  stroke-linecap="round" stroke-linejoin="round"/>
<!-- Checkmark glow -->
<path d="M116,108 L132,126 L164,92"
  stroke="rgba(0,255,120,0.35)" stroke-width="16" fill="none"
  stroke-linecap="round" stroke-linejoin="round"
  filter="url(#sh-inner-glow)"/>
<!-- Decorative ring -->
<circle cx="140" cy="110" r="65" fill="none" stroke="rgba(150,130,255,0.1)" stroke-width="1.5"/>
<circle cx="140" cy="110" r="72" fill="none" stroke="rgba(150,130,255,0.06)" stroke-width="1"/>
<!-- Bottom label -->
<text x="140" y="210" text-anchor="middle"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="11"
  fill="rgba(200,190,255,0.5)" letter-spacing="2">PROTECTED</text>
`;
      return svg;
    },
    buildRaster() {
      const canvas = makeCanvas(280, 220);
      const ctx = canvas.getContext('2d');
      // Background
      const bg = ctx.createLinearGradient(0, 0, 280, 220);
      bg.addColorStop(0, '#1a1040');
      bg.addColorStop(1, '#0a0820');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 280, 220);

      function shieldPath(c) {
        c.beginPath();
        c.moveTo(140, 32);
        c.lineTo(186, 54);
        c.lineTo(186, 114);
        c.bezierCurveTo(186, 156, 163, 172, 140, 180);
        c.bezierCurveTo(117, 172, 94, 156, 94, 114);
        c.lineTo(94, 54);
        c.closePath();
      }

      // Outer glow
      ctx.save();
      ctx.filter = 'blur(10px)';
      ctx.fillStyle = 'rgba(100,80,255,0.35)';
      shieldPath(ctx);
      ctx.fill();
      ctx.restore();

      // Body gradient
      const body = ctx.createLinearGradient(98, 32, 182, 180);
      body.addColorStop(0, '#5040c0');
      body.addColorStop(0.4, '#3020a0');
      body.addColorStop(1, '#201060');
      ctx.fillStyle = body;
      shieldPath(ctx);
      ctx.fill();

      // Edge stroke
      const edge = ctx.createLinearGradient(94, 110, 186, 110);
      edge.addColorStop(0, '#9080ff');
      edge.addColorStop(0.5, '#c0b0ff');
      edge.addColorStop(1, '#7060d0');
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      shieldPath(ctx);
      ctx.stroke();

      // Shine
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.moveTo(116, 48); ctx.lineTo(152, 60); ctx.lineTo(152, 80);
      ctx.quadraticCurveTo(144, 90, 128, 86); ctx.lineTo(116, 74);
      ctx.closePath();
      ctx.fill();

      // Checkmark glow
      ctx.save();
      ctx.filter = 'blur(5px)';
      ctx.strokeStyle = 'rgba(0,255,120,0.35)';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(116, 108); ctx.lineTo(132, 126); ctx.lineTo(164, 92);
      ctx.stroke();
      ctx.restore();

      // Checkmark
      const ck = ctx.createLinearGradient(116, 108, 164, 92);
      ck.addColorStop(0, '#aaffcc');
      ck.addColorStop(1, '#00d464');
      ctx.strokeStyle = ck;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(116, 108); ctx.lineTo(132, 126); ctx.lineTo(164, 92);
      ctx.stroke();

      // Ring
      ctx.strokeStyle = 'rgba(150,130,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(140, 110, 65, 0, Math.PI * 2);
      ctx.stroke();

      // Label
      ctx.fillStyle = 'rgba(200,190,255,0.5)';
      ctx.font = '11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.letterSpacing = '2px';
      ctx.fillText('PROTECTED', 140, 210);

      return canvas;
    },
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────
function makeSVG(w, h) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('xmlns', NS);
  svg.style.width = '100%';
  svg.style.height = '220px';
  return svg;
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.style.width = '100%';
  canvas.style.height = '220px';
  return canvas;
}

// ─── App State ────────────────────────────────────────────────────────────
let score = 0;
let totalGuesses = 0;
let zoomLevel = 1;
const roundStates = ROUNDS.map(() => ({
  revealed: false,
  svgOnLeft: Math.random() < 0.5, // randomize which side SVG is on
  guessed: null, // 'left' | 'right' | null
}));

// ─── Build UI ─────────────────────────────────────────────────────────────
function buildRoundCards() {
  const list = document.getElementById('round-list');
  list.innerHTML = '';

  ROUNDS.forEach((round, ri) => {
    const state = roundStates[ri];
    const card = document.createElement('div');
    card.className = 'round-card';
    card.dataset.ri = ri;

    // Header
    const header = document.createElement('div');
    header.className = 'round-header';
    header.innerHTML = `
      <span class="round-number">Round ${ri + 1}</span>
      <span class="round-label">${round.label}</span>
      <span class="round-result" id="result-${ri}"></span>
    `;
    card.appendChild(header);

    // Pair
    const pair = document.createElement('div');
    pair.className = 'pair-wrap';

    const leftIssvg = state.svgOnLeft;

    ['left', 'right'].forEach(side => {
      const isSVG = (side === 'left') === leftIssvg;
      const slot = document.createElement('div');
      slot.className = 'pair-slot';
      slot.dataset.side = side;
      slot.dataset.issvg = isSVG ? '1' : '0';

      const zoomInner = document.createElement('div');
      zoomInner.className = 'zoom-inner';
      zoomInner.id = `zoom-${ri}-${side}`;
      zoomInner.style.transform = `scale(${zoomLevel})`;

      // Build the actual image element
      if (isSVG) {
        const svgEl = round.buildSVG();
        zoomInner.appendChild(svgEl);
      } else {
        const canvasEl = round.buildRaster();
        zoomInner.appendChild(canvasEl);
      }

      // Label (hidden until revealed)
      const label = document.createElement('div');
      label.className = 'slot-label';
      label.id = `label-${ri}-${side}`;
      label.textContent = side === 'left' ? 'A' : 'B';

      // Reveal badge
      const badge = document.createElement('div');
      badge.className = 'reveal-badge';
      badge.id = `badge-${ri}-${side}`;
      badge.textContent = isSVG ? 'SVG' : 'RASTER';

      // Guess overlay
      const overlay = document.createElement('div');
      overlay.className = 'guess-overlay';
      const guessBtn = document.createElement('button');
      guessBtn.className = 'guess-btn';
      guessBtn.textContent = 'This is SVG';
      guessBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.revealed && state.guessed === null) {
          onGuess(ri, side, isSVG);
        }
      });
      overlay.appendChild(guessBtn);

      slot.appendChild(zoomInner);
      slot.appendChild(label);
      slot.appendChild(badge);
      slot.appendChild(overlay);
      pair.appendChild(slot);
    });

    card.appendChild(pair);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'round-footer';
    footer.innerHTML = `
      <span class="round-question">${round.question}</span>
      <button class="btn-reveal" id="reveal-btn-${ri}" ${state.revealed ? 'disabled' : ''}>
        ${state.revealed ? 'Revealed' : 'Reveal Answer'}
      </button>
    `;
    card.appendChild(footer);

    document.getElementById(`reveal-btn-${ri}`)?.addEventListener?.('click', () => {
      revealRound(ri);
    });
    // Re-attach after innerHTML
    list.appendChild(card);
  });

  // Re-attach reveal button listeners after DOM insertion
  ROUNDS.forEach((round, ri) => {
    const btn = document.getElementById(`reveal-btn-${ri}`);
    if (btn && !roundStates[ri].revealed) {
      btn.addEventListener('click', () => revealRound(ri));
    }
  });
}

// ─── Guess handler ────────────────────────────────────────────────────────
function onGuess(ri, side, isSVG) {
  const state = roundStates[ri];
  if (state.guessed !== null) return;
  state.guessed = side;

  totalGuesses++;
  const correct = isSVG; // they clicked this side and said it's SVG; correct if it actually is
  if (correct) score++;

  const resultEl = document.getElementById(`result-${ri}`);
  if (resultEl) {
    resultEl.textContent = correct ? 'Correct!' : 'Wrong!';
    resultEl.className = 'round-result ' + (correct ? 'correct' : 'wrong');
  }

  // Highlight the clicked slot
  const card = document.querySelector(`.round-card[data-ri="${ri}"]`);
  if (card) {
    const slots = card.querySelectorAll('.pair-slot');
    slots.forEach(slot => {
      if (slot.dataset.side === side) {
        slot.classList.add(correct ? 'correct-guess' : 'wrong-guess');
      }
    });
  }

  updateScore();
  // Auto-reveal after guess
  revealRound(ri);
}

// ─── Reveal ───────────────────────────────────────────────────────────────
function revealRound(ri) {
  const state = roundStates[ri];
  state.revealed = true;

  const card = document.querySelector(`.round-card[data-ri="${ri}"]`);
  if (!card) return;

  // Show badges
  const slots = card.querySelectorAll('.pair-slot');
  slots.forEach(slot => {
    slot.classList.add('revealed');
    const side = slot.dataset.side;
    const badge = document.getElementById(`badge-${ri}-${side}`);
    if (badge) badge.style.display = 'block';
    const label = document.getElementById(`label-${ri}-${side}`);
    if (label) label.textContent = slot.dataset.issvg === '1' ? 'SVG' : 'Raster';
  });

  const revealBtn = document.getElementById(`reveal-btn-${ri}`);
  if (revealBtn) {
    revealBtn.textContent = 'Revealed';
    revealBtn.disabled = true;
  }
}

// ─── Zoom ─────────────────────────────────────────────────────────────────
function applyZoom(z) {
  zoomLevel = z;
  document.querySelectorAll('.zoom-inner').forEach(el => {
    el.style.transform = `scale(${z})`;
  });
  document.getElementById('zoom-display').textContent = z.toFixed(1) + 'x';
}

document.getElementById('global-zoom').addEventListener('input', (e) => {
  applyZoom(parseFloat(e.target.value));
});

// ─── Score ────────────────────────────────────────────────────────────────
function updateScore() {
  document.getElementById('score-display').textContent = `${score} / ${totalGuesses}`;
  const pct = totalGuesses > 0 ? Math.round((score / totalGuesses) * 100) : null;
  const msg = totalGuesses === 0
    ? 'Click "This is SVG" on the image you think is the vector version.'
    : pct >= 75 ? 'Great eye! You can spot SVG quality.'
    : pct >= 50 ? 'Not bad — keep practicing your SVG eye!'
    : 'The differences are subtle — try zooming in after revealing!';
  document.getElementById('status-msg').textContent = msg;
}

// ─── Reset ────────────────────────────────────────────────────────────────
document.getElementById('btn-reset').addEventListener('click', () => {
  score = 0;
  totalGuesses = 0;
  zoomLevel = 1;
  document.getElementById('global-zoom').value = 1;
  ROUNDS.forEach((_, ri) => {
    roundStates[ri].revealed = false;
    roundStates[ri].guessed = null;
    roundStates[ri].svgOnLeft = Math.random() < 0.5;
  });
  buildRoundCards();
  applyZoom(1);
  updateScore();
});

// ─── Init ─────────────────────────────────────────────────────────────────
buildRoundCards();
updateScore();

initDemo({
  onSkinChange() {},
  onCodeUpdate() {},
});
