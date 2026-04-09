import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useRafeeq } from "@/context/RafeeqContext";
import { FEED_CARDS_STATIC } from "@/constants/data";
import { Storage } from "@/services/storage";

const { width: W } = Dimensions.get("window");

type FeedCard = typeof FEED_CARDS_STATIC[0];

function getCardAccent(type: string) {
  const map: Record<string, string> = {
    quote: "#c8a84b",
    ai_tip: "#4a90d9",
    mindset_flip: "#8b5cf6",
    micro_challenge: "#4caf7d",
    story: "#e8c96d",
    income_idea: "#4caf7d",
    tool_spotlight: "#4a90d9",
    power_question: "#c8a84b",
    daily_fact: "#8b5cf6",
  };
  return map[type] ?? "#c8a84b";
}

function getTypeLabel(type: string) {
  const map: Record<string, string> = {
    quote: "💬 اقتباس",
    ai_tip: "🤖 نصيحة AI",
    mindset_flip: "🔄 قلب المعتقد",
    micro_challenge: "⚡ تحدي سريع",
    story: "📖 قصة",
    income_idea: "💰 فكرة دخل",
    tool_spotlight: "🛠 أداة",
    power_question: "🎯 سؤال قوي",
    daily_fact: "📊 حقيقة",
  };
  return map[type] ?? type;
}

function CardContent({ card }: { card: FeedCard }) {
  const colors = useColors();
  const accent = getCardAccent(card.type);

  switch (card.type) {
    case "quote":
      return (
        <>
          <Text style={[styles.bigQuote, { color: accent }]}>"</Text>
          <Text style={[styles.quoteText, { color: colors.textPrimary }]}>{(card as any).quote}</Text>
          <Text style={[styles.authorText, { color: colors.textMuted }]}>— {(card as any).author}</Text>
        </>
      );
    case "ai_tip":
      return (
        <>
          <View style={[styles.toolBadge, { backgroundColor: accent + "22", borderColor: accent }]}>
            <Text style={[styles.toolBadgeText, { color: accent }]}>{(card as any).tool}</Text>
          </View>
          <Text style={[styles.tipText, { color: colors.textPrimary }]}>{(card as any).tip}</Text>
        </>
      );
    case "mindset_flip":
      return (
        <View>
          <View style={[styles.flipBox, { backgroundColor: colors.red + "15", borderColor: colors.red }]}>
            <Text style={[styles.flipLabel, { color: colors.red }]}>المعتقد القديم ✗</Text>
            <Text style={[styles.flipText, { color: colors.textSecondary }]}>{(card as any).old}</Text>
          </View>
          <Text style={{ color: colors.gold, textAlign: "center", fontSize: 22, marginVertical: 6 }}>↓</Text>
          <View style={[styles.flipBox, { backgroundColor: colors.green + "15", borderColor: colors.green }]}>
            <Text style={[styles.flipLabel, { color: colors.green }]}>المعتقد الجديد ✓</Text>
            <Text style={[styles.flipText, { color: colors.textPrimary }]}>{(card as any).newBelief}</Text>
          </View>
        </View>
      );
    case "micro_challenge":
      return (
        <>
          <View style={[styles.challengeTimer, { backgroundColor: accent + "22", borderColor: accent }]}>
            <Feather name="clock" size={14} color={accent} />
            <Text style={[styles.timerText, { color: accent }]}>{(card as any).duration} دقيقة</Text>
          </View>
          <Text style={[styles.challengeText, { color: colors.textPrimary }]}>{(card as any).challenge}</Text>
        </>
      );
    case "story":
      return (
        <Text style={[styles.storyText, { color: colors.textPrimary }]}>{(card as any).story}</Text>
      );
    case "income_idea":
      return (
        <>
          <View style={[styles.toolBadge, { backgroundColor: accent + "22", borderColor: accent }]}>
            <Text style={[styles.toolBadgeText, { color: accent }]}>{(card as any).category}</Text>
          </View>
          <Text style={[styles.ideaTitle, { color: colors.gold }]}>{(card as any).title}</Text>
          <Text style={[styles.ideaText, { color: colors.textSecondary }]}>{(card as any).idea}</Text>
          <View style={[styles.firstStepBox, { backgroundColor: colors.surface3, borderColor: colors.goldBorder }]}>
            <Text style={[styles.firstStepLabel, { color: colors.gold }]}>الخطوة الأولى:</Text>
            <Text style={[styles.firstStepText, { color: colors.textPrimary }]}>{(card as any).firstStep}</Text>
          </View>
        </>
      );
    case "tool_spotlight":
      return (
        <>
          <Text style={[styles.toolName, { color: accent }]}>{(card as any).toolName}</Text>
          <Text style={[styles.toolWhat, { color: colors.textSecondary }]}>{(card as any).what}</Text>
          <View style={[styles.toolEarnBox, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}>
            <Text style={[styles.toolEarnLabel, { color: colors.gold }]}>كيف تكسب منها:</Text>
            <Text style={[styles.toolEarnText, { color: colors.textPrimary }]}>{(card as any).howToEarn}</Text>
          </View>
        </>
      );
    case "power_question":
      return (
        <>
          <Text style={{ color: accent, fontSize: 36, textAlign: "center" }}>?</Text>
          <Text style={[styles.questionText, { color: colors.textPrimary }]}>{(card as any).question}</Text>
        </>
      );
    case "daily_fact":
      return (
        <>
          <Text style={{ color: accent, fontSize: 32, textAlign: "center" }}>📊</Text>
          <Text style={[styles.factText, { color: colors.textPrimary }]}>{(card as any).fact}</Text>
        </>
      );
    default:
      return null;
  }
}

function FeedCardItem({
  card,
  saved,
  onSave,
  onAddIdea,
}: {
  card: FeedCard;
  saved: boolean;
  onSave: (id: string) => void;
  onAddIdea: (text: string) => void;
}) {
  const colors = useColors();
  const accent = getCardAccent(card.type);
  const scale = useRef(new Animated.Value(1)).current;

  const handleSave = useCallback(() => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onSave(card.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [card.id, onSave, scale]);

  const handleAddIdea = useCallback(() => {
    const text = (card as any).challenge ?? (card as any).quote ?? (card as any).question ?? "";
    if (text) onAddIdea(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [card, onAddIdea]);

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          backgroundColor: colors.surface1,
          borderColor: accent + "33",
          borderLeftColor: accent,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.typeLabel, { color: accent }]}>{getTypeLabel(card.type)}</Text>
        <View style={{ flexDirection: "row", gap: 12 }}>
          {(card.type === "micro_challenge" || card.type === "power_question") && (
            <TouchableOpacity onPress={handleAddIdea}>
              <Feather name="plus-circle" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleSave}>
            <Feather name={saved ? "bookmark" : "bookmark"} size={20} color={saved ? colors.gold : colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
      <CardContent card={card} />
    </Animated.View>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const rafeeq = useRafeeq();
  const [saved, setSaved] = useState<string[]>([]);
  const [cards] = useState(FEED_CARDS_STATIC);

  const handleSave = useCallback(async (id: string) => {
    setSaved(prev => {
      const next = prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id];
      Storage.setFeedSaved(next);
      return next;
    });
  }, []);

  const handleAddIdea = useCallback(async (text: string) => {
    const ideas = await Storage.getIdeas();
    await Storage.setIdeas([...ideas, { text, source: "اكتشف", timestamp: Date.now() }]);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={styles.topBar}>
        <Text style={[styles.pageTitle, { color: colors.gold }]}>اكتشف 🧭</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>محتوى يبني عقلية الثروة</Text>
      </View>
      <FlatList
        data={cards}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <FeedCardItem
            card={item}
            saved={saved.includes(item.id)}
            onSave={handleSave}
            onAddIdea={handleAddIdea}
          />
        )}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { padding: 16, paddingBottom: 8 },
  pageTitle: { fontSize: 22, fontWeight: "bold" },
  pageSubtitle: { fontSize: 13, marginTop: 2 },
  cardContainer: { borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 1, borderLeftWidth: 3 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  typeLabel: { fontSize: 12, fontWeight: "bold" },
  bigQuote: { fontSize: 40, fontWeight: "bold", textAlign: "center", lineHeight: 40 },
  quoteText: { fontSize: 15, lineHeight: 26, textAlign: "right", fontStyle: "italic", marginBottom: 8 },
  authorText: { fontSize: 12, textAlign: "left" },
  toolBadge: { alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, marginBottom: 10 },
  toolBadgeText: { fontSize: 11, fontWeight: "bold" },
  tipText: { fontSize: 14, lineHeight: 24, textAlign: "right" },
  flipBox: { borderRadius: 10, padding: 12, borderWidth: 1, marginVertical: 4 },
  flipLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 4 },
  flipText: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  challengeTimer: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, marginBottom: 10, gap: 4 },
  timerText: { fontSize: 11, fontWeight: "bold" },
  challengeText: { fontSize: 15, lineHeight: 26, textAlign: "right", fontWeight: "bold" },
  storyText: { fontSize: 14, lineHeight: 26, textAlign: "right" },
  ideaTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8, textAlign: "right" },
  ideaText: { fontSize: 13, lineHeight: 22, textAlign: "right", marginBottom: 10 },
  firstStepBox: { borderRadius: 10, padding: 12, borderWidth: 1 },
  firstStepLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 4 },
  firstStepText: { fontSize: 13, lineHeight: 22, textAlign: "right" },
  toolName: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  toolWhat: { fontSize: 14, lineHeight: 22, textAlign: "center", marginBottom: 12 },
  toolEarnBox: { borderRadius: 10, padding: 12, borderWidth: 1 },
  toolEarnLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 4 },
  toolEarnText: { fontSize: 13, lineHeight: 22, textAlign: "right" },
  questionText: { fontSize: 16, lineHeight: 28, textAlign: "center", fontStyle: "italic", marginTop: 8 },
  factText: { fontSize: 14, lineHeight: 24, textAlign: "right", marginTop: 8 },
});
