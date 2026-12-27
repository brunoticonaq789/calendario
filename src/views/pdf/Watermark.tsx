import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { PDF_FONT_FAMILY } from "./fonts";

export interface WatermarkOverlayProps {
  text: string;
  widthPt: number;
  heightPt: number;
  color: string;
  fontSize?: number;
}

/**
 * Subtle diagonal vector watermark rendered over preview/unpaid PDF pages.
 */
export function WatermarkOverlay({
  text,
  widthPt,
  heightPt,
  color,
  fontSize = 36,
}: WatermarkOverlayProps) {
  const bands = [0.2, 0.5, 0.8];

  return (
    <View
      fixed
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: widthPt,
        height: heightPt,
      }}
    >
      {bands.map((ratio, idx) => (
        <View
          key={idx}
          style={{
            position: "absolute",
            top: heightPt * ratio - fontSize,
            left: -widthPt * 0.25,
            width: widthPt * 1.5,
            alignItems: "center",
            transform: "rotate(-30deg)",
          }}
        >
          <Text
            style={{
              fontFamily: PDF_FONT_FAMILY,
              fontSize,
              fontWeight: 700,
              color,
              opacity: 0.085,
              letterSpacing: 3,
              textAlign: "center",
            }}
          >
            {text}
          </Text>
        </View>
      ))}
    </View>
  );
}
