import React from "react";
import { Circle, Polygon, Rect, Svg } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { GoalShape } from "@/models/schemas/common.schema";

export interface AreaShapeIconProps {
  shape: GoalShape;
  color: string;
  size: number;
}

/**
 * Pure vector geometric shapes for the 6 life areas.
 * Zero emojis — 100% crisp SVG primitives inside @react-pdf/renderer.
 */
export function AreaShapeIcon({ shape, color, size }: AreaShapeIconProps) {
  switch (shape) {
    case "circle":
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12">
          <Circle cx={6} cy={6} r={4.8} fill={color} />
        </Svg>
      );

    case "square":
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12">
          <Rect x={1.6} y={1.6} width={8.8} height={8.8} rx={1.1} fill={color} />
        </Svg>
      );

    case "diamond":
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12">
          <Polygon points="6,1 11,6 6,11 1,6" fill={color} />
        </Svg>
      );

    case "triangle":
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12">
          <Polygon points="6,1.2 11,10.4 1,10.4" fill={color} />
        </Svg>
      );

    case "star":
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12">
          <Polygon
            points="6,0.9 7.55,4.2 11.2,4.65 8.5,7.2 9.2,10.8 6,9.05 2.8,10.8 3.5,7.2 0.8,4.65 4.45,4.2"
            fill={color}
          />
        </Svg>
      );

    case "hexagon":
      return (
        <Svg width={size} height={size} viewBox="0 0 12 12">
          <Polygon
            points="6,1 10.6,3.5 10.6,8.5 6,11 1.4,8.5 1.4,3.5"
            fill={color}
          />
        </Svg>
      );
  }
}

export interface VectorQrCodeProps {
  value: string;
  size: number;
  darkColor?: string;
  lightColor?: string;
}

/**
 * Generates a pure vector SVG QR code inside @react-pdf/renderer using `qrcode`.
 * Works synchronously in both Node and browser environments without HTML canvas.
 */
export function VectorQrCode({
  value,
  size,
  darkColor = "#18211E",
  lightColor = "#FFFFFF",
}: VectorQrCodeProps) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const moduleCount = qr.modules.size;
  const quietZone = 2;
  const totalUnits = moduleCount + quietZone * 2;
  const rects: React.ReactElement[] = [];

  for (let row = 0; row < moduleCount; row += 1) {
    for (let col = 0; col < moduleCount; col += 1) {
      if (qr.modules.get(row, col)) {
        rects.push(
          <Rect
            key={`${row}-${col}`}
            x={col + quietZone}
            y={row + quietZone}
            width={1.04}
            height={1.04}
            fill={darkColor}
          />
        );
      }
    }
  }

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${totalUnits} ${totalUnits}`}
    >
      <Rect
        x={0}
        y={0}
        width={totalUnits}
        height={totalUnits}
        fill={lightColor}
      />
      {rects}
    </Svg>
  );
}
