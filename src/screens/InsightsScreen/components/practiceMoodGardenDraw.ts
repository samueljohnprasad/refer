// ponytail: pure Garden drawing for Sprout mood chart (no chart morph)
import {
  PaintStyle,
  Skia,
  StrokeCap,
  type SkCanvas,
  type SkFont,
} from "@shopify/react-native-skia";

export const LOOP = 9;
export const COLORS = [
  "#FF9AA2",
  "#FFB86B",
  "#FFD86B",
  "#9BE08B",
  "#7FD3E8",
  "#A7A8FF",
  "#E7A6FF",
];

export const clamp01 = (v: number): number => {
  "worklet";
  return v < 0 ? 0 : v > 1 ? 1 : v;
};

export const paint = (c: string, a = 1, stroke = 0) => {
  "worklet";
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setColor(Skia.Color(c));
  p.setAlphaf(a);
  if (stroke > 0) {
    p.setStyle(PaintStyle.Stroke);
    p.setStrokeWidth(stroke);
    p.setStrokeCap(StrokeCap.Round);
  }
  return p;
};

export type Geo = { x0: number; step: number; base: number; hmax: number };
export type Out = { scrub: number; t: number };

export type DayDatum = {
  label: string;
  val: number;
  hasVal: boolean;
  ahead: boolean;
  practiced: boolean;
  today: boolean;
};

export const drawGarden = (
  cv: SkCanvas,
  g: Geo,
  o: Out,
  days: DayDatum[],
  maxV: number,
  font: SkFont | null,
  numFont: SkFont | null,
  reduced: boolean,
) => {
  "worklet";
  // Windowsill shelf
  cv.drawLine(
    g.x0 - 18,
    g.base,
    g.x0 + g.step * 6 + 18,
    g.base,
    paint("#E7DED0", 1, 8),
  );

  for (let i = 0; i < 7; i++) {
    const d = days[i] ?? {
      label: "",
      val: 0,
      hasVal: false,
      ahead: false,
      practiced: false,
      today: false,
    };
    const x = g.x0 + g.step * i;
    const h = d.hasVal ? (d.val / maxV) * g.hmax : d.practiced ? 0.35 * g.hmax : 0;
    const sel = o.scrub >= 0 ? clamp01(1 - Math.abs(o.scrub - i)) : 0;
    const lift = sel * 6;
    const potH = 23;
    const sway = reduced
      ? 0
      : Math.sin((o.t * 2 * Math.PI * (i % 2 ? 1 : 2)) / LOOP + i * 1.3) * 6;
    const topY = g.base - Math.max(16, h) - lift;
    const startY = g.base - potH - lift;
    const potBase = g.base - lift;

    // Draw pot on windowsill (wider to utilize gaps)
    if (d.ahead && !d.hasVal) {
      // Outline pot for upcoming days
      const pot = Skia.PathBuilder.Make();
      pot.moveTo(x - 16, startY);
      pot.lineTo(x + 16, startY);
      pot.lineTo(x + 12, potBase);
      pot.lineTo(x - 12, potBase);
      pot.close();
      cv.drawPath(pot.detach(), paint("#A9BFA0", 0.6, 1.5));
    } else {
      // Solid terracotta pot with rim
      const pot = Skia.PathBuilder.Make();
      pot.moveTo(x - 16, startY);
      pot.lineTo(x + 16, startY);
      pot.lineTo(x + 12, potBase);
      pot.lineTo(x - 12, potBase);
      pot.close();
      cv.drawPath(pot.detach(), paint("#D9825B"));
      cv.drawRRect(
        Skia.RRectXY(
          Skia.XYWHRect(x - 18, startY - 2.5, 36, 6.5),
          2.5,
          2.5,
        ),
        paint("#E89A73"),
      );
    }

    if (h > 4 || d.practiced) {
      // Curved plant stem (taller, lush)
      const stem = Skia.PathBuilder.Make();
      stem.moveTo(x, startY);
      const bend = i % 2 ? 9 : -9;
      stem.cubicTo(
        x + bend,
        startY - (startY - topY) * 0.35,
        x - bend + sway * 0.5,
        startY - (startY - topY) * 0.7,
        x + sway,
        topY + 2,
      );
      cv.drawPath(stem.detach(), paint("#5DAE5B", 1, 5));

      // Leaves (bigger, fuller)
      for (let k = 0; k < 2; k++) {
        const factor = 0.35 + k * 0.28;
        const ly = startY - (startY - topY) * factor;
        const lx = x + sway * factor;
        const dir = k % 2 ? 1 : -1;
        cv.save();
        cv.translate(lx, ly);
        cv.rotate(dir * -35 - sway, 0, 0);
        cv.drawOval(
          Skia.XYWHRect(dir > 0 ? 0 : -17, -5, 17, 9),
          paint("#6CC46A"),
        );
        cv.restore();
      }

      // Flower petals & center (larger bloom)
      const fx = x + sway;
      const fy = topY + 2;
      if (d.hasVal || d.practiced) {
        for (let k = 0; k < 6; k++) {
          const a =
            (k / 6) * Math.PI * 2 + o.t * (Math.PI / LOOP) * (reduced ? 0 : 1);
          cv.drawCircle(
            fx + Math.cos(a) * 9.2,
            fy - 5 + Math.sin(a) * 9.2,
            6.8,
            paint(COLORS[i]),
          );
        }
        cv.drawCircle(fx, fy - 5, 4.8, paint("#FFE07A"));
      }

      // Count numeral above flower
      if (numFont && d.hasVal) {
        const valStr = String(d.val);
        const vw = numFont.measureText(valStr).width;
        cv.drawText(
          valStr,
          x + sway - vw / 2,
          topY - 24,
          paint("#142414", sel > 0.5 || d.today ? 1 : 0.88),
          numFont,
        );
      }
    }

    // Day labels
    if (font) {
      const lab = d.today ? "Today" : d.label;
      const w = font.measureText(lab).width;
      cv.drawText(
        lab,
        x - w / 2,
        g.base + 21,
        paint(sel > 0.5 || d.today ? "#142414" : "#767676"),
        font,
      );
    }
  }
};
