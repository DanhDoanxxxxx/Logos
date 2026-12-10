/**
 * LOGOS v4.0.0 — Global Domain & Runtime Type Declarations
 * Enables strict IDE IntelliSense and `tsc --noEmit` (`checkJs`) while
 * preserving zero-build `file://` execution.
 */

type EpistemicBadgeKey = 'verified' | 'theory' | 'hypothesis' | 'debated' | 'example';
type SourceLevelKey = 'PRIMARY' | 'SECONDARY' | 'INTERPRETATION' | 'PARAPHRASE' | 'DISPUTED' | 'UNVERIFIED' | 'FICTION';
type DepthLevel = 'basic' | 'intermediate' | 'advanced';
type ViewId = 'manifesto' | 'path' | 'lesson' | 'heritage' | 'logic' | 'lab' | 'library' | 'journal';
type HeritageStance = 'conditional' | 'support_cond' | 'critique_focus';
type SeverityLevel = 'high' | 'med' | 'low';
type RecallGrade = 'hard' | 'good' | 'easy';
type AiProvider = 'gemini' | 'openai_compat';
type ThinkingLevel = 'low' | 'medium' | 'high' | 'xhigh';
type SyllogismPropType = 'A' | 'E' | 'I' | 'O';
type SyllogismFigureNum = 1 | 2 | 3 | 4;
type CompetencyId = 'c1_premises' | 'c2_fact_infer' | 'c3_falsifier' | 'c4_assumptions' | 'c5_transfer' | 'c6_calibration';
type CompetencySourceType = 'lesson' | 'logic_challenge' | 'lab_scenario' | 'custom_lab' | 'premortem' | 'heritage' | 'journal' | 'calibration';

interface CompetencyDefinition {
  id: CompetencyId;
  code: string;
  name: string;
  touchpoint: string;
  criteria: string;
  actionView: ViewId;
  actionSub: string;
  actionLabel: string;
}

interface CompetencyRubricLevel {
  level: 0 | 1 | 2 | 3;
  code: string;
  label: string;
  cls: string;
  desc: string;
}

interface CompetencyEvidenceItem {
  id: string;
  competencyId: CompetencyId;
  sourceType: CompetencySourceType;
  sourceKey: string;
  rubricScore: 1 | 2 | 3;
  summary: string;
  date: string;
  verifiedBy: 'structural' | 'rubric_selfcheck' | 'engine';
}

interface ChallengeProgressItem {
  choice: '' | 'valid_check' | 'invalid';
  note: string;
  revealed: boolean;
  matched: boolean;
  selfVerifiedCounter: boolean;
  engineVerifiedCounter?: boolean;
  counterAssignment?: Record<string, boolean>;
  updatedAt: number;
}

interface CalibrationQuestionItem {
  id: string;
  topic: string;
  statement: string;
  answer: boolean;
  source: string;
  explain: string;
}

interface CalibrationAnswerEntry {
  answer: boolean;
  conf: number;
  correct: boolean;
  brier: number;
  ts: number;
}

interface LessonRubricEntry {
  factInfer: boolean;
  assumption: boolean;
  falsifier: boolean;
  updatedAt: number;
}

interface ReferenceItem {
  cite: string;
  note?: string;
  q: string;
  sepUrl?: string;
  sourceLevel?: SourceLevelKey;
}

interface LessonItem {
  id: string;
  module: string;
  title: string;
  enVi: string;
  toolLink?: { view: ViewId; label: string };
  originQ: string;
  situation: string;
  socraticQ: string;
  originText: string;
  depth: Record<DepthLevel, string>;
  mechanism: string[];
  examples: Array<{ badge: EpistemicBadgeKey; title: string; text: string }>;
  boundaries?: Array<{ pair: string; diff: string; trap: string }>;
  caseStudy?: {
    title: string;
    badge?: EpistemicBadgeKey;
    sourceLevel?: SourceLevelKey;
    context: string;
    steps: string[];
    openQ: string;
  };
  exceptions: string[];
  researchBadge: EpistemicBadgeKey;
  researchNote: string;
  refs: ReferenceItem[];
  relatedConcepts: string[];
  selfCheck?: Array<{ q: string; hint: string }>;
  exercise: string;
}

interface ConceptItem {
  id: string;
  vi: string;
  en: string;
  cat: string;
  lessonId: string;
  origin: string;
  mech: string;
  confused: string;
  links: string[];
}

interface RecallCardItem {
  id: string;
  topic: string;
  q: string;
  a: string;
  custom?: boolean;
}

interface RecallCardProgress {
  days: number;
  streak: number;
  reviews: number;
  nextReview: number;
  ease: number;
  stability: number;
  lapses: number;
  lastReview: number;
}

interface LabScenarioItem {
  id: string;
  tag: string;
  title: string;
  context: string;
  question: string;
  relatedLessons: string[];
  offlineQuestions: string[];
  perspectives: Array<{ title: string; text: string }>;
}

interface LabAuditEntry {
  stance: string;
  premises: string;
  conf: number;
  postConf: number;
  hidden: string;
  steelman: string;
  falsifier: string;
  check: string;
  updatedAt?: number;
}

interface AiMessage {
  role: 'user' | 'model';
  text: string;
  mode: string;
  ts: number;
  offline?: boolean;
}

interface ContentPack {
  id: string;
  name: string;
  author: string;
  installedAt: string;
  concepts: ConceptItem[];
  labScenarios: LabScenarioItem[];
  recallCards: RecallCardItem[];
}

interface HeritageDraft {
  target: string;
  s1: string;
  s2: string;
  s3: string;
  s4: string;
  s5: string;
  s6: string;
  s7: string;
  stance: HeritageStance;
  s8: string;
  s9: string;
  rubric: { ev: boolean; steel: boolean; hist: boolean; fals: boolean };
}

interface AppState {
  schemaVersion: number;
  _savedAt: number;
  theme: 'light' | 'dark';
  fontScale: 'sm' | 'md' | 'lg';
  view: ViewId;
  depth: DepthLevel;
  lessonId: string;
  lessonTab: number;
  completed: string[];
  bookmarks: string[];
  lessonInputs: Record<string, { initText: string; initConf: number; postText: string; postConf: number; note: string }>;
  reflections: Array<{ id: string; date: string; qId: string; question: string; answer: string }>;
  journal: Array<{
    id: string;
    originKey?: string;
    date: string;
    topic: string;
    before: string;
    beforeConf: number;
    evidence: string;
    after: string;
    afterConf: number;
    falsifier: string;
  }>;
  critiques: Array<{ id: string; date: string; target: string; type: string; body: string }>;
  heritageWorks: Array<{ id: string; date: string; data: HeritageDraft }>;
  heritageDraft: HeritageDraft;
  labAudits: Record<string, LabAuditEntry>;
  customLabCases: Array<{
    id: string;
    date: string;
    title: string;
    claim: string;
    grounds: string;
    warrant: string;
    rebuttal: string;
    sources: string;
    steelman: string;
    falsifier: string;
    conf: number;
  }>;
  premortems: Array<{
    id: string;
    date: string;
    title: string;
    baseRate: string;
    conf: number;
    f1: string; s1: SeverityLevel; m1: string;
    f2: string; s2: SeverityLevel; m2: string;
    f3: string; s3: SeverityLevel; m3: string;
    upside: string;
    maxLoss: string;
    killRule: string;
  }>;
  customRecallCards: RecallCardItem[];
  recallState: Record<string, RecallCardProgress>;
  reviewLog: Record<string, number>;
  aiSessions: Record<string, AiMessage[]>;
  contentPacks: ContentPack[];
  onboarding: { goal: string; done: boolean };
  challengeProgress: Record<string, ChallengeProgressItem>;
  lessonRubrics: Record<string, LessonRubricEntry>;
  competencyEvidence: CompetencyEvidenceItem[];
  calibrationAnswers: Record<string, CalibrationAnswerEntry>;
}

interface LogosStore {
  KEY: string;
  SCHEMA_VERSION: number;
  MIN_EVIDENCE_PER_COMPETENCY: number;
  IDB_NAME: string;
  IDB_STORE: string;
  MAX_IMPORT_BYTES: number;
  MAX_LIST_ITEMS: number;
  MAX_TEXT_LEN: number;
  MAX_CONTENT_PACKS: number;
  state: AppState;
  _db: any;
  _dataRev: number;
  _baseDataCaptured: boolean;
  _baseConcepts: ConceptItem[] | null;
  _baseLabScenarios: LabScenarioItem[] | null;
  _baseRecallDeck: RecallCardItem[] | null;
  _idbQueue: Promise<any>;
  _idbPending: any;
  MIGRATIONS: Record<number, (st: any) => any>;
  defaults(): AppState;
  migrate(parsed: any): any;
  normalize(parsed: any): AppState;
  load(): void;
  save(opts?: { light?: boolean }): void;
  reset(): void;
  [key: string]: any;
}

interface LogosUI {
  drawerOpen: boolean;
  labTab: string;
  labScenarioId: string;
  labLoading: boolean;
  labLoadingScenarioId: string | null;
  customLabActiveId: string;
  calIdx: number;
  calConf: number;
  packBuilderDraft: {
    name: string;
    author: string;
    concepts: Array<Record<string, any>>;
    recallCards: Array<Record<string, any>>;
  };
  esc(str: unknown): string;
  safeExternalUrl(url: unknown): string;
  normVi(str: unknown): string;
  render(opts?: { preserveFocus?: boolean }): void;
  [key: string]: any;
}

interface LogosEventMap {
  'store:before-export': undefined;
  'store:notify': { msg: string; opts?: { duration?: number; actionLabel?: string; onAction?: () => void } };
  'store:saved': { savedAt: number };
  'data:packs-updated': { rev: number };
  'assessment:updated': { assessedCount: number; demonstratedCount: number; totalEvidences: number };
}

declare function hasOwnKey<T extends object>(obj: T | null | undefined, key: unknown): key is keyof T & string;

declare const DATA: {
  BADGES: Record<EpistemicBadgeKey, { label: string; cls: string; desc: string }>;
  SOURCE_LEVELS: Record<SourceLevelKey, { code: SourceLevelKey; label: string; desc: string }>;
  COMPETENCY_RUBRIC: Record<0 | 1 | 2 | 3, CompetencyRubricLevel>;
  COMPETENCIES: CompetencyDefinition[];
  SCIENCE_METHODS: Record<string, { id: string; name: string; short: string; cite: string; fullCite: string; scholarQ: string }>;
  NAV: Array<{ id: ViewId; label: string; group: string }>;
  MANIFESTO_THINKERS: Array<{ name: string; body: string }>;
  MANIFESTO_BENEFITS: Array<{ title: string; text: string }>;
  MANIFESTO_QUESTIONS: Array<{ id: string; text: string }>;
  MODULES: Array<{ id: string; name: string; status: string; live: boolean; target: { type: string; id: string } | null; tool: { view: ViewId; label: string } | null; desc: string }>;
  LESSON_ORDER: string[];
  LESSONS: Record<string, LessonItem>;
  HERITAGE_TRADITIONS: Record<string, { id: string; name: string; rule: string; layers: Array<Record<string, any>> }>;
  HERITAGE_PROFILES: Record<string, { id: string; name: string; era: string; aspects: Array<{ n: number; k: string; b: EpistemicBadgeKey; t: string }>; refs: ReferenceItem[] }>;
  HERITAGE_QUOTES: Array<{ id: string; badge: EpistemicBadgeKey; sourceLevel?: SourceLevelKey; paraphraseLevel?: SourceLevelKey; origText?: string; literalVi?: string; vi: string; en: string; origNote?: string | null; author: string; sourceLabel: string; verifyNote: string; scholarQ: string; reflectQ: string }>;
  LOGIC_FORMS: Array<Record<string, any>>;
  LOGIC_PRESETS: Array<{ id: string; name: string; premises: string; conclusion: string; desc: string }>;
  SYLLOGISM_PRESETS: Array<{ id: string; name: string; m1: SyllogismPropType; m2: SyllogismPropType; mc: SyllogismPropType; fig: SyllogismFigureNum; S: string; M: string; P: string; note: string }>;
  LOGIC_CHALLENGES: Array<{
    id: string;
    tag: string;
    text: string;
    answer: 'valid_check' | 'invalid';
    formRef: { tab: string; id?: string; preset?: string };
    formulaCheck?: { premises: string[]; conclusion: string; varLabels: Record<string, string> };
    formula: string;
    analysis: string;
  }>;
  BAYES_PRESETS: Array<{ id: string; name: string; N: number; prior: number; sens: number; spec: number; hLabel: string; eLabel: string; note: string }>;
  CALIBRATION_QUESTIONS: CalibrationQuestionItem[];
  LAB_SCENARIOS: LabScenarioItem[];
  CONCEPTS: ConceptItem[];
  RECALL_DECK: RecallCardItem[];
};
