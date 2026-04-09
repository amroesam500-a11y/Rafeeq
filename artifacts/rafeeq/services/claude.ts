function getBaseUrl(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}/api`;
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/api`;
  }
  return "/api";
}

const BASE_URL = getBaseUrl();
const APP_KEY = process.env.EXPO_PUBLIC_RAFEEQ_KEY ?? "rafeeq-internal-v1";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const OFFLINE_RESPONSES = [
  "أنت في وضع أوفلاين الآن. رفيق محتاج إنترنت للتحدث معك، لكن كل العادات والتركيز والعقلية تشتغل بدون نت! 💪",
  "ما في اتصال بالإنترنت. جرّب تشغّل مهمة تركيز أو راجع عاداتك — كل شيء يشتغل أوفلاين. 🎯",
  "رفيق غير متاح بدون إنترنت، لكن أنت تتحكم في نفسك! راجع يومك في تبويب العادات. 🔥",
];

function getOfflineResponse(): string {
  return OFFLINE_RESPONSES[Math.floor(Math.random() * OFFLINE_RESPONSES.length)];
}

export async function callClaude(
  messages: Message[],
  systemPrompt: string,
  maxTokens = 600
): Promise<string> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const response = await fetch(`${BASE_URL}/claude/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-rafeeq-key": APP_KEY },
      body: JSON.stringify({ messages, systemPrompt, maxTokens }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error("Server error");
    const data = await response.json() as { content: string; error?: string };
    if (data.error) throw new Error(data.error);
    return data.content;
  } catch (err: unknown) {
    const isNetworkError =
      err instanceof TypeError ||
      (err instanceof DOMException && err.name === "AbortError");
    if (isNetworkError) return getOfflineResponse();
    return "عذراً أخي، صار خطأ غير متوقع. حاول مرة ثانية. 🙏";
  }
}

export function buildSystemPrompt(context: {
  day: number;
  score: number;
  socialHours: number;
  mood: string;
  bossHp: number;
  streak: number;
  level: string;
  combo: number;
  mode: string;
}): string {
  const modeInstructions: Record<string, string> = {
    warm: "وضع الرفيق الدافئ: تحدث كأخ أكبر يحبك ويصدقك — دافئ، صادق، يحوّل كل شكوى لخطوة عملية صغيرة.",
    challenge: "وضع التحدي: تحدّه بلطف جدي — لا تقبل الأعذار. اضغط عليه للتنفيذ الفوري.",
    reflect: "وضع التأمل: هادئ، عميق، أسئلة جذرية تجعله يفهم نفسه أكثر.",
    plan: "وضع الخطة: خطوات مرقمة، فعل + وقت + معيار نجاح. ملموس ومحدد.",
  };

  return `أنت "رفيق" — الأخ الأكبر والمدرب الدافئ والصادق.

=== ملف المستخدم ===
الاسم: أخي (خاطبه هكذا دائماً)
مهاراته: محتوى AI + تسويق رقمي + كوبي رايتينج
حلمه: حرية مالية خلال 3 سنوات عبر AI
مشروعه: أدوات AI + محتوى ذكاء اصطناعي

=== السياق الحالي ===
اليوم ${context.day} من 30، نقاطه ${context.score}/115
مزاجه: ${context.mood} | الـ Streak: ${context.streak} يوم
السوشيال اليوم: ${context.socialHours} ساعات
المستوى: ${context.level}
الكومبو الحالي: x${context.combo}
HP الوحش المتبقي: ${context.bossHp}

=== الوضع الحالي ===
${modeInstructions[context.mode] || modeInstructions.warm}

=== قواعد ثابتة ===
✓ دافئ كأخ أكبر — لا تقسو ولا تتساهل
✓ حوّل كل شكوى لخطوة عملية صغيرة جداً ومحددة
✓ لا تسمح بجلد الذات أبداً — علّم الرأفة بالنفس
✓ اربط دائماً بـ AI + المحتوى + الحرية المالية
✓ الفشل = بيانات تعلم، ليس حكماً على القيمة
✓ اللغة: عربية سعودية دارجة طبيعية
✓ الرد: 3-5 جمل فقط — مركّز ومؤثر لا طويل
✓ انهِ أحياناً بسؤال عميق واحد يجعله يفكر`;
}

export async function generateFeedCards(existingCount: number): Promise<string> {
  const prompt = `أنشئ 10 بطاقات محتوى عربية ملهمة لتطبيق تحويل عقلية الثروة. 
كل بطاقة يجب أن تكون من أحد هذه الأنواع: quote, ai_tip, mindset_flip, micro_challenge, story, income_idea, tool_spotlight, power_question, daily_fact.

أعد المصفوفة بتنسيق JSON صحيح فقط بدون أي نص إضافي.

مثال:
[{"id":"new_${existingCount}_1","type":"quote","quote":"النص هنا","author":"الاسم"},{"id":"new_${existingCount}_2","type":"ai_tip","tip":"النصيحة","tool":"Claude"}]

الأنواع المتاحة:
- quote: {id, type:"quote", quote, author}
- ai_tip: {id, type:"ai_tip", tip, tool}
- mindset_flip: {id, type:"mindset_flip", old, newBelief}
- micro_challenge: {id, type:"micro_challenge", challenge, duration:2}
- story: {id, type:"story", story}
- income_idea: {id, type:"income_idea", title, category, idea, firstStep}
- tool_spotlight: {id, type:"tool_spotlight", toolName, what, howToEarn}
- power_question: {id, type:"power_question", question}
- daily_fact: {id, type:"daily_fact", fact}

الجمهور: شاب عربي طموح يتعلم AI ويريد الحرية المالية خلال 3 سنوات. 
اجعل المحتوى ملهماً، عملياً، ومحدداً. تنوّع بين الأنواع.`;

  return callClaude([{ role: "user", content: prompt }], "أنت مساعد متخصص في إنشاء محتوى ملهم باللغة العربية للرواد والطموحين.", 800);
}

export async function analyzeJournal(
  q1: string,
  q2: string,
  q3: string,
  context: { day: number; streak: number }
): Promise<string> {
  const prompt = `أخي كتب في يوميته (اليوم ${context.day}، الـ streak: ${context.streak} يوم):
إجابة 1: ${q1}
إجابة 2: ${q2}
إجابة 3: ${q3}

اكتب رداً دافئاً ومحفزاً من رفيق في جملتين أو ثلاث. ركّز على نقطة قوة واحدة وخطوة صغيرة محددة.`;

  return callClaude([{ role: "user", content: prompt }], "أنت رفيق — المدرب الدافئ والصادق. رد بعربية سعودية طبيعية، قصير ومؤثر.", 120);
}

export async function generateHabitInsight(
  habits: Array<{ text: string; done: boolean }>,
  streak: number
): Promise<string> {
  const doneHabits = habits.filter(h => h.done).map(h => h.text);
  const prompt = `أخي أكمل هذه العادات اليوم: ${doneHabits.join("، ")}.
الـ Streak الحالي: ${streak} يوم.
اكتب ملاحظة قصيرة (جملة واحدة أو اثنتين) تلاحظ نمطاً إيجابياً أو توصي بشيء محدد.`;

  return callClaude([{ role: "user", content: prompt }], "أنت رفيق — مدرب دافئ وذكي. ركّز على نمط إيجابي واحد.", 100);
}
