export interface QuoteCard {
  id: string;
  type: "quote";
  quote: string;
  author: string;
}

export interface AiTipCard {
  id: string;
  type: "ai_tip";
  tip: string;
  tool: string;
}

export interface MindsetFlipCard {
  id: string;
  type: "mindset_flip";
  old: string;
  newBelief: string;
}

export interface MicroChallengeCard {
  id: string;
  type: "micro_challenge";
  challenge: string;
  duration: number;
}

export interface StoryCard {
  id: string;
  type: "story";
  story: string;
}

export interface IncomeIdeaCard {
  id: string;
  type: "income_idea";
  title: string;
  category: string;
  idea: string;
  firstStep: string;
}

export interface ToolSpotlightCard {
  id: string;
  type: "tool_spotlight";
  toolName: string;
  what: string;
  howToEarn: string;
}

export interface PowerQuestionCard {
  id: string;
  type: "power_question";
  question: string;
}

export interface DailyFactCard {
  id: string;
  type: "daily_fact";
  fact: string;
}

export interface DopamineDetoxCard {
  id: string;
  type: "dopamine_detox";
  challenge: string;
  duration: string;
  benefit: string;
}

export type FeedCard =
  | QuoteCard
  | AiTipCard
  | MindsetFlipCard
  | MicroChallengeCard
  | StoryCard
  | IncomeIdeaCard
  | ToolSpotlightCard
  | PowerQuestionCard
  | DailyFactCard
  | DopamineDetoxCard;
