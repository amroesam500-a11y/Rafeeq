import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";

interface XPFloatProps {
  amount: number;
  x: number;
  y: number;
  onDone: () => void;
}

export function XPFloat({ amount, x, y, onDone }: XPFloatProps) {
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.3, useNativeDriver: true, tension: 200 }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      ]),
      Animated.timing(translateY, { toValue: -80, duration: 1000, useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ]).start(onDone);
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        { left: x - 30, top: y - 30, opacity, transform: [{ translateY }, { scale }] },
      ]}
    >
      <Text style={styles.text}>+{amount} XP</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    zIndex: 9999,
    pointerEvents: "none",
  },
  text: {
    color: "#c8a84b",
    fontWeight: "bold",
    fontSize: 18,
    textShadowColor: "rgba(200,168,75,0.8)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});
