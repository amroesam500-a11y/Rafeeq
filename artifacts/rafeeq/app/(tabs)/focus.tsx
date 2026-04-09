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
import type { ComponentProps } from "react";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useRafeeq } from "@/context/RafeeqContext";
import { Storage } from "@/services/storage";
import { MYSTERY_BOX_CONTENTS } from "@/constants/data";

type FeatherName = ComponentProps<typeof Feather>["name"];

const TIMER_OPTIONS: Array<{ label: string; minutes: number; icon: FeatherName }> = [
  { label: "25 دقيقة", minutes: 25, icon: "zap" },
  { label: "45 دقيقة", minutes: 45, icon: "target" },
  { label: "90 دقيقة", minutes: 90, icon: "award" },
];

type MysteryContent = typeof MYSTERY_BOX_CONTENTS[0];

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${pad(m)}:${pad(s)}`;
}

function FireAnimation({ intensity }: { intensity: number }) {
  const flames = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  const sizes = [20 + intensity * 18, 26 + intensity * 22, 18 + intensity * 14];

  useEffect(() => {
    flames.forEach((f, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(f, { toValue: 1, duration: 600 + i * 200, useNativeDriver: true }),
          Animated.timing(f, { toValue: 0.6, duration: 400 + i * 100, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    });
  }, [intensity]);

  return (
    <View style={{ flexDirection: "row", justifyContent: "center", gap: 4, marginBottom: 8 }}>
      {flames.map((f, i) => (
        <Animated.Text
          key={i}
          style={{
            fontSize: sizes[i],
            opacity: f,
            transform: [{ translateY: f.interpolate({ inputRange: [0.6, 1], outputRange: [3, -3] }) }],
          }}
        >
          🔥
        </Animated.Text>
      ))}
    </View>
  );
}

function CircleTimer({ progress, color }: { progress: number; color: string }) {
  const size = 220;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 8,
          borderColor: "rgba(200,168,75,0.15)",
          position: "absolute",
        }}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 8,
          borderColor: color,
          position: "absolute",
          opacity: progress,
          transform: [{ rotate: "-90deg" }],
        }}
      />
    </View>
  );
}

function MysteryBox({ onOpen }: { onOpen: (content: MysteryContent) => void }) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  const open = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(rotate, { toValue: -0.05, duration: 80, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 0.05, duration: 80, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: -0.05, duration: 80, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.2, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      ]),
    ]).start(() => {
      const idx = Math.floor(Math.random() * MYSTERY_BOX_CONTENTS.length);
      onOpen(MYSTERY_BOX_CONTENTS[idx]);
    });
  }, [scale, rotate, onOpen]);

  const rotateInterp = rotate.interpolate({ inputRange: [-0.05, 0.05], outputRange: ["-5deg", "5deg"] });

  return (
    <View style={{ alignItems: "center", marginVertical: 10 }}>
      <Animated.View style={{ transform: [{ scale }, { rotate: rotateInterp }] }}>
        <TouchableOpacity
          style={[styles.mysteryBox, { backgroundColor: colors.goldGlow, borderColor: colors.gold }]}
          onPress={open}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 44 }}>📦</Text>
          <Text style={[styles.mysteryLabel, { color: colors.gold }]}>صندوق الأسرار</Text>
          <Text style={[styles.mysteryHint, { color: colors.textSecondary }]}>افتح لكشف محتوى سري</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const MYSTERY_ICON_MAP: Record<string, FeatherName> = {
  "book-open": "book-open",
  "target": "target",
  "cpu": "cpu",
  "feather": "feather",
  "mail": "mail",
  "key": "key",
  "map": "map",
  "clock": "clock",
};

function getMysteryIcon(icon: string): FeatherName {
  return MYSTERY_ICON_MAP[icon] ?? "star";
}

const PRE_SESSION_STEPS = [
  { id: "breathe", title: "استعد", instruction: "خذ 3 أنفاس عميقة. اغلق كل التطبيقات الأخرى. أنت على وشك منطقة التركيز.", icon: "wind" as FeatherName },
  { id: "intent", title: "نيتك", instruction: "ما الشيء الواحد الذي لو أكملته ستشعر بالانجاز؟", icon: "target" as FeatherName },
  { id: "energy", title: "انطلق", instruction: "ضع هاتفك بعيداً. لا سوشيال. لا تنبيهات. الوقت الآن للتركيز الحقيقي.", icon: "zap" as FeatherName },
];

export default function FocusScreen() {
  const colors = useColors();
  const rafeeq = useRafeeq();
  const [selectedDuration, setSelectedDuration] = useState(TIMER_OPTIONS[0]);
  const [task, setTask] = useState("");
  const [timeLeft, setTimeLeft] = useState(selectedDuration.minutes * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [sessionNote, setSessionNote] = useState("");
  const [stars, setStars] = useState(0);
  const [sessions, setSessions] = useState<Array<{ date: string; duration: number; task: string; stars: number }>>([]);
  const [mysteryContent, setMysteryContent] = useState<MysteryContent | null>(null);
  const [showRitual, setShowRitual] = useState(false);
  const [ritualStep, setRitualStep] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);
  const [mysteryBoxAvailable, setMysteryBoxAvailable] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Storage.getFocusSessions().then(async s => {
      setSessions(s);
      const boxes = await Storage.getMysteryBoxes();
      const today = new Date().toISOString().split("T")[0];
      const openedToday = boxes.some(b => b.date === today && b.opened);
      const dayOfMonth = new Date().getDate();
      setMysteryBoxAvailable(!openedToday && (dayOfMonth % 3 === 0 || s.length % 3 === 0));
    });
  }, []);

  useEffect(() => {
    if (running) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.04, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
    pulseAnim.setValue(1);
  }, [running, pulseAnim]);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            setCompleted(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return 0;
          }
          const totalSecs = selectedDuration.minutes * 60;
          const elapsed = totalSecs - t + 1;
          if (elapsed > 0 && elapsed % 600 === 0) {
            setPulseCount(c => c + 1);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const startTimer = useCallback(() => {
    setShowRitual(true);
    setRitualStep(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const confirmStartTimer = useCallback(() => {
    setShowRitual(false);
    setPulseCount(0);
    setTimeLeft(selectedDuration.minutes * 60);
    setCompleted(false);
    setRunning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [selectedDuration]);

  const pauseTimer = useCallback(() => {
    setRunning(r => !r);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const resetTimer = useCallback(() => {
    setRunning(false);
    setCompleted(false);
    setTimeLeft(selectedDuration.minutes * 60);
    setSessionNote("");
    setStars(0);
  }, [selectedDuration]);

  const saveSession = useCallback(async () => {
    const session = {
      date: new Date().toISOString().split("T")[0],
      duration: selectedDuration.minutes,
      task,
      stars,
      note: sessionNote,
    };
    const all = await Storage.getFocusSessions();
    const updated = [...all, session];
    await Storage.setFocusSessions(updated);
    setSessions(updated);
    await rafeeq.addFocusMinutes(selectedDuration.minutes);
    setCompleted(false);
    setTask("");
    setSessionNote("");
    setStars(0);
    setTimeLeft(selectedDuration.minutes * 60);
  }, [selectedDuration, task, stars, sessionNote, rafeeq]);

  const progress = 1 - timeLeft / (selectedDuration.minutes * 60);
  const timerColor = running ? colors.gold : colors.textMuted;
  const today = new Date().toISOString().split("T")[0];
  const todaySessions = sessions.filter(s => s.date === today);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  const currentRitualStep = PRE_SESSION_STEPS[ritualStep];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <Modal visible={showRitual} transparent animationType="fade">
        <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.92)" }]}>
          <View style={[styles.ritualBox, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
              {PRE_SESSION_STEPS.map((_, i) => (
                <View key={i} style={[styles.ritualDot, {
                  backgroundColor: i <= ritualStep ? colors.gold : colors.surface3,
                  flex: 1, marginHorizontal: 3,
                }]} />
              ))}
            </View>
            <Feather name={currentRitualStep.icon} size={36} color={colors.gold} style={{ alignSelf: "center", marginBottom: 16 }} />
            <Text style={[styles.ritualTitle, { color: colors.gold }]}>{currentRitualStep.title}</Text>
            <Text style={[styles.ritualDesc, { color: colors.textSecondary }]}>{currentRitualStep.instruction}</Text>
            {ritualStep === 1 && (
              <TextInput
                style={[styles.ritualInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface2 }]}
                value={task}
                onChangeText={setTask}
                placeholder="اكتب مهمتك هنا..."
                placeholderTextColor={colors.textMuted}
                textAlign="right"
              />
            )}
            <TouchableOpacity
              style={[styles.ritualNext, { backgroundColor: colors.gold }]}
              onPress={() => {
                if (ritualStep < PRE_SESSION_STEPS.length - 1) {
                  setRitualStep(s => s + 1);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } else {
                  confirmStartTimer();
                }
              }}
            >
              <Text style={{ color: "#0d0d0f", fontWeight: "bold", fontSize: 16 }}>
                {ritualStep < PRE_SESSION_STEPS.length - 1 ? "التالي ←" : "ابدأ التركيز ⚡"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowRitual(false)} style={{ marginTop: 12, alignSelf: "center" }}>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.gold }]}>ساحة التركيز ⚔️</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>اليوم: {todayMinutes} دقيقة تركيز</Text>
        </View>

        <View style={styles.durationRow}>
          {TIMER_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.minutes}
              style={[
                styles.durationBtn,
                {
                  backgroundColor: selectedDuration.minutes === opt.minutes ? colors.goldGlow : colors.surface1,
                  borderColor: selectedDuration.minutes === opt.minutes ? colors.gold : colors.border,
                },
              ]}
              onPress={() => {
                if (!running) {
                  setSelectedDuration(opt);
                  setTimeLeft(opt.minutes * 60);
                }
              }}
            >
              <Feather name={opt.icon} size={16} color={selectedDuration.minutes === opt.minutes ? colors.gold : colors.textMuted} />
              <Text style={{ color: selectedDuration.minutes === opt.minutes ? colors.gold : colors.textMuted, fontSize: 12, marginTop: 4 }}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={[styles.taskInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface1 }]}
          value={task}
          onChangeText={setTask}
          placeholder="مهمتك في هذه الجلسة..."
          placeholderTextColor={colors.textMuted}
          editable={!running}
        />

        {running && <FireAnimation intensity={Math.min(3, Math.floor(progress * 4))} />}

        <View style={styles.timerSection}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }], alignItems: "center" }}>
            <CircleTimer progress={1 - progress} color={timerColor} />
            <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}>
              <Text style={[styles.timerText, { color: timerColor }]}>{formatTime(timeLeft)}</Text>
              {running && <Text style={[styles.timerStatus, { color: colors.textMuted }]}>تركيز عميق</Text>}
              {completed && <Text style={[styles.timerStatus, { color: colors.green }]}>أنجزت!</Text>}
            </View>
          </Animated.View>
        </View>
        {running && pulseCount > 0 && (
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 10 }}>
            {Array.from({ length: pulseCount }).map((_, i) => (
              <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />
            ))}
            <Text style={{ color: colors.gold, fontSize: 12, marginLeft: 4 }}>×{pulseCount} نبضة 🔥</Text>
          </View>
        )}

        <View style={styles.controls}>
          {!running && !completed && (
            <TouchableOpacity
              style={[styles.mainBtn, { backgroundColor: colors.gold }]}
              onPress={startTimer}
            >
              <Feather name="play" size={22} color="#0d0d0f" />
              <Text style={styles.mainBtnText}>ابدأ التركيز</Text>
            </TouchableOpacity>
          )}
          {running && (
            <TouchableOpacity style={[styles.mainBtn, { backgroundColor: colors.surface2 }]} onPress={pauseTimer}>
              <Feather name="pause" size={22} color={colors.gold} />
              <Text style={[styles.mainBtnText, { color: colors.gold }]}>إيقاف مؤقت</Text>
            </TouchableOpacity>
          )}
          {(running || timeLeft < selectedDuration.minutes * 60) && !completed && (
            <TouchableOpacity style={[styles.resetBtn, { borderColor: colors.border }]} onPress={resetTimer}>
              <Feather name="refresh-ccw" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {completed && (
          <View style={[styles.reviewCard, { backgroundColor: colors.surface1, borderColor: colors.gold }]}>
            <Text style={[styles.reviewTitle, { color: colors.gold }]}>🎉 أنهيت الجلسة!</Text>
            <Text style={[styles.reviewSubtitle, { color: colors.textSecondary }]}>قيّم تركيزك:</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(s => (
                <TouchableOpacity key={s} onPress={() => setStars(s)}>
                  <Text style={{ fontSize: 28, opacity: s <= stars ? 1 : 0.3 }}>⭐</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={[styles.noteInput, { color: colors.textPrimary, borderColor: colors.border }]}
              value={sessionNote}
              onChangeText={setSessionNote}
              placeholder="ملاحظة عن الجلسة... (اختياري)"
              placeholderTextColor={colors.textMuted}
              multiline
            />
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.gold }]} onPress={saveSession}>
              <Text style={{ color: "#0d0d0f", fontWeight: "bold", fontSize: 16 }}>احفظ الجلسة +XP</Text>
            </TouchableOpacity>
          </View>
        )}

        {todaySessions.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>جلسات اليوم</Text>
            {todaySessions.map((s, i) => (
              <View key={i} style={[styles.sessionItem, { backgroundColor: colors.surface1, borderColor: colors.border }]}>
                <Text style={[styles.sessionTask, { color: colors.textPrimary }]}>{s.task || "جلسة بدون اسم"}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
                  <Feather name="clock" size={12} color={colors.textMuted} />
                  <Text style={[styles.sessionDur, { color: colors.textMuted }]}>{s.duration} دقيقة</Text>
                  <Text>{"⭐".repeat(s.stars)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: 20 }]}>صندوق الأسرار 📦</Text>
        {!mysteryBoxAvailable && !mysteryContent ? (
          <View style={[styles.mysteryReveal, { backgroundColor: colors.surface1, borderColor: colors.border, padding: 20 }]}>
            <Text style={{ fontSize: 32, textAlign: "center" }}>🔒</Text>
            <Text style={{ color: colors.textMuted, textAlign: "center", marginTop: 8, fontSize: 13 }}>
              الصندوق يُفتح كل 3 أيام. أكمل جلساتك وعد لاحقاً!
            </Text>
          </View>
        ) : !mysteryContent ? (
          <MysteryBox onOpen={async (content) => {
            setMysteryContent(content);
            const today = new Date().toISOString().split("T")[0];
            const boxes = await Storage.getMysteryBoxes();
            await Storage.setMysteryBoxes([...boxes, { date: today, contentType: content.type, opened: true }]);
            setMysteryBoxAvailable(false);
          }} />
        ) : (
          <View style={[styles.mysteryReveal, { backgroundColor: colors.surface1, borderColor: colors.goldBorder }]}>
            <Feather name={getMysteryIcon(mysteryContent.icon)} size={36} color={colors.gold} />
            <Text style={[styles.mysteryRevealTitle, { color: colors.gold }]}>{mysteryContent.title}</Text>
            <Text style={[styles.mysteryRevealText, { color: colors.textPrimary }]}>{mysteryContent.content}</Text>
            <TouchableOpacity onPress={() => setMysteryContent(null)} style={{ marginTop: 12 }}>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>إغلاق ✕</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "bold" },
  subtitle: { fontSize: 13, marginTop: 2 },
  durationRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  durationBtn: { flex: 1, borderRadius: 12, padding: 12, alignItems: "center", borderWidth: 1, gap: 4 },
  taskInput: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 20, textAlign: "right", fontSize: 14 },
  timerSection: { alignItems: "center", marginBottom: 20, height: 240, justifyContent: "center" },
  timerText: { fontSize: 52, fontWeight: "bold", letterSpacing: 2 },
  timerStatus: { fontSize: 13, marginTop: 4 },
  controls: { flexDirection: "row", justifyContent: "center", gap: 12, marginBottom: 16 },
  mainBtn: { flexDirection: "row", alignItems: "center", borderRadius: 16, paddingHorizontal: 28, paddingVertical: 14, gap: 10 },
  mainBtnText: { color: "#0d0d0f", fontWeight: "bold", fontSize: 16 },
  resetBtn: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  reviewCard: { borderRadius: 16, padding: 20, borderWidth: 1, marginTop: 4 },
  reviewTitle: { fontSize: 20, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  reviewSubtitle: { fontSize: 14, textAlign: "center", marginBottom: 12 },
  starsRow: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 16 },
  noteInput: { borderRadius: 10, borderWidth: 1, padding: 12, minHeight: 60, textAlignVertical: "top", textAlign: "right", marginBottom: 14, fontSize: 13 },
  saveBtn: { borderRadius: 12, padding: 14, alignItems: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 12 },
  sessionItem: { borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1 },
  sessionTask: { fontSize: 14, fontWeight: "bold", textAlign: "right" },
  sessionDur: { fontSize: 12 },
  mysteryBox: { width: 180, height: 180, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 2, gap: 8 },
  mysteryLabel: { fontSize: 15, fontWeight: "bold" },
  mysteryHint: { fontSize: 11 },
  mysteryReveal: { borderRadius: 16, padding: 20, borderWidth: 1, alignItems: "center" },
  mysteryRevealTitle: { fontSize: 18, fontWeight: "bold", marginTop: 10, marginBottom: 10 },
  mysteryRevealText: { fontSize: 14, lineHeight: 24, textAlign: "right" },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  ritualBox: { width: "100%", borderRadius: 20, padding: 24, borderWidth: 1 },
  ritualDot: { height: 4, borderRadius: 2 },
  ritualTitle: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 12 },
  ritualDesc: { fontSize: 15, textAlign: "center", lineHeight: 24, marginBottom: 16 },
  ritualInput: { borderRadius: 10, borderWidth: 1, padding: 12, minHeight: 70, textAlignVertical: "top", marginBottom: 16, fontSize: 14 },
  ritualNext: { borderRadius: 12, padding: 16, alignItems: "center" },
});
