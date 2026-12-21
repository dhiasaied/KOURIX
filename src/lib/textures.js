import * as THREE from 'three';

/** All surface detail is painted on canvases at start-up: no image downloads. */
function canvas(w, h, draw, { repeat = true, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

/** One seat per tile: dark gap, backrest highlight on the riser half, seat pan on the tread half. */
export const seatTexture = () => canvas(64, 64, (g, w, h) => {
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); // concrete
  // riser half (v 0..0.5 is the bottom of the canvas in UV space -> draw at the bottom)
  g.fillStyle = '#ffffff';
  g.fillRect(6, h * 0.5, w - 12, h * 0.42); // seat back
  g.fillStyle = '#e6e6e6';
  g.fillRect(8, h * 0.12, w - 16, h * 0.3); // seat pan
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(6, h * 0.88, w - 12, 3);
});

export function pitchTexture() {
  // 105 x 68 m pitch plus a 4 m run-off, 20 px per metre.
  const M = 4, W = 105 + M * 2, H = 68 + M * 2, k = 20;
  return canvas(W * k, H * k, (g) => {
    const px = (m) => m * k;
    const stripes = 18;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 ? '#3f8a2f' : '#4a9a37';
      g.fillRect(px(M + (105 / stripes) * i), 0, px(105 / stripes) + 1, px(H));
    }
    g.fillStyle = '#3c8530'; g.fillRect(0, 0, px(M), px(H)); g.fillRect(px(M + 105), 0, px(M), px(H));
    // grass grain
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      g.fillRect(rnd() * px(W), rnd() * px(H), 2, 2);
    }
    g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = px(0.12);
    g.save(); g.translate(px(M), px(M));
    const L = 105, Hh = 68;
    g.strokeRect(0, 0, px(L), px(Hh));
    g.beginPath(); g.moveTo(px(L / 2), 0); g.lineTo(px(L / 2), px(Hh)); g.stroke();
    g.beginPath(); g.arc(px(L / 2), px(Hh / 2), px(9.15), 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(px(L / 2), px(Hh / 2), px(0.3), 0, Math.PI * 2); g.fill();
    for (const side of [0, 1]) {
      const x = side ? L : 0, d = side ? -1 : 1;
      g.strokeRect(px(side ? L - 16.5 : 0), px(Hh / 2 - 20.16), px(16.5), px(40.32));
      g.strokeRect(px(side ? L - 5.5 : 0), px(Hh / 2 - 9.16), px(5.5), px(18.32));
      g.beginPath(); g.arc(px(x + d * 11), px(Hh / 2), px(0.3), 0, Math.PI * 2); g.fill();
      g.beginPath();
      const a = Math.acos(5.5 / 9.15);
      if (side) g.arc(px(x - 11), px(Hh / 2), px(9.15), Math.PI - a, Math.PI + a);
      else g.arc(px(x + 11), px(Hh / 2), px(9.15), -a, a);
      g.stroke();
      for (const y of [0, Hh]) {
        g.beginPath(); g.arc(px(x), px(y), px(1), 0, Math.PI * 2); g.stroke();
      }
    }
    g.restore();
  }, { repeat: false, aniso: 16 });
}

/** Across the track: v=0 inner kerb, v=1 outer edge. Eight lanes plus margins. */
export const trackTexture = () => canvas(512, 256, (g, w, h) => {
  g.fillStyle = '#b4473b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,220,200,0.06)' : 'rgba(60,10,5,0.08)';
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i <= 8; i++) g.fillRect(0, h * (0.04 + i * 0.115), w, 2);
});

export const apronTexture = () => canvas(256, 256, (g, w, h) => {
  g.fillStyle = '#c99f78'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(90,50,20,0.07)';
    g.fillRect(rnd() * w, rnd() * h, 3, 3);
  }
});

/** Concourse band between the tiers: white piers with dark arched openings. */
export const concourseTexture = () => canvas(256, 128, (g, w, h) => {
  g.fillStyle = '#e9e4dc'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2b33';
  const ow = w * 0.62, ox = (w - ow) / 2, top = h * 0.3;
  g.beginPath();
  g.moveTo(ox, h); g.lineTo(ox, top + ow / 2);
  g.arc(w / 2, top + ow / 2, ow / 2, Math.PI, 0); g.lineTo(ox + ow, h); g.fill();
  g.fillStyle = '#d6d0c6'; g.fillRect(0, 0, w, 10);
});

/** Outer facade, one 12 m bay: cream plinth, dark open concourses, grey X bracing, blue ring beam. */
export function facadeTexture(emissive = false) {
  return canvas(256, 512, (g, w, h) => {
    const y = (m) => h - (m / 42) * h; // 42 m tall wall, v up
    if (emissive) {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffcf8a';
      g.fillRect(w * 0.1, y(18), w * 0.8, y(16) - y(18));
      g.fillRect(w * 0.1, y(31), w * 0.8, y(29) - y(31));
      g.fillStyle = '#9fc4ff';
      g.fillRect(w * 0.25, y(5.2), w * 0.5, y(1.2) - y(5.2));
      return;
    }
    g.fillStyle = '#3a3d47'; g.fillRect(0, 0, w, h); // shadowed openwork
    // floors
    g.fillStyle = '#c9c6c0';
    for (const m of [7.5, 15, 22.5, 30]) g.fillRect(0, y(m + 0.6), w, y(m) - y(m + 0.6));
    // X bracing
    g.strokeStyle = '#b9bcc4'; g.lineWidth = 7;
    for (const [a, b] of [[7.5, 22.5], [22.5, 37]]) {
      g.beginPath(); g.moveTo(0, y(a)); g.lineTo(w, y(b)); g.moveTo(w, y(a)); g.lineTo(0, y(b)); g.stroke();
    }
    // columns
    g.fillStyle = '#d8d5cf'; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h);
    // yellow panels and cream plinth with a blue arched door
    g.fillStyle = '#e8c55a'; g.fillRect(w * 0.08, y(13.5), w * 0.3, y(8.5) - y(13.5));
    g.fillStyle = '#ebe3d2'; g.fillRect(0, y(7.5), w, h - y(7.5));
    g.fillStyle = '#2f5fb3';
    const dw = w * 0.36, dx = (w - dw) / 2;
    g.beginPath(); g.moveTo(dx, h); g.lineTo(dx, y(4.5)); g.arc(w / 2, y(4.5), dw / 2, Math.PI, 0); g.lineTo(dx + dw, h); g.fill();
    // blue ring beam under the roof
    g.fillStyle = '#2457b8'; g.fillRect(0, y(39.2), w, y(37) - y(39.2));
    g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, w, y(39.2));
  });
}

/** Around-the-pitch LED boards with fictional sponsors. */
export function boardsTexture() {
  const names = ['KOURIX', 'JASMINE AIR', 'CARTHAGO BANK', 'SAHEL MOBILE', 'KOURIX', 'MEDINA COLA', 'DJERBA TOURS', 'ATLAS TYRES'];
  const colors = [['#e70013', '#fff'], ['#0b2d6b', '#fff'], ['#fff', '#0b2d6b'], ['#f4c430', '#1a1a1a'], ['#08101f', '#ff3b4a'], ['#c8102e', '#fff'], ['#00a19a', '#fff'], ['#1a1a1a', '#f4c430']];
  return canvas(names.length * 256, 32, (g) => {
    names.forEach((n, i) => {
      g.fillStyle = colors[i][0]; g.fillRect(i * 256, 0, 256, 32);
      g.fillStyle = colors[i][1]; g.font = '800 20px "Unbounded Variable", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(n, i * 256 + 128, 17);
    });
  });
}

/** Tunisian flag: red field, white disc, red crescent and five-pointed star. */
export const flagTexture = () => canvas(600, 400, (g, w, h) => {
  g.fillStyle = '#e70013'; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = h / 4;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e70013'; g.beginPath(); g.arc(cx, cy, R * 0.75, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + R * 0.25, cy, R * 0.6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e70013';
  const sx = cx + R * 0.18, sr = R * 0.48;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? sr * 0.382 : sr;
    g.lineTo(sx + Math.cos(a + Math.PI / 2) * rr, cy + Math.sin(a + Math.PI / 2) * rr);
  }
  g.closePath(); g.fill();
}, { repeat: false });

/** Scoreboard: daytime welcome or a live score. Returns {texture, draw(mode, minute)}. */
export function screenTexture() {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 320;
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const draw = (night, minute = 67) => {
    g.fillStyle = '#05070d'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#0d1426'; g.fillRect(14, 14, c.width - 28, c.height - 28);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!night) {
      g.fillStyle = '#fff'; g.font = '800 96px "Unbounded Variable", sans-serif';
      g.fillText('KOURIX', c.width / 2, 130);
      g.fillStyle = '#ff3b4a'; g.font = '600 34px "Manrope Variable", sans-serif';
      g.fillText('WELCOME TO RADÈS', c.width / 2, 225);
    } else {
      g.fillStyle = '#e70013'; g.fillRect(40, 60, 250, 130);
      g.fillStyle = '#f4c430'; g.fillRect(c.width - 290, 60, 250, 130);
      g.fillStyle = '#fff'; g.font = '800 64px "Unbounded Variable", sans-serif';
      g.fillText('KRX', 165, 125);
      g.fillStyle = '#111'; g.fillText('SFX', c.width - 165, 125);
      g.fillStyle = '#fff'; g.font = '800 96px "Unbounded Variable", sans-serif';
      g.fillText('2 – 1', c.width / 2, 125);
      g.font = '600 38px "JetBrains Mono", monospace'; g.fillStyle = '#7fe08a';
      g.fillText(`${minute}:00`, c.width / 2, 250);
    }
    t.needsUpdate = true;
  };
  draw(false);
  return { texture: t, draw };
}

/** Grounds round the stadium: dusty lots, pink plaza paving and service roads. 1 px = 1 m. */
export const groundTexture = () => canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#c6a57a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(${150 + rnd() * 60},${110 + rnd() * 40},${70 + rnd() * 30},0.35)`;
    g.fillRect(rnd() * w, rnd() * h, 40 + rnd() * 160, 40 + rnd() * 160);
  }
  for (let i = 0; i < 30000; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,240,220,0.06)' : 'rgba(80,50,20,0.06)';
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.fillStyle = '#7c7a76';
  g.fillRect(0, h * 0.5 - 380, w, 14); g.fillRect(0, h * 0.5 + 330, w, 14);
  g.fillRect(w * 0.5 - 360, 0, 14, h); g.fillRect(w * 0.5 + 360, 0, 14, h);
  g.fillRect(w * 0.5 - 12, 0, 24, h * 0.5);
});

export const plazaTexture = () => canvas(256, 256, (g, w, h) => {
  g.fillStyle = '#c79c95'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2;
  for (let i = 0; i < w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(80,40,40,0.06)';
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
});

/** Main entrance block: cream wall with a row of tall blue arched windows. */
export const entranceTexture = (emissive = false) => canvas(512, 256, (g, w, h) => {
  g.fillStyle = emissive ? '#000' : '#eadfca'; g.fillRect(0, 0, w, h);
  const n = 6, ww = w / n;
  for (let i = 0; i < n; i++) {
    const cx = i * ww + ww / 2, bw = ww * 0.46, top = h * 0.28;
    g.fillStyle = emissive ? '#ffd9a0' : '#2c5cb0';
    g.beginPath(); g.moveTo(cx - bw / 2, h * 0.92); g.lineTo(cx - bw / 2, top + bw / 2);
    g.arc(cx, top + bw / 2, bw / 2, Math.PI, 0); g.lineTo(cx + bw / 2, h * 0.92); g.fill();
    if (!emissive) {
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, h * 0.92); g.stroke();
    }
  }
  if (!emissive) { g.fillStyle = '#d9c9a8'; g.fillRect(0, h * 0.92, w, h * 0.08); g.fillRect(0, 0, w, h * 0.08); }
});
