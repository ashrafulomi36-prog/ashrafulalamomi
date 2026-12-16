/** CPU-generated target shapes for the particle morph. All arrays are N*3 floats. */
export type ShapeSet = { a: Float32Array; b: Float32Array; c: Float32Array; d: Float32Array; rand: Float32Array };

const rnd = (a = 1) => (Math.random() - 0.5) * a;

function textPoints(text: string, n: number, width: number): Float32Array {
  const W = 1024, H = 380;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 330px Arial Black, Arial, Helvetica, sans-serif";
  ctx.fillText(text, W / 2, H / 2 + 10);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts: number[] = [];
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 128) pts.push(x, y);
  const out = new Float32Array(n * 3);
  const count = pts.length / 2;
  for (let i = 0; i < n; i++) {
    const k = ((Math.random() * count) | 0) * 2;
    out[i * 3] = (pts[k] / W - 0.5) * width + rnd(0.04);
    out[i * 3 + 1] = -(pts[k + 1] / W - 0.5 * (H / W)) * width + rnd(0.04);
    out[i * 3 + 2] = rnd(0.5);
  }
  return out;
}

function torusKnot(n: number, s: number): Float32Array {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2, p = 2, q = 3;
    const r = 1.1 + 0.45 * Math.cos(q * t);
    const tube = 0.32 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
    const x = r * Math.cos(p * t), y = r * Math.sin(p * t), z = 0.5 * Math.sin(q * t);
    out[i * 3] = (x + Math.cos(a) * tube) * s;
    out[i * 3 + 1] = (y + Math.sin(a) * tube) * s;
    out[i * 3 + 2] = (z + Math.sin(a * 2) * tube) * s;
  }
  return out;
}

function waveGrid(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = rnd(15), z = rnd(9);
    out[i * 3] = x;
    out[i * 3 + 1] = Math.sin(x * 0.9) * Math.cos(z * 0.9) * 0.9 - 1.6;
    out[i * 3 + 2] = z;
  }
  return out;
}

function sphere(n: number, r: number): Float32Array {
  const out = new Float32Array(n * 3);
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = g * i;
    const k = r * (0.96 + Math.random() * 0.08);
    out[i * 3] = Math.cos(th) * rad * k;
    out[i * 3 + 1] = y * k;
    out[i * 3 + 2] = Math.sin(th) * rad * k;
  }
  return out;
}

/** Fraction of particles kept as ambient "dust" in every shape so the scene never looks empty. */
export function buildShapes(n: number, text = "OMI"): ShapeSet {
  const a = textPoints(text, n, 7.4), b = torusKnot(n, 2.0), c = waveGrid(n), d = sphere(n, 2.9);
  const rand = new Float32Array(n * 4);
  const dust = Math.floor(n * 0.14);
  for (let i = 0; i < n; i++) {
    rand[i * 4] = Math.random(); rand[i * 4 + 1] = Math.random(); rand[i * 4 + 2] = Math.random();
    rand[i * 4 + 3] = i < dust ? 1 : Math.random() * 0.9; // w=1 → dust flag
    if (i < dust) {
      for (const arr of [a, b, c, d]) { arr[i * 3] = rnd(26); arr[i * 3 + 1] = rnd(15); arr[i * 3 + 2] = rnd(12); }
    }
  }
  return { a, b, c, d, rand };
}
