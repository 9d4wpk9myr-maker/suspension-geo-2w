'use client';

import React from 'react';
import { DualWheelResult, KinematicsResult, VehicleParams } from '@/lib/solver';
import VehicleParamsForm from './VehicleParamsForm';

export default function SidebarResults({
  mode,
  vehicle,
  setVehicle,
  singleResult,
  dualResult,
}: {
  mode: 'single' | 'dual';
  vehicle: VehicleParams;
  setVehicle: React.Dispatch<React.SetStateAction<VehicleParams>>;
  singleResult: KinematicsResult | null;
  dualResult: DualWheelResult | null;
}) {
  const activeRes = mode === 'dual' && dualResult ? dualResult.left : singleResult;

  return (
    <>
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {mode === 'dual' ? '両輪ロール・ジオメトリ値' : 'ジオメトリ・剛性計算値'}
        </h2>
        {activeRes ? (
          <div className="grid grid-cols-2 gap-1.5">
            {mode === 'dual' && dualResult ? (
              <>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">左輪 対地 / 対ボディ</div>
                  <div className="text-xs font-mono font-semibold text-emerald-400">
                    {dualResult.left.camberDeg.toFixed(2)}° / {dualResult.left.bodyCamberDeg.toFixed(2)}°
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">右輪 対地 / 対ボディ</div>
                  <div className="text-xs font-mono font-semibold text-sky-400">
                    {dualResult.right.camberDeg.toFixed(2)}° / {dualResult.right.bodyCamberDeg.toFixed(2)}°
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">左右トー角 (L / R)</div>
                  <div className="text-xs font-mono font-semibold text-zinc-200">
                    {dualResult.left.toeDeg.toFixed(2)}° / {dualResult.right.toeDeg.toFixed(2)}°
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">左右ストローク (L / R)</div>
                  <div className="text-xs font-mono font-semibold text-white">
                    {dualResult.left.wheelTravelZ.toFixed(1)} / {dualResult.right.wheelTravelZ.toFixed(1)} mm
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800 col-span-2">
                  <div className="text-[10px] text-zinc-400">動的ロールセンター移動 (Y / Z)</div>
                  <div className="text-xs font-mono font-semibold text-pink-400">
                    Y: {dualResult.dynamicRcY.toFixed(1)} mm / Z: {dualResult.dynamicRcZ.toFixed(1)} mm
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">キャンバー / トー角</div>
                  <div className="text-xs font-mono font-semibold text-emerald-400">
                    {activeRes.camberDeg.toFixed(2)}° / {activeRes.toeDeg.toFixed(2)}°
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">ロールセンター高さ (Z)</div>
                  <div className="text-xs font-mono font-semibold text-pink-400">
                    {activeRes.rollCenterZ.toFixed(1)} mm
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">キャスター / KPI</div>
                  <div className="text-xs font-mono font-semibold text-amber-400">
                    {activeRes.casterDeg.toFixed(1)}° / {activeRes.kpiDeg.toFixed(1)}°
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">アッカーマン率 (内/外角)</div>
                  <div className="text-xs font-mono font-semibold text-teal-300">
                    {activeRes.ackermannPct.toFixed(1)}% ({activeRes.innerSteerDeg.toFixed(1)}°/{activeRes.outerSteerDeg.toFixed(1)}°)
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">アンチダイブ / スクワット</div>
                  <div className="text-xs font-mono font-semibold text-orange-400">
                    {activeRes.antiDivePct.toFixed(1)}% / {activeRes.antiSquatPct.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">レバー比 MR / MR²</div>
                  <div className="text-xs font-mono font-semibold text-fuchsia-400">
                    {activeRes.motionRatio.toFixed(3)} / {activeRes.wheelRateFactor.toFixed(3)}
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">ホイールレート / 固有振動</div>
                  <div className="text-xs font-mono font-semibold text-cyan-300">
                    {activeRes.wheelRateNmm.toFixed(1)} N/mm ({activeRes.rideFreqHz.toFixed(2)} Hz)
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">F総ロール剛性 (バネ+スタビ)</div>
                  <div className="text-xs font-mono font-semibold text-lime-300">
                    {activeRes.totalRollStiffNmDeg.toFixed(0)} Nm/deg
                  </div>
                </div>
                <div className="bg-zinc-950 p-2 rounded border border-zinc-800 col-span-2">
                  <div className="text-[10px] text-zinc-400">スクラブ半径 / キャスタートレイル</div>
                  <div className="text-xs font-mono font-semibold text-purple-300">
                    {activeRes.scrubRadiusMm.toFixed(1)} mm / {activeRes.casterTrailMm.toFixed(1)} mm
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="p-3 bg-red-950/50 border border-red-800 rounded text-xs text-red-300">
            可動域限界（リンクがロックしました）
          </div>
        )}
      </section>

      <VehicleParamsForm vehicle={vehicle} setVehicle={setVehicle} />
    </>
  );
}
