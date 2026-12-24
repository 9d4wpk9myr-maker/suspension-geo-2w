import { V3, v3 } from './math3d';
import {
  DEFAULT_VEHICLE,
  DualWheelResult,
  Hardpoints,
  KinematicsResult,
  SweepPoint,
  VehicleParams,
  intersectLines2D,
  solveDoubleWishbone3D,
  solveLeftCore,
} from './solver';

export function solveDualWheelRoll(
  base: Hardpoints,
  rollDeg: number,
  heaveMm: number,
  rackY = 0,
  veh: VehicleParams = DEFAULT_VEHICLE
): DualWheelResult | null {
  const staticBase = solveLeftCore(base, base, 0, 0, veh);
  const groundZ0 = staticBase ? staticBase.contactPatch.z : 0;
  const pivotZ = groundZ0 + 200;

  // heaveMm > 0 で車体が沈み込み（バンプ）、heaveMm < 0 で車体が浮き上がる（リバウンド）
  const moveCh = (p: V3, sideSign: 1 | -1): V3 => {
    const theta = ((rollDeg * sideSign) * Math.PI) / 180;
    const wy = p.y;
    const rz = p.z - pivotZ;
    const ry = wy * Math.cos(theta) + rz * Math.sin(theta);
    const nz = -wy * Math.sin(theta) + rz * Math.cos(theta) + pivotZ - heaveMm;
    return v3(p.x, ry, nz);
  };

  const solveSide = (sideSign: 1 | -1): KinematicsResult | null => {
    const ch: Hardpoints = {
      L_F: moveCh(base.L_F, sideSign),
      L_R: moveCh(base.L_R, sideSign),
      LBJ: moveCh(base.LBJ, sideSign),
      U_F: moveCh(base.U_F, sideSign),
      U_R: moveCh(base.U_R, sideSign),
      UBJ: moveCh(base.UBJ, sideSign),
      TR_In: moveCh(base.TR_In, sideSign),
      TR_Out: moveCh(base.TR_Out, sideSign),
      WC: moveCh(base.WC, sideSign),
      D_Lower: moveCh(base.D_Lower, sideSign),
      D_Upper: moveCh(base.D_Upper, sideSign),
    };

    let bestRes: KinematicsResult | null = null;
    let minAbsDiff = Infinity;
    let bLow = -0.6;
    let bHigh = 0.6;
    const scanSteps = 60;

    for (let s = 0; s <= scanSteps; s++) {
      const ang = -0.6 + (1.2 * s) / scanSteps;
      const res = solveLeftCore(base, ch, ang, rackY * sideSign, veh);
      if (!res) continue;
      const diff = Math.abs(res.contactPatch.z - groundZ0);
      if (diff < minAbsDiff) {
        minAbsDiff = diff;
        bestRes = res;
        const step = 1.2 / scanSteps;
        bLow = ang - step;
        bHigh = ang + step;
      }
    }

    if (!bestRes) return null;

    for (let i = 0; i < 30; i++) {
      const mid = (bLow + bHigh) / 2;
      const res = solveLeftCore(base, ch, mid, rackY * sideSign, veh);
      if (!res) break;
      bestRes = res;
      if (res.contactPatch.z > groundZ0) bHigh = mid;
      else bLow = mid;
    }

    const bodyRefRes = solveLeftCore(
      base,
      base,
      (bestRes.lowerAngleDeg * Math.PI) / 180,
      rackY * sideSign,
      veh
    );
    if (bodyRefRes) {
      bestRes = {
        ...bestRes,
        wheelTravelZ: bodyRefRes.wheelTravelZ,
        bodyCamberDeg: bodyRefRes.camberDeg,
      };
    }

    const fixZ = -bestRes.contactPatch.z;
    const shift = (pt: V3): V3 => v3(pt.x, pt.y, pt.z + fixZ);
    const p = bestRes.points;

    return {
      ...bestRes,
      points: {
        L_F: shift(p.L_F), L_R: shift(p.L_R), LBJ: shift(p.LBJ),
        U_F: shift(p.U_F), U_R: shift(p.U_R), UBJ: shift(p.UBJ),
        TR_In: shift(p.TR_In), TR_Out: shift(p.TR_Out), WC: shift(p.WC),
        D_Lower: shift(p.D_Lower), D_Upper: shift(p.D_Upper),
      },
      contactPatch: shift(bestRes.contactPatch),
      rollCenterZ: bestRes.rollCenterZ + fixZ,
      icZ: bestRes.icZ + fixZ,
    };
  };

  const left = solveSide(1);
  const rLoc = solveSide(-1);
  if (!left || !rLoc) return null;

  const mir = (p: V3): V3 => v3(p.x, -p.y, p.z);
  const rp = rLoc.points;
  const right: KinematicsResult = {
    ...rLoc,
    points: {
      L_F: mir(rp.L_F), L_R: mir(rp.L_R), LBJ: mir(rp.LBJ),
      U_F: mir(rp.U_F), U_R: mir(rp.U_R), UBJ: mir(rp.UBJ),
      TR_In: mir(rp.TR_In), TR_Out: mir(rp.TR_Out), WC: mir(rp.WC),
      D_Lower: mir(rp.D_Lower), D_Upper: mir(rp.D_Upper),
    },
    contactPatch: mir(rLoc.contactPatch),
    icY: -rLoc.icY,
  };

  const dRc = intersectLines2D(
    left.contactPatch.y, left.contactPatch.z, left.icY, left.icZ,
    right.contactPatch.y, right.contactPatch.z, right.icY, right.icZ
  ) ?? { x: 0, y: (left.rollCenterZ + right.rollCenterZ) / 2 };

  return { left, right, rollDeg, heaveMm, dynamicRcY: dRc.x, dynamicRcZ: dRc.y };
}

export function sweepSuspension(
  base: Hardpoints,
  rackY = 0,
  veh: VehicleParams = DEFAULT_VEHICLE,
  minDeg = -12,
  maxDeg = 12,
  steps = 49
): Array<SweepPoint> {
  const list: Array<SweepPoint> = Array.of();
  for (let i = 0; i < steps; i++) {
    const deg = minDeg + ((maxDeg - minDeg) * i) / (steps - 1);
    const res = solveDoubleWishbone3D(base, (deg * Math.PI) / 180, rackY, veh);
    if (res) {
      list.push({
        angleDeg: deg,
        wheelTravelZ: res.wheelTravelZ,
        camberDeg: res.camberDeg,
        toeDeg: res.toeDeg,
        rollCenterZ: res.rollCenterZ,
        motionRatio: res.motionRatio,
      });
    }
  }
  return list;
}
