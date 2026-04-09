import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Storage } from "@/services/storage";
import { BOSS_TYPES, HABITS, getLevelForXP } from "@/constants/data";

interface HabitState {
  done: boolean;
  note: string;
}

interface RafeeqState {
  day: number;
  xp: number;
  streak: number;
  level: number;
  levelTitle: string;
  habits: Record<string, HabitState>;
  badHabits: Record<string, boolean>;
  combo: number;
  maxComboToday: number;
  bossHp: number;
  bossDefeated: boolean;
  bossStreak: number;
  spinDoneToday: boolean;
  spinPrizeToday: string | null;
  badges: string[];
  socialHoursToday: number;
  morningDone: boolean;
  eveningDone: boolean;
  mood: string;
  focusMinutesToday: number;
  todayScore: number;
  yesterdayScore: number;
  xpMultiplier: number;
  onboarded: boolean;
  loading: boolean;
}

interface RafeeqContextType extends RafeeqState {
  completeHabit: (habitId: string, note?: string) => Promise<void>;
  uncompleteHabit: (habitId: string) => Promise<void>;
  completeBadHabit: (habitId: string) => void;
  uncomplectBadHabit: (habitId: string) => void;
  spinWheel: (prizeId: string, xpGain: number) => Promise<void>;
  addFocusMinutes: (minutes: number) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  setMood: (mood: string) => void;
  setSocialHours: (hours: number) => Promise<void>;
  completeMorning: () => Promise<void>;
  completeEvening: () => Promise<void>;
  earnBadge: (badgeId: string) => Promise<boolean>;
  setOnboarded: () => Promise<void>;
  reloadData: () => Promise<void>;
  getYesterdayHabitsCount: () => Promise<number>;
  setXPMultiplier: (v: number) => void;
}

const RafeeqContext = createContext<RafeeqContextType | null>(null);

function todayString() {
  return new Date().toISOString().split("T")[0];
}

function getDayOfWeek(date: Date) {
  return Math.floor((date.getTime() - new Date("2024-01-01").getTime()) / (1000 * 60 * 60 * 24));
}

export function RafeeqProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RafeeqState>({
    day: 1,
    xp: 0,
    streak: 0,
    level: 1,
    levelTitle: "المبتدئ",
    habits: {},
    badHabits: {},
    combo: 0,
    maxComboToday: 0,
    bossHp: 100,
    bossDefeated: false,
    bossStreak: 0,
    spinDoneToday: false,
    spinPrizeToday: null,
    badges: [],
    socialHoursToday: 0,
    morningDone: false,
    eveningDone: false,
    mood: "🙂",
    focusMinutesToday: 0,
    todayScore: 0,
    yesterdayScore: 0,
    xpMultiplier: 1,
    onboarded: false,
    loading: true,
  });

  const xpMultiplierRef = useRef(1);

  const calculateScore = useCallback((habits: Record<string, HabitState>) => {
    return HABITS.reduce((total, h) => {
      if (habits[h.id]?.done) return total + h.points;
      return total;
    }, 0);
  }, []);

  const reloadData = useCallback(async () => {
    const today = todayString();
    const [day, xp, streak, level, habits, badHabits, comboData, spinLast, spinPrize, badges, socialLog, morningDoneAll, eveningDoneAll, bossHpAll, bossStreak, focusSessions, onboarded, analytics] = await Promise.all([
      Storage.getDay(),
      Storage.getXP(),
      Storage.getStreak(),
      Storage.getLevel(),
      Storage.getHabits(await Storage.getDay()),
      Storage.getBadHabits(await Storage.getDay()),
      Storage.getCombo(),
      Storage.getSpinLast(),
      Storage.getSpinPrize(),
      Storage.getBadges(),
      Storage.getSocialLog(),
      Storage.getMorningDone(),
      Storage.getEveningDone(),
      Storage.getBossHp(),
      Storage.getBossStreak(),
      Storage.getFocusSessions(),
      Storage.getOnboarded(),
      Storage.getAnalytics(),
    ]);

    const currentDay = day;
    const habitsForDay = await Storage.getHabits(currentDay);
    const badHabitsForDay = await Storage.getBadHabits(currentDay);

    const todayBoss = BOSS_TYPES[currentDay % BOSS_TYPES.length];
    const maxBossHp = todayBoss.baseHp;
    const savedBossHp = bossHpAll[currentDay] ?? maxBossHp;
    const bossDefeated = savedBossHp <= 0;

    const spinDoneToday = spinLast === today;
    const todayPrize = spinPrize?.date === today ? spinPrize.prize : null;

    const todaySocial = socialLog.find(s => s.date === today)?.hours ?? 0;

    const morningDone = morningDoneAll[currentDay] ?? false;
    const eveningDone = eveningDoneAll[currentDay] ?? false;

    const todayFocus = focusSessions
      .filter(s => s.date === today)
      .reduce((sum, s) => sum + s.duration, 0);

    const levelData = getLevelForXP(xp);

    const todayScore = calculateScore(habitsForDay);
    const yesterdayAnalytics = analytics.find(a => a.day === currentDay - 1);
    const yesterdayScore = yesterdayAnalytics?.score ?? 0;

    setState({
      day: currentDay,
      xp,
      streak,
      level: levelData.level,
      levelTitle: levelData.title,
      habits: habitsForDay,
      badHabits: badHabitsForDay,
      combo: comboData.current,
      maxComboToday: comboData.maxToday,
      bossHp: savedBossHp,
      bossDefeated,
      bossStreak,
      spinDoneToday,
      spinPrizeToday: todayPrize,
      badges,
      socialHoursToday: todaySocial,
      morningDone,
      eveningDone,
      mood: "🙂",
      focusMinutesToday: todayFocus,
      todayScore,
      yesterdayScore,
      xpMultiplier: xpMultiplierRef.current,
      onboarded,
      loading: false,
    });
  }, [calculateScore]);

  useEffect(() => {
    const init = async () => {
      const today = todayString();
      const lastActive = await Storage.getLastActive();
      if (lastActive !== today) {
        await Storage.setLastActive(today);
        const currentDay = await Storage.getDay();
        const lastStreak = await Storage.getStreak();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        if (lastActive === yesterdayStr) {
          await Storage.setStreak(lastStreak + 1);
        } else if (lastActive && lastActive !== today) {
          await Storage.setStreak(0);
        }
        if (currentDay < 30 && lastActive && lastActive !== today) {
          await Storage.setDay(currentDay + 1);
        }
        await Storage.setCombo({ current: 0, maxToday: 0 });
      }
      reloadData();
    };
    init();
  }, [reloadData]);

  const addXP = useCallback(async (amount: number) => {
    const multiplied = Math.round(amount * xpMultiplierRef.current);
    const current = await Storage.getXP();
    const newXP = current + multiplied;
    await Storage.setXP(newXP);
    const levelData = getLevelForXP(newXP);
    await Storage.setLevel(levelData.level);
    setState(prev => ({
      ...prev,
      xp: newXP,
      level: levelData.level,
      levelTitle: levelData.title,
    }));
  }, []);

  const updateCombo = useCallback(async (good: boolean) => {
    const current = await Storage.getCombo();
    let newCombo = good ? current.current + 1 : 0;
    const newMax = Math.max(current.maxToday, newCombo);
    await Storage.setCombo({ current: newCombo, maxToday: newMax });
    setState(prev => ({ ...prev, combo: newCombo, maxComboToday: newMax }));
    return newCombo;
  }, []);

  const damageBoss = useCallback(async (day: number, habitId: string) => {
    const bossHpAll = await Storage.getBossHp();
    const todayBoss = BOSS_TYPES[day % BOSS_TYPES.length];
    const currentHp = bossHpAll[day] ?? todayBoss.baseHp;
    if (currentHp <= 0) return;

    const isRelevant = todayBoss.relatedHabits.includes(habitId);
    const damage = isRelevant ? 40 : 10;
    const newHp = Math.max(0, currentHp - damage);
    const newBossHpAll = { ...bossHpAll, [day]: newHp };
    await Storage.setBossHp(newBossHpAll);

    const wasDefeated = currentHp > 0 && newHp <= 0;
    if (wasDefeated) {
      const bossStreak = await Storage.getBossStreak();
      await Storage.setBossStreak(bossStreak + 1);
      await addXP(todayBoss.xpReward);
    }

    setState(prev => ({
      ...prev,
      bossHp: newHp,
      bossDefeated: newHp <= 0,
    }));
  }, [addXP]);

  const completeHabit = useCallback(async (habitId: string, note = "") => {
    const day = await Storage.getDay();
    const habits = await Storage.getHabits(day);
    const updated = { ...habits, [habitId]: { done: true, note } };
    await Storage.setHabits(day, updated);

    const habit = HABITS.find(h => h.id === habitId);
    const xpEarn = habit?.points ?? 10;
    await addXP(xpEarn);

    const newCombo = await updateCombo(true);
    await damageBoss(day, habitId);

    const newScore = calculateScore(updated);
    setState(prev => ({
      ...prev,
      habits: updated,
      todayScore: newScore,
    }));
  }, [addXP, updateCombo, damageBoss, calculateScore]);

  const uncompleteHabit = useCallback(async (habitId: string) => {
    const day = await Storage.getDay();
    const habits = await Storage.getHabits(day);
    const habit = habits[habitId];
    const updated = { ...habits, [habitId]: { done: false, note: habit?.note ?? "" } };
    await Storage.setHabits(day, updated);
    await updateCombo(false);
    const newScore = calculateScore(updated);
    setState(prev => ({
      ...prev,
      habits: updated,
      todayScore: newScore,
      combo: 0,
    }));
  }, [updateCombo, calculateScore]);

  const completeBadHabit = useCallback((habitId: string) => {
    Storage.getBadHabits(state.day).then(async (current) => {
      const updated = { ...current, [habitId]: true };
      await Storage.setBadHabits(state.day, updated);
      await updateCombo(false);
      setState(prev => ({ ...prev, badHabits: updated, combo: 0 }));
    });
  }, [state.day, updateCombo]);

  const uncomplectBadHabit = useCallback((habitId: string) => {
    Storage.getBadHabits(state.day).then(async (current) => {
      const updated = { ...current, [habitId]: false };
      await Storage.setBadHabits(state.day, updated);
      setState(prev => ({ ...prev, badHabits: updated }));
    });
  }, [state.day]);

  const spinWheel = useCallback(async (prizeId: string, xpGain: number) => {
    const today = todayString();
    await Storage.setSpinLast(today);
    if (xpGain > 0) await addXP(xpGain);
    await Storage.setSpinPrize({ prize: prizeId, date: today });
    setState(prev => ({ ...prev, spinDoneToday: true, spinPrizeToday: prizeId }));
  }, [addXP]);

  const addFocusMinutes = useCallback(async (minutes: number) => {
    const xpGain = minutes >= 90 ? 100 : minutes >= 45 ? 50 : 25;
    await addXP(xpGain);
    setState(prev => ({ ...prev, focusMinutesToday: prev.focusMinutesToday + minutes }));
  }, [addXP]);

  const setMood = useCallback((mood: string) => {
    setState(prev => ({ ...prev, mood }));
  }, []);

  const setSocialHours = useCallback(async (hours: number) => {
    const today = todayString();
    const log = await Storage.getSocialLog();
    const idx = log.findIndex(s => s.date === today);
    const updated = idx >= 0
      ? log.map((s, i) => i === idx ? { ...s, hours } : s)
      : [...log, { date: today, hours }];
    await Storage.setSocialLog(updated);
    setState(prev => ({ ...prev, socialHoursToday: hours }));
  }, []);

  const completeMorning = useCallback(async () => {
    const morningDone = await Storage.getMorningDone();
    const updated = { ...morningDone, [state.day]: true };
    await Storage.setMorningDone(updated);
    await addXP(10);
    setState(prev => ({ ...prev, morningDone: true }));
  }, [state.day, addXP]);

  const completeEvening = useCallback(async () => {
    const eveningDone = await Storage.getEveningDone();
    const updated = { ...eveningDone, [state.day]: true };
    await Storage.setEveningDone(updated);
    await addXP(10);
    setState(prev => ({ ...prev, eveningDone: true }));
  }, [state.day, addXP]);

  const earnBadge = useCallback(async (badgeId: string): Promise<boolean> => {
    const badges = await Storage.getBadges();
    if (badges.includes(badgeId)) return false;
    const updated = [...badges, badgeId];
    await Storage.setBadges(updated);
    setState(prev => ({ ...prev, badges: updated }));
    return true;
  }, []);

  const setOnboarded = useCallback(async () => {
    await Storage.setOnboarded(true);
    setState(prev => ({ ...prev, onboarded: true }));
  }, []);

  const setXPMultiplier = useCallback((v: number) => {
    xpMultiplierRef.current = v;
    setState(prev => ({ ...prev, xpMultiplier: v }));
  }, []);

  const getYesterdayHabitsCount = useCallback(async () => {
    const currentDay = await Storage.getDay();
    if (currentDay <= 1) return 0;
    const yesterday = await Storage.getHabits(currentDay - 1);
    return Object.values(yesterday).filter(h => h.done).length;
  }, []);

  return (
    <RafeeqContext.Provider value={{
      ...state,
      completeHabit,
      uncompleteHabit,
      completeBadHabit,
      uncomplectBadHabit,
      spinWheel,
      addFocusMinutes,
      addXP,
      setMood,
      setSocialHours,
      completeMorning,
      completeEvening,
      earnBadge,
      setOnboarded,
      reloadData,
      getYesterdayHabitsCount,
      setXPMultiplier,
    }}>
      {children}
    </RafeeqContext.Provider>
  );
}

export function useRafeeq() {
  const ctx = useContext(RafeeqContext);
  if (!ctx) throw new Error("useRafeeq must be used inside RafeeqProvider");
  return ctx;
}
