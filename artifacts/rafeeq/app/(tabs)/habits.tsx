import React, { type ComponentProps, useCallback, useEffect, useState } from "react";
import {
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
import { BAD_HABITS, BADGES, HABITS, SWIPE_CARDS, WEEK_JOURNAL_QUESTIONS } from "@/constants/data";
import { Storage } from "@/services/storage";
import { analyzeJournal, generateHabitInsight } from "@/services/claude";

type FeatherName = ComponentProps<typeof Feather>["name"];

const { width: W } = Dimensions.get("window");

const MOOD_OPTIONS = ["😔", "😕", "🙂", "😊", "🔥"];

function BadHabitItem({ habit, checked, onToggle }: { habit: typeof BAD_HABITS[0]; checked: boolean; onToggle: (id: string) => void }) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[
        styles.badHabitRow,
        {
          backgroundColor: checked ? colors.red + "15" : colors.surface1,
          borderColor: checked ? colors.red : colors.border,
        },
      ]}
      onPress={() => { onToggle(habit.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.badCheck,
          { backgroundColor: checked ? colors.red : "transparent", borderColor: checked ? colors.red : colors.border },
        ]}
      >
        {checked && <Feather name="x" size={13} color="#fff" />}
      </View>
      <Text style={[styles.badHabitText, { color: checked ? colors.red : colors.textSecondary }]}>{habit.text}</Text>
    </TouchableOpacity>
  );
}

function SwipeCard({ card, status, onAccept, onWorking }: {
  card: typeof SWIPE_CARDS[0];
  status?: "accepted" | "working";
  onAccept: (id: string) => void;
  onWorking: (id: string) => void;
}) {
  const colors = useColors();
  const catColors: Record<string, string> = {
    belief: colors.purple,
    dare: colors.gold,
    idea: colors.green,
    check: colors.blue,
  };
  const accent = catColors[card.category] ?? colors.gold;

  return (
    <View style={[styles.swipeCard, { backgroundColor: colors.surface1, borderColor: accent + "44", borderLeftColor: accent }]}>
      <Text style={[styles.swipeText, { color: colors.textPrimary }]}>{card.text}</Text>
      {!status && (
        <View style={styles.swipeBtns}>
          <TouchableOpacity
            style={[styles.swipeBtn, { backgroundColor: colors.green + "22", borderColor: colors.green }]}
            onPress={() => { onAccept(card.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
          >
            <Feather name="check" size={14} color={colors.green} />
            <Text style={[styles.swipeBtnText, { color: colors.green }]}>قبلت</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.swipeBtn, { backgroundColor: colors.gold + "22", borderColor: colors.gold }]}
            onPress={() => { onWorking(card.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
          >
            <Feather name="edit-3" size={14} color={colors.gold} />
            <Text style={[styles.swipeBtnText, { color: colors.gold }]}>شغّال عليه</Text>
          </TouchableOpacity>
        </View>
      )}
      {status === "accepted" && (
        <View style={[styles.statusBadge, { backgroundColor: colors.green + "22", borderColor: colors.green }]}>
          <Text style={{ color: colors.green, fontSize: 11 }}>✓ قبلت</Text>
        </View>
      )}
      {status === "working" && (
        <View style={[styles.statusBadge, { backgroundColor: colors.gold + "22", borderColor: colors.gold }]}>
          <Text style={{ color: colors.gold, fontSize: 11 }}>شغّال عليه</Text>
        </View>
      )}
    </View>
  );
}

function BadgesSection({ badges }: { badges: string[] }) {
  const colors = useColors();
  const earned = BADGES.filter(b => badges.includes(b.id));
  const notEarned = BADGES.filter(b => !badges.includes(b.id)).slice(0, 4);

  return (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>الشارات 🏆</Text>
      {earned.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>أكمل عاداتك لفتح أول شارة!</Text>
      ) : (
        <View style={styles.badgesGrid}>
          {earned.map(b => (
            <View key={b.id} style={[styles.badgeItem, { backgroundColor: colors.goldGlow, borderColor: colors.gold }]}>
              <Feather name={b.icon as FeatherName} size={22} color={colors.gold} />
              <Text style={[styles.badgeTitle, { color: colors.gold }]}>{b.title}</Text>
              <Text style={[styles.badgeDesc, { color: colors.textMuted }]}>{b.desc}</Text>
            </View>
          ))}
        </View>
      )}
      {notEarned.length > 0 && (
        <View>
          <Text style={[styles.subTitle, { color: colors.textMuted }]}>قادمة...</Text>
          <View style={styles.badgesGrid}>
            {notEarned.map(b => (
              <View key={b.id} style={[styles.badgeItem, { backgroundColor: colors.surface1, borderColor: colors.border, opacity: 0.5 }]}>
                <Feather name={b.icon as FeatherName} size={22} color={colors.textMuted} />
                <Text style={[styles.badgeTitle, { color: colors.textMuted }]}>{b.title}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

export default function HabitsScreen() {
  const colors = useColors();
  const rafeeq = useRafeeq();
  const [tab, setTab] = useState<"good" | "journal" | "bad" | "swipe" | "badges">("good");
  const [habitInsight, setHabitInsight] = useState("");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [swipeProgress, setSwipeProgress] = useState<Record<string, "accepted" | "working">>({});
  const [mood, setMood] = useState("🙂");
  const [energy, setEnergy] = useState(3);
  const [q1, setQ1] = useState("");
  const [q2, setQ2] = useState("");
  const [q3, setQ3] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [loadingJournal, setLoadingJournal] = useState(false);
  const [journalSaved, setJournalSaved] = useState(false);

  const weekNum = Math.min(4, Math.ceil(rafeeq.day / 7));
  const questions = WEEK_JOURNAL_QUESTIONS[weekNum] ?? WEEK_JOURNAL_QUESTIONS[1];

  useEffect(() => {
    Storage.getSwipeProgress().then(setSwipeProgress);
    Storage.getJournal(rafeeq.day).then(j => {
      if (j) {
        setMood(j.mood);
        setEnergy(j.energy);
        setQ1(j.q1);
        setQ2(j.q2);
        setQ3(j.q3);
        setAiResponse(j.aiResponse);
        setJournalSaved(true);
      }
    });
  }, [rafeeq.day]);

  const handleSwipeAccept = useCallback(async (id: string) => {
    const updated = { ...swipeProgress, [id]: "accepted" as const };
    setSwipeProgress(updated);
    await Storage.setSwipeProgress(updated);
    await rafeeq.addXP(10);
  }, [swipeProgress, rafeeq]);

  const handleSwipeWorking = useCallback(async (id: string) => {
    const updated = { ...swipeProgress, [id]: "working" as const };
    setSwipeProgress(updated);
    await Storage.setSwipeProgress(updated);
    await rafeeq.addXP(5);
  }, [swipeProgress, rafeeq]);

  const saveJournal = useCallback(async () => {
    if (!q1.trim() && !q2.trim() && !q3.trim()) return;
    setLoadingJournal(true);
    const aiRes = await analyzeJournal(q1, q2, q3, { day: rafeeq.day, streak: rafeeq.streak });
    setAiResponse(aiRes);
    const journal = { q1, q2, q3, mood, energy, aiResponse: aiRes };
    await Storage.setJournal(rafeeq.day, journal);
    await rafeeq.completeEvening();
    setJournalSaved(true);
    setLoadingJournal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [q1, q2, q3, mood, energy, rafeeq]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={styles.topBar}>
        <Text style={[styles.pageTitle, { color: colors.gold }]}>العادات 📋</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>اليوم {rafeeq.day} — الأسبوع {weekNum}</Text>
      </View>

      <View style={styles.tabRow}>
        {([
          { id: "good", label: "العادات" },
          { id: "journal", label: "يوميات" },
          { id: "bad", label: "السلبيات" },
          { id: "swipe", label: "تحديات" },
          { id: "badges", label: "شارات" },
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
        {tab === "good" && (
          <View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 0 }]}>العادات اليومية 💪</Text>
              <View style={[styles.comboChip, {
                backgroundColor: rafeeq.combo >= 3 ? colors.goldGlow : colors.surface1,
                borderColor: rafeeq.combo >= 3 ? colors.gold : colors.border,
              }]}>
                <Text style={{ color: rafeeq.combo >= 3 ? colors.gold : colors.textMuted, fontSize: 12, fontWeight: "bold" }}>
                  ×{rafeeq.combo} كومبو {rafeeq.combo >= 5 ? "🔥🔥" : rafeeq.combo >= 3 ? "🔥" : ""}
                </Text>
              </View>
            </View>
            <View style={[styles.heatmapRow, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
              <Text style={[styles.heatmapLabel, { color: colors.textMuted }]}>آخر 7 أيام</Text>
              <View style={styles.heatmapDots}>
                {Array.from({ length: 7 }).map((_, i) => {
                  const d = Math.max(1, rafeeq.day - (6 - i));
                  const isDone = d < rafeeq.day;
                  const isToday = d === rafeeq.day;
                  return (
                    <View
                      key={i}
                      style={[styles.heatDot, {
                        backgroundColor: isDone ? colors.gold : isToday ? colors.gold + "44" : colors.surface3,
                        borderWidth: isToday ? 1 : 0,
                        borderColor: colors.gold,
                      }]}
                    />
                  );
                })}
              </View>
            </View>
            {HABITS.map((habit, idx) => {
              const state = rafeeq.habits[habit.id];
              const done = state?.done ?? false;
              const xpMultiplier = rafeeq.combo >= 5 ? 2 : rafeeq.combo >= 3 ? 1.5 : 1;
              return (
                <TouchableOpacity
                  key={habit.id}
                  style={[styles.goodHabitRow, {
                    backgroundColor: done ? colors.goldGlow : colors.surface1,
                    borderColor: done ? colors.gold : colors.border,
                  }]}
                  onPress={async () => {
                    if (done) return;
                    await rafeeq.completeHabit(habit.id);
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.habitCheck, {
                    backgroundColor: done ? colors.gold : "transparent",
                    borderColor: done ? colors.gold : colors.border,
                  }]}>
                    {done && <Feather name="check" size={14} color="#0d0d0f" />}
                  </View>
                  <Text style={[styles.habitIcon]}>{habit.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.habitText, { color: done ? colors.gold : colors.textPrimary }]}>{habit.text}</Text>
                    {done && rafeeq.combo >= 2 && (
                      <Text style={{ fontSize: 10, color: colors.gold, marginTop: 2 }}>
                        +{Math.round(habit.points * xpMultiplier)} XP (×{xpMultiplier} كومبو)
                      </Text>
                    )}
                  </View>
                  {!done && (
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>+{habit.points} XP</Text>
                  )}
                </TouchableOpacity>
              );
            })}
            <View style={[styles.infoBox, { backgroundColor: colors.surface1, borderColor: colors.goldBorder, marginTop: 12 }]}>
              <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: "center" }}>
                {Object.values(rafeeq.habits).filter(h => h.done).length}/{HABITS.length} عادة مكتملة اليوم
                {rafeeq.combo >= 3 ? ` — الكومبو ×${rafeeq.combo} يضاعف XP! 🔥` : ""}
              </Text>
            </View>
            {habitInsight ? (
              <View style={[styles.aiResponse, { backgroundColor: colors.goldGlow, borderColor: colors.gold, marginTop: 12 }]}>
                <Text style={[styles.aiResponseLabel, { color: colors.gold }]}>رفيق يلاحظ:</Text>
                <Text style={[styles.aiResponseText, { color: colors.textPrimary }]}>{habitInsight}</Text>
              </View>
            ) : (
              Object.values(rafeeq.habits).filter(h => h.done).length > 0 && (
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: loadingInsight ? colors.surface2 : colors.surface1, borderColor: colors.goldBorder, borderWidth: 1, marginTop: 12 }]}
                  onPress={async () => {
                    setLoadingInsight(true);
                    const habitsData = HABITS.map(h => ({ text: h.text, done: rafeeq.habits[h.id]?.done ?? false }));
                    const insight = await generateHabitInsight(habitsData, rafeeq.streak);
                    setHabitInsight(insight);
                    setLoadingInsight(false);
                  }}
                  disabled={loadingInsight}
                >
                  <Text style={{ color: loadingInsight ? colors.textMuted : colors.gold, fontWeight: "bold" }}>
                    {loadingInsight ? "رفيق يحلل عاداتك..." : "🤖 اطلب تحليل رفيق"}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
        )}

        {tab === "journal" && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>مراجعة اليوم 🌙</Text>
            <Text style={[styles.label, { color: colors.textSecondary }]}>كيف مزاجك؟</Text>
            <View style={styles.moodRow}>
              {MOOD_OPTIONS.map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.moodBtn, { backgroundColor: mood === m ? colors.goldGlow : "transparent", borderColor: mood === m ? colors.gold : colors.border }]}
                  onPress={() => { setMood(m); rafeeq.setMood(m); }}
                >
                  <Text style={{ fontSize: 22 }}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.label, { color: colors.textSecondary }]}>طاقتك اليوم: {energy}/5</Text>
            <View style={styles.energyRow}>
              {[1, 2, 3, 4, 5].map(e => (
                <TouchableOpacity key={e} onPress={() => setEnergy(e)}>
                  <View style={[styles.energyDot, { backgroundColor: e <= energy ? colors.gold : colors.surface3 }]} />
                </TouchableOpacity>
              ))}
            </View>
            {[
              { q: questions.q1, val: q1, set: setQ1 },
              { q: questions.q2, val: q2, set: setQ2 },
              { q: questions.q3, val: q3, set: setQ3 },
            ].map(({ q, val, set }, i) => (
              <View key={i} style={{ marginBottom: 14 }}>
                <Text style={[styles.qText, { color: colors.textSecondary }]}>{q}</Text>
                <TextInput
                  style={[styles.journalInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface1 }]}
                  value={val}
                  onChangeText={set}
                  placeholder="اكتب هنا..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  editable={!journalSaved}
                />
              </View>
            ))}
            {aiResponse ? (
              <View style={[styles.aiResponse, { backgroundColor: colors.goldGlow, borderColor: colors.gold }]}>
                <Text style={[styles.aiResponseLabel, { color: colors.gold }]}>رفيق يقول:</Text>
                <Text style={[styles.aiResponseText, { color: colors.textPrimary }]}>{aiResponse}</Text>
              </View>
            ) : null}
            {!journalSaved ? (
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: loadingJournal ? colors.surface2 : colors.gold }]}
                onPress={saveJournal}
                disabled={loadingJournal}
              >
                <Text style={{ color: loadingJournal ? colors.textMuted : "#0d0d0f", fontWeight: "bold", fontSize: 16 }}>
                  {loadingJournal ? "رفيق يحلل..." : "احفظ المراجعة +10 XP"}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={[styles.savedBadge, { backgroundColor: colors.surface1, borderColor: colors.green }]}>
                <Text style={{ color: colors.green, fontWeight: "bold" }}>✓ تم الحفظ — مراجعة ممتازة!</Text>
              </View>
            )}
          </View>
        )}

        {tab === "bad" && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>تتبع السلبيات 🚫</Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>الصدق مع النفس هو بداية التغيير.</Text>
            {BAD_HABITS.map(b => (
              <BadHabitItem
                key={b.id}
                habit={b}
                checked={rafeeq.badHabits[b.id] ?? false}
                onToggle={id => {
                  if (rafeeq.badHabits[id]) rafeeq.uncomplectBadHabit(id);
                  else rafeeq.completeBadHabit(id);
                }}
              />
            ))}
            <View style={[styles.infoBox, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                💡 الهدف ليس الكمال — بل الوعي. كل مرة تسجل فيها عادة سلبية، تُضعف تأثيرها.
              </Text>
            </View>
          </View>
        )}

        {tab === "swipe" && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>تحديات الهوية 🎯</Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>هل تتحدى نفسك؟</Text>
            {SWIPE_CARDS.map(card => (
              <SwipeCard
                key={card.id}
                card={card}
                status={swipeProgress[card.id]}
                onAccept={handleSwipeAccept}
                onWorking={handleSwipeWorking}
              />
            ))}
          </View>
        )}

        {tab === "badges" && <BadgesSection badges={rafeeq.badges} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { padding: 16, paddingBottom: 8 },
  pageTitle: { fontSize: 22, fontWeight: "bold" },
  pageSubtitle: { fontSize: 13, marginTop: 2 },
  tabRow: { flexDirection: "row", paddingHorizontal: 12, paddingBottom: 8, gap: 6 },
  tabBtn: { flex: 1, borderRadius: 10, paddingVertical: 7, alignItems: "center", borderWidth: 1 },
  tabBtnText: { fontSize: 10, fontWeight: "bold" },
  container: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 12 },
  hint: { fontSize: 12, marginBottom: 14, lineHeight: 18 },
  label: { fontSize: 13, marginBottom: 8 },
  moodRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  moodBtn: { flex: 1, alignItems: "center", borderRadius: 12, paddingVertical: 10, borderWidth: 1 },
  energyRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  energyDot: { width: 28, height: 28, borderRadius: 14 },
  qText: { fontSize: 13, marginBottom: 6, lineHeight: 20 },
  journalInput: { borderRadius: 10, borderWidth: 1, padding: 12, minHeight: 70, textAlignVertical: "top", textAlign: "right", fontSize: 13 },
  aiResponse: { borderRadius: 12, padding: 14, borderWidth: 1, marginBottom: 14 },
  aiResponseLabel: { fontSize: 12, fontWeight: "bold", marginBottom: 6 },
  aiResponseText: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  saveBtn: { borderRadius: 12, padding: 14, alignItems: "center", marginTop: 4 },
  savedBadge: { borderRadius: 12, padding: 12, borderWidth: 1, alignItems: "center" },
  badHabitRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, gap: 10 },
  badCheck: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  badHabitText: { flex: 1, fontSize: 13, textAlign: "right" },
  infoBox: { borderRadius: 12, padding: 14, borderWidth: 1, marginTop: 8 },
  infoText: { fontSize: 13, lineHeight: 20, textAlign: "right" },
  swipeCard: { borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderLeftWidth: 3 },
  swipeText: { fontSize: 14, lineHeight: 22, textAlign: "right", marginBottom: 10 },
  swipeBtns: { flexDirection: "row", gap: 10 },
  swipeBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 10, paddingVertical: 8, borderWidth: 1, gap: 6 },
  swipeBtnText: { fontSize: 12, fontWeight: "bold" },
  statusBadge: { alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  badgeItem: { width: (W - 52) / 2, borderRadius: 14, padding: 14, alignItems: "center", borderWidth: 1, gap: 6, marginBottom: 0 },
  badgeTitle: { fontSize: 12, fontWeight: "bold", textAlign: "center" },
  badgeDesc: { fontSize: 10, textAlign: "center" },
  subTitle: { fontSize: 13, marginBottom: 8, fontStyle: "italic" },
  emptyText: { fontSize: 13, textAlign: "center", marginBottom: 16 },
  comboChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1 },
  heatmapRow: { borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  heatmapLabel: { fontSize: 11, flexShrink: 0 },
  heatmapDots: { flexDirection: "row", gap: 6, flex: 1, justifyContent: "flex-end" },
  heatDot: { width: 26, height: 26, borderRadius: 6 },
  goodHabitRow: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, gap: 10 },
  habitCheck: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  habitIcon: { fontSize: 20 },
  habitText: { fontSize: 13, textAlign: "right", flex: 1 },
});
