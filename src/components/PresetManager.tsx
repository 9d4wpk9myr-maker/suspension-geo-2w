'use client';

import React, { useRef } from 'react';
import { Hardpoints, VehicleParams } from '@/lib/solver';

export interface PresetItem {
  label: string;
  points: Hardpoints;
}

interface PresetManagerProps {
  presets: Record<string, PresetItem>;
  selectedPresetKey: string;
  onSelectPreset: (key: string) => void;
  onRenamePreset: (key: string, newLabel: string) => void;
  hardpoints: Hardpoints;
  setHardpoints: React.Dispatch<React.SetStateAction<Hardpoints>>;
  vehicle: VehicleParams;
  setVehicle: React.Dispatch<React.SetStateAction<VehicleParams>>;
}

export default function PresetManager({
  presets,
  selectedPresetKey,
  onSelectPreset,
  onRenamePreset,
  hardpoints,
  setHardpoints,
  vehicle,
  setVehicle,
}: PresetManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentPreset = presets[selectedPresetKey];

  const handleExportJson = () => {
    const name = currentPreset ? currentPreset.label : 'suspension-geo';
    const payload = { name, hardpoints, vehicle };
    const blob = new Blob(Array.of(JSON.stringify(payload, null, 2)), { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result));
        if (parsed?.hardpoints?.L_F && parsed?.hardpoints?.D_Upper) {
          setHardpoints(parsed.hardpoints);
          if (parsed.vehicle) setVehicle(parsed.vehicle);
          if (parsed.name && selectedPresetKey) onRenamePreset(selectedPresetKey, String(parsed.name));
        } else if (parsed?.L_F && parsed?.UBJ && parsed?.D_Upper) {
          setHardpoints(parsed);
        } else {
          alert('ハードポイント形式が正しくありません');
        }
      } catch {
        alert('JSONファイルの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="bg-zinc-950/70 p-3 rounded-lg border border-zinc-800 space-y-2.5">
      <div className="text-xs font-semibold text-zinc-300">プリセット・データ保存</div>
      <div className="grid grid-cols-3 gap-1.5">
        {Object.entries(presets).map(([key, item]) => {
          const isSelected = key === selectedPresetKey;
          return (
            <button
              key={key}
              onClick={() => onSelectPreset(key)}
              className={`px-2 py-1.5 text-[11px] rounded transition truncate border ${
                isSelected
                  ? 'bg-emerald-600/90 border-emerald-400 text-white font-semibold shadow-sm'
                  : 'bg-zinc-800/90 border-zinc-700 hover:bg-zinc-700 text-zinc-300'
              }`}
              title={item.label}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {currentPreset && (
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-zinc-400 whitespace-nowrap">プリセット名:</span>
          <input
            type="text"
            value={currentPreset.label}
            onChange={(e) => onRenamePreset(selectedPresetKey, e.target.value)}
            placeholder="プリセット名を入力"
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
          />
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={handleExportJson}
          className="flex-1 py-1 text-xs bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 rounded text-emerald-300 transition"
        >
          JSON保存
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded text-zinc-200 transition"
        >
          JSON読込
        </button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
      </div>
    </section>
  );
}
