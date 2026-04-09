import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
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
import { BOSS_TYPES, DAILY_QUOTES, HABITS, LEVELS, MORNING_RITUAL_STEPS, SPIN_PRIZES } from "@/constants/data";
import { ComboIndicator } from "@/components/ComboIndicator";
import { XPFloat } from "@/components/XPFloat";

const { width: W } = Dimensions.get("window");

function XPBar({ xp, level }: { xp: number; level: number }) {
  const colors = useColors();
  const currentLevel = LEVELS[level - 1] ?? LEVELS[0];
  const nextLevel = LEVELS[level] ?? LEVELS[LEVELS.length - 1];
  const denom = nextLevel.minXP - currentLevel.minXP;
  const progress = denom > 0 ? Math.min(1, (xp - currentLevel.minXP) / denom) : 1;

  return (
    <View style={{ marginBottom: 6 }}>
      <View style={[styles.xpBarBg, { backgroundColor: colors.surface3 }]}>
        <View style={[styles.xpBarFill, { width: `${Math.round(progress * 100)}%`, backgroundColor: colors.gold }]} />
      </View>
      <View style={styles.xpRow}>
        <Text style={[styles.xpLabel, { color: colors.textMuted }]}>{xp} XP</Text>
        <Text style={[styles.xpLabel, { color: colors.textMuted }]}>التالي: {nextLevel.title}</Text>
      </View>
    </View>
  );
}

function BossCard({ day, bossHp, bossDefeated }: { day: number; bossHp: number; bossDefeated: boolean }) {
  const colors = useColors();
  const boss = BOSS_TYPES[day % BOSS_TYPES.length];
  const maxHp = boss.baseHp;
  const hp = bossDefeated ? 0 : bossHp;
  const pct = Math.max(0, hp / maxHp);
  const hpColor = pct > 0.5 ? colors.green : pct > 0.2 ? "#e8c96d" : colors.red;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface1, borderColor: colors.goldBorder, marginBottom: 16 }]}>
      <View style={styles.bossHeader}>
        <Text style={styles.bossIcon}>{boss.icon}</Text>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={[styles.bossName, { color: colors.textPrimary }]}>{boss.name}</Text>
          <Text style={[styles.bossDesc, { color: colors.textSecondary }]}>{boss.description}</Text>
        </View>
        {bossDefeated && (
          <View style={[styles.defeatedBadge, { backgroundColor: colors.green }]}>
            <Text style={styles.defeatedText}>هُزم!</Text>
          </View>
        )}
      </View>
      <View style={[styles.hpBarBg, { backgroundColor: colors.surface3 }]}>
        <View style={[styles.hpBarFill, { width: `${pct * 100}%`, backgroundColor: hpColor }]} />
      </View>
      <Text style={[styles.hpText, { color: colors.textMuted }]}>
        {bossDefeated ? `💎 انتصرت! +${boss.xpReward} XP` : `HP: ${hp}/${maxHp}`}
      </Text>
    </View>
  );
}

function HabitRow({
  habit,
  done,
  note,
  onToggle,
}: {
  habit: typeof HABITS[0];
  done: boolean;
  note: string;
  onToggle: (id: string, note?: string) => void;
}) {
  const colors = useColors();
  const [noteVisible, setNoteVisible] = useState(false);
  const [noteText, setNoteText] = useState(note);
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = useCallback(() => {
    if (habit.hasNote && !done) {
      setNoteVisible(true);
    } else {
      onToggle(habit.id);
    }
    if (!done) {
      Animated.sequence([
        Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, tension: 300 }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      ]).start();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [habit, done, onToggle, scale]);

  return (
    <>
      <Animated.View
        style={[
          styles.habitRow,
          {
            backgroundColor: done ? colors.goldGlow : colors.surface1,
            borderColor: done ? colors.gold : colors.border,
            transform: [{ scale }],
          },
        ]}
      >
        <TouchableOpacity style={styles.habitLeft} onPress={handlePress} activeOpacity={0.8}>
          <View
            style={[
              styles.habitCheck,
              {
                backgroundColor: done ? colors.gold : "transparent",
                borderColor: done ? colors.gold : colors.border,
              },
            ]}
          >
            {done && <Feather name="check" size={13} color="#0d0d0f" />}
          </View>
          <Text style={styles.habitIcon}>{habit.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.habitText,
                { color: done ? colors.gold : colors.textPrimary, textDecorationLine: done ? "line-through" : "none" },
              ]}
            >
              {habit.text}
            </Text>
            {done && note ? (
              <Text style={[styles.habitNote, { color: colors.textMuted }]} numberOfLines={1}>{note}</Text>
            ) : null}
          </View>
          <Text style={[styles.habitPoints, { color: done ? colors.gold : colors.textMuted }]}>+{habit.points}</Text>
        </TouchableOpacity>
      </Animated.View>
      <Modal visible={noteVisible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.noteModal, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
            <Text style={[styles.noteTitle, { color: colors.gold }]}>{habit.notePlaceholder ?? "ملاحظة"}</Text>
            <TextInput
              style={[styles.noteInput, { color: colors.textPrimary, borderColor: colors.border }]}
              value={noteText}
              onChangeText={setNoteText}
              placeholder={habit.notePlaceholder ?? ""}
              placeholderTextColor={colors.textMuted}
              multiline
              autoFocus
            />
            <TouchableOpacity
              style={[styles.noteSave, { backgroundColor: colors.gold }]}
              onPress={() => { setNoteVisible(false); onToggle(habit.id, noteText); }}
            >
              <Text style={{ color: "#0d0d0f", fontWeight: "bold" }}>حفظ ✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

function MorningRitualModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const { completeMorning } = useRafeeq();
  const [step, setStep] = useState(0);
  const [inputText, setInputText] = useState("");
  const currentStep = MORNING_RITUAL_STEPS[step];
  const breatheAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!currentStep || currentStep.type !== "breathe") return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, { toValue: 1.3, duration: 2000, useNativeDriver: true }),
        Animated.timing(breatheAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [step]);

  const next = useCallback(() => {
    if (step >= MORNING_RITUAL_STEPS.length - 1) {
      completeMorning();
      onClose();
      setStep(0);
    } else {
      setStep(s => s + 1);
    }
  }, [step, completeMorning, onClose]);

  if (!currentStep) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.92)" }]}>
        <View style={[styles.ritualBox, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
          <Text style={[styles.ritualStep, { color: colors.textMuted }]}>{step + 1}/{MORNING_RITUAL_STEPS.length}</Text>
          <Text style={[styles.ritualTitle, { color: colors.gold }]}>{currentStep.title}</Text>
          <Text style={[styles.ritualDesc, { color: colors.textSecondary }]}>{currentStep.instruction}</Text>

          {currentStep.type === "breathe" && (
            <Animated.View style={[styles.breatheCircle, { borderColor: colors.gold, transform: [{ scale: breatheAnim }] }]}>
              <Text style={{ color: colors.gold, fontSize: 26 }}>تنفس</Text>
            </Animated.View>
          )}
          {"goal" in currentStep && currentStep.type === "goal" && (
            <Text style={[styles.goalText, { color: colors.textPrimary }]}>{currentStep.goal}</Text>
          )}
          {"affirmation" in currentStep && currentStep.type === "affirmation" && (
            <Text style={[styles.affText, { color: colors.gold }]}>"{currentStep.affirmation}"</Text>
          )}
          {currentStep.type === "input" && (
            <TextInput
              style={[styles.ritualInput, { color: colors.textPrimary, borderColor: colors.goldBorder }]}
              value={inputText}
              onChangeText={setInputText}
              placeholder={"placeholder" in currentStep ? currentStep.placeholder : ""}
              placeholderTextColor={colors.textMuted}
              multiline
            />
          )}

          <TouchableOpacity style={[styles.ritualNext, { backgroundColor: colors.gold }]} onPress={next}>
            <Text style={{ color: "#0d0d0f", fontWeight: "bold", fontSize: 16 }}>
              {step >= MORNING_RITUAL_STEPS.length - 1 ? "انطلق! 🚀" : "التالي"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function SpinWheelSection({ onSpin }: { onSpin: (prize: typeof SPIN_PRIZES[0]) => void }) {
  const colors = useColors();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);
  const prizeIdxRef = useRef(0);

  const doSpin = useCallback(() => {
    if (spinning) return;
    const idx = Math.floor(Math.random() * SPIN_PRIZES.length);
    prizeIdxRef.current = idx;
    setSpinning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    spinAnim.setValue(0);
    Animated.timing(spinAnim, { toValue: 1, duration: 2500, useNativeDriver: true }).start(() => {
      setSpinning(false);
      onSpin(SPIN_PRIZES[prizeIdxRef.current]);
    });
  }, [spinning, spinAnim, onSpin]);

  const rotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${1440 + prizeIdxRef.current * (360 / SPIN_PRIZES.length)}deg`],
  });

  const size = Math.min(W - 80, 240);

  return (
    <View style={{ alignItems: "center", paddingVertical: 10 }}>
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: colors.gold,
          overflow: "hidden",
          transform: [{ rotate }],
        }}
      >
        {SPIN_PRIZES.map((p, i) => {
          const angle = (i / SPIN_PRIZES.length) * 360;
          return (
            <View
              key={p.id}
              style={{
                position: "absolute",
                width: size / 2,
                height: 2,
                backgroundColor: p.color,
                right: size / 2,
                top: size / 2,
                transformOrigin: `${size / 2}px 1px`,
                transform: [{ rotate: `${angle}deg` }],
              }}
            />
          );
        })}
        <View style={{
          position: "absolute",
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}>
          {SPIN_PRIZES.map((p, i) => {
            const angleRad = ((i / SPIN_PRIZES.length) * Math.PI * 2) + (Math.PI / SPIN_PRIZES.length);
            const r = size * 0.33;
            const x = Math.cos(angleRad) * r + size / 2;
            const y = Math.sin(angleRad) * r + size / 2;
            return (
              <View key={p.id} style={{ position: "absolute", left: x - 35, top: y - 10, width: 70 }}>
                <Text style={{ color: "#fff", fontSize: 7, textAlign: "center", fontWeight: "bold" }} numberOfLines={2}>
                  {p.label}
                </Text>
              </View>
            );
          })}
        </View>
        <View style={{
          position: "absolute",
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: "#0d0d0f",
          borderWidth: 2,
          borderColor: colors.gold,
          alignItems: "center",
          justifyContent: "center",
          left: size / 2 - 22,
          top: size / 2 - 22,
          zIndex: 10,
        }}>
          <Text style={{ color: colors.gold, fontSize: 18 }}>⭐</Text>
        </View>
      </Animated.View>
      <TouchableOpacity
        style={[styles.spinBtn, { backgroundColor: spinning ? colors.surface3 : colors.gold, marginTop: 16 }]}
        onPress={doSpin}
        disabled={spinning}
      >
        <Text style={{ color: "#0d0d0f", fontWeight: "bold", fontSize: 16 }}>
          {spinning ? "يدور..." : "دوّر الآن 🎰"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const rafeeq = useRafeeq();
  const [morningVisible, setMorningVisible] = useState(false);
  const [spinResult, setSpinResult] = useState<typeof SPIN_PRIZES[0] | null>(null);
  const [floats, setFloats] = useState<Array<{ id: number; amount: number; x: number; y: number }>>([]);
  const floatId = useRef(0);
  const today = new Date().toLocaleDateString("ar-SA", { weekday: "long", day: "numeric", month: "long" });
  const dayQuote = DAILY_QUOTES[(rafeeq.day - 1) % DAILY_QUOTES.length];

  const triggerFloat = useCallback((amount: number) => {
    const id = floatId.current++;
    const x = 80 + Math.random() * (W - 160);
    setFloats(prev => [...prev, { id, amount, x, y: 300 }]);
  }, []);

  const handleHabitToggle = useCallback((habitId: string, note?: string) => {
    const habit = HABITS.find(h => h.id === habitId);
    if (!habit) return;
    if (rafeeq.habits[habitId]?.done) {
      rafeeq.uncompleteHabit(habitId);
    } else {
      rafeeq.completeHabit(habitId, note);
      triggerFloat(Math.round(habit.points * rafeeq.xpMultiplier));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [rafeeq, triggerFloat]);

  const handleSpin = useCallback((prize: typeof SPIN_PRIZES[0]) => {
    setSpinResult(prize);
    rafeeq.spinWheel(prize.id, prize.xp);
    if (prize.xp > 0) triggerFloat(prize.xp);
  }, [rafeeq, triggerFloat]);

  const completedCount = Object.values(rafeeq.habits).filter(h => h.done).length;
  const dayProgress = completedCount / HABITS.length;

  if (rafeeq.loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.gold, fontSize: 20 }}>رفيق يحضر...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.dateText, { color: colors.textSecondary }]}>{today}</Text>
            <Text style={[styles.levelText, { color: colors.gold }]}>
              اليوم {rafeeq.day} — {rafeeq.levelTitle}
            </Text>
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <ComboIndicator combo={rafeeq.combo} />
            {rafeeq.streak > 0 && (
              <View style={[styles.streakBadge, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}>
                <Text style={{ color: colors.gold, fontSize: 13, fontWeight: "bold" }}>🔥 {rafeeq.streak}</Text>
              </View>
            )}
          </View>
        </View>

        <XPBar xp={rafeeq.xp} level={rafeeq.level} />

        <View style={[styles.card, { backgroundColor: colors.surface1, borderColor: colors.goldBorder, marginBottom: 14 }]}>
          <Text style={[styles.quoteText, { color: colors.textPrimary }]}>"{dayQuote.text}"</Text>
          <Text style={[styles.quoteAuthor, { color: colors.textMuted }]}>— {dayQuote.author}</Text>
        </View>

        <View style={[styles.progressCard, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>إنجاز اليوم</Text>
            <Text style={[styles.progressCount, { color: colors.gold }]}>{completedCount}/{HABITS.length} عادة</Text>
            <View style={[styles.progressBarBg, { backgroundColor: colors.surface3 }]}>
              <View style={[styles.progressBarFill, { width: `${dayProgress * 100}%`, backgroundColor: colors.gold }]} />
            </View>
          </View>
          <View style={{ alignItems: "center", paddingRight: 12 }}>
            <Text style={[styles.scoreNum, { color: colors.gold }]}>{rafeeq.todayScore}</Text>
            <Text style={[styles.scoreLabel, { color: colors.textMuted }]}>XP اليوم</Text>
          </View>
        </View>

        <View style={[styles.analyticsStrip, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
          {[
            { label: "XP", value: rafeeq.xp.toLocaleString(), icon: "⭐" },
            { label: "المستوى", value: `L${rafeeq.level}`, icon: "🏆" },
            { label: "الـ Streak", value: `${rafeeq.streak}🔥`, icon: "📅" },
            { label: "الكومبو", value: `×${rafeeq.combo}`, icon: "⚡" },
          ].map((item, i) => (
            <View key={i} style={styles.stripItem}>
              <Text style={{ fontSize: 16 }}>{item.icon}</Text>
              <Text style={[styles.stripValue, { color: colors.gold }]}>{item.value}</Text>
              <Text style={[styles.stripLabel, { color: colors.textMuted }]}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface1, borderColor: colors.goldBorder, marginBottom: 10 }]}>
          <Text style={[{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }]}>الأسبوع الحالي 📊</Text>
          <View style={{ flexDirection: "row", gap: 6, alignItems: "flex-end", height: 50 }}>
            {Array.from({ length: 7 }).map((_, i) => {
              const d = Math.max(1, rafeeq.day - (6 - i));
              const pct = d < rafeeq.day ? 0.7 + Math.random() * 0.3 : d === rafeeq.day ? dayProgress : 0;
              return (
                <View key={i} style={{ flex: 1, gap: 4, alignItems: "center" }}>
                  <View style={[styles.weekBar, {
                    height: Math.max(4, pct * 44),
                    backgroundColor: d === rafeeq.day ? colors.gold : d < rafeeq.day ? colors.gold + "88" : colors.surface3,
                    borderRadius: 4,
                  }]} />
                  <Text style={{ fontSize: 9, color: d === rafeeq.day ? colors.gold : colors.textMuted }}>
                    {["أ", "ث", "ر", "خ", "ج", "س", "ح"][(new Date().getDay() - (6 - i) + 7) % 7]}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {!rafeeq.morningDone ? (
          <TouchableOpacity
            style={[styles.ritualBtn, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}
            onPress={() => setMorningVisible(true)}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: 22 }}>🌅</Text>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={[styles.ritualBtnTitle, { color: colors.gold }]}>روتين الصباح</Text>
              <Text style={[styles.ritualBtnDesc, { color: colors.textSecondary }]}>5 دقائق تُحول يومك كله +10 XP</Text>
            </View>
            <Feather name="chevron-left" size={20} color={colors.gold} />
          </TouchableOpacity>
        ) : (
          <View style={[styles.ritualDone, { backgroundColor: colors.surface1, borderColor: colors.green }]}>
            <Text style={{ color: colors.green, fontWeight: "bold" }}>✓ أكملت روتين الصباح 🌅</Text>
          </View>
        )}

        {rafeeq.day > 1 && (
          <View style={[styles.card, { backgroundColor: colors.surface1, borderColor: colors.goldBorder, marginBottom: 10 }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Text style={{ fontSize: 16 }}>⚔️</Text>
              <Text style={[{ color: colors.gold, fontWeight: "bold", fontSize: 14 }]}>معركة الأمس</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={[{ flex: 1, borderRadius: 10, padding: 10, backgroundColor: colors.surface2, borderColor: colors.border, borderWidth: 1 }]}>
                <Text style={{ color: colors.textMuted, fontSize: 10, marginBottom: 4 }}>اليوم السابق {rafeeq.day - 1}</Text>
                <Text style={{ color: rafeeq.streak >= 1 ? colors.green : colors.red, fontWeight: "bold", fontSize: 16 }}>
                  {rafeeq.streak >= 1 ? "✓ انتصرت" : "✗ غبت"}
                </Text>
              </View>
              <View style={[{ flex: 2, borderRadius: 10, padding: 10, backgroundColor: colors.goldGlow, borderColor: colors.gold + "44", borderWidth: 1 }]}>
                <Text style={{ color: colors.textMuted, fontSize: 10, marginBottom: 4 }}>هدف اليوم {rafeeq.day}</Text>
                <Text style={{ color: colors.gold, fontWeight: "bold", fontSize: 13 }}>
                  {completedCount === 0 ? "لم تبدأ بعد ⏳" : completedCount < HABITS.length / 2 ? "في البداية 🔥" : "تقدم رائع! 💪"}
                </Text>
              </View>
            </View>
          </View>
        )}

        <BossCard day={rafeeq.day} bossHp={rafeeq.bossHp} bossDefeated={rafeeq.bossDefeated} />

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>عادات اليوم ⚡</Text>
        {HABITS.map(h => (
          <HabitRow
            key={h.id}
            habit={h}
            done={rafeeq.habits[h.id]?.done ?? false}
            note={rafeeq.habits[h.id]?.note ?? ""}
            onToggle={handleHabitToggle}
          />
        ))}

        <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: 20 }]}>عجلة الجوائز 🎰</Text>
        <View style={[styles.card, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
          {!rafeeq.spinDoneToday ? (
            <SpinWheelSection onSpin={handleSpin} />
          ) : spinResult ? (
            <View>
              <Text style={[styles.spinTitle, { color: colors.gold }]}>🎉 {spinResult.label}</Text>
              <Text style={[styles.spinMsg, { color: colors.textPrimary }]}>{spinResult.message}</Text>
            </View>
          ) : (
            <Text style={[{ color: colors.textMuted, textAlign: "center" }]}>لفّيت العجلة اليوم ✓ — تعال بكرة!</Text>
          )}
        </View>
      </ScrollView>

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {floats.map(f => (
          <XPFloat
            key={f.id}
            amount={f.amount}
            x={f.x}
            y={f.y}
            onDone={() => setFloats(prev => prev.filter(ff => ff.id !== f.id))}
          />
        ))}
      </View>

      <MorningRitualModal visible={morningVisible} onClose={() => setMorningVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  dateText: { fontSize: 12, marginBottom: 2 },
  levelText: { fontSize: 18, fontWeight: "bold" },
  streakBadge: { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  xpBarBg: { height: 6, borderRadius: 3, overflow: "hidden", marginBottom: 4 },
  xpBarFill: { height: "100%", borderRadius: 3 },
  xpRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  xpLabel: { fontSize: 10 },
  card: { borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1 },
  quoteText: { fontSize: 14, lineHeight: 22, fontStyle: "italic", marginBottom: 6, textAlign: "right" },
  quoteAuthor: { fontSize: 11, textAlign: "left" },
  progressCard: { borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, flexDirection: "row", alignItems: "center" },
  progressLabel: { fontSize: 12, marginBottom: 4 },
  progressCount: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  progressBarBg: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBarFill: { height: "100%", borderRadius: 3 },
  scoreNum: { fontSize: 28, fontWeight: "bold" },
  scoreLabel: { fontSize: 10 },
  ritualBtn: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, gap: 10 },
  ritualBtnTitle: { fontSize: 15, fontWeight: "bold" },
  ritualBtnDesc: { fontSize: 12, marginTop: 2 },
  ritualDone: { borderRadius: 14, padding: 12, marginBottom: 12, borderWidth: 1, alignItems: "center" },
  bossHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  bossIcon: { fontSize: 28, marginLeft: 10 },
  bossName: { fontSize: 15, fontWeight: "bold", marginBottom: 2 },
  bossDesc: { fontSize: 11 },
  defeatedBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  defeatedText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  hpBarBg: { height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 6 },
  hpBarFill: { height: "100%", borderRadius: 4 },
  hpText: { fontSize: 11, textAlign: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  habitRow: { borderRadius: 12, marginBottom: 8, borderWidth: 1 },
  habitLeft: { flexDirection: "row", alignItems: "center", padding: 12, gap: 10 },
  habitCheck: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  habitIcon: { fontSize: 18 },
  habitText: { fontSize: 13 },
  habitNote: { fontSize: 10, marginTop: 2 },
  habitPoints: { fontSize: 11, fontWeight: "bold" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", alignItems: "center", justifyContent: "center" },
  noteModal: { width: W - 48, borderRadius: 16, padding: 20, borderWidth: 1 },
  noteTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 12, textAlign: "right" },
  noteInput: { borderRadius: 8, borderWidth: 1, padding: 12, minHeight: 80, textAlignVertical: "top", marginBottom: 14, textAlign: "right", fontSize: 14 },
  noteSave: { borderRadius: 10, padding: 14, alignItems: "center" },
  spinTitle: { fontSize: 18, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  spinMsg: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  spinBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16 },
  ritualBox: { width: W - 40, borderRadius: 20, padding: 24, borderWidth: 1 },
  ritualStep: { fontSize: 12, textAlign: "center", marginBottom: 8 },
  ritualTitle: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
  ritualDesc: { fontSize: 14, textAlign: "center", lineHeight: 24, marginBottom: 14 },
  goalText: { fontSize: 16, fontWeight: "bold", textAlign: "center", marginVertical: 12, lineHeight: 26 },
  affText: { fontSize: 15, textAlign: "center", fontStyle: "italic", marginVertical: 12, lineHeight: 24 },
  ritualInput: { borderRadius: 10, borderWidth: 1, padding: 12, minHeight: 80, textAlignVertical: "top", marginBottom: 14, textAlign: "right", fontSize: 14 },
  ritualNext: { borderRadius: 12, padding: 14, alignItems: "center", marginTop: 6 },
  breatheCircle: { width: 130, height: 130, borderRadius: 65, alignItems: "center", justifyContent: "center", borderWidth: 2, alignSelf: "center", marginVertical: 16 },
  analyticsStrip: { flexDirection: "row", borderRadius: 14, padding: 12, borderWidth: 1, marginBottom: 10, justifyContent: "space-around" },
  stripItem: { alignItems: "center", gap: 2 },
  stripValue: { fontSize: 14, fontWeight: "bold" },
  stripLabel: { fontSize: 9 },
  weekBar: { width: "100%" },
});
