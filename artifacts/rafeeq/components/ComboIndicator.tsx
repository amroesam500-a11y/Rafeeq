import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ComboIndicatorProps {
  combo: number;
}

export function ComboIndicator({ combo }: ComboIndicatorProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;
  const prevCombo = useRef(combo);

  useEffect(() => {
    if (combo > prevCombo.current) {
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.4, useNativeDriver: true, tension: 300 }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      ]).start();
    }
    prevCombo.current = combo;
  }, [combo, scale]);

  if (combo < 2) return null;

  const label = combo >= 5 ? "ON FIRE 🔥" : combo >= 3 ? "HOT STREAK" : "COMBO";
  const bgColor = combo >= 5 ? colors.red : combo >= 3 ? "#e8c96d" : colors.gold;

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor, transform: [{ scale }] }]}>
      <Text style={styles.multiplier}>x{combo}</Text>
      <Text style={styles.label}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "center",
    shadowColor: "#c8a84b",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
  },
  multiplier: {
    color: "#0d0d0f",
    fontWeight: "bold",
    fontSize: 16,
    lineHeight: 18,
  },
  label: {
    color: "#0d0d0f",
    fontWeight: "bold",
    fontSize: 8,
    letterSpacing: 1,
  },
});
