import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "rafeeq_v2_";

async function get<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

async function set(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {}
}

export const Storage = {
  getDay: () => get<number>("day", 1),
  setDay: (v: number) => set("day", v),

  getXP: () => get<number>("xp", 0),
  setXP: (v: number) => set("xp", v),

  getStreak: () => get<number>("streak", 0),
  setStreak: (v: number) => set("streak", v),

  getLevel: () => get<number>("level", 1),
  setLevel: (v: number) => set("level", v),

  getLastActive: () => get<string>("last_active", ""),
  setLastActive: (v: string) => set("last_active", v),

  getHabits: (day: number) => get<Record<string, { done: boolean; note: string }>>(`habits_${day}`, {}),
  setHabits: (day: number, v: Record<string, { done: boolean; note: string }>) => set(`habits_${day}`, v),

  getBadHabits: (day: number) => get<Record<string, boolean>>(`bad_habits_${day}`, {}),
  setBadHabits: (day: number, v: Record<string, boolean>) => set(`bad_habits_${day}`, v),

  getJournal: (day: number) => get<{ q1: string; q2: string; q3: string; mood: string; energy: number; aiResponse: string } | null>(`journal_${day}`, null),
  setJournal: (day: number, v: { q1: string; q2: string; q3: string; mood: string; energy: number; aiResponse: string }) => set(`journal_${day}`, v),

  getChat: () => get<Array<{ role: string; content: string; timestamp: number; mode: string }>>(`chat`, []),
  setChat: (v: Array<{ role: string; content: string; timestamp: number; mode: string }>) => set(`chat`, v),

  getSpinLast: () => get<string>("spin_last", ""),
  setSpinLast: (v: string) => set("spin_last", v),

  getMysteryBoxes: () => get<Array<{ date: string; contentType: string; opened: boolean }>>(`mystery_boxes`, []),
  setMysteryBoxes: (v: Array<{ date: string; contentType: string; opened: boolean }>) => set(`mystery_boxes`, v),

  getBadges: () => get<string[]>(`badges`, []),
  setBadges: (v: string[]) => set(`badges`, v),

  getSavedQuotes: () => get<Array<{ text: string; timestamp: number }>>(`saved_quotes`, []),
  setSavedQuotes: (v: Array<{ text: string; timestamp: number }>) => set(`saved_quotes`, v),

  getIdeas: () => get<Array<{ text: string; source: string; timestamp: number }>>(`ideas`, []),
  setIdeas: (v: Array<{ text: string; source: string; timestamp: number }>) => set(`ideas`, v),

  getVision: () => get<{ goalSar: string; firstRiyalDate: string; dreamLife: string } | null>(`vision`, null),
  setVision: (v: { goalSar: string; firstRiyalDate: string; dreamLife: string }) => set(`vision`, v),

  getAnalytics: () => get<Array<{ day: number; score: number; mood: string; energy: number; social: number; focus: number }>>(`analytics`, []),
  setAnalytics: (v: Array<{ day: number; score: number; mood: string; energy: number; social: number; focus: number }>) => set(`analytics`, v),

  getSwipeProgress: () => get<Record<string, "accepted" | "working">>(`swipe_progress`, {}),
  setSwipeProgress: (v: Record<string, "accepted" | "working">) => set(`swipe_progress`, v),

  getFeedSaved: () => get<string[]>(`feed_saved`, []),
  setFeedSaved: (v: string[]) => set(`feed_saved`, v),

  getCombo: () => get<{ current: number; maxToday: number }>(`combo`, { current: 0, maxToday: 0 }),
  setCombo: (v: { current: number; maxToday: number }) => set(`combo`, v),

  getMorningDone: () => get<Record<number, boolean>>(`morning_done`, {}),
  setMorningDone: (v: Record<number, boolean>) => set(`morning_done`, v),

  getEveningDone: () => get<Record<number, boolean>>(`evening_done`, {}),
  setEveningDone: (v: Record<number, boolean>) => set(`evening_done`, v),

  getBossHp: () => get<Record<number, number>>(`boss_hp`, {}),
  setBossHp: (v: Record<number, number>) => set(`boss_hp`, v),

  getBossStreak: () => get<number>(`boss_streak`, 0),
  setBossStreak: (v: number) => set(`boss_streak`, v),

  getOnboarded: () => get<boolean>(`onboarded`, false),
  setOnboarded: (v: boolean) => set(`onboarded`, v),

  getSocialLog: () => get<Array<{ date: string; hours: number }>>(`social_log`, []),
  setSocialLog: (v: Array<{ date: string; hours: number }>) => set(`social_log`, v),

  getFocusSessions: () => get<Array<{ date: string; duration: number; task: string; stars: number; note: string }>>(`focus_sessions`, []),
  setFocusSessions: (v: Array<{ date: string; duration: number; task: string; stars: number; note: string }>) => set(`focus_sessions`, v),

  getSpinPrize: () => get<{ prize: string; date: string } | null>(`spin_prize`, null),
  setSpinPrize: (v: { prize: string; date: string } | null) => set(`spin_prize`, v),

  getFlippedBeliefs: () => get<string[]>(`flipped_beliefs`, []),
  setFlippedBeliefs: (v: string[]) => set(`flipped_beliefs`, v),

  getBeliefAccepted: () => get<string[]>(`belief_accepted`, []),
  setBeliefAccepted: (v: string[]) => set(`belief_accepted`, v),

  getMoodHistory: () => get<Array<{ date: string; mood: string }>>(`mood_history`, []),
  setMoodHistory: (v: Array<{ date: string; mood: string }>) => set(`mood_history`, v),
};
