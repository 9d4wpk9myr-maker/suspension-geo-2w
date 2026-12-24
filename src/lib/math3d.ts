export interface V3 {
  x: number;
  y: number;
  z: number;
}

export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const sub = (a: V3, b: V3): V3 => v3(a.x - b.x, a.y - b.y, a.z - b.z);
export const add = (a: V3, b: V3): V3 => v3(a.x + b.x, a.y + b.y, a.z + b.z);
export const scale = (v: V3, s: number): V3 => v3(v.x * s, v.y * s, v.z * s);
export const dot = (a: V3, b: V3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: V3, b: V3): V3 =>
  v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const norm = (v: V3): number => Math.hypot(v.x, v.y, v.z);
export const dist = (a: V3, b: V3): number => norm(sub(a, b));
export const normalize = (v: V3): V3 => {
  const n = norm(v);
  return n < 1e-12 ? v3(0, 0, 0) : v3(v.x / n, v.y / n, v.z / n);
};

export function rotateAxis(p: V3, orig: V3, axis: V3, rad: number): V3 {
  const u = normalize(axis);
  const v = sub(p, orig);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return add(orig, add(scale(v, c), add(scale(cross(u, v), s), scale(u, dot(u, v) * (1 - c)))));
}

export function intersect3Spheres(
  p1: V3, r1: number, p2: V3, r2: number, p3: V3, r3: number, ref: V3
): V3 | null {
  const ex = normalize(sub(p2, p1));
  const d = dist(p2, p1);
  if (d < 1e-9) return null;
  const i = dot(ex, sub(p3, p1));
  const ey = normalize(sub(sub(p3, p1), scale(ex, i)));
  const j = dot(ey, sub(p3, p1));
  if (Math.abs(j) < 1e-9) return null;
  const ez = cross(ex, ey);
  const x = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const y = (r1 * r1 - r3 * r3 + i * i + j * j) / (2 * j) - (i / j) * x;
  const z2 = r1 * r1 - x * x - y * y;
  if (z2 < 0) return null;
  const base = add(p1, add(scale(ex, x), scale(ey, y)));
  const s1 = add(base, scale(ez, Math.sqrt(z2)));
  const s2 = sub(base, scale(ez, Math.sqrt(z2)));
  return dist(s1, ref) < dist(s2, ref) ? s1 : s2;
}

export function rigidTransform(p: V3, a1: V3, a2: V3, a3: V3, b1: V3, b2: V3, b3: V3): V3 {
  const ax = normalize(sub(a2, a1));
  const az = normalize(cross(ax, sub(a3, a1)));
  const ay = cross(az, ax);
  const bx = normalize(sub(b2, b1));
  const bz = normalize(cross(bx, sub(b3, b1)));
  const by = cross(bz, bx);
  const rel = sub(p, a1);
  return add(b1, add(scale(bx, dot(rel, ax)), add(scale(by, dot(rel, ay)), scale(bz, dot(rel, az)))));
}
