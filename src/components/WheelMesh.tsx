'use client';

import React from 'react';
import * as THREE from 'three';
import { V3 } from '@/lib/math3d';

type Triple = [number, number, number];
const t3 = (x: number, y: number, z: number): Triple => Array.of(x, y, z) as Triple;
const toThree = (p: V3): Triple => t3(p.y / 100, p.z / 100, p.x / 100);

export function DetailedWheel({
  wc,
  camberDeg,
  toeDeg,
  sideSign = 1,
}: {
  wc: V3;
  camberDeg: number;
  toeDeg: number;
  sideSign?: 1 | -1;
}) {
  // マイナス（ネガティブキャンバー）で正面視「ハの字」、プラス（トーイン）で前端が内側を向く符号
  const camberRad = THREE.MathUtils.degToRad(-camberDeg * sideSign);
  const toeRad = THREE.MathUtils.degToRad(toeDeg * sideSign);
  const spokes = Array.of(0, 72, 144, 216, 288);
  const treadOffsets = Array.of(-1.12, -0.55, 0, 0.55, 1.12);

  return (
    <group position={toThree(wc)} rotation={t3(0, toeRad, camberRad)}>
      <mesh rotation={t3(0, 0, Math.PI / 2)}>
        <cylinderGeometry args={Array.of(3.1, 3.1, 2.25, 48) as [number, number, number, number]} />
        <meshStandardMaterial color="#52525b" transparent opacity={0.72} roughness={0.65} />
      </mesh>

      {treadOffsets.map((offset, idx) => (
        <mesh key={idx} position={t3(offset * sideSign, 0, 0)} rotation={t3(0, Math.PI / 2, 0)}>
          <torusGeometry
            args={
              Array.of(3.11, idx === 0 || idx === 4 ? 0.055 : 0.025, 12, 48) as [
                number,
                number,
                number,
                number
              ]
            }
          />
          <meshStandardMaterial color={idx === 0 ? '#f4f4f5' : '#a1a1aa'} />
        </mesh>
      ))}

      <mesh position={t3(1.13 * sideSign, 0, 0)} rotation={t3(0, Math.PI / 2, 0)}>
        <torusGeometry args={Array.of(2.15, 0.075, 12, 36) as [number, number, number, number]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.3} />
      </mesh>

      {spokes.map((deg) => {
        const rad = THREE.MathUtils.degToRad(deg);
        return (
          <mesh
            key={deg}
            position={t3(1.14 * sideSign, Math.cos(rad) * 1.05, Math.sin(rad) * 1.05)}
            rotation={t3(rad, 0, 0)}
          >
            <boxGeometry args={t3(0.1, 2.05, 0.16)} />
            <meshStandardMaterial color="#e0f2fe" metalness={0.4} roughness={0.3} />
          </mesh>
        );
      })}

      <mesh position={t3(1.14 * sideSign, 0, 0)} rotation={t3(0, 0, Math.PI / 2)}>
        <cylinderGeometry args={Array.of(0.45, 0.45, 0.2, 20) as [number, number, number, number]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>

      <mesh position={t3(0, -2.85, 2.6)} rotation={t3(Math.PI / 2, 0, 0)}>
        <coneGeometry args={Array.of(0.24, 0.7, 12) as [number, number, number]} />
        <meshStandardMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
}

export function ContactPatchMarker({
  cp,
  toeDeg,
  sideSign = 1,
}: {
  cp: V3;
  toeDeg: number;
  sideSign?: 1 | -1;
}) {
  const toeRad = THREE.MathUtils.degToRad(toeDeg * sideSign);
  return (
    <group position={toThree(cp)} rotation={t3(0, toeRad, 0)}>
      <mesh rotation={t3(-Math.PI / 2, 0, 0)} position={t3(0, 0.015, 0)}>
        <planeGeometry args={Array.of(2.25, 1.1) as [number, number]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}
