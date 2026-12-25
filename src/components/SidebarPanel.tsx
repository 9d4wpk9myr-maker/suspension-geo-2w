'use client';

import React from 'react';
import { V3 } from '@/lib/math3d';
import { DualWheelResult, Hardpoints, KinematicsResult, VehicleParams } from '@/lib/solver';
import SidebarResults from './SidebarResults';
import PresetManager, { PresetItem } from './PresetManager';

export type { PresetItem };

interface SidebarPanelProps {
  mode: 'single' | 'dual';
  setMode: (m: 'single' | 'dual') => void;
  presets: Record<string, PresetItem>;
  selectedPresetKey: string;
  onSelectPreset: (key: string) => void;
  onRenamePreset: (key: string, newLabel: string) => void;
  hardpoints: Hardpoints;
  setHardpoints: React.Dispatch<React.SetStateAction<Hardpoints>>;
  vehicle: VehicleParams;
  setVehicle: React.Dispatch<React.SetStateAction<VehicleParams>>;
  targetTravelMm: number;
  setTargetTravelMm: (v: number) => void;
  rollDeg: number;
  setRollDeg: (v: number) => void;
  heaveMm: number;
  setHeaveMm: (v: number) => void;
  rackStrokeY: number;
  setRackStrokeY: (v: number) => void;
  singleResult: KinematicsResult | null;
  dualResult: DualWheelResult | null;
}

const POINT_KEYS: Array<keyof Hardpoints> = Array.of(
  'L_F', 'L_R', 'LBJ', 'U_F', 'U_R', 'UBJ', 'TR_In', 'TR_Out', 'WC', 'D_Lower', 'D_Upper'
);
const AXES: Array<keyof V3> = Array.of('x', 'y', 'z');

export default function SidebarPanel(props: SidebarPanelProps) {
  const {
    mode, setMode, presets, selectedPresetKey, onSelectPreset, onRenamePreset,
    hardpoints, setHardpoints, vehicle, setVehicle,
    targetTravelMm, setTargetTravelMm, rollDeg, setRollDeg, heaveMm, setHeaveMm,
    rackStrokeY, setRackStrokeY, singleResult, dualResult,
  } = props;

  const handlePointChange = (key: keyof Hardpoints, axis: keyof V3, val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) return;
    setHardpoints((prev) => ({
      ...prev,
      [key]: { ...prev[key], [axis]: num },
    }));
  };

  return (
    <aside className="w-full md:w-96 flex-shrink-0 border-r border-zinc-800 bg-zinc-900/90 flex flex-col overflow-y-auto p-4 gap-3.5 pb-20 md:pb-4">
      <div>
        <h1 className="text-lg font-bold tracking-tight text-white">3D Double Wishbone Pro</h1>
        <p className="text-xs text-zinc-400">ISO座標系 (X:前+, Y:左+, Z:上+ / mm)</p>
      </div>

      {/* 解析モード切替 */}
      <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
        <button
          onClick={() => setMode('single')}
          className={`py-1.5 text-xs font-medium rounded transition ${
            mode === 'single' ? 'bg-emerald-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          片輪ストローク解析
        </button>
        <button
          onClick={() => setMode('dual')}
          className={`py-1.5 text-xs font-medium rounded transition ${
            mode === 'dual' ? 'bg-pink-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          両輪・車体ロール解析
        </button>
      </div>

      <PresetManager
        presets={presets}
        selectedPresetKey={selectedPresetKey}
        onSelectPreset={onSelectPreset}
        onRenamePreset={onRenamePreset}
        hardpoints={hardpoints}
        setHardpoints={setHardpoints}
        vehicle={vehicle}
        setVehicle={setVehicle}
      />

      {/* 操作スライダー */}
      <section className="bg-zinc-950/70 p-3 rounded-lg border border-zinc-800 space-y-3">
        {mode === 'single' ? (
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-zinc-300">ストローク量 (+バンプ/-リバウンド)</span>
              <span className="font-mono text-emerald-400">
                {targetTravelMm >= 0 ? '+' : ''}
                {targetTravelMm.toFixed(1)} mm
              </span>
            </div>
            <input
              type="range" min={-70} max={70} step={1} value={targetTravelMm}
              onChange={(e) => setTargetTravelMm(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        ) : (
          <>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-zinc-300">車体ロール角 (+右旋回/左バンプ)</span>
                <span className="font-mono text-pink-400">{rollDeg.toFixed(1)} deg</span>
              </div>
              <input
                type="range" min={-6} max={6} step={0.1} value={rollDeg}
                onChange={(e) => setRollDeg(parseFloat(e.target.value))}
                className="w-full accent-pink-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-zinc-300">車高上下 / ヒーブ (+バンプ/-リバウンド)</span>
                <span className="font-mono text-amber-400">
                  {heaveMm >= 0 ? '+' : ''}
                  {heaveMm.toFixed(1)} mm
                </span>
              </div>
              <input
                type="range" min={-40} max={40} step={1} value={heaveMm}
                onChange={(e) => setHeaveMm(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          </>
        )}

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-zinc-300">ステアラック移動量 (Y軸)</span>
            <span className="font-mono text-sky-400">{rackStrokeY.toFixed(1)} mm</span>
          </div>
          <input
            type="range" min={-60} max={60} step={0.5} value={rackStrokeY}
            onChange={(e) => setRackStrokeY(parseFloat(e.target.value))}
            className="w-full accent-sky-500"
          />
        </div>

        <button
          onClick={() => { setTargetTravelMm(0); setRollDeg(0); setHeaveMm(0); setRackStrokeY(0); }}
          className="w-full py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-200 transition"
        >
          変位・ステアを0にリセット
        </button>
      </section>

      <SidebarResults
        mode={mode}
        vehicle={vehicle}
        setVehicle={setVehicle}
        singleResult={singleResult}
        dualResult={dualResult}
      />

      {/* ハードポイント座標入力 (11点) */}
      <section className="space-y-1.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          ハードポイント座標 (mm)
        </h2>
        <div className="space-y-1 text-xs">
          {POINT_KEYS.map((key) => (
            <div key={key} className="grid grid-cols-4 gap-1.5 items-center bg-zinc-950/60 p-1 rounded border border-zinc-800/80">
              <span className="font-mono font-semibold text-zinc-300 pl-1">{key}</span>
              {AXES.map((axis) => (
                <input
                  key={axis}
                  type="number"
                  step={1}
                  value={hardpoints[key][axis]}
                  onChange={(e) => handlePointChange(key, axis, e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 font-mono text-right text-zinc-100 focus:outline-none focus:border-emerald-500"
                  title={`${key} ${axis.toUpperCase()}`}
                />
              ))}
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
