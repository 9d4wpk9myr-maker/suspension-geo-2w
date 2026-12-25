'use client';

import React, { useState, useMemo } from 'react';
import { v3 } from '@/lib/math3d';
import {
  DEFAULT_VEHICLE,
  Hardpoints,
  solveByWheelTravelMm,
  VehicleParams,
} from '@/lib/solver';
import { solveDualWheelRoll, sweepSuspension } from '@/lib/rollSolver';
import SuspensionViewer from '@/components/SuspensionViewer';
import GeoCharts from '@/components/GeoCharts';
import SidebarPanel, { PresetItem } from '@/components/SidebarPanel';

const INITIAL_PRESETS: Record<string, PresetItem> = {
  sportscar: {
    label: 'FRスポーツカー標準',
    points: {
      L_F: v3(180, 320, 180),
      L_R: v3(-180, 320, 175),
      LBJ: v3(0, 680, 165),
      U_F: v3(140, 420, 460),
      U_R: v3(-140, 420, 455),
      UBJ: v3(-25, 630, 460),
      TR_In: v3(-120, 310, 220),
      TR_Out: v3(-135, 660, 215),
      WC: v3(0, 740, 310),
      D_Lower: v3(-20, 560, 180),
      D_Upper: v3(-35, 430, 560),
    },
  },
  formula: {
    label: 'フォーミュラ風',
    points: {
      L_F: v3(200, 220, 130),
      L_R: v3(-200, 220, 130),
      LBJ: v3(0, 640, 135),
      U_F: v3(160, 280, 370),
      U_R: v3(-160, 280, 365),
      UBJ: v3(-30, 595, 385),
      TR_In: v3(-110, 230, 165),
      TR_Out: v3(-125, 625, 165),
      WC: v3(0, 700, 270),
      D_Lower: v3(-15, 550, 145),
      D_Upper: v3(-25, 290, 440),
    },
  },
  lowdown: {
    label: 'ローダウン車高',
    points: {
      L_F: v3(180, 320, 135),
      L_R: v3(-180, 320, 130),
      LBJ: v3(0, 680, 165),
      U_F: v3(140, 420, 415),
      U_R: v3(-140, 420, 410),
      UBJ: v3(-25, 630, 460),
      TR_In: v3(-120, 310, 175),
      TR_Out: v3(-135, 660, 215),
      WC: v3(0, 740, 310),
      D_Lower: v3(-20, 560, 165),
      D_Upper: v3(-35, 430, 515),
    },
  },
};

export default function SuspensionGeoApp() {
  const [mobileTab, setMobileTab] = useState<'viewer' | 'sidebar' | 'charts'>('viewer');
  const [mode, setMode] = useState<'single' | 'dual'>('single');
  const [presets, setPresets] = useState<Record<string, PresetItem>>(INITIAL_PRESETS);
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('sportscar');
  const [hardpoints, setHardpoints] = useState<Hardpoints>(INITIAL_PRESETS.sportscar.points);
  const [vehicle, setVehicle] = useState<VehicleParams>(DEFAULT_VEHICLE);
  const [targetTravelMm, setTargetTravelMm] = useState<number>(0);
  const [rollDeg, setRollDeg] = useState<number>(0);
  const [heaveMm, setHeaveMm] = useState<number>(0);
  const [rackStrokeY, setRackStrokeY] = useState<number>(0);

  const handleSelectPreset = (key: string) => {
    setPresets((prev) => ({
      ...prev,
      [selectedPresetKey]: { ...prev[selectedPresetKey], points: hardpoints },
    }));
    setSelectedPresetKey(key);
    setHardpoints(presets[key].points);
    setTargetTravelMm(0);
    setRollDeg(0);
    setHeaveMm(0);
    setRackStrokeY(0);
  };

  const handleRenamePreset = (key: string, newLabel: string) => {
    setPresets((prev) => ({
      ...prev,
      [key]: { ...prev[key], label: newLabel },
    }));
  };

  const singleResult = useMemo(() => {
    return solveByWheelTravelMm(hardpoints, targetTravelMm, rackStrokeY, vehicle);
  }, [hardpoints, targetTravelMm, rackStrokeY, vehicle]);

  const dualResult = useMemo(() => {
    return solveDualWheelRoll(hardpoints, rollDeg, heaveMm, rackStrokeY, vehicle);
  }, [hardpoints, rollDeg, heaveMm, rackStrokeY, vehicle]);

  const sweepData = useMemo(() => {
    return sweepSuspension(hardpoints, rackStrokeY, vehicle, -12, 12, 49);
  }, [hardpoints, rackStrokeY, vehicle]);

  const activeTravelZ =
    mode === 'dual' && dualResult
      ? dualResult.left.wheelTravelZ
      : singleResult
      ? singleResult.wheelTravelZ
      : 0;

  return (
    <div className="flex h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      <SidebarPanel
        mode={mode}
        setMode={setMode}
        presets={presets}
        selectedPresetKey={selectedPresetKey}
        onSelectPreset={handleSelectPreset}
        onRenamePreset={handleRenamePreset}
        hardpoints={hardpoints}
        setHardpoints={setHardpoints}
        vehicle={vehicle}
        setVehicle={setVehicle}
        targetTravelMm={targetTravelMm}
        setTargetTravelMm={setTargetTravelMm}
        rollDeg={rollDeg}
        setRollDeg={setRollDeg}
        heaveMm={heaveMm}
        setHeaveMm={setHeaveMm}
        rackStrokeY={rackStrokeY}
        setRackStrokeY={setRackStrokeY}
        singleResult={singleResult}
        dualResult={dualResult}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 relative min-h-0">
          <div className="absolute top-3 left-3 z-10 bg-zinc-900/80 backdrop-blur px-3 py-1.5 rounded border border-zinc-800 text-xs text-zinc-300 pointer-events-none">
            左ドラッグ: 回転 / 右ドラッグ: 平行移動 / ホイール: ズーム
          </div>
          <SuspensionViewer
            mode={mode}
            leftPts={singleResult ? singleResult.points : hardpoints}
            singleResult={singleResult}
            dualResult={dualResult}
          />
        </main>

        <GeoCharts
          sweepData={sweepData}
          currentTravelZ={activeTravelZ}
          rollDeg={mode === 'dual' ? rollDeg : 0}
        />
      </div>
    </div>
  );
}
