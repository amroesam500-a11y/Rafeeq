import React, { useCallback, useEffect, useRef, useState } from "react";
import * as ExpoClipboard from "expo-clipboard";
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
import { FEED_CARDS_STATIC } from "@/constants/data";
import { Storage } from "@/services/storage";
import { generateFeedCards } from "@/services/claude";
import type {
  FeedCard,
  QuoteCard,
  AiTipCard,
  MindsetFlipCard,
  MicroChallengeCard,
  StoryCard,
  IncomeIdeaCard,
  ToolSpotlightCard,
  PowerQuestionCard,
  DailyFactCard,
  DopamineDetoxCard,
} from "@/types/feed";

const { width: W, height: H } = Dimensions.get("window");
const CARD_HEIGHT = H - 140;

const CARD_TYPE_ACCENT: Record<FeedCard["type"], string> = {
  quote: "#c8a84b",
  ai_tip: "#4a90d9",
  mindset_flip: "#8b5cf6",
  micro_challenge: "#4caf7d",
  story: "#e8c96d",
  income_idea: "#4caf7d",
  tool_spotlight: "#4a90d9",
  power_question: "#c8a84b",
  daily_fact: "#8b5cf6",
  dopamine_detox: "#e05c5c",
};

const CARD_TYPE_LABEL: Record<FeedCard["type"], string> = {
  quote: "💬 اقتباس",
  ai_tip: "🤖 نصيحة AI",
  mindset_flip: "🔄 قلب المعتقد",
  micro_challenge: "⚡ تحدي سريع",
  story: "📖 قصة",
  income_idea: "💰 فكرة دخل",
  tool_spotlight: "🛠 أداة",
  power_question: "🎯 سؤال قوي",
  daily_fact: "📊 حقيقة",
  dopamine_detox: "🚫 دوبامين ديتوكس",
};

function QuoteContent({ card }: { card: QuoteCard }) {
  const colors = useColors();
  return (
    <View style={styles.contentInner}>
      <Text style={[styles.bigQuoteMark, { color: CARD_TYPE_ACCENT.quote }]}>"</Text>
      <Text style={[styles.quoteText, { color: colors.textPrimary }]}>{card.quote}</Text>
      <Text style={[styles.authorText, { color: colors.textMuted }]}>— {card.author}</Text>
    </View>
  );
}

function AiTipContent({ card }: { card: AiTipCard }) {
  const colors = useColors();
  const accent = CARD_TYPE_ACCENT.ai_tip;
  return (
    <View style={styles.contentInner}>
      <View style={[styles.toolBadge, { backgroundColor: accent + "22", borderColor: accent }]}>
        <Text style={[styles.toolBadgeText, { color: accent }]}>{card.tool}</Text>
      </View>
      <Text style={[styles.tipText, { color: colors.textPrimary }]}>{card.tip}</Text>
    </View>
  );
}

function MindsetFlipContent({ card }: { card: MindsetFlipCard }) {
  const colors = useColors();
  return (
    <View style={styles.contentInner}>
      <View style={[styles.flipBox, { backgroundColor: colors.red + "15", borderColor: colors.red }]}>
        <Text style={[styles.flipLabel, { color: colors.red }]}>المعتقد القديم ✗</Text>
        <Text style={[styles.flipText, { color: colors.textSecondary }]}>{card.old}</Text>
      </View>
      <Text style={{ color: colors.gold, textAlign: "center", fontSize: 24, marginVertical: 8 }}>↓</Text>
      <View style={[styles.flipBox, { backgroundColor: colors.green + "15", borderColor: colors.green }]}>
        <Text style={[styles.flipLabel, { color: colors.green }]}>المعتقد الجديد ✓</Text>
        <Text style={[styles.flipText, { color: colors.textPrimary }]}>{card.newBelief}</Text>
      </View>
    </View>
  );
}

function MicroChallengeContent({ card }: { card: MicroChallengeCard }) {
  const colors = useColors();
  const accent = CARD_TYPE_ACCENT.micro_challenge;
  return (
    <View style={styles.contentInner}>
      <View style={[styles.challengeTimer, { backgroundColor: accent + "22", borderColor: accent }]}>
        <Feather name="clock" size={14} color={accent} />
        <Text style={[styles.timerText, { color: accent }]}>{card.duration} دقيقة</Text>
      </View>
      <Text style={[styles.challengeText, { color: colors.textPrimary }]}>{card.challenge}</Text>
    </View>
  );
}

function StoryContent({ card }: { card: StoryCard }) {
  const colors = useColors();
  return (
    <View style={styles.contentInner}>
      <Text style={{ fontSize: 36, textAlign: "center", marginBottom: 16 }}>📖</Text>
      <Text style={[styles.storyText, { color: colors.textPrimary }]}>{card.story}</Text>
    </View>
  );
}

function IncomeIdeaContent({ card }: { card: IncomeIdeaCard }) {
  const colors = useColors();
  const accent = CARD_TYPE_ACCENT.income_idea;
  return (
    <View style={styles.contentInner}>
      <View style={[styles.toolBadge, { backgroundColor: accent + "22", borderColor: accent }]}>
        <Text style={[styles.toolBadgeText, { color: accent }]}>{card.category}</Text>
      </View>
      <Text style={[styles.ideaTitle, { color: colors.gold }]}>{card.title}</Text>
      <Text style={[styles.ideaText, { color: colors.textSecondary }]}>{card.idea}</Text>
      <View style={[styles.firstStepBox, { backgroundColor: colors.surface3, borderColor: colors.goldBorder }]}>
        <Text style={[styles.firstStepLabel, { color: colors.gold }]}>الخطوة الأولى:</Text>
        <Text style={[styles.firstStepText, { color: colors.textPrimary }]}>{card.firstStep}</Text>
      </View>
    </View>
  );
}

function ToolSpotlightContent({ card }: { card: ToolSpotlightCard }) {
  const colors = useColors();
  return (
    <View style={styles.contentInner}>
      <Text style={[styles.toolName, { color: CARD_TYPE_ACCENT.tool_spotlight }]}>{card.toolName}</Text>
      <Text style={[styles.toolWhat, { color: colors.textSecondary }]}>{card.what}</Text>
      <View style={[styles.toolEarnBox, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}>
        <Text style={[styles.toolEarnLabel, { color: colors.gold }]}>كيف تكسب منها:</Text>
        <Text style={[styles.toolEarnText, { color: colors.textPrimary }]}>{card.howToEarn}</Text>
      </View>
    </View>
  );
}

function PowerQuestionContent({ card }: { card: PowerQuestionCard }) {
  const colors = useColors();
  return (
    <View style={styles.contentInner}>
      <Text style={{ color: CARD_TYPE_ACCENT.power_question, fontSize: 48, textAlign: "center" }}>?</Text>
      <Text style={[styles.questionText, { color: colors.textPrimary }]}>{card.question}</Text>
    </View>
  );
}

function DailyFactContent({ card }: { card: DailyFactCard }) {
  const colors = useColors();
  return (
    <View style={styles.contentInner}>
      <Text style={{ fontSize: 44, textAlign: "center", marginBottom: 16 }}>📊</Text>
      <Text style={[styles.factText, { color: colors.textPrimary }]}>{card.fact}</Text>
    </View>
  );
}

function DopamineDetoxContent({ card }: { card: DopamineDetoxCard }) {
  const colors = useColors();
  const accent = CARD_TYPE_ACCENT.dopamine_detox;
  return (
    <View style={styles.contentInner}>
      <Text style={{ fontSize: 48, textAlign: "center", marginBottom: 12 }}>🚫📱</Text>
      <View style={[styles.flipBox, { backgroundColor: accent + "15", borderColor: accent, marginBottom: 14 }]}>
        <Text style={[styles.flipLabel, { color: accent }]}>التحدي</Text>
        <Text style={[styles.flipText, { color: colors.textPrimary }]}>{card.challenge}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={[styles.flipBox, { flex: 1, backgroundColor: colors.surface2, borderColor: colors.border }]}>
          <Text style={{ color: colors.textMuted, fontSize: 10, marginBottom: 4 }}>المدة</Text>
          <Text style={[styles.flipLabel, { color: colors.gold }]}>{card.duration}</Text>
        </View>
        <View style={[styles.flipBox, { flex: 2, backgroundColor: colors.surface2, borderColor: colors.border }]}>
          <Text style={{ color: colors.textMuted, fontSize: 10, marginBottom: 4 }}>الفائدة</Text>
          <Text style={[{ color: colors.textSecondary, fontSize: 12, textAlign: "right", lineHeight: 18 }]}>{card.benefit}</Text>
        </View>
      </View>
    </View>
  );
}

function CardContent({ card }: { card: FeedCard }) {
  switch (card.type) {
    case "quote": return <QuoteContent card={card} />;
    case "ai_tip": return <AiTipContent card={card} />;
    case "mindset_flip": return <MindsetFlipContent card={card} />;
    case "micro_challenge": return <MicroChallengeContent card={card} />;
    case "story": return <StoryContent card={card} />;
    case "income_idea": return <IncomeIdeaContent card={card} />;
    case "tool_spotlight": return <ToolSpotlightContent card={card} />;
    case "power_question": return <PowerQuestionContent card={card} />;
    case "daily_fact": return <DailyFactContent card={card} />;
    case "dopamine_detox": return <DopamineDetoxContent card={card} />;
  }
}

function FullscreenCard({
  card,
  saved,
  onSave,
  onAddIdea,
  onCopy,
}: {
  card: FeedCard;
  saved: boolean;
  onSave: (id: string) => void;
  onAddIdea: (text: string) => void;
  onCopy: (text: string) => void;
}) {
  const colors = useColors();
  const accent = CARD_TYPE_ACCENT[card.type];
  const scale = useRef(new Animated.Value(1)).current;

  const handleSave = useCallback(() => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onSave(card.id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [card.id, onSave, scale]);

  const getCardText = useCallback(() => {
    if (card.type === "quote") return `"${card.quote}" — ${card.author}`;
    if (card.type === "ai_tip") return card.tip;
    if (card.type === "mindset_flip") return `${card.old} ↓ ${card.newBelief}`;
    if (card.type === "micro_challenge") return card.challenge;
    if (card.type === "story") return card.story;
    if (card.type === "income_idea") return `${card.title}: ${card.idea}`;
    if (card.type === "tool_spotlight") return `${card.toolName}: ${card.what}`;
    if (card.type === "power_question") return card.question;
    if (card.type === "daily_fact") return card.fact;
    if (card.type === "dopamine_detox") return `تحدي: ${card.challenge} (${card.duration})`;
    return "";
  }, [card]);

  const handleCopy = useCallback(() => {
    onCopy(getCardText());
  }, [onCopy, getCardText]);

  const handleAddIdea = useCallback(() => {
    let text = "";
    if (card.type === "micro_challenge") text = card.challenge;
    else if (card.type === "power_question") text = card.question;
    else if (card.type === "income_idea") text = card.firstStep;
    if (text) {
      onAddIdea(text);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [card, onAddIdea]);

  const canAddIdea = card.type === "micro_challenge" || card.type === "power_question" || card.type === "income_idea";

  return (
    <Animated.View
      style={[
        styles.fullCard,
        {
          backgroundColor: colors.surface1,
          borderColor: accent + "44",
          borderLeftColor: accent,
          height: CARD_HEIGHT,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={[styles.cardHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.typeLabel, { color: accent }]}>{CARD_TYPE_LABEL[card.type]}</Text>
        <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
          <TouchableOpacity onPress={handleCopy} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="copy" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          {canAddIdea && (
            <TouchableOpacity onPress={handleAddIdea} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Feather name="plus-circle" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleSave} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="bookmark" size={22} color={saved ? colors.gold : colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <CardContent card={card} />
      </View>
    </Animated.View>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const [saved, setSaved] = useState<string[]>([]);
  const [cards, setCards] = useState<FeedCard[]>(FEED_CARDS_STATIC as FeedCard[]);
  const [generating, setGenerating] = useState(false);
  const flatRef = useRef<FlatList>(null);

  useEffect(() => {
    Storage.getFeedSaved().then(s => setSaved(s));
  }, []);

  const handleSave = useCallback(async (id: string) => {
    setSaved(prev => {
      const next = prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id];
      Storage.setFeedSaved(next);
      return next;
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const handleAddIdea = useCallback(async (text: string) => {
    const ideas = await Storage.getIdeas();
    await Storage.setIdeas([...ideas, { text, source: "اكتشف", timestamp: Date.now() }]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const handleCopy = useCallback((text: string) => {
    ExpoClipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const loadMoreCards = useCallback(async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const raw = await generateFeedCards(cards.length);
      let newCards: FeedCard[] = [];
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        try {
          newCards = JSON.parse(match[0]) as FeedCard[];
        } catch {}
      }
      if (newCards.length > 0) {
        setCards(prev => [...prev, ...newCards]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {}
    setGenerating(false);
  }, [generating, cards.length]);

  const handleEndReached = useCallback(() => {
    if (cards.length >= 40) {
      loadMoreCards();
    }
  }, [cards.length, loadMoreCards]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <Text style={[styles.pageTitle, { color: colors.gold }]}>اكتشف 🧭</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
          {generating ? "رفيق يصنع محتوى جديد..." : "مرر للأعلى للمزيد"}
        </Text>
      </View>
      <FlatList
        ref={flatRef}
        data={cards}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <FullscreenCard
            card={item}
            saved={saved.includes(item.id)}
            onSave={handleSave}
            onAddIdea={handleAddIdea}
            onCopy={handleCopy}
          />
        )}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        decelerationRate="fast"
        contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 100 }}
        onEndReachedThreshold={0.5}
        onEndReached={handleEndReached}
        ListFooterComponent={
          generating ? (
            <View style={{ height: CARD_HEIGHT, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: colors.gold, fontSize: 28 }}>✨</Text>
              <Text style={{ color: colors.textMuted, marginTop: 12 }}>رفيق يصنع محتوى جديد لك...</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { padding: 14, paddingBottom: 10, borderBottomWidth: 1 },
  pageTitle: { fontSize: 20, fontWeight: "bold" },
  pageSubtitle: { fontSize: 11, marginTop: 2 },
  fullCard: { borderRadius: 16, padding: 0, borderWidth: 1, borderLeftWidth: 3, overflow: "hidden" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, paddingBottom: 12, borderBottomWidth: 1 },
  typeLabel: { fontSize: 12, fontWeight: "bold" },
  contentInner: { padding: 20, gap: 12 },
  bigQuoteMark: { fontSize: 48, fontWeight: "bold", textAlign: "center", lineHeight: 48 },
  quoteText: { fontSize: 18, lineHeight: 30, textAlign: "right", fontStyle: "italic" },
  authorText: { fontSize: 13, textAlign: "left" },
  toolBadge: { alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1 },
  toolBadgeText: { fontSize: 11, fontWeight: "bold" },
  tipText: { fontSize: 15, lineHeight: 26, textAlign: "right" },
  flipBox: { borderRadius: 12, padding: 14, borderWidth: 1 },
  flipLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 6 },
  flipText: { fontSize: 15, lineHeight: 24, textAlign: "right" },
  challengeTimer: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, gap: 6 },
  timerText: { fontSize: 12, fontWeight: "bold" },
  challengeText: { fontSize: 17, lineHeight: 28, textAlign: "right", fontWeight: "bold" },
  storyText: { fontSize: 15, lineHeight: 28, textAlign: "right" },
  ideaTitle: { fontSize: 18, fontWeight: "bold", textAlign: "right" },
  ideaText: { fontSize: 14, lineHeight: 24, textAlign: "right" },
  firstStepBox: { borderRadius: 10, padding: 12, borderWidth: 1 },
  firstStepLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 4 },
  firstStepText: { fontSize: 13, lineHeight: 22, textAlign: "right" },
  toolName: { fontSize: 26, fontWeight: "bold", textAlign: "center" },
  toolWhat: { fontSize: 15, lineHeight: 24, textAlign: "center" },
  toolEarnBox: { borderRadius: 10, padding: 12, borderWidth: 1 },
  toolEarnLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 4 },
  toolEarnText: { fontSize: 14, lineHeight: 24, textAlign: "right" },
  questionText: { fontSize: 19, lineHeight: 32, textAlign: "center", fontStyle: "italic" },
  factText: { fontSize: 16, lineHeight: 28, textAlign: "right" },
});
