import React, { type ComponentProps, useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useRafeeq } from "@/context/RafeeqContext";
import { BELIEF_CARDS, HABITS } from "@/constants/data";
import { Storage } from "@/services/storage";

type FeatherName = ComponentProps<typeof Feather>["name"];

const { width: W } = Dimensions.get("window");

function BeliefCard({
  card,
  accepted,
  onAccept,
}: {
  card: typeof BELIEF_CARDS[0];
  accepted: boolean;
  onAccept: (id: string) => void;
}) {
  const colors = useColors();
  const [flipped, setFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const flip = useCallback(() => {
    const toValue = flipped ? 0 : 1;
    Animated.spring(flipAnim, { toValue, useNativeDriver: true, tension: 100, friction: 8 }).start();
    setFlipped(f => !f);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [flipped, flipAnim]);

  const frontRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  const frontOpacity = flipAnim.interpolate({ inputRange: [0.4, 0.5], outputRange: [1, 0] });
  const backOpacity = flipAnim.interpolate({ inputRange: [0.4, 0.5], outputRange: [0, 1] });

  return (
    <TouchableOpacity onPress={flip} activeOpacity={1} style={{ marginBottom: 14 }}>
      <View style={{ height: 160 }}>
        {/* Front */}
        <Animated.View
          style={[
            styles.beliefCard,
            {
              backgroundColor: colors.surface1,
              borderColor: colors.red + "55",
              position: "absolute",
              width: "100%",
              transform: [{ perspective: 1000 }, { rotateY: frontRotate }],
              opacity: frontOpacity,
            },
          ]}
        >
          <Text style={[styles.beliefOldLabel, { color: colors.red }]}>المعتقد القديم</Text>
          <Text style={[styles.beliefOldText, { color: colors.textPrimary }]}>{card.old}</Text>
          <View style={styles.flipHint}>
            <Feather name="refresh-cw" size={12} color={colors.textMuted} />
            <Text style={[styles.flipHintText, { color: colors.textMuted }]}>اضغط للقلب</Text>
          </View>
        </Animated.View>
        {/* Back */}
        <Animated.View
          style={[
            styles.beliefCard,
            {
              backgroundColor: accepted ? colors.goldGlow : colors.surface1,
              borderColor: accepted ? colors.gold : colors.green + "55",
              position: "absolute",
              width: "100%",
              transform: [{ perspective: 1000 }, { rotateY: backRotate }],
              opacity: backOpacity,
            },
          ]}
        >
          <Text style={[styles.beliefNewLabel, { color: colors.green }]}>المعتقد الجديد ✨</Text>
          <Text style={[styles.beliefNewText, { color: accepted ? colors.gold : colors.textPrimary }]}>
            {card.newBelief}
          </Text>
          {!accepted && (
            <TouchableOpacity
              style={[styles.acceptBtn, { backgroundColor: colors.gold }]}
              onPress={e => { e.stopPropagation?.(); onAccept(card.id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }}
            >
              <Text style={{ color: "#0d0d0f", fontWeight: "bold", fontSize: 12 }}>قبلت هذا المعتقد ✓</Text>
            </TouchableOpacity>
          )}
          {accepted && <Text style={[styles.acceptedTag, { color: colors.gold }]}>✅ مقبول</Text>}
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

function AnalyticsSection({ day }: { day: number }) {
  const colors = useColors();
  const [analytics, setAnalytics] = useState<Array<{ day: number; score: number }>>([]);

  useEffect(() => {
    Storage.getAnalytics().then(setAnalytics);
  }, []);

  const maxScore = 115;
  const recentDays = analytics.slice(-7);

  if (recentDays.length === 0) {
    return (
      <View style={[styles.analyticsEmpty, { backgroundColor: colors.surface1, borderColor: colors.border }]}>
        <Text style={[styles.analyticsEmptyText, { color: colors.textMuted }]}>
          البيانات تظهر بعد إكمال أيام من الرحلة
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.analyticsCard, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
      <Text style={[styles.analyticsTitle, { color: colors.textSecondary }]}>آخر 7 أيام</Text>
      <View style={styles.barsRow}>
        {recentDays.map((d, i) => {
          const pct = Math.min(1, d.score / maxScore);
          return (
            <View key={i} style={styles.barCol}>
              <View style={[styles.barBg, { backgroundColor: colors.surface3 }]}>
                <View style={[styles.barFill, { height: `${pct * 100}%`, backgroundColor: colors.gold }]} />
              </View>
              <Text style={[styles.barLabel, { color: colors.textMuted }]}>{d.day}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function VisionSection() {
  const colors = useColors();
  const { xp, level, streak } = useRafeeq();
  const [vision, setVision] = useState<{ goalSar: string; firstRiyalDate: string; dreamLife: string } | null>(null);
  const [editing, setEditing] = useState(false);
  const [goalSar, setGoalSar] = useState("");
  const [firstRiyalDate, setFirstRiyalDate] = useState("");
  const [dreamLife, setDreamLife] = useState("");

  useEffect(() => {
    Storage.getVision().then(v => {
      if (v) {
        setVision(v);
        setGoalSar(v.goalSar);
        setFirstRiyalDate(v.firstRiyalDate);
        setDreamLife(v.dreamLife);
      }
    });
  }, []);

  const saveVision = useCallback(async () => {
    const v = { goalSar, firstRiyalDate, dreamLife };
    await Storage.setVision(v);
    setVision(v);
    setEditing(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [goalSar, firstRiyalDate, dreamLife]);

  if (!vision && !editing) {
    return (
      <TouchableOpacity
        style={[styles.visionEmpty, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}
        onPress={() => setEditing(true)}
      >
        <Text style={{ fontSize: 32, marginBottom: 8 }}>🎯</Text>
        <Text style={[styles.visionEmptyText, { color: colors.gold }]}>حدّد هدف حياتك</Text>
        <Text style={[styles.visionEmptyHint, { color: colors.textSecondary }]}>اضغط لكتابة رؤيتك المستقبلية</Text>
      </TouchableOpacity>
    );
  }

  if (editing) {
    return (
      <View style={[styles.visionEdit, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
        <Text style={[styles.visionLabel, { color: colors.gold }]}>هدفي المالي (بالريال):</Text>
        <TextInput
          style={[styles.visionInput, { color: colors.textPrimary, borderColor: colors.border }]}
          value={goalSar}
          onChangeText={setGoalSar}
          placeholder="مثال: 10,000 ريال شهرياً"
          placeholderTextColor={colors.textMuted}
          keyboardType="default"
        />
        <Text style={[styles.visionLabel, { color: colors.gold }]}>تاريخ أول ريال:</Text>
        <TextInput
          style={[styles.visionInput, { color: colors.textPrimary, borderColor: colors.border }]}
          value={firstRiyalDate}
          onChangeText={setFirstRiyalDate}
          placeholder="مثال: مايو 2025"
          placeholderTextColor={colors.textMuted}
        />
        <Text style={[styles.visionLabel, { color: colors.gold }]}>حياة أحلامي:</Text>
        <TextInput
          style={[styles.visionInput, { color: colors.textPrimary, borderColor: colors.border, minHeight: 80 }]}
          value={dreamLife}
          onChangeText={setDreamLife}
          placeholder="صف يوماً كاملاً من حياتك المثالية..."
          placeholderTextColor={colors.textMuted}
          multiline
        />
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.gold }]} onPress={saveVision}>
          <Text style={{ color: "#0d0d0f", fontWeight: "bold" }}>احفظ رؤيتي</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.visionCard, { backgroundColor: colors.goldGlow, borderColor: colors.gold }]}>
      <View style={styles.visionRow}>
        <Feather name="target" size={20} color={colors.gold} />
        <Text style={[styles.visionValue, { color: colors.gold }]}>{vision!.goalSar}</Text>
      </View>
      <Text style={[styles.visionDreamText, { color: colors.textSecondary }]}>{vision!.dreamLife}</Text>
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: colors.gold }]}>{xp}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>XP</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: colors.gold }]}>🔥 {streak}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>streak</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: colors.gold }]}>L{level}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>مستوى</Text>
        </View>
      </View>
      <TouchableOpacity onPress={() => setEditing(true)} style={{ marginTop: 10 }}>
        <Text style={[styles.editLink, { color: colors.textMuted }]}>تعديل ✏️</Text>
      </TouchableOpacity>
    </View>
  );
}

function MindsetMeter({ accepted, total, colors }: { accepted: number; total: number; colors: ReturnType<typeof import("@/hooks/useColors").useColors> }) {
  const pct = total > 0 ? accepted / total : 0;
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: pct, duration: 1000, useNativeDriver: false }).start();
  }, [pct]);

  const size = 160;
  const strokeWidth = 14;
  const level =
    pct < 0.2 ? { label: "مبتدئ 🌱", color: "#6b7280" }
    : pct < 0.5 ? { label: "متطور 🔥", color: "#f59e0b" }
    : pct < 0.8 ? { label: "متقدم ⚡", color: "#c8a84b" }
    : { label: "محترف 👑", color: "#ffd700" };

  return (
    <View style={{ alignItems: "center", marginBottom: 16 }}>
      <View style={{ width: size, height: size - 20, alignItems: "center", justifyContent: "center" }}>
        <View style={{
          width: size, height: size, borderRadius: size / 2,
          borderWidth: strokeWidth, borderColor: colors.surface3,
          position: "absolute",
        }} />
        <View style={{
          width: size, height: size, borderRadius: size / 2,
          borderWidth: strokeWidth, borderColor: level.color,
          position: "absolute",
          opacity: pct,
        }} />
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: level.color, fontSize: 28, fontWeight: "bold" }}>{Math.round(pct * 100)}%</Text>
          <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }}>{level.label}</Text>
        </View>
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
        {accepted} من {total} معتقد تم تحويله
      </Text>
    </View>
  );
}

export default function MindsetScreen() {
  const colors = useColors();
  const rafeeq = useRafeeq();
  const [acceptedBeliefs, setAcceptedBeliefs] = useState<string[]>([]);
  const [savedQuotes, setSavedQuotes] = useState<Array<{ text: string; timestamp: number }>>([]);
  const [tab, setTab] = useState<"beliefs" | "vision" | "analytics" | "quotes">("beliefs");

  useEffect(() => {
    Storage.getBeliefAccepted().then(setAcceptedBeliefs);
    Storage.getSavedQuotes().then(setSavedQuotes);
  }, []);

  const handleAcceptBelief = useCallback(async (id: string) => {
    const updated = [...acceptedBeliefs, id];
    setAcceptedBeliefs(updated);
    await Storage.setBeliefAccepted(updated);
    await rafeeq.addXP(15);
    await rafeeq.earnBadge("mindset_flip");
  }, [acceptedBeliefs, rafeeq]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={styles.topBar}>
        <Text style={[styles.pageTitle, { color: colors.gold }]}>ذهنيتي ⚡</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>حوّل معتقداتك — غيّر واقعك</Text>
      </View>

      <View style={styles.tabRow}>
        {([
          { id: "beliefs", label: "المعتقدات" },
          { id: "vision", label: "رؤيتي" },
          { id: "analytics", label: "التحليل" },
          { id: "quotes", label: "اقتباساتي" },
        ] as const).map(t => (
          <TouchableOpacity
            key={t.id}
            style={[
              styles.tabBtn,
              { backgroundColor: tab === t.id ? colors.goldGlow : "transparent", borderColor: tab === t.id ? colors.gold : "transparent" },
            ]}
            onPress={() => setTab(t.id)}
          >
            <Text style={[styles.tabBtnText, { color: tab === t.id ? colors.gold : colors.textMuted }]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
        {tab === "beliefs" && (
          <View>
            <MindsetMeter accepted={acceptedBeliefs.length} total={BELIEF_CARDS.length} colors={colors} />
            <View style={[styles.beliefsHeader, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
              <Text style={[styles.beliefsHeaderText, { color: colors.textSecondary }]}>
                اضغط على البطاقة لقلب المعتقد. {acceptedBeliefs.length}/{BELIEF_CARDS.length} مقبول.
              </Text>
            </View>
            {BELIEF_CARDS.map(card => (
              <BeliefCard
                key={card.id}
                card={card}
                accepted={acceptedBeliefs.includes(card.id)}
                onAccept={handleAcceptBelief}
              />
            ))}
          </View>
        )}

        {tab === "vision" && <VisionSection />}

        {tab === "analytics" && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>إحصاءات الرحلة 📊</Text>
            <AnalyticsSection day={rafeeq.day} />
            <View style={{ height: 16 }} />
            <View style={[styles.statsCardRow, { gap: 10 }]}>
              {[
                { label: "إجمالي XP", value: rafeeq.xp.toLocaleString(), icon: "star" as FeatherName },
                { label: "اليوم الحالي", value: `${rafeeq.day}/30`, icon: "calendar" as FeatherName },
                { label: "الـ Streak", value: `${rafeeq.streak} يوم 🔥`, icon: "trending-up" as FeatherName },
                { label: "العادات المكتملة", value: Object.values(rafeeq.habits).filter(h => h.done).length.toString(), icon: "check-circle" as FeatherName },
              ].map((s, i) => (
                <View key={i} style={[styles.statCard, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
                  <Feather name={s.icon} size={18} color={colors.gold} />
                  <Text style={[styles.statCardNum, { color: colors.gold }]}>{s.value}</Text>
                  <Text style={[styles.statCardLabel, { color: colors.textMuted }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {tab === "quotes" && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>اقتباساتي المحفوظة 💎</Text>
            {savedQuotes.length === 0 ? (
              <View style={[styles.beliefsHeader, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
                <Text style={[styles.beliefsHeaderText, { color: colors.textMuted }]}>
                  اضغط مطولاً على أي رد من رفيق في المحادثة لحفظه هنا.
                </Text>
              </View>
            ) : (
              savedQuotes.slice().reverse().map((q, i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: colors.goldGlow,
                    borderColor: colors.gold + "44",
                    borderLeftWidth: 3,
                    borderLeftColor: colors.gold,
                    marginBottom: 12,
                    borderRadius: 14,
                    padding: 14,
                    borderWidth: 1,
                  }}
                >
                  <Text style={{ fontSize: 13, color: colors.textPrimary, lineHeight: 22, textAlign: "right" }}>
                    "{q.text}"
                  </Text>
                  <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 8, textAlign: "right" }}>
                    {new Date(q.timestamp).toLocaleDateString("ar-SA")}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { padding: 16, paddingBottom: 8 },
  pageTitle: { fontSize: 22, fontWeight: "bold" },
  pageSubtitle: { fontSize: 13, marginTop: 2 },
  tabRow: { flexDirection: "row", paddingHorizontal: 12, paddingBottom: 8, gap: 8 },
  tabBtn: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: "center", borderWidth: 1 },
  tabBtnText: { fontSize: 11, fontWeight: "bold" },
  container: { padding: 16 },
  beliefsHeader: { borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 14 },
  beliefsHeaderText: { fontSize: 12, textAlign: "center", lineHeight: 18 },
  beliefCard: { borderRadius: 16, padding: 16, borderWidth: 1, height: 160, justifyContent: "space-between" },
  beliefOldLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 8 },
  beliefOldText: { fontSize: 15, lineHeight: 24, textAlign: "right", flex: 1 },
  beliefNewLabel: { fontSize: 11, fontWeight: "bold", marginBottom: 8 },
  beliefNewText: { fontSize: 15, lineHeight: 24, textAlign: "right", flex: 1 },
  flipHint: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-end" },
  flipHintText: { fontSize: 10 },
  acceptBtn: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "center" },
  acceptedTag: { textAlign: "center", fontWeight: "bold", fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 12 },
  analyticsEmpty: { borderRadius: 12, padding: 20, borderWidth: 1, alignItems: "center" },
  analyticsEmptyText: { fontSize: 13, textAlign: "center" },
  analyticsCard: { borderRadius: 14, padding: 16, borderWidth: 1, marginBottom: 14 },
  analyticsTitle: { fontSize: 12, marginBottom: 12 },
  barsRow: { flexDirection: "row", gap: 6, height: 100, alignItems: "flex-end" },
  barCol: { flex: 1, alignItems: "center", gap: 4 },
  barBg: { flex: 1, width: "100%", borderRadius: 4, overflow: "hidden", justifyContent: "flex-end" },
  barFill: { width: "100%", borderRadius: 4 },
  barLabel: { fontSize: 10 },
  visionEmpty: { borderRadius: 16, padding: 24, borderWidth: 1, alignItems: "center" },
  visionEmptyText: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  visionEmptyHint: { fontSize: 12 },
  visionEdit: { borderRadius: 16, padding: 16, borderWidth: 1 },
  visionLabel: { fontSize: 12, fontWeight: "bold", marginBottom: 6, marginTop: 10 },
  visionInput: { borderRadius: 10, borderWidth: 1, padding: 12, textAlign: "right", fontSize: 13, marginBottom: 4 },
  saveBtn: { borderRadius: 12, padding: 14, alignItems: "center", marginTop: 12 },
  visionCard: { borderRadius: 16, padding: 16, borderWidth: 1 },
  visionRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  visionValue: { fontSize: 18, fontWeight: "bold", flex: 1 },
  visionDreamText: { fontSize: 13, lineHeight: 20, textAlign: "right", marginBottom: 12 },
  statsRow: { flexDirection: "row", justifyContent: "space-around" },
  statItem: { alignItems: "center" },
  statNum: { fontSize: 18, fontWeight: "bold" },
  statLabel: { fontSize: 10 },
  editLink: { textAlign: "center", fontSize: 12 },
  statsCardRow: { flexDirection: "row", flexWrap: "wrap" },
  statCard: { width: (W - 52) / 2, borderRadius: 14, padding: 14, alignItems: "center", borderWidth: 1, gap: 6, marginBottom: 10 },
  statCardNum: { fontSize: 18, fontWeight: "bold" },
  statCardLabel: { fontSize: 11, textAlign: "center" },
});
