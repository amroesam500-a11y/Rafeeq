import {
  Cairo_400Regular,
  Cairo_500Medium,
  Cairo_600SemiBold,
  Cairo_700Bold,
} from "@expo-google-fonts/cairo";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { I18nManager, Text, TextInput } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RafeeqProvider, useRafeeq } from "@/context/RafeeqContext";

SplashScreen.preventAutoHideAsync();

if (!I18nManager.isRTL) {
  I18nManager.forceRTL(true);
}

function RootLayoutNav() {
  const { onboarded, loading } = useRafeeq();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    SplashScreen.hideAsync();
    if (!onboarded) {
      router.replace("/onboarding");
    }
  }, [loading, onboarded]);

  return (
    <>
      <StatusBar style="light" backgroundColor="#0d0d0f" translucent={false} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      const defaultStyle = { fontFamily: "Cairo_400Regular", writingDirection: "rtl" as const };
      // @ts-ignore
      if (!Text.defaultProps) Text.defaultProps = {};
      // @ts-ignore
      Text.defaultProps.style = defaultStyle;
      // @ts-ignore
      if (!TextInput.defaultProps) TextInput.defaultProps = {};
      // @ts-ignore
      TextInput.defaultProps.style = { fontFamily: "Cairo_400Regular" };
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#0d0d0f" }}>
          <KeyboardProvider>
            <RafeeqProvider>
              <RootLayoutNav />
            </RafeeqProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
