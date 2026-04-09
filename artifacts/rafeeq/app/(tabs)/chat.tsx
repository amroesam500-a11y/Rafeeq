import React, { type ComponentProps, useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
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
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useRafeeq } from "@/context/RafeeqContext";
import { Storage } from "@/services/storage";
import { buildSystemPrompt, callClaude } from "@/services/claude";

type FeatherName = ComponentProps<typeof Feather>["name"];

const MODES: Array<{ id: string; label: string; icon: FeatherName }> = [
  { id: "warm", label: "رفيق", icon: "heart" },
  { id: "challenge", label: "تحدٍّ", icon: "zap" },
  { id: "reflect", label: "تأمّل", icon: "moon" },
  { id: "plan", label: "خطة", icon: "list" },
];

const QUICK_REPLIES = [
  "خايف أبدأ",
  "وين أبدأ من AI؟",
  "محتاج خطة",
  "فشلت اليوم",
  "أحسست بتقدم!",
  "كيف أكسب من AI؟",
];

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  mode: string;
}

function TypingIndicator() {
  const colors = useColors();
  const [dots, setDots] = useState(".");
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 400);
    return () => clearInterval(t);
  }, []);
  return (
    <View style={[styles.bubble, styles.assistantBubble, { backgroundColor: colors.surface2, borderColor: colors.border }]}>
      <Text style={{ color: colors.textMuted, fontSize: 16, letterSpacing: 4 }}>{dots}</Text>
    </View>
  );
}

function MessageBubble({ msg, onSaveQuote }: { msg: Message; onSaveQuote?: (text: string) => void }) {
  const colors = useColors();
  const isUser = msg.role === "user";
  const time = new Date(msg.timestamp).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
  const [saved, setSaved] = useState(false);

  const handleLongPress = useCallback(() => {
    if (!isUser && onSaveQuote) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onSaveQuote(msg.content);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }, [isUser, msg.content, onSaveQuote]);

  return (
    <View style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}>
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.goldGlow, borderColor: colors.goldBorder }]}>
          <Text style={{ fontSize: 14 }}>🤖</Text>
        </View>
      )}
      <View style={{ maxWidth: "78%" }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onLongPress={handleLongPress}
          delayLongPress={400}
        >
          <View
            style={[
              styles.bubble,
              isUser
                ? [styles.userBubble, { backgroundColor: colors.goldGlow, borderColor: colors.gold }]
                : [styles.assistantBubble, { backgroundColor: colors.surface2, borderColor: saved ? colors.gold : colors.border }],
            ]}
          >
            <Text style={[styles.bubbleText, { color: isUser ? colors.gold : colors.textPrimary }]}>
              {msg.content}
            </Text>
          </View>
        </TouchableOpacity>
        {saved && <Text style={{ color: colors.gold, fontSize: 11, textAlign: "right", marginTop: 2 }}>✓ حُفظ في اقتباساتك</Text>}
        <Text style={[styles.timeText, { color: colors.textMuted, textAlign: isUser ? "left" : "right" }]}>{time}</Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const rafeeq = useRafeeq();
  const isOnline = useOnlineStatus();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("warm");
  const flatRef = useRef<FlatList>(null);

  useEffect(() => {
    Storage.getChat().then(stored => {
      if (stored.length === 0) {
        const welcome: Message = {
          role: "assistant",
          content: "أهلاً أخي 👋 أنا رفيق، مدربك الخاص في رحلة 30 يوم. خبّرني — إيش تحس فيه الحين وأيش أهم شيء تبي نشتغل عليه سوا؟",
          timestamp: Date.now(),
          mode: "warm",
        };
        setMessages([welcome]);
        Storage.setChat([welcome]);
      } else {
        const typed = stored.map(m => ({
          ...m,
          role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
        }));
        setMessages(typed);
      }
    });
  }, []);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const typewriterRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const typewriterStream = useCallback((
    fullText: string,
    onUpdate: (partial: string) => void,
    onDone: () => void
  ) => {
    let idx = 0;
    const CHUNK = 3;
    const DELAY = 18;
    if (typewriterRef.current) clearInterval(typewriterRef.current);
    typewriterRef.current = setInterval(() => {
      idx = Math.min(idx + CHUNK, fullText.length);
      onUpdate(fullText.slice(0, idx));
      if (idx >= fullText.length) {
        if (typewriterRef.current) clearInterval(typewriterRef.current);
        onDone();
      }
    }, DELAY);
  }, []);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setInput("");

    const userMsg: Message = { role: "user", content: trimmed, timestamp: Date.now(), mode };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);
    scrollToBottom();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const systemPrompt = buildSystemPrompt({
      day: rafeeq.day,
      score: rafeeq.todayScore,
      socialHours: rafeeq.socialHoursToday,
      mood: rafeeq.mood,
      bossHp: rafeeq.bossHp,
      streak: rafeeq.streak,
      level: rafeeq.levelTitle,
      combo: rafeeq.combo,
      mode,
    });

    const apiMessages = newMessages
      .slice(-12)
      .map(m => ({ role: m.role as "user" | "assistant", content: m.content }));

    const fullResponse = await callClaude(apiMessages, systemPrompt, 250);
    setLoading(false);

    const streamingMsg: Message = {
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      mode,
    };

    const withStreaming = [...newMessages, streamingMsg];
    setMessages(withStreaming);
    scrollToBottom();

    typewriterStream(
      fullResponse,
      (partial) => {
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { ...updated[updated.length - 1], content: partial };
          return updated;
        });
        scrollToBottom();
      },
      async () => {
        const finalMsg: Message = { role: "assistant", content: fullResponse, timestamp: Date.now(), mode };
        const final = [...newMessages, finalMsg];
        setMessages(final);
        await Storage.setChat(final);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    );
  }, [input, loading, messages, mode, rafeeq, scrollToBottom, typewriterStream]);

  const saveQuote = useCallback(async (text: string) => {
    const quotes = await Storage.getSavedQuotes();
    const updated = [{ text, timestamp: Date.now() }, ...quotes].slice(0, 50);
    await Storage.setSavedQuotes(updated);
  }, []);

  const clearChat = useCallback(async () => {
    const welcome: Message = {
      role: "assistant",
      content: "تم مسح المحادثة — صفحة جديدة! إيش تبي نشتغل عليه اليوم؟",
      timestamp: Date.now(),
      mode: "warm",
    };
    setMessages([welcome]);
    await Storage.setChat([welcome]);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      {!isOnline && (
        <View style={{ backgroundColor: "#2a1a0a", paddingVertical: 6, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Feather name="wifi-off" size={13} color="#c8a84b" />
          <Text style={{ color: "#c8a84b", fontSize: 12, fontFamily: "Cairo_400Regular", flex: 1 }}>
            وضع أوفلاين — رفيق AI غير متاح حالياً
          </Text>
        </View>
      )}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "android" ? 0 : 80}>
        {/* Header */}
        <View style={[styles.chatHeader, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.chatTitle, { color: colors.gold }]}>رفيق 🤖</Text>
            <Text style={[styles.chatSubtitle, { color: colors.textMuted }]}>مدربك الذكي • اليوم {rafeeq.day}</Text>
          </View>
          <TouchableOpacity onPress={clearChat} style={{ padding: 8 }}>
            <Feather name="trash-2" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Mode Selector */}
        <View style={[styles.modeRow, { borderBottomColor: colors.border }]}>
          {MODES.map(m => (
            <TouchableOpacity
              key={m.id}
              style={[
                styles.modeBtn,
                {
                  backgroundColor: mode === m.id ? colors.goldGlow : "transparent",
                  borderColor: mode === m.id ? colors.gold : "transparent",
                },
              ]}
              onPress={() => setMode(m.id)}
            >
              <Feather name={m.icon} size={14} color={mode === m.id ? colors.gold : colors.textMuted} />
              <Text style={[styles.modeBtnText, { color: mode === m.id ? colors.gold : colors.textMuted }]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Messages */}
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => <MessageBubble msg={item} onSaveQuote={saveQuote} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          onLayout={scrollToBottom}
          ListFooterComponent={loading ? <TypingIndicator /> : null}
        />

        {/* Quick Replies */}
        <View style={styles.quickRepliesContainer}>
          <FlatList
            horizontal
            data={QUICK_REPLIES}
            keyExtractor={item => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.quickReply, { backgroundColor: colors.surface2, borderColor: colors.border }]}
                onPress={() => send(item)}
              >
                <Text style={[styles.quickReplyText, { color: colors.textSecondary }]}>{item}</Text>
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8, gap: 8 }}
          />
        </View>

        {/* Input */}
        <View style={[styles.inputRow, { backgroundColor: colors.surface1, borderTopColor: colors.border }]}>
          <TextInput
            style={[styles.textInput, { color: colors.textPrimary, backgroundColor: colors.surface2 }]}
            value={input}
            onChangeText={setInput}
            placeholder="اكتب لرفيق..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={500}
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: input.trim() ? colors.gold : colors.surface3 }]}
            onPress={() => send(input)}
            disabled={!input.trim() || loading}
          >
            <Feather name="send" size={18} color={input.trim() ? "#0d0d0f" : colors.textMuted} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  chatHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1 },
  chatTitle: { fontSize: 20, fontWeight: "bold" },
  chatSubtitle: { fontSize: 11, marginTop: 2 },
  modeRow: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, gap: 6 },
  modeBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 10, paddingVertical: 6, borderWidth: 1, gap: 4 },
  modeBtnText: { fontSize: 11, fontWeight: "bold" },
  messageRow: { marginBottom: 12, flexDirection: "row", alignItems: "flex-end" },
  userRow: { justifyContent: "flex-end" },
  assistantRow: { justifyContent: "flex-start", gap: 8 },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  bubble: { borderRadius: 16, padding: 12, borderWidth: 1 },
  userBubble: { borderBottomLeftRadius: 4 },
  assistantBubble: { borderBottomRightRadius: 4 },
  bubbleText: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  timeText: { fontSize: 10, marginTop: 4, marginHorizontal: 4 },
  quickRepliesContainer: {},
  quickReply: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  quickReplyText: { fontSize: 12 },
  inputRow: { flexDirection: "row", alignItems: "flex-end", padding: 12, borderTopWidth: 1, gap: 10 },
  textInput: { flex: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, maxHeight: 100, textAlign: "right", fontSize: 14 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
});
