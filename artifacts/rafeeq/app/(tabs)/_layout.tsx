import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

const IS_ANDROID = Platform.OS === "android";
const TAB_HEIGHT = IS_ANDROID ? 60 : 70;
const TAB_PADDING_BOTTOM = IS_ANDROID ? 6 : 10;

function ClassicTabLayout() {
  const colors = useColors();
  const isIOS = Platform.OS === "ios";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textMuted,
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : "#0d0d0f",
          borderTopWidth: 0,
          borderTopColor: "transparent",
          elevation: 0,
          height: TAB_HEIGHT,
          paddingBottom: TAB_PADDING_BOTTOM,
          paddingTop: IS_ANDROID ? 4 : 0,
        },
        tabBarLabelStyle: {
          fontFamily: "Cairo_400Regular",
          fontSize: IS_ANDROID ? 10 : 11,
          marginTop: IS_ANDROID ? 0 : 2,
        },
        tabBarIconStyle: {
          marginBottom: IS_ANDROID ? 0 : -2,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={80}
              tint="dark"
              style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(13,13,15,0.85)" }]}
            />
          ) : (
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: "#0d0d0f",
                  borderTopWidth: 1,
                  borderTopColor: "rgba(200,168,75,0.12)",
                },
              ]}
            />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "الرئيسية",
          tabBarIcon: ({ color }) => <Feather name="home" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "اكتشف",
          tabBarIcon: ({ color }) => <Feather name="compass" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="focus"
        options={{
          title: "التركيز",
          tabBarIcon: ({ color }) => <Feather name="target" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "رفيق",
          tabBarIcon: ({ color }) => <Feather name="message-circle" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: "العادات",
          tabBarIcon: ({ color }) => <Feather name="check-square" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="mindset"
        options={{
          title: "ذهنيتي",
          tabBarIcon: ({ color }) => <Feather name="zap" size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  return <ClassicTabLayout />;
}
