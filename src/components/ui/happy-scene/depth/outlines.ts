// Outline tables for the depth turn, taken from .agents/happi.js (headMorph, torsoMorph, legMorph) as two endpoint
// paths per side: the front template (a lerp's start) and the side-on outline (its end). Both share one command structure, so a
// frame is the coordinate-by-coordinate lerp the prototype does, with no per-frame parsing.
import { paths } from "../art";

const NUMBER = /-?\d+(?:\.\d+)?/g;

export interface Outline {
  /** the command text before each coordinate */
  lits: string[];
  from: number[];
  to: number[];
  /** the command text after the last coordinate */
  tail: string;
}

export function outline(front: string, side: string): Outline {
  const lits = front.split(NUMBER);
  const numbers = (d: string): number[] => (d.match(NUMBER) ?? []).map(Number);
  return { lits: lits.slice(0, -1), from: numbers(front), to: numbers(side), tail: lits[lits.length - 1] };
}

// facing right (sin yaw >= 0): the face turns to the viewer's right
export const HEAD_RIGHT = outline(
  "M98.9 51 C111.4 46.8 113.4 47.3 117.5 46.4 C121.8 45.4 127.3 40.4 131.4 40.4 C135.5 40.4 137.8 46.7 137.9 46.7 C177 49.7 210.2 84.8 210.7 122.1 C211.7 142.3 211.2 148.5 208.5 153.5 C204.6 156.9 194.5 162.5 185.5 164.5 C170.3 171.3 150.2 170 131 170 C105 168 76 156 62.4 146 C54 134 51.3 120 51.3 112.1 C51.3 88.2 69.8 61.1 98.9 51 Z",
  "M96 48.5 C109 44.5 114 44.5 118.5 44 C122.5 41.8 127 40.4 131 40.4 C135 40.4 138 45.6 139.5 45.8 C173.5 49.5 196.5 78.5 198.2 111.5 C199.2 117.5 209.2 121.5 208.8 134.5 C208.2 150.5 195.5 162.5 181 166.2 C166 169.8 148 170 129 170 C97 169 70 155 61.5 137 C57.5 123 58 114 58.5 107 C58.5 77 73 56 96 48.5 Z",
);

// facing left (sin yaw < 0)
export const HEAD_LEFT = outline(
  "M98.9 51 C111.4 46.8 113.4 47.3 117.5 46.4 C121.8 45.4 127.3 40.4 131.4 40.4 C135.5 40.4 137.8 46.7 137.9 46.7 C177 49.7 210.2 84.8 210.7 122.1 C211.7 142.3 204.6 156.9 185.5 164.5 C170.3 171.3 150.2 170 131 170 C112 169 94 164 80 157.3 C67.1 150.1 57.6 139.2 53.5 129 C51.8 122 51.4 116.7 51.3 112.1 C51.3 88.2 69.8 61.1 98.9 51 Z",
  "M122.5 45.8 C124 45.6 125 43.5 127 41.2 C129 40.4 130.5 40.4 131 40.4 C136 40.8 141.5 44.2 166 48.5 C189 56 203.5 77 203.5 107 C204 123 200.5 137 192 155 C178 168 156 170 133 170 C114 170 96 169.8 81 166.2 C66.5 162.5 53.8 150.5 53.2 134.5 C52.8 121.5 62.8 117.5 63.8 111.5 C65.5 78.5 88.5 49.5 122.5 45.8 Z",
);

// the bean torso: its front template is the front art itself
export const TORSO_RIGHT = outline(
  paths.torso,
  "M101 152 C98.5 170 95 200.16 97.5 212 C98.5 217 100 220 103 222 C109 225.5 120 225.8 130 225.8 C143 225.8 157 225.5 163.5 222 C166 220 167.5 217 168.5 212 C171.5 200.16 167 170 159.5 152 Z",
);
export const TORSO_LEFT = outline(
  paths.torso,
  "M100.5 152 C93 170 88.5 200.16 91.5 212 C92.5 217 94 220 96.5 222 C103 225.5 117 225.8 130 225.8 C140 225.8 151 225.5 157 222 C160 220 161.5 217 162.5 212 C165 200.16 161.5 170 159 152 Z",
);

// legs do not lerp: past |sin| .12 the prototype snaps to the side-on shape that points the way she faces
// [facing right, facing left], each as [left leg, right leg]
export const LEGS_SIDE: [[string, string], [string, string]] = [
  [
    "M99 211 L99 234 C99 239.5 103 242.5 109 242.5 L123 242.5 C128.5 242.5 131 239.2 130.5 235 C130 231.5 127.5 229.5 125.5 228 L125.5 211 Z",
    "M134.5 211 L134.5 234 C134.5 239.5 138.5 242.5 144.5 242.5 L158.5 242.5 C164 242.5 166.5 239.2 166 235 C165.5 231.5 163 229.5 161 228 L161 211 Z",
  ],
  [
    "M99 211 L99 228 C97 229.5 94.5 231.5 94 235 C93.5 239.2 96 242.5 101.5 242.5 L115.5 242.5 C121.5 242.5 125.5 239.5 125.5 234 L125.5 211 Z",
    "M134.5 211 L134.5 228 C132.5 229.5 130 231.5 129.5 235 C129 239.2 131.5 242.5 137 242.5 L151 242.5 C157 242.5 161 239.5 161 234 L161 211 Z",
  ],
];
