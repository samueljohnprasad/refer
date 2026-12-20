// Worklets that project parts of Happi onto the screen for a yaw: the eyes and the arms, ported from
// .agents/happi.js (projectEye3D, projectArm).
import { eyes as EYES } from "../art";

export const clamp01 = (v: number): number => {
  "worklet";
  return Math.min(1, Math.max(0, v));
};

export interface EyeProjection { visible: boolean; dx: number; sx: number }

/** happi.js projectEye3D: where each eye socket lands and how much its patch narrows; `rad` is the yaw */
export function projectEye(idx: number, rad: number, sYaw: number, cYaw: number): EyeProjection {
  "worklet";
  const x3d = idx === 0 ? -33.5 : 35.0;
  const zSocket = 41.5;
  const phiNorm = idx === 0 ? -0.605 : 0.625;
  const theta = Math.atan2(Math.sin(rad + phiNorm), Math.cos(rad + phiNorm));
  if (Math.abs(theta) >= 1.45) return { visible: false, dx: 0, sx: 1 };
  const isFarSide = (idx === 1 && sYaw > 0) || (idx === 0 && sYaw < 0);
  const farCheekWrap = isFarSide ? 18.5 * Math.pow(Math.abs(sYaw), 0.85) * Math.sign(sYaw) : 0;
  const cxTarget = 131 + x3d * cYaw + zSocket * sYaw + farCheekWrap;
  const rawCos = Math.cos(theta) / Math.cos(phiNorm);
  const sx = isFarSide ? Math.min(1.0, Math.max(0.42, rawCos * 0.92 + 0.14)) : Math.min(1.02, Math.max(0.56, rawCos));
  return { visible: true, dx: cxTarget - EYES[idx].patch.cx, sx };
}

export interface ArmProjection { uDeg: number; fDeg: number; worldForeDeg: number; len1: number; len2: number }

/** happi.js projectArm: the arm's two bones as a 2D swing, shortened and angled by how far it points at the viewer */
export function projectArm(
  sideSign: number, shDeg: number, elDeg: number, hasProp: boolean, cYaw: number, sYaw: number, swingZ = 0, bendZ = 0,
): ArmProjection {
  "worklet";
  const r1 = (sideSign * shDeg * Math.PI) / 180;
  const r2 = (sideSign * (shDeg + elDeg) * Math.PI) / 180;
  const vx1 = -Math.sin(r1), vy1 = Math.cos(r1);
  const vx2 = -Math.sin(r2), vy2 = Math.cos(r2);
  const inward = clamp01((-shDeg + Math.max(0, -elDeg - 20)) / 75);
  const raised = clamp01((shDeg - 18) / 55);
  const vz1 = (hasProp ? 0.48 : 0.38 * raised + 0.36 * inward + 0.05) + swingZ;
  const vz2 = (hasProp ? 0.64 : elDeg > 55 ? 0.42 : 0.28 * raised + 0.48 * inward + 0.11) + swingZ + bendZ;
  const sx1 = vx1 * cYaw + vz1 * sYaw;
  const sx2 = vx2 * cYaw + vz2 * sYaw;
  const worldDeg1 = (Math.atan2(-sx1, vy1) * 180) / Math.PI;
  const worldDeg2 = (Math.atan2(-sx2, vy2) * 180) / Math.PI;
  return {
    uDeg: worldDeg1,
    fDeg: worldDeg2 - worldDeg1,
    worldForeDeg: worldDeg2,
    len1: Math.min(1.02, Math.max(0.68, Math.hypot(sx1, vy1))),
    len2: Math.min(1.02, Math.max(0.68, Math.hypot(sx2, vy2))),
  };
}
