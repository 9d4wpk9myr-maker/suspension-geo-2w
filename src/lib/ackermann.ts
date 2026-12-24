import { Hardpoints, VehicleParams, solveLeftCore } from './solver';

export function calcAckermannStats(
  base: Hardpoints,
  bumpRad: number,
  rackY: number,
  veh: VehicleParams
): { ackermannPct: number; innerSteerDeg: number; outerSteerDeg: number } {
  const probeRack = Math.abs(rackY) >= 2 ? rackY : 8;
  const zeroRes = solveLeftCore(base, base, bumpRad, 0, veh);
  const plusRes = solveLeftCore(base, base, bumpRad, probeRack, veh);
  const minusRes = solveLeftCore(base, base, bumpRad, -probeRack, veh);

  if (!zeroRes || !plusRes || !minusRes) {
    return { ackermannPct: 0, innerSteerDeg: 0, outerSteerDeg: 0 };
  }

  const deltaPlus = plusRes.toeDeg - zeroRes.toeDeg;
  const deltaMinus = minusRes.toeDeg - zeroRes.toeDeg;

  // 左輪(Y>0)において、プラス方向(delta > 0)へ切れる側が「旋回内輪(L)」
  // マイナス方向(delta < 0)へ切れる側が「旋回外輪(R)」
  const innerDeg = deltaPlus > 0 ? Math.abs(deltaPlus) : Math.abs(deltaMinus);
  const outerDeg = deltaPlus < 0 ? Math.abs(deltaPlus) : Math.abs(deltaMinus);

  if (outerDeg < 0.05) {
    return { ackermannPct: 0, innerSteerDeg: innerDeg, outerSteerDeg: outerDeg };
  }

  const trackMm = Math.abs(zeroRes.contactPatch.y) * 2;
  const outerRad = (outerDeg * Math.PI) / 180;
  const turnRadiusOuter = veh.wheelbaseMm / Math.tan(outerRad);
  const turnRadiusInner = Math.max(100, turnRadiusOuter - trackMm);
  const idealInnerDeg = (Math.atan(veh.wheelbaseMm / turnRadiusInner) * 180) / Math.PI;

  const denom = idealInnerDeg - outerDeg;
  const ackermannPct = Math.abs(denom) > 1e-4 ? ((innerDeg - outerDeg) / denom) * 100 : 0;

  return {
    ackermannPct,
    innerSteerDeg: Math.abs(rackY) >= 2 ? innerDeg : 0,
    outerSteerDeg: Math.abs(rackY) >= 2 ? outerDeg : 0,
  };
}
