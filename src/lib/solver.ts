import { V3, v3, sub, add, scale, cross, dist, normalize, rotateAxis, intersect3Spheres, rigidTransform } from './math3d';
import { calcAckermannStats } from './ackermann';

export interface Hardpoints {
  L_F: V3;
  L_R: V3;
  LBJ: V3;
  U_F: V3;
  U_R: V3;
  UBJ: V3;
  TR_In: V3;
  TR_Out: V3;
  WC: V3;
  D_Lower: V3;
  D_Upper: V3;
}

export interface VehicleParams {
  wheelbaseMm: number;
  cgHeightMm: number;
  frontBrakeRatio: number;
  tireRadiusMm: number;
  springRateNmm: number;
  arbRateNmDeg: number;
  sprungCornerMassKg: number;
  initialCamberDeg: number;
  initialToeDeg: number;
}

export interface KinematicsResult {
  points: Hardpoints;
  lowerAngleDeg: number;
  camberDeg: number;
  bodyCamberDeg: number;
  toeDeg: number;
  casterDeg: number;
  kpiDeg: number;
  wheelTravelZ: number;
  rollCenterZ: number;
  icY: number;
  icZ: number;
  scrubRadiusMm: number;
  casterTrailMm: number;
  contactPatch: V3;
  antiDivePct: number;
  antiSquatPct: number;
  damperLengthMm: number;
  motionRatio: number;
  wheelRateFactor: number;
  wheelRateNmm: number;
  rideFreqHz: number;
  totalRollStiffNmDeg: number;
  ackermannPct: number;
  innerSteerDeg: number;
  outerSteerDeg: number;
}

export interface DualWheelResult {
  left: KinematicsResult;
  right: KinematicsResult;
  rollDeg: number;
  heaveMm: number;
  dynamicRcY: number;
  dynamicRcZ: number;
}

export interface SweepPoint {
  angleDeg: number;
  wheelTravelZ: number;
  camberDeg: number;
  toeDeg: number;
  rollCenterZ: number;
  motionRatio: number;
}

export const DEFAULT_VEHICLE: VehicleParams = {
  wheelbaseMm: 2400,
  cgHeightMm: 460,
  frontBrakeRatio: 0.65,
  tireRadiusMm: 310,
  springRateNmm: 80,
  arbRateNmDeg: 450,
  sprungCornerMassKg: 320,
  initialCamberDeg: 0,
  initialToeDeg: 0,
};

export function intersectLines2D(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number) {
  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(denom) < 1e-6) return null;
  const px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / denom;
  const py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / denom;
  return { x: px, y: py };
}

function getFrontViewLink(pF: V3, pR: V3, bj: V3, planeX: number) {
  const d = sub(pR, pF);
  const t = Math.abs(d.x) > 1e-6 ? (planeX - pF.x) / d.x : 0.5;
  return { inY: pF.y + d.y * t, inZ: pF.z + d.z * t, outY: bj.y, outZ: bj.z };
}

export function solveLeftCore(ref: Hardpoints, ch: Hardpoints, bumpRad: number, rackY: number, veh: VehicleParams): KinematicsResult | null {
  const refLBJ = rigidTransform(ref.LBJ, ref.L_F, ref.L_R, ref.U_F, ch.L_F, ch.L_R, ch.U_F);
  const refDLow = rigidTransform(ref.D_Lower, ref.L_F, ref.L_R, ref.U_F, ch.L_F, ch.L_R, ch.U_F);

  const lAxis = sub(ch.L_F, ch.L_R);
  const newLBJ = rotateAxis(refLBJ, ch.L_F, lAxis, bumpRad);
  const newDLow = rotateAxis(refDLow, ch.L_F, lAxis, bumpRad);

  const newUBJ = intersect3Spheres(
    newLBJ, dist(ref.LBJ, ref.UBJ),
    ch.U_F, dist(ref.U_F, ref.UBJ),
    ch.U_R, dist(ref.U_R, ref.UBJ),
    ref.UBJ
  );
  if (!newUBJ) return null;

  // ラック移動(+)で左旋回(左輪が左/外側へ切れる)方向になるよう符号反転
  const newTRIn = v3(ch.TR_In.x, ch.TR_In.y - rackY, ch.TR_In.z);
  const lenTR = dist(ref.TR_In, ref.TR_Out);
  const kpAxis = normalize(sub(newUBJ, newLBJ));
  const basePlaneTROut = rigidTransform(
    ref.TR_Out,
    ref.LBJ, ref.UBJ, add(ref.LBJ, v3(1, 0, 0)),
    newLBJ, newUBJ, add(newLBJ, v3(1, 0, 0))
  );

  let bestPhi = 0;
  let minErr = Infinity;
  let bLow = -Math.PI / 3;
  let bHigh = Math.PI / 3;
  const steps = 80;

  for (let s = 0; s <= steps; s++) {
    const phi = -Math.PI / 3 + ((2 * Math.PI) / 3) * (s / steps);
    const err = Math.abs(dist(newTRIn, rotateAxis(basePlaneTROut, newLBJ, kpAxis, phi)) - lenTR);
    if (err < minErr) {
      minErr = err;
      bestPhi = phi;
      const d = ((2 * Math.PI) / 3) / steps;
      bLow = phi - d;
      bHigh = phi + d;
    }
  }

  for (let i = 0; i < 30; i++) {
    const mid = (bLow + bHigh) / 2;
    const fMid = dist(newTRIn, rotateAxis(basePlaneTROut, newLBJ, kpAxis, mid)) - lenTR;
    const fLow = dist(newTRIn, rotateAxis(basePlaneTROut, newLBJ, kpAxis, bLow)) - lenTR;
    if (fLow * fMid <= 0) bHigh = mid;
    else bLow = mid;
    bestPhi = mid;
  }

  const newTROut = rotateAxis(basePlaneTROut, newLBJ, kpAxis, bestPhi);
  const newWC = rigidTransform(ref.WC, ref.LBJ, ref.UBJ, ref.TR_Out, newLBJ, newUBJ, newTROut);

  const d2r = Math.PI / 180;
  const initCamRad = -(veh.initialCamberDeg ?? 0) * d2r;
  const initToeRad = (veh.initialToeDeg ?? 0) * d2r;
  const initSpindleDir = normalize(
    v3(
      -Math.sin(initToeRad) * Math.cos(initCamRad),
      Math.cos(initToeRad) * Math.cos(initCamRad),
      Math.sin(initCamRad)
    )
  );
  const baseTip = add(ref.WC, scale(initSpindleDir, 100));
  const tip = rigidTransform(baseTip, ref.LBJ, ref.UBJ, ref.TR_Out, newLBJ, newUBJ, newTROut);
  const spVec = normalize(sub(tip, newWC));

  const r2d = 180 / Math.PI;
  const camberDeg = -Math.asin(Math.max(-1, Math.min(1, spVec.z))) * r2d;
  const toeDeg = Math.atan2(-spVec.x, spVec.y) * r2d;
  const casterDeg = Math.atan2(-kpAxis.x, kpAxis.z) * r2d;
  const kpiDeg = Math.atan2(-kpAxis.y, kpAxis.z) * r2d;

  const downVec = normalize(cross(spVec, v3(1, 0, 0)));
  const cp = add(newWC, scale(downVec, veh.tireRadiusMm));
  const kpT = Math.abs(kpAxis.z) > 1e-6 ? (cp.z - newLBJ.z) / kpAxis.z : 0;
  const scrubRadiusMm = cp.y - (newLBJ.y + kpAxis.y * kpT);
  const casterTrailMm = (newLBJ.x + kpAxis.x * kpT) - cp.x;

  const l2d = getFrontViewLink(ch.L_F, ch.L_R, newLBJ, newWC.x);
  const u2d = getFrontViewLink(ch.U_F, ch.U_R, newUBJ, newWC.x);
  const ic = intersectLines2D(l2d.inY, l2d.inZ, l2d.outY, l2d.outZ, u2d.inY, u2d.inZ, u2d.outY, u2d.outZ) ?? { x: 0, y: 0 };
  const dy = ic.x - cp.y;
  const rollCenterZ = Math.abs(dy) > 1e-6 ? cp.z + ((0 - cp.y) / dy) * (ic.y - cp.z) : 0;

  const sideIc = intersectLines2D(ch.L_F.x, ch.L_F.z, ch.L_R.x, ch.L_R.z, ch.U_F.x, ch.U_F.z, ch.U_R.x, ch.U_R.z);
  let antiDivePct = 0;
  let antiSquatPct = 0;
  if (sideIc && Math.abs(cp.x - sideIc.x) > 10) {
    const slope = (sideIc.y - cp.z) / (cp.x - sideIc.x);
    const ideal = veh.cgHeightMm / veh.wheelbaseMm;
    antiDivePct = (slope / (ideal / veh.frontBrakeRatio)) * 100;
    antiSquatPct = (slope / ideal) * 100;
  }

  return {
    points: { ...ch, LBJ: newLBJ, UBJ: newUBJ, TR_In: newTRIn, TR_Out: newTROut, WC: newWC, D_Lower: newDLow },
    lowerAngleDeg: bumpRad * r2d,
    camberDeg,
    bodyCamberDeg: camberDeg,
    toeDeg, casterDeg, kpiDeg,
    wheelTravelZ: newWC.z - ref.WC.z,
    rollCenterZ, icY: ic.x, icZ: ic.y,
    scrubRadiusMm, casterTrailMm, contactPatch: cp,
    antiDivePct, antiSquatPct,
    damperLengthMm: dist(newDLow, ch.D_Upper),
    motionRatio: 0, wheelRateFactor: 0,
    wheelRateNmm: 0, rideFreqHz: 0, totalRollStiffNmDeg: 0,
    ackermannPct: 0, innerSteerDeg: 0, outerSteerDeg: 0,
  };
}

export function solveDoubleWishbone3D(base: Hardpoints, lowerRad: number, rackY = 0, veh = DEFAULT_VEHICLE): KinematicsResult | null {
  const cur = solveLeftCore(base, base, lowerRad, rackY, veh);
  if (!cur) return null;
  const eps = 0.002;
  const p = solveLeftCore(base, base, lowerRad + eps, rackY, veh);
  const m = solveLeftCore(base, base, lowerRad - eps, rackY, veh);
  let mr = 0;
  if (p && m && Math.abs(p.wheelTravelZ - m.wheelTravelZ) > 1e-6) {
    mr = -(p.damperLengthMm - m.damperLengthMm) / (p.wheelTravelZ - m.wheelTravelZ);
  }

  const mrSq = mr * mr;
  const wheelRateNmm = veh.springRateNmm * mrSq;
  const rideFreqHz =
    veh.sprungCornerMassKg > 0 && wheelRateNmm > 0
      ? (1 / (2 * Math.PI)) * Math.sqrt((wheelRateNmm * 1000) / veh.sprungCornerMassKg)
      : 0;

  const trackM = (Math.abs(cur.contactPatch.y) * 2) / 1000;
  const springRollStiffNmDeg = 0.5 * (wheelRateNmm * 1000) * (trackM * trackM) * (Math.PI / 180);
  const totalRollStiffNmDeg = springRollStiffNmDeg + veh.arbRateNmDeg;

  const ack = calcAckermannStats(base, lowerRad, rackY, veh);
  const shiftZ = -cur.contactPatch.z;
  const shiftPt = (pt: V3): V3 => v3(pt.x, pt.y, pt.z + shiftZ);
  const pts = cur.points;

  return {
    ...cur,
    points: {
      L_F: shiftPt(pts.L_F), L_R: shiftPt(pts.L_R), LBJ: shiftPt(pts.LBJ),
      U_F: shiftPt(pts.U_F), U_R: shiftPt(pts.U_R), UBJ: shiftPt(pts.UBJ),
      TR_In: shiftPt(pts.TR_In), TR_Out: shiftPt(pts.TR_Out), WC: shiftPt(pts.WC),
      D_Lower: shiftPt(pts.D_Lower), D_Upper: shiftPt(pts.D_Upper),
    },
    contactPatch: shiftPt(cur.contactPatch),
    rollCenterZ: cur.rollCenterZ + shiftZ,
    icZ: cur.icZ + shiftZ,
    motionRatio: mr,
    wheelRateFactor: mrSq,
    wheelRateNmm,
    rideFreqHz,
    totalRollStiffNmDeg,
    ackermannPct: ack.ackermannPct,
    innerSteerDeg: ack.innerSteerDeg,
    outerSteerDeg: ack.outerSteerDeg,
  };
}

export function solveByWheelTravelMm(base: Hardpoints, targetTravelMm: number, rackY = 0, veh = DEFAULT_VEHICLE): KinematicsResult | null {
  let low = -0.55;
  let high = 0.55;
  let bestRad = 0;

  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    const res = solveLeftCore(base, base, mid, rackY, veh);
    if (!res) {
      if (mid > 0) high = mid;
      else low = mid;
      continue;
    }
    bestRad = mid;
    if (res.wheelTravelZ < targetTravelMm) low = mid;
    else high = mid;
  }

  return solveDoubleWishbone3D(base, bestRad, rackY, veh);
}
