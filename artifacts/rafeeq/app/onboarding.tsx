import React, { type ComponentProps, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useRafeeq } from "@/context/RafeeqContext";
import { Storage } from "@/services/storage";

type FeatherName = ComponentProps<typeof Feather>["name"];

const { width: W, height: H } = Dimensions.get("window");

const STEPS = [
  {
    emoji: "👋",
    title: "مرحباً في رفيق",
    subtitle: "رفيقك في رحلة 30 يوم لتحويل عقليتك نحو الحرية المالية",
    type: "welcome",
  },
  {
    emoji: "🎯",
    title: "ما هدفك الأكبر؟",
    subtitle: "الوضوح هو أول خطوة للنجاح",
    type: "goal",
  },
  {
    emoji: "🤖",
    title: "رفيق معك",
    subtitle: "مدربك الذكي يعمل 24/7 — يسمعك، يحللك، ويدفعك للأمام",
    type: "ai",
  },
  {
    emoji: "⚡",
    title: "نظام النقاط والمستويات",
    subtitle: "كل عادة تكملها = XP + combo + ضربة لوحش اليوم",
    type: "gamification",
  },
  {
    emoji: "🚀",
    title: "مستعد للانطلاق؟",
    subtitle: "30 يوم يمكنها أن تغير مسار حياتك",
    type: "launch",
  },
];

const FEATURES: Array<{ icon: FeatherName; text: string }> = [
  { icon: "check-square", text: "10 عادات يومية تبني الثروة" },
  { icon: "target", text: "ساحة تركيز مع وحش اليوم" },
  { icon: "message-circle", text: "رفيق AI يحوّل شكواك لخطة" },
  { icon: "compass", text: "محتوى يومي يحفزك ويعلمك" },
  { icon: "zap", text: "معتقدات تتحول — واقع يتغير" },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const router = useRouter();
  const { setOnboarded } = useRafeeq();
  const [step, setStep] = useState(0);
  const [goalText, setGoalText] = useState("");
  const translateX = useRef(new Animated.Value(0)).current;

  const animateNext = (nextStep: number) => {
    Animated.sequence([
      Animated.timing(translateX, { toValue: -W, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setStep(nextStep);
      translateX.setValue(W);
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true, tension: 100, friction: 10 }).start();
    });
  };

  const next = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < STEPS.length - 1) {
      animateNext(step + 1);
    } else {
      if (goalText.trim()) {
        const vision = await Storage.getVision();
        await Storage.setVision({
          goalSar: goalText,
          firstRiyalDate: "",
          dreamLife: "",
        });
      }
      await setOnboarded();
      router.replace("/(tabs)");
    }
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.container}>
        {/* Progress dots */}
        <View style={styles.dotsRow}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === step ? colors.gold : colors.surface3 },
                i === step && { width: 24 },
              ]}
            />
          ))}
        </View>

        <Animated.View style={[styles.slideContent, { transform: [{ translateX }] }]}>
          <Text style={styles.emoji}>{current.emoji}</Text>
          <Text style={[styles.title, { color: colors.gold }]}>{current.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{current.subtitle}</Text>

          {current.type === "welcome" && (
            <View style={styles.featuresContainer}>
              {FEATURES.map((f, i) => (
                <View key={i} style={[styles.featureRow, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
                  <Feather name={f.icon} size={16} color={colors.gold} />
                  <Text style={[styles.featureText, { color: colors.textPrimary }]}>{f.text}</Text>
                </View>
              ))}
            </View>
          )}

          {current.type === "goal" && (
            <View style={styles.goalContainer}>
              <TextInput
                style={[styles.goalInput, { color: colors.textPrimary, borderColor: colors.goldBorder, backgroundColor: colors.surface1 }]}
                value={goalText}
                onChangeText={setGoalText}
                placeholder="مثال: دخل 10,000 ريال شهرياً من AI خلال سنة"
                placeholderTextColor={colors.textMuted}
                multiline
                autoFocus={Platform.OS !== "web"}
                textAlign="right"
              />
              <Text style={[styles.goalHint, { color: colors.textMuted }]}>
                كلما كان هدفك محدداً، كانت رحلتك أوضح
              </Text>
            </View>
          )}

          {current.type === "ai" && (
            <View style={styles.aiShowcase}>
              <View style={[styles.aiBubble, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
                <Text style={{ fontSize: 22, marginBottom: 8 }}>🤖</Text>
                <Text style={[styles.aiBubbleText, { color: colors.textPrimary }]}>
                  "أخي، فاهم إنك خايف تبدأ. هذا طبيعي — كل مليارديرات بدأوا بنفس الخوف. الفرق: هم بدأوا رغمه. ايش أول خطوة صغيرة تقدر تعملها الحين؟"
                </Text>
                <Text style={[styles.aiBubbleAuthor, { color: colors.textMuted }]}>— رفيق AI</Text>
              </View>
              <View style={[styles.modeRow]}>
                {(
                  [
                    { icon: "heart" as FeatherName, label: "رفيق دافئ" },
                    { icon: "zap" as FeatherName, label: "تحدٍّ" },
                    { icon: "list" as FeatherName, label: "خطة عملية" },
                  ]
                ).map(m => (
                  <View key={m.label} style={[styles.modeChip, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}>
                    <Feather name={m.icon} size={12} color={colors.gold} />
                    <Text style={[styles.modeChipText, { color: colors.gold }]}>{m.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {current.type === "gamification" && (
            <View style={styles.gamificationGrid}>
              {[
                { emoji: "⭐", label: "XP Points" },
                { emoji: "🔥", label: "Streak" },
                { emoji: "⚡", label: "Combo x5" },
                { emoji: "🏆", label: "Badges" },
                { emoji: "👹", label: "Boss Fight" },
                { emoji: "🎰", label: "Spin Prizes" },
              ].map((item, i) => (
                <View key={i} style={[styles.gamItem, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
                  <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
                  <Text style={[styles.gamLabel, { color: colors.textMuted }]}>{item.label}</Text>
                </View>
              ))}
            </View>
          )}

          {current.type === "launch" && (
            <View style={styles.launchBox}>
              <Text style={[styles.launchQuote, { color: colors.textSecondary }]}>
                "الفرق بين من يحلم ومن يُنجز هو: التنفيذ رغم الخوف."
              </Text>
              <Text style={[styles.launchCommitment, { color: colors.textMuted }]}>
                بالضغط على 'ابدأ رحلتي'، أتعهد بـ 10 دقائق يومياً على مدى 30 يوماً.
              </Text>
            </View>
          )}
        </Animated.View>

        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: colors.gold }]}
          onPress={next}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>
            {isLast ? "ابدأ رحلتي 🚀" : step === 1 ? "التالي ←" : "التالي ←"}
          </Text>
        </TouchableOpacity>

        {step > 0 && (
          <TouchableOpacity style={{ marginTop: 12 }} onPress={() => animateNext(step - 1)}>
            <Text style={[styles.backLink, { color: colors.textMuted }]}>← رجوع</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: "center", justifyContent: "space-between" },
  dotsRow: { flexDirection: "row", gap: 6, marginBottom: 20 },
  dot: { height: 6, width: 6, borderRadius: 3 },
  slideContent: { flex: 1, width: "100%", alignItems: "center", paddingTop: 20 },
  emoji: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  subtitle: { fontSize: 15, textAlign: "center", lineHeight: 24, marginBottom: 24 },
  featuresContainer: { width: "100%", gap: 10 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, padding: 12, borderWidth: 1 },
  featureText: { fontSize: 14 },
  goalContainer: { width: "100%", gap: 10 },
  goalInput: { width: "100%", borderRadius: 14, borderWidth: 1, padding: 16, minHeight: 90, textAlignVertical: "top", fontSize: 15, lineHeight: 24 },
  goalHint: { fontSize: 12, textAlign: "center" },
  aiShowcase: { width: "100%", gap: 14 },
  aiBubble: { borderRadius: 16, padding: 16, borderWidth: 1 },
  aiBubbleText: { fontSize: 14, lineHeight: 24, textAlign: "right", fontStyle: "italic" },
  aiBubbleAuthor: { fontSize: 11, textAlign: "left", marginTop: 8 },
  modeRow: { flexDirection: "row", justifyContent: "center", gap: 10 },
  modeChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
  modeChipText: { fontSize: 11, fontWeight: "bold" },
  gamificationGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  gamItem: { width: (W - 96) / 3, borderRadius: 14, padding: 14, alignItems: "center", gap: 8, borderWidth: 1 },
  gamLabel: { fontSize: 10, textAlign: "center" },
  launchBox: { width: "100%", gap: 14, marginTop: 10 },
  launchQuote: { fontSize: 16, lineHeight: 28, textAlign: "center", fontStyle: "italic" },
  launchCommitment: { fontSize: 12, textAlign: "center", lineHeight: 20 },
  nextBtn: { width: "100%", borderRadius: 16, padding: 18, alignItems: "center", marginBottom: 6 },
  nextBtnText: { color: "#0d0d0f", fontWeight: "bold", fontSize: 18 },
  backLink: { fontSize: 14, textAlign: "center" },
});
