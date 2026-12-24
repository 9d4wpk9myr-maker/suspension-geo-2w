'use client';

import React from 'react';
import { VehicleParams } from '@/lib/solver';

export default function VehicleParamsForm({
  vehicle,
  setVehicle,
}: {
  vehicle: VehicleParams;
  setVehicle: React.Dispatch<React.SetStateAction<VehicleParams>>;
}) {
  const updateNum = (key: keyof VehicleParams, val: string, fallback: number) => {
    const num = parseFloat(val);
    setVehicle((p) => ({ ...p, [key]: isNaN(num) ? fallback : num }));
  };

  return (
    <section className="space-y-1.5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
        車両・アライメント・バネ諸元
      </h2>
      <div className="grid grid-cols-3 gap-1.5 bg-zinc-950/60 p-2 rounded border border-zinc-800 text-xs">
        <div>
          <div className="text-[10px] text-emerald-400 mb-0.5">初期キャンバー(°)</div>
          <input
            type="number"
            step={0.1}
            value={vehicle.initialCamberDeg}
            onChange={(e) => updateNum('initialCamberDeg', e.target.value, 0)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100 focus:border-emerald-500"
          />
        </div>
        <div>
          <div className="text-[10px] text-sky-400 mb-0.5">初期トー(°)</div>
          <input
            type="number"
            step={0.05}
            value={vehicle.initialToeDeg}
            onChange={(e) => updateNum('initialToeDeg', e.target.value, 0)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100 focus:border-sky-500"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">タイヤ半径(mm)</div>
          <input
            type="number"
            step={5}
            value={vehicle.tireRadiusMm}
            onChange={(e) => updateNum('tireRadiusMm', e.target.value, 310)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">WB (mm)</div>
          <input
            type="number"
            value={vehicle.wheelbaseMm}
            onChange={(e) => updateNum('wheelbaseMm', e.target.value, 2400)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">重心高 (mm)</div>
          <input
            type="number"
            value={vehicle.cgHeightMm}
            onChange={(e) => updateNum('cgHeightMm', e.target.value, 460)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">F制動配分</div>
          <input
            type="number"
            step={0.05}
            min={0.1}
            max={1.0}
            value={vehicle.frontBrakeRatio}
            onChange={(e) => updateNum('frontBrakeRatio', e.target.value, 0.65)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">バネ (N/mm)</div>
          <input
            type="number"
            step={5}
            value={vehicle.springRateNmm}
            onChange={(e) => updateNum('springRateNmm', e.target.value, 80)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">スタビ(Nm/deg)</div>
          <input
            type="number"
            step={10}
            value={vehicle.arbRateNmDeg}
            onChange={(e) => updateNum('arbRateNmDeg', e.target.value, 450)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
        <div>
          <div className="text-[10px] text-zinc-400 mb-0.5">バネ上(kg/輪)</div>
          <input
            type="number"
            step={10}
            value={vehicle.sprungCornerMassKg}
            onChange={(e) => updateNum('sprungCornerMassKg', e.target.value, 320)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100"
          />
        </div>
      </div>
    </section>
  );
}
