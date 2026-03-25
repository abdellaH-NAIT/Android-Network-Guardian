import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Polyline, Defs, LinearGradient, Stop } from "react-native-svg";
import { useTheme } from "@/hooks/useTheme";

type LiveGraphProps = {
  value: number;
  color?: string;
  height?: number;
  maxPoints?: number;
};

export function LiveGraph({
  value,
  color,
  height = 50,
  maxPoints = 30,
}: LiveGraphProps) {
  const theme = useTheme();
  const c = color ?? theme.accent;

  const [points, setPoints] = useState<number[]>(Array(maxPoints).fill(0));
  const [width, setWidth] = useState(300);

  useEffect(() => {
    setPoints((prev) => [...prev.slice(1 - maxPoints), value]);
  }, [value, maxPoints]);

  const max = Math.max(...points, 1);
  const pts = points
    .map((v, i) => {
      const x = (i / (maxPoints - 1)) * width;
      const y = height - (v / max) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <View
      style={[styles.container, { height }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c} stopOpacity="0.3" />
            <Stop offset="1" stopColor={c} stopOpacity="0.0" />
          </LinearGradient>
        </Defs>
        {pts.length > 0 && (
          <Polyline
            points={pts}
            fill="none"
            stroke={c}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
  },
});
