const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
  TabStopType, TabStopPosition
} = require('docx');
const fs = require('fs');

// ─── Color palette ───────────────────────────────────────────────────────────
const C = {
  navy:   "1B2A4A",
  blue:   "2563EB",
  teal:   "0D9488",
  green:  "16A34A",
  amber:  "D97706",
  red:    "DC2626",
  purple: "7C3AED",
  slate:  "475569",
  light:  "EFF6FF",
  lighter:"F8FAFC",
  border: "CBD5E1",
  white:  "FFFFFF",
  gray:   "64748B",
  code:   "1E3A5F",
  codeBg: "F1F5F9",
};

// ─── Border helpers ───────────────────────────────────────────────────────────
const bd  = (c=C.border) => ({ style: BorderStyle.SINGLE, size: 1, color: c });
const bds = (c=C.border) => ({ top:bd(c), bottom:bd(c), left:bd(c), right:bd(c) });
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBds = { top:noBorder, bottom:noBorder, left:noBorder, right:noBorder };

// ─── Cell helper ─────────────────────────────────────────────────────────────
function cell(children, { w=4680, fill=null, bold=false, align=AlignmentType.LEFT, vAlign=VerticalAlign.TOP, borders=null }={}) {
  return new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders: borders || bds(),
    shading: fill ? { fill, type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 150, right: 150 },
    verticalAlign: vAlign,
    children: Array.isArray(children) ? children : [
      new Paragraph({
        alignment: align,
        children: [new TextRun({ text: children, font:"Arial", size:20, bold, color: fill ? C.navy : undefined })]
      })
    ]
  });
}

// ─── Heading helpers ─────────────────────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.blue, space: 4 } },
    children: [new TextRun({ text, font:"Arial", size:32, bold:true, color: C.navy })]
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 80 },
    children: [new TextRun({ text, font:"Arial", size:26, bold:true, color: C.blue })]
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 60 },
    children: [new TextRun({ text, font:"Arial", size:22, bold:true, color: C.teal })]
  });
}
function h4(text) {
  return new Paragraph({
    spacing: { before: 160, after: 40 },
    children: [new TextRun({ text, font:"Arial", size:20, bold:true, color: C.slate })]
  });
}
function body(text, { bold=false, color=C.navy, size=20, spacing={before:0,after:80} }={}) {
  return new Paragraph({
    spacing,
    children: [new TextRun({ text, font:"Arial", size, bold, color })]
  });
}
function bullet(text, level=0) {
  return new Paragraph({
    numbering: { reference: "bullets", level },
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text, font:"Arial", size:20 })]
  });
}
function numbered(text, level=0) {
  return new Paragraph({
    numbering: { reference: "numbers", level },
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text, font:"Arial", size:20 })]
  });
}
function code(text) {
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    indent: { left: 360 },
    children: [new TextRun({ text, font:"Courier New", size:18, color: C.code })]
  });
}
function gap(n=1) {
  return Array.from({length:n}, () => new Paragraph({ spacing:{before:0,after:80}, children:[new TextRun("")] }));
}
function pb() {
  return new Paragraph({ children: [new PageBreak()] });
}

// ─── Info box ─────────────────────────────────────────────────────────────────
function infoBox(label, items, fillColor=C.light) {
  const rows = items.map(item =>
    new TableRow({ children: [
      cell([new Paragraph({ spacing:{before:40,after:40}, children:[
        new TextRun({ text: item, font:"Arial", size:20 })
      ]})], { w:9360, fill:fillColor, borders:noBds })
    ]})
  );
  const headerRow = new TableRow({ children: [
    cell([new Paragraph({ spacing:{before:60,after:60}, children:[
      new TextRun({ text: label, font:"Arial", size:20, bold:true, color:C.white })
    ]})], { w:9360, fill:C.blue, borders:noBds })
  ]});
  return new Table({
    width: { size:9360, type:WidthType.DXA },
    columnWidths: [9360],
    rows: [headerRow, ...rows]
  });
}

// ─── Two-column table helper ──────────────────────────────────────────────────
function twoCol(rows, { w1=2800, w2=6560, headerFill=C.navy }={}) {
  return new Table({
    width: { size:9360, type:WidthType.DXA },
    columnWidths: [w1, w2],
    rows: rows.map((row, i) => new TableRow({
      children: [
        cell(row[0], { w:w1, fill: i===0?headerFill:C.light, bold:i===0, borders:bds(C.border) }),
        cell(row[1], { w:w2, fill: i===0?headerFill:null, bold:i===0, borders:bds(C.border) }),
      ]
    }))
  });
}

// ─── Three-column table helper ────────────────────────────────────────────────
function threeCol(rows, widths=[2000,3680,3680]) {
  return new Table({
    width: { size:9360, type:WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((row, i) => new TableRow({
      children: row.map((cell_content, j) =>
        cell(cell_content, {
          w: widths[j],
          fill: i===0 ? C.navy : (i%2===0 ? C.lighter : null),
          bold: i===0,
          borders: bds(C.border)
        })
      )
    }))
  });
}

// ─── Colored label paragraph ──────────────────────────────────────────────────
function tag(text, color=C.blue) {
  return new Paragraph({
    spacing: { before:0, after:40 },
    children: [
      new TextRun({ text: `  ${text}  `, font:"Arial", size:18, bold:true, color:C.white,
        highlight: undefined }),
      // We use shading via table cell instead; for inline just color the text
    ]
  });
}

// ─── Section divider ─────────────────────────────────────────────────────────
function divider(color=C.blue) {
  return new Paragraph({
    spacing: { before:160, after:160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 1 } },
    children: [new TextRun("")]
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// DOCUMENT CONTENT
// ═══════════════════════════════════════════════════════════════════════════════

const children = [];

// ─── TITLE PAGE ──────────────────────────────────────────────────────────────
children.push(
  new Paragraph({ spacing:{before:480,after:0}, alignment:AlignmentType.CENTER,
    children:[new TextRun({ text:"SKILLabUs", font:"Arial", size:56, bold:true, color:C.navy })] }),
  new Paragraph({ spacing:{before:40,after:40}, alignment:AlignmentType.CENTER,
    children:[new TextRun({ text:"AI Subsystem Architecture", font:"Arial", size:40, bold:true, color:C.blue })] }),
  new Paragraph({ spacing:{before:0,after:80}, alignment:AlignmentType.CENTER,
    children:[new TextRun({ text:"Phase 7 — Gus AI Development", font:"Arial", size:28, color:C.teal })] }),
  divider(C.blue),
  new Paragraph({ spacing:{before:160,after:80}, alignment:AlignmentType.CENTER,
    children:[new TextRun({ text:"Software Engineering AI Architecture Document", font:"Arial", size:22, color:C.slate, italics:true })] }),
);

// Meta table
children.push(
  new Table({
    width:{size:9360,type:WidthType.DXA}, columnWidths:[4680,4680],
    rows:[
      new TableRow({children:[
        cell("Document Type",{w:4680,fill:C.lighter,bold:true}),
        cell("AI Architecture & Development Specification",{w:4680})
      ]}),
      new TableRow({children:[
        cell("System",{w:4680,fill:C.lighter,bold:true}),
        cell("SKILLabUs Learning Management System",{w:4680})
      ]}),
      new TableRow({children:[
        cell("Phase",{w:4680,fill:C.lighter,bold:true}),
        cell("Phase 7 — AI Subsystem (Gus)",{w:4680})
      ]}),
      new TableRow({children:[
        cell("Technology Stack",{w:4680,fill:C.lighter,bold:true}),
        cell("ASP.NET Core | PostgreSQL | EF Core | OpenAI API",{w:4680})
      ]}),
      new TableRow({children:[
        cell("Architecture Pattern",{w:4680,fill:C.lighter,bold:true}),
        cell("Clean Architecture + CQRS + Repository Pattern",{w:4680})
      ]}),
      new TableRow({children:[
        cell("AI Assistant",{w:4680,fill:C.lighter,bold:true}),
        cell("Gus — Personalized Learning Companion",{w:4680})
      ]}),
    ]
  }),
  pb()
);

// ─── SECTION 1: AI ARCHITECTURE OVERVIEW ─────────────────────────────────────
children.push(h1("1. AI System Architecture Overview"));
children.push(body("The SKILLabUs AI subsystem is built on a layered, modular architecture. Each layer has a clearly defined responsibility, enabling independent development, testing, and scaling. The AI assistant Gus orchestrates six distinct AI capabilities that share a common infrastructure."));
...gap(1),

children.push(h2("1.1 Architecture Layers"));

children.push(
  threeCol([
    ["Layer","Responsibility","Key Components"],
    ["User Interface","Entry point for all AI interactions","Chat widget, quiz UI, flashcard viewer, study planner dashboard"],
    ["API Gateway","Request routing, auth, rate limiting","ASP.NET Core controllers, JWT middleware, IP throttle"],
    ["AI Service Layer","Business logic per AI feature","TutorService, QuizGeneratorService, FlashcardGeneratorService, StudyPlannerService, SkillGapAnalyzerService, RecommendationService"],
    ["Prompt Manager","Centralised prompt assembly and versioning","PromptTemplateRepository, PromptBuilder, PromptVersioner"],
    ["LLM Integration","HTTP communication with OpenAI/Azure","OpenAiClient, RetryPolicy, TokenCounter, ResponseValidator"],
    ["Data Storage","Persistence of conversations, plans, results","PostgreSQL via EF Core — ai_conversations, ai_messages, study_plans, skill_gaps, ai_recommendations"],
    ["Recommendation Engine","Aggregates data to surface next steps","ActivityAnalyzer, CollaborativeFilter, LlmRanker"],
  ], [2200,3080,4080])
);

children.push(...gap(1), h2("1.2 Request Flow — Student to Response"));
children.push(body("Every AI interaction follows a standard pipeline. The pipeline enforces validation, rate limiting, context enrichment, and response logging at every stage."));
children.push(...gap(1));

children.push(infoBox("AI Request Pipeline", [
  "  1. Student submits prompt via UI  →  HTTP POST to /api/gus/{feature}",
  "  2. API Gateway validates JWT, checks rate limit (per-user token bucket)",
  "  3. Controller deserializes and validates DTO (FluentValidation)",
  "  4. AI Service retrieves context: lesson content, chat history, progress data",
  "  5. PromptBuilder assembles system + context + user prompt",
  "  6. OpenAiClient sends to LLM; applies retry policy (Polly, 3 attempts, exp backoff)",
  "  7. ResponseValidator checks output format, filters harmful content",
  "  8. Response stored to ai_messages; usage logged to ai_usage_log",
  "  9. Structured response DTO returned to client",
], C.light));

children.push(...gap(1), h2("1.3 Design Principles"));
children.push(
  twoCol([
    ["Principle","Implementation Strategy"],
    ["Modularity","Each AI feature is an isolated service class implementing IAiFeatureService<TRequest,TResponse>. Adding a new feature requires only a new service + controller — zero changes to existing code."],
    ["Scalability","AI service layer is stateless. Horizontal scaling via container replicas. Conversation state lives in PostgreSQL (not in-memory)."],
    ["Security","All prompts sanitized for injection. API keys stored in environment variables / Azure Key Vault. PII stripped before LLM submission. Output validated before storage."],
    ["Cost Efficiency","PromptTokenCounter enforces per-request token caps. Responses cached (IDistributedCache) by content hash for 1 hour. Conversation history truncated to last N tokens per context window budget."],
    ["Maintainability","Prompts stored in DB (ai_prompt_templates), not hardcoded. Versioned with SemVer. A/B testing supported via feature flags."],
    ["Reliability","Polly retry + circuit breaker. Fallback responses when LLM unavailable. All errors logged to structured logging (Serilog). Health check endpoint at /health/ai."],
  ], {w1:2000, w2:7360})
);

children.push(pb());

// ─── SECTION 2: AI SERVICE LAYER ─────────────────────────────────────────────
children.push(h1("2. AI Service Layer Design"));
children.push(body("The service layer contains all AI business logic. Each service is independent, testable, and registered in the ASP.NET Core DI container."));

children.push(h2("2.1 Core Interface"));
children.push(body("All AI services implement a shared generic interface:"), ...gap(1));
children.push(...[
  "public interface IAiFeatureService<TRequest, TResponse>",
  "    where TRequest  : class",
  "    where TResponse : class",
  "{",
  "    Task<TResponse> ExecuteAsync(TRequest request, CancellationToken ct = default);",
  "    Task<bool>      ValidateInputAsync(TRequest request);",
  "}",
  "",
  "// Base class with shared utilities",
  "public abstract class AiServiceBase",
  "{",
  "    protected readonly IOpenAiClient       _llm;",
  "    protected readonly IPromptManager      _prompts;",
  "    protected readonly IConversationStore  _conversations;",
  "    protected readonly IAiUsageLogger      _usageLog;",
  "    protected readonly ILogger             _logger;",
  "}",
].map(code));

children.push(h2("2.2 AI Services — Purpose, I/O, Dependencies"));

const services = [
  {
    name:"TutorService", color:C.teal,
    purpose:"Personalized concept explanations, worked examples, and practice exercises tailored to the student's current skill level.",
    inputs:["Subject (string)", "Topic (string)", "SkillLevel (enum: Beginner/Intermediate/Advanced)", "StudentQuestion (string)", "ConversationId (Guid, optional)"],
    outputs:["Explanation (string)", "Examples (List<string>)", "FollowUpQuestions (List<string>)", "PracticeActivities (List<PracticeActivity>)"],
    logic:["Retrieve last 10 messages from conversation history", "Classify intent (explain / quiz / code-help / definition)", "Build context-enriched prompt with lesson content", "Call LLM, stream response to client", "Store message pair to ai_messages"],
    deps:["IConversationStore","ILessonContentRepository","IPromptManager","IOpenAiClient"]
  },
  {
    name:"QuizGeneratorService", color:C.blue,
    purpose:"Generate structured, pedagogically sound quiz questions from lesson content with configurable difficulty and question types.",
    inputs:["LessonId (Guid)", "Difficulty (enum)", "QuestionCount (int 1–20)", "QuestionTypes (flags: MCQ | TrueFalse | MultiAnswer)", "InstructorId (Guid)"],
    outputs:["List<QuizQuestion> with Type, Stem, Options[], CorrectAnswer, Explanation, DifficultyLevel"],
    logic:["Extract lesson text, objectives, and key terms", "Build structured generation prompt requesting JSON output", "Parse and validate LLM JSON response", "Deduplicate against existing quiz questions for the lesson", "Save draft quiz linked to lesson and instructor"],
    deps:["ILessonRepository","IQuizRepository","IPromptManager","IOpenAiClient","IJsonValidator"]
  },
  {
    name:"FlashcardGeneratorService", color:C.purple,
    purpose:"Generate spaced-repetition flashcard sets from lesson content, extracting key concepts as front/back Q&A pairs.",
    inputs:["LessonId (Guid)", "UserId (Guid)", "Count (int 1–50)", "Difficulty (enum)", "LessonContent (string)"],
    outputs:["List<Flashcard> with Front, Back, Hint, Tags, DifficultyScore"],
    logic:["Summarize lesson content to key concepts (≤2000 tokens)", "Request structured flashcard JSON from LLM", "Validate each card (non-empty front/back, no duplicate fronts)", "Save to flashcards table with user ownership", "Initialize spaced-repetition intervals (SM-2 algorithm)"],
    deps:["ILessonRepository","IFlashcardRepository","IPromptManager","IOpenAiClient"]
  },
  {
    name:"StudyPlannerService", color:C.green,
    purpose:"Generate personalized daily/weekly study schedules by analyzing the student's goal, deadline, current progress, and weak areas.",
    inputs:["Goal (string)", "TargetDate (DateOnly)", "DailyHoursAvailable (decimal)", "SkillLevel (enum)", "StudentId (Guid)"],
    outputs:["StudyPlan with DailySchedule[], WeeklyTheme, MilestoneDates, ResourceLinks[]"],
    logic:["Fetch student's current enrollments, completion %, and quiz averages", "Identify uncompleted required modules", "Calculate total study hours available before deadline", "Build plan prompt with constraint data", "Parse LLM JSON plan; validate dates are future and within deadline", "Save to study_plans table"],
    deps:["IEnrollmentRepository","IProgressRepository","IQuizResultRepository","IPromptManager","IOpenAiClient"]
  },
  {
    name:"SkillGapAnalyzerService", color:C.amber,
    purpose:"Identify the delta between a student's current competencies and their stated target skill, then produce a prioritised learning path.",
    inputs:["TargetSkill (string)", "CurrentSkills (List<string>)", "CompletedCourseIds (List<Guid>)", "QuizResults (List<QuizResult>)"],
    outputs:["MissingSkills[], PriorityRanking (1–10 per skill), RecommendedLearningPath[], EstimatedHours"],
    logic:["Query course taxonomy to map target skill to prerequisite tree", "Compare prerequisites against student's completed courses and passing scores", "Feed gap data to LLM with instruction to prioritise by impact", "Return ranked skill list with course recommendations", "Store result to skill_gaps table"],
    deps:["ICourseRepository","ISkillTaxonomyRepository","IProgressRepository","IPromptManager","IOpenAiClient"]
  },
  {
    name:"RecommendationService", color:C.slate,
    purpose:"Surface the most relevant next courses, lessons, quizzes, and study plans for each student based on behaviour, performance, and goals.",
    inputs:["StudentId (Guid)", "Limit (int, default 5)", "IncludeTypes (flags: Course|Lesson|Quiz|StudyPlan)"],
    outputs:["List<Recommendation> with ItemId, ItemType, Title, ReasonLabel, RelevanceScore"],
    logic:["Aggregate: last 30 days activity, quiz weak-topic tags, enrollment history", "Rule-based MVP: score courses by (topic_overlap × completion_gap × category_match)", "LLM enhancement: pass top-20 candidates to Gus for contextual re-ranking", "Filter out already-completed and already-enrolled items", "Cache result for 1 hour per student in IDistributedCache"],
    deps:["IActivityRepository","IQuizResultRepository","ICourseRepository","ISkillGapRepository","IOpenAiClient","IDistributedCache"]
  }
];

for (const s of services) {
  children.push(...gap(1), h3(`${s.name}`));
  children.push(body(s.purpose, {color:C.slate}));
  children.push(...gap(1));
  children.push(
    new Table({
      width:{size:9360,type:WidthType.DXA}, columnWidths:[1800,7560],
      rows:[
        new TableRow({children:[cell("Inputs",{w:1800,fill:C.navy,bold:true}), cell(s.inputs.join("\n• ").replace(/^/,"• "),{w:7560})]}),
        new TableRow({children:[cell("Outputs",{w:1800,fill:C.navy,bold:true}), cell(Array.isArray(s.outputs)?s.outputs.join("\n• ").replace(/^/,"• "):s.outputs,{w:7560})]}),
        new TableRow({children:[cell("Business Logic",{w:1800,fill:C.navy,bold:true}), cell(s.logic.map((l,i)=>`${i+1}. ${l}`).join("\n"),{w:7560})]}),
        new TableRow({children:[cell("Dependencies",{w:1800,fill:C.navy,bold:true}), cell(s.deps.join("  |  "),{w:7560})]}),
      ]
    })
  );
}

children.push(pb());

// ─── SECTION 3: LLM INTEGRATION ──────────────────────────────────────────────
children.push(h1("3. LLM Integration"));
children.push(h2("3.1 OpenAiClient Interface"));
children.push(...[
  "public interface IOpenAiClient",
  "{",
  "    Task<ChatResponse>   ChatAsync(ChatRequest req, CancellationToken ct);",
  "    IAsyncEnumerable<string> StreamAsync(ChatRequest req, CancellationToken ct);",
  "    Task<int>           CountTokensAsync(string text);",
  "}",
  "",
  "public record ChatRequest(",
  "    string            Model,          // e.g. gpt-4o-mini",
  "    List<ChatMessage> Messages,",
  "    int               MaxTokens,",
  "    double            Temperature,",
  "    string?           ResponseFormat   // \"json_object\" for structured output",
  ");",
].map(code));

children.push(h2("3.2 Retry, Circuit Breaker, and Rate Limit Policy"));
children.push(
  twoCol([
    ["Policy","Configuration"],
    ["Retry","3 retries, exponential backoff: 1s, 2s, 4s. Triggers on HTTP 429, 500, 503."],
    ["Circuit Breaker","Opens after 5 consecutive failures. Stays open for 30 seconds. Half-open probe every 10s."],
    ["Timeout","Per-request timeout: 30 seconds for chat, 60 seconds for generation tasks."],
    ["Rate Limit (User)","100 AI requests / hour per user (token bucket, Redis). Students: 50/hr. Instructors: 200/hr."],
    ["Token Budget","Max 4,000 input tokens per request. Max 1,500 output tokens for tutor; 2,000 for generation tasks."],
    ["Fallback","If circuit open: return cached response if available, else structured error with retry-after header."],
  ], {w1:2400, w2:6960})
);

children.push(h2("3.3 Model Strategy"));
children.push(
  twoCol([
    ["Feature","Recommended Model — Rationale"],
    ["AI Tutor (chat)","gpt-4o-mini — Low latency, cost-effective, good conversational quality"],
    ["Quiz Generator","gpt-4o-mini with json_object mode — reliable structured output"],
    ["Flashcard Generator","gpt-4o-mini — fast bulk generation"],
    ["Study Planner","gpt-4o — complex reasoning across date constraints needed"],
    ["Skill Gap Analyzer","gpt-4o — multi-step reasoning over taxonomy trees"],
    ["Recommendation Engine","gpt-4o-mini — re-ranking from pre-filtered candidate list"],
  ], {w1:2400, w2:6960})
);

children.push(pb());

// ─── SECTION 4: PROMPT MANAGEMENT SYSTEM ─────────────────────────────────────
children.push(h1("4. Prompt Management System"));
children.push(body("Prompts are the core interface between SKILLabUs and the LLM. They are stored in the database, versioned, and assembled at runtime by PromptBuilder. This approach supports A/B testing, rollback, and iterative improvement without code deployments."));

children.push(h2("4.1 Prompt Architecture"));
children.push(
  threeCol([
    ["Prompt Type","Role","Example Content"],
    ["System Prompt","Defines Gus's persona, boundaries, and output format for each feature.","You are Gus, a patient and encouraging AI tutor..."],
    ["Context Prompt","Injects runtime data: lesson content, student progress, history.","Current Lesson: {lesson_title}\nStudent Level: {skill_level}..."],
    ["Instruction Prompt","Specifies the exact task and output format.","Generate exactly {count} MCQ questions. Return valid JSON only."],
    ["User Prompt","The student's or instructor's actual input.","Explain recursion with a simple example."],
  ], [2000,2680,4680])
);

children.push(h2("4.2 Prompt Templates"));

const prompts = [
  {
    name:"AI Tutor — System + Context Prompt",
    template:[
      "=== SYSTEM ===",
      "You are Gus, an expert AI tutor for the SKILLabUs learning platform.",
      "Your role is to help students understand concepts clearly and encouragingly.",
      "Rules:",
      "- Always match explanation depth to the student's skill level.",
      "- Use concrete, relatable examples.",
      "- Do not provide direct answers to assessment questions.",
      "- If unsure, say so honestly.",
      "- Respond in the same language as the student.",
      "",
      "=== CONTEXT ===",
      "Platform: SKILLabUs",
      "Student Name: {student_name}",
      "Skill Level: {skill_level}  [Beginner | Intermediate | Advanced]",
      "Current Course: {course_title}",
      "Current Lesson: {lesson_title}",
      "Lesson Summary: {lesson_summary}",
      "",
      "=== CONVERSATION HISTORY (last {history_count} messages) ===",
      "{conversation_history}",
      "",
      "=== STUDENT QUESTION ===",
      "{student_question}",
      "",
      "=== OUTPUT FORMAT ===",
      "Provide: explanation, 1–2 examples, 2 follow-up questions, 1 practice activity.",
    ]
  },
  {
    name:"Quiz Generator — Full Prompt",
    template:[
      "=== SYSTEM ===",
      "You are Gus, an expert quiz designer for SKILLabUs.",
      "Generate educationally sound quiz questions. Return ONLY valid JSON — no markdown.",
      "",
      "=== CONTEXT ===",
      "Subject: {subject}",
      "Topic / Lesson: {topic}",
      "Difficulty: {difficulty}  [easy | medium | hard]",
      "Question Types Requested: {question_types}",
      "Number of Questions: {count}",
      "Lesson Content:",
      "{lesson_content}",
      "",
      "=== OUTPUT JSON SCHEMA ===",
      "{",
      "  \"questions\": [",
      "    {",
      "      \"type\": \"MCQ\" | \"TrueFalse\" | \"MultiAnswer\",",
      "      \"stem\": \"Question text here\",",
      "      \"options\": [\"A\",\"B\",\"C\",\"D\"],",
      "      \"correct_answer\": \"A\" | [\"A\",\"C\"],",
      "      \"explanation\": \"Why this is correct\",",
      "      \"difficulty\": \"easy\" | \"medium\" | \"hard\",",
      "      \"bloom_level\": \"remember|understand|apply|analyze\"",
      "    }",
      "  ]",
      "}",
    ]
  },
  {
    name:"Flashcard Generator — Full Prompt",
    template:[
      "=== SYSTEM ===",
      "You are Gus, generating spaced-repetition flashcards for SKILLabUs students.",
      "Return ONLY valid JSON — no commentary.",
      "",
      "=== CONTEXT ===",
      "Topic: {topic}",
      "Difficulty: {difficulty}",
      "Count Requested: {count}",
      "Source Content:",
      "{lesson_content}",
      "",
      "=== OUTPUT JSON SCHEMA ===",
      "{",
      "  \"flashcards\": [",
      "    {",
      "      \"front\": \"Question or concept prompt\",",
      "      \"back\": \"Answer or explanation\",",
      "      \"hint\": \"Optional memory aid\",",
      "      \"tags\": [\"tag1\", \"tag2\"],",
      "      \"difficulty_score\": 1.0",
      "    }",
      "  ]",
      "}",
    ]
  },
  {
    name:"Study Planner — Full Prompt",
    template:[
      "=== SYSTEM ===",
      "You are Gus, creating a personalised study plan for a SKILLabUs student.",
      "Return ONLY valid JSON — no markdown wrappers.",
      "",
      "=== STUDENT CONTEXT ===",
      "Goal: {goal}",
      "Skill Level: {skill_level}",
      "Daily Study Hours Available: {daily_hours}",
      "Start Date: {start_date}",
      "Target Completion Date: {target_date}",
      "Total Days Available: {total_days}",
      "",
      "=== CURRENT PROGRESS ===",
      "Enrolled Courses: {enrolled_courses}",
      "Completion Percentages: {completion_percentages}",
      "Weak Topics (from quizzes): {weak_topics}",
      "Remaining Lessons: {remaining_lessons}",
      "",
      "=== OUTPUT JSON SCHEMA ===",
      "{",
      "  \"plan_title\": \"string\",",
      "  \"total_weeks\": 4,",
      "  \"weekly_theme\": [\"Week 1: Foundations\", ...],",
      "  \"daily_schedule\": [",
      "    { \"date\": \"YYYY-MM-DD\", \"tasks\": [",
      "      { \"type\": \"lesson|quiz|review|flashcards\",",
      "        \"title\": \"string\", \"duration_minutes\": 30 }",
      "    ]}",
      "  ],",
      "  \"milestones\": [{ \"date\": \"YYYY-MM-DD\", \"description\": \"string\" }],",
      "  \"estimated_completion\": \"YYYY-MM-DD\"",
      "}",
    ]
  },
  {
    name:"Skill Gap Analyzer — Full Prompt",
    template:[
      "=== SYSTEM ===",
      "You are Gus, performing a skill gap analysis for a SKILLabUs student.",
      "Be precise, actionable, and realistic. Return ONLY valid JSON.",
      "",
      "=== STUDENT CONTEXT ===",
      "Target Skill: {target_skill}",
      "Current Known Skills: {current_skills}",
      "Completed Courses: {completed_courses}",
      "Average Quiz Scores by Topic: {quiz_scores}",
      "",
      "=== SKILL TAXONOMY ===",
      "{skill_taxonomy}",
      "",
      "=== OUTPUT JSON SCHEMA ===",
      "{",
      "  \"target_skill\": \"string\",",
      "  \"readiness_score\": 0.0,",
      "  \"missing_skills\": [",
      "    {",
      "      \"skill\": \"string\",",
      "      \"priority\": 1,",
      "      \"estimated_hours\": 10,",
      "      \"recommended_course_ids\": [\"uuid\"],",
      "      \"reason\": \"string\"",
      "    }",
      "  ],",
      "  \"learning_path\": [\"Step 1\", \"Step 2\", ...],",
      "  \"total_estimated_hours\": 40",
      "}",
    ]
  },
];

for (const p of prompts) {
  children.push(...gap(1), h3(p.name));
  children.push(...p.template.map(line =>
    new Paragraph({
      spacing:{before:0,after:0},
      indent:{left:360},
      children:[new TextRun({ text:line||" ", font:"Courier New", size:17, color:C.code })]
    })
  ));
}

children.push(pb());

// ─── SECTION 5: DATABASE DESIGN ───────────────────────────────────────────────
children.push(h1("5. Database Design for AI Features"));
children.push(body("All AI data is stored in PostgreSQL using Entity Framework Core. Tables are prefixed with ai_ to logically separate them from core LMS tables."));

children.push(h2("5.1 Table Definitions"));

const tables = [
  {
    name:"ai_conversations",
    desc:"Stores each AI session between a user and Gus.",
    cols:[
      ["id","uuid","PK, default gen_random_uuid()"],
      ["user_id","uuid","FK → users.id, NOT NULL"],
      ["feature","varchar(50)","tutor | quiz_gen | flashcards | study_plan | skill_gap | recommendation"],
      ["context_type","varchar(50)","lesson | course | general"],
      ["context_id","uuid","FK to lesson or course (nullable)"],
      ["started_at","timestamptz","NOT NULL, default now()"],
      ["ended_at","timestamptz","nullable"],
      ["total_tokens","int","cumulative token usage for the conversation"],
      ["is_active","boolean","default true"],
    ]
  },
  {
    name:"ai_messages",
    desc:"Individual messages within a conversation.",
    cols:[
      ["id","uuid","PK"],
      ["conversation_id","uuid","FK → ai_conversations.id, NOT NULL"],
      ["role","varchar(20)","user | assistant | system"],
      ["content","text","NOT NULL"],
      ["token_count","int","tokens used by this message"],
      ["prompt_version","varchar(20)","e.g. tutor-v2.1.0"],
      ["created_at","timestamptz","NOT NULL, default now()"],
      ["metadata","jsonb","optional: intent, confidence, sources"],
    ]
  },
  {
    name:"ai_prompt_templates",
    desc:"Versioned, editable prompt templates — no hardcoded prompts in code.",
    cols:[
      ["id","uuid","PK"],
      ["feature","varchar(50)","which service owns this template"],
      ["prompt_type","varchar(30)","system | context | instruction"],
      ["version","varchar(20)","SemVer: 2.1.0"],
      ["template_text","text","the prompt with {placeholder} variables"],
      ["is_active","boolean","only one active per feature+type"],
      ["created_by","uuid","FK → users.id (admin)"],
      ["created_at","timestamptz",""],
      ["notes","text","changelog notes"],
    ]
  },
  {
    name:"study_plans",
    desc:"AI-generated personalised study schedules.",
    cols:[
      ["id","uuid","PK"],
      ["student_id","uuid","FK → users.id"],
      ["goal","text","student's stated learning goal"],
      ["target_date","date","completion deadline"],
      ["daily_hours","decimal(4,2)","available study time per day"],
      ["plan_data","jsonb","full structured plan (daily_schedule, milestones, weekly_theme)"],
      ["status","varchar(20)","active | paused | completed | expired"],
      ["generated_at","timestamptz",""],
      ["last_updated","timestamptz",""],
    ]
  },
  {
    name:"skill_gaps",
    desc:"Results of skill gap analysis sessions.",
    cols:[
      ["id","uuid","PK"],
      ["student_id","uuid","FK → users.id"],
      ["target_skill","varchar(255)",""],
      ["readiness_score","decimal(5,2)","0.00–100.00"],
      ["missing_skills","jsonb","array of {skill, priority, estimated_hours, course_ids}"],
      ["learning_path","jsonb","ordered list of steps"],
      ["total_estimated_hours","int",""],
      ["analyzed_at","timestamptz",""],
    ]
  },
  {
    name:"ai_recommendations",
    desc:"Personalized item recommendations generated per student.",
    cols:[
      ["id","uuid","PK"],
      ["student_id","uuid","FK → users.id"],
      ["item_type","varchar(30)","course | lesson | quiz | study_plan"],
      ["item_id","uuid","FK to relevant table"],
      ["reason_label","varchar(100)","short user-visible reason, e.g. Matches your weak topics"],
      ["relevance_score","decimal(5,4)","0.0000–1.0000"],
      ["is_dismissed","boolean","user dismissed the card"],
      ["generated_at","timestamptz",""],
      ["expires_at","timestamptz","recommendations refreshed every 24 hrs"],
    ]
  },
  {
    name:"ai_usage_log",
    desc:"Per-request token and cost tracking for monitoring and billing.",
    cols:[
      ["id","uuid","PK"],
      ["user_id","uuid","FK → users.id"],
      ["feature","varchar(50)",""],
      ["model","varchar(50)","e.g. gpt-4o-mini"],
      ["input_tokens","int",""],
      ["output_tokens","int",""],
      ["total_tokens","int",""],
      ["estimated_cost_usd","decimal(10,6)",""],
      ["latency_ms","int","response time"],
      ["success","boolean",""],
      ["error_code","varchar(50)","nullable"],
      ["requested_at","timestamptz",""],
    ]
  }
];

for (const t of tables) {
  children.push(...gap(1), h3(`${t.name}`));
  children.push(body(t.desc, {color:C.slate}));
  children.push(
    new Table({
      width:{size:9360,type:WidthType.DXA}, columnWidths:[2400,1800,5160],
      rows:[
        new TableRow({children:[
          cell("Column",{w:2400,fill:C.navy,bold:true}),
          cell("Type",{w:1800,fill:C.navy,bold:true}),
          cell("Notes",{w:5160,fill:C.navy,bold:true}),
        ]}),
        ...t.cols.map(([col,type,notes],i)=>
          new TableRow({children:[
            cell(col,{w:2400,fill:i%2===0?C.codeBg:null}),
            cell(type,{w:1800,fill:i%2===0?C.codeBg:null}),
            cell(notes,{w:5160,fill:i%2===0?C.codeBg:null}),
          ]})
        )
      ]
    })
  );
}

children.push(...gap(1));
children.push(infoBox("Indexing Strategy", [
  "ai_conversations:  idx_ai_conv_user_id (user_id) — fast session lookup per user",
  "ai_conversations:  idx_ai_conv_feature_context (feature, context_id) — context-scoped sessions",
  "ai_messages:       idx_ai_msg_conversation_id (conversation_id) — history retrieval",
  "ai_messages:       idx_ai_msg_created_at (created_at DESC) — chronological sort",
  "study_plans:       idx_study_plans_student_status (student_id, status) — active plan queries",
  "skill_gaps:        idx_skill_gaps_student_skill (student_id, target_skill) — duplicate detection",
  "ai_recommendations: idx_ai_recs_student_expires (student_id, expires_at) — valid recs only",
  "ai_usage_log:      idx_ai_usage_user_date (user_id, requested_at::date) — per-user daily usage",
]));

children.push(pb());

// ─── SECTION 6: API SPECIFICATIONS ────────────────────────────────────────────
children.push(h1("6. API Specifications"));

const endpoints = [
  {
    method:"POST", path:"/api/gus/tutor",
    desc:"Submit a question to the AI Tutor (Gus). Supports multi-turn conversation.",
    auth:"Student, Instructor",
    request:[
      ["Field","Type","Required","Validation"],
      ["conversationId","Guid?","No","If omitted, a new conversation is created"],
      ["lessonId","Guid?","No","Provides lesson context to Gus"],
      ["subject","string","Yes","1–100 chars"],
      ["topic","string","Yes","1–200 chars"],
      ["skillLevel","SkillLevel","Yes","Enum: Beginner | Intermediate | Advanced"],
      ["question","string","Yes","1–2000 chars; sanitized for injection"],
    ],
    response:[
      ["Field","Type","Description"],
      ["conversationId","Guid","Created or existing conversation"],
      ["messageId","Guid","New assistant message ID"],
      ["explanation","string","Gus's main answer"],
      ["examples","string[]","Concrete examples"],
      ["followUpQuestions","string[]","Suggested next questions"],
      ["practiceActivity","PracticeActivity","Optional exercise"],
      ["tokensUsed","int","Tokens consumed"],
    ]
  },
  {
    method:"POST", path:"/api/gus/quiz-generator",
    desc:"Generate AI quiz questions for a lesson. Instructor-only.",
    auth:"Instructor, Admin",
    request:[
      ["Field","Type","Required","Validation"],
      ["lessonId","Guid","Yes","Must exist and belong to instructor's course"],
      ["difficulty","Difficulty","Yes","Enum: Easy | Medium | Hard"],
      ["count","int","Yes","1–20"],
      ["questionTypes","QuestionTypeFlags","Yes","Flags: MCQ | TrueFalse | MultiAnswer"],
    ],
    response:[
      ["Field","Type","Description"],
      ["quizId","Guid","Draft quiz ID (saved, not published)"],
      ["questions","QuizQuestion[]","Generated questions with options and answers"],
      ["lessonId","Guid","Linked lesson"],
      ["generatedAt","DateTime","Server timestamp"],
    ]
  },
  {
    method:"POST", path:"/api/gus/flashcards",
    desc:"Generate a set of flashcards from lesson content.",
    auth:"Student, Instructor",
    request:[
      ["Field","Type","Required","Validation"],
      ["lessonId","Guid","Yes","Must be enrolled (students) or own (instructors)"],
      ["count","int","Yes","1–50"],
      ["difficulty","Difficulty","Yes","Enum"],
    ],
    response:[
      ["Field","Type","Description"],
      ["flashcardSetId","Guid","Saved set ID"],
      ["flashcards","Flashcard[]","Front, Back, Hint, Tags, DifficultyScore"],
      ["lessonId","Guid","Source lesson"],
    ]
  },
  {
    method:"POST", path:"/api/gus/study-plan",
    desc:"Generate a personalised study schedule.",
    auth:"Student",
    request:[
      ["Field","Type","Required","Validation"],
      ["goal","string","Yes","1–500 chars"],
      ["targetDate","DateOnly","Yes","Must be ≥ today + 7 days"],
      ["dailyHoursAvailable","decimal","Yes","0.5–12.0"],
      ["skillLevel","SkillLevel","Yes","Enum"],
    ],
    response:[
      ["Field","Type","Description"],
      ["planId","Guid","Saved plan ID"],
      ["planTitle","string","Generated plan title"],
      ["totalWeeks","int","Duration of plan"],
      ["weeklyThemes","string[]","Theme per week"],
      ["dailySchedule","DailyScheduleItem[]","Full day-by-day schedule"],
      ["milestones","Milestone[]","Key achievement dates"],
      ["estimatedCompletion","DateOnly","Projected finish date"],
    ]
  },
  {
    method:"POST", path:"/api/gus/skill-gap-analysis",
    desc:"Analyse the gap between current skills and a target competency.",
    auth:"Student, Instructor",
    request:[
      ["Field","Type","Required","Validation"],
      ["targetSkill","string","Yes","1–200 chars"],
      ["currentSkills","string[]","No","Optional override; defaults to auto-detection from quiz results"],
      ["includeCompletedCourses","bool","No","Default: true"],
    ],
    response:[
      ["Field","Type","Description"],
      ["analysisId","Guid","Saved result ID"],
      ["readinessScore","decimal","0–100 readiness percentage"],
      ["missingSkills","SkillGapItem[]","skill, priority, estimatedHours, courseIds"],
      ["learningPath","string[]","Ordered recommended steps"],
      ["totalEstimatedHours","int","Total study hours estimated"],
    ]
  },
  {
    method:"POST", path:"/api/gus/recommendations",
    desc:"Get personalized content recommendations.",
    auth:"Student",
    request:[
      ["Field","Type","Required","Validation"],
      ["limit","int","No","Default 5, max 20"],
      ["includeTypes","RecommendationTypeFlags","No","Default: Course | Lesson"],
      ["refreshCache","bool","No","Force re-generation (rate limited to 1/hr)"],
    ],
    response:[
      ["Field","Type","Description"],
      ["recommendations","Recommendation[]","itemId, itemType, title, reasonLabel, relevanceScore"],
      ["generatedAt","DateTime","When this batch was created"],
      ["expiresAt","DateTime","When the cache expires"],
    ]
  }
];

for (const ep of endpoints) {
  children.push(...gap(1), h3(`${ep.method} ${ep.path}`));
  children.push(body(ep.desc, {color:C.slate}));
  children.push(body(`Authorization: ${ep.auth}`, {color:C.blue, bold:true}));
  children.push(...gap(1), h4("Request Body"));
  children.push(
    new Table({
      width:{size:9360,type:WidthType.DXA}, columnWidths:[2000,1600,1400,4360],
      rows: ep.request.map((row,i)=> new TableRow({children: row.map((cell_content, j)=>
        cell(cell_content, {
          w: [2000,1600,1400,4360][j],
          fill: i===0 ? C.navy : (i%2===0?C.lighter:null),
          bold: i===0
        })
      )}))
    })
  );
  children.push(h4("Response Body"));
  children.push(
    new Table({
      width:{size:9360,type:WidthType.DXA}, columnWidths:[2400,2400,4560],
      rows: ep.response.map((row,i)=> new TableRow({children: row.map((cell_content,j)=>
        cell(cell_content, {
          w:[2400,2400,4560][j],
          fill: i===0 ? C.teal : (i%2===0?C.lighter:null),
          bold: i===0
        })
      )}))
    })
  );
}

children.push(pb());

// ─── SECTION 7: SECURITY DESIGN ──────────────────────────────────────────────
children.push(h1("7. Security Design"));
children.push(
  twoCol([
    ["Threat","Mitigation"],
    ["Prompt Injection","Strip or escape characters: curly braces, back-ticks, XML/HTML tags from user input before inserting into prompts. Validate output does not contain injected system instructions."],
    ["PII in Prompts","Before sending to LLM: regex scan for email addresses, phone numbers, NZ/AU ID patterns. Replace with [PII_REDACTED] tokens."],
    ["API Key Exposure","Keys stored in Azure Key Vault or environment variables. Never logged, never returned in responses. Rotated every 90 days."],
    ["Output Validation","Parse JSON responses with strict schema validation (FluentValidation + JsonSchema). Reject and retry if schema invalid. Reject harmful content via Azure Content Safety filter."],
    ["Abuse / Spam","Per-user rate limits (token bucket in Redis). Abuse detection: flag users exceeding 3× normal daily usage for manual review. CAPTCHA on first AI interaction."],
    ["Data Residency","Conversations stored in the project's own PostgreSQL — not in OpenAI persistent storage. API calls use stateless HTTP (no OpenAI memory features)."],
    ["Authorization","All AI endpoints require valid JWT. Quiz generation locked to Instructor/Admin role. Student endpoints verify enrollment before providing lesson context."],
  ], {w1:2400, w2:6960})
);

children.push(pb());

// ─── SECTION 8: SCALABILITY STRATEGY ─────────────────────────────────────────
children.push(h1("8. Scalability Strategy"));
children.push(
  twoCol([
    ["Dimension","Strategy"],
    ["Horizontal Scaling","AI service layer is stateless. Deploy multiple container replicas behind a load balancer. Session state in Redis, not in-process memory."],
    ["Caching","Recommendation results: Redis, 1 hr TTL, key = student_id:recs. Flashcard sets for the same lesson+difficulty: 6 hr TTL. Prompt templates: in-memory IMemoryCache, refreshed every 10 min."],
    ["Token Cost Control","Conversation history truncated to fit context window budget (last 8,000 tokens). Summarize older history with a compression prompt to retain context without full history."],
    ["Background Processing","Quiz generation and study plan creation use background queues (Hangfire) so long LLM calls don't block the HTTP request. Client polls GET /api/gus/jobs/{jobId} for status."],
    ["Streaming Responses","AI Tutor uses Server-Sent Events (SSE) to stream tokens progressively. Reduces perceived latency from ~8s to immediate first token (~200ms)."],
    ["Database Performance","ai_messages table partitioned by month (PostgreSQL range partitioning). Archival job moves conversations older than 12 months to cold storage."],
    ["Observability","OpenTelemetry traces for every LLM call (latency, token count, model). Dashboards in Grafana. Alerts if P95 latency > 10s or error rate > 5%."],
  ], {w1:2400, w2:6960})
);

children.push(pb());

// ─── SECTION 9: SEQUENCE DIAGRAMS (text) ──────────────────────────────────────
children.push(h1("9. Key Sequence Diagrams"));
children.push(h2("9.1 AI Tutor — Multi-Turn Conversation"));
children.push(...[
  "Student         API Controller      TutorService        PromptManager      OpenAiClient        Database",
  "   |                  |                  |                    |                  |                 |",
  "   |--POST /tutor---->|                  |                    |                  |                 |",
  "   |                  |--ValidateJWT()-->|                    |                  |                 |",
  "   |                  |--ExecuteAsync()->|                    |                  |                 |",
  "   |                  |                  |--GetHistory()----->|                  |                 |",
  "   |                  |                  |<-----messages----  |                  |                 |",
  "   |                  |                  |--BuildPrompt()---->|                  |                 |",
  "   |                  |                  |<--assembled prompt-|                  |                 |",
  "   |                  |                  |--StreamAsync()---->|                  |                 |",
  "   |                  |                  |                    |--HTTP POST------>|                 |",
  "   |<--SSE stream-----|<--yield tokens---|<---yield tokens----|<--stream chunks--|                 |",
  "   |                  |                  |--SaveMessage()---->|                  |--INSERT-------->|",
  "   |                  |                  |--LogUsage()------->|                  |--INSERT-------->|",
].map(code));

children.push(h2("9.2 Quiz Generator — Background Job"));
children.push(...[
  "Instructor      API Controller      QuizGeneratorSvc    Hangfire Queue     OpenAiClient        Database",
  "   |                  |                  |                    |                  |                 |",
  "   |--POST /quiz------>|                  |                    |                  |                 |",
  "   |                  |--EnqueueJob()---->|                    |                  |                 |",
  "   |<--202 Accepted --|                  |--EnqueueAsync()---->|                  |                 |",
  "   |  { jobId }       |                  |                    |--Execute()------->|                 |",
  "   |                  |                  |                    |                  |--HTTP POST------>|",
  "   |                  |                  |                    |<--JSON response---|                 |",
  "   |                  |                  |                    |--ValidateJson()   |                 |",
  "   |                  |                  |                    |--SaveDraftQuiz()->|                 |--INSERT-->|",
  "   |--GET /jobs/id--->|                  |                    |                  |                 |",
  "   |<--200 { status:  |                  |                    |                  |                 |",
  "   |   Completed,     |                  |                    |                  |                 |",
  "   |   quizId }       |                  |                    |                  |                 |",
].map(code));

children.push(pb());

// ─── SECTION 10: FUTURE AI EXPANSION PLAN ────────────────────────────────────
children.push(h1("10. Future AI Expansion Plan"));
children.push(body("The modular architecture enables new AI features to be added by creating a new service class and registering it — no changes to existing services."));

children.push(
  threeCol([
    ["Feature","Priority","Implementation Notes"],
    ["Gus Voice Interface","High","Integrate OpenAI Whisper (STT) + TTS. Add AudioTutorService extending TutorService."],
    ["AI Essay Grader","High","New GradingService. Rubric-based structured prompt. Returns score + detailed feedback JSON."],
    ["Adaptive Difficulty Engine","Medium","Analyse quiz performance trends; auto-adjust lesson difficulty weighting."],
    ["Multi-Language Support","Medium","Detect student locale; translate system prompts. Add LanguageAdapterService."],
    ["AI Course Generator","Medium","InstructorAssistantService: generate full course outline, lessons, and quiz from a topic."],
    ["Peer Learning Matchmaker","Low","Embed student skill profiles; cosine similarity to suggest study partners."],
    ["Emotion-Aware Tutoring","Low","Sentiment analysis on student messages; adapt tone (encouraging vs. challenging)."],
    ["LLM Fine-Tuning","Low","Fine-tune on curated SKILLabUs Q&A pairs for domain-specific accuracy improvements."],
  ], [2400,1600,5360])
);

children.push(...gap(2));
children.push(divider(C.teal));
children.push(new Paragraph({
  spacing:{before:160,after:0}, alignment:AlignmentType.CENTER,
  children:[new TextRun({ text:"SKILLabUs — Phase 7 AI Architecture Document", font:"Arial", size:18, color:C.gray, italics:true })]
}));
children.push(new Paragraph({
  spacing:{before:40,after:0}, alignment:AlignmentType.CENTER,
  children:[new TextRun({ text:"Gus AI Subsystem | ASP.NET Core | PostgreSQL | OpenAI API | Clean Architecture", font:"Arial", size:18, color:C.gray })]
}));

// ═══════════════════════════════════════════════════════════════════════════════
// ASSEMBLE DOCUMENT
// ═══════════════════════════════════════════════════════════════════════════════

const doc = new Document({
  numbering: {
    config: [
      { reference:"bullets", levels:[
        { level:0, format:LevelFormat.BULLET, text:"•", alignment:AlignmentType.LEFT,
          style:{paragraph:{indent:{left:720,hanging:360}}} },
        { level:1, format:LevelFormat.BULLET, text:"◦", alignment:AlignmentType.LEFT,
          style:{paragraph:{indent:{left:1080,hanging:360}}} },
      ]},
      { reference:"numbers", levels:[
        { level:0, format:LevelFormat.DECIMAL, text:"%1.", alignment:AlignmentType.LEFT,
          style:{paragraph:{indent:{left:720,hanging:360}}} }
      ]},
    ]
  },
  styles: {
    default: { document: { run: { font:"Arial", size:20, color:C.navy } } },
    paragraphStyles: [
      { id:"Heading1", name:"Heading 1", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{size:32,bold:true,font:"Arial",color:C.navy},
        paragraph:{spacing:{before:360,after:120},outlineLevel:0} },
      { id:"Heading2", name:"Heading 2", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{size:26,bold:true,font:"Arial",color:C.blue},
        paragraph:{spacing:{before:280,after:80},outlineLevel:1} },
      { id:"Heading3", name:"Heading 3", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{size:22,bold:true,font:"Arial",color:C.teal},
        paragraph:{spacing:{before:200,after:60},outlineLevel:2} },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width:12240, height:15840 },
        margin: { top:1080, right:1080, bottom:1080, left:1080 }
      }
    },
    headers: {
      default: new Header({ children: [
        new Paragraph({
          spacing:{before:0,after:0},
          border:{bottom:{style:BorderStyle.SINGLE,size:4,color:C.blue,space:4}},
          children: [
            new TextRun({ text:"SKILLabUs  |  Phase 7 — Gus AI Architecture", font:"Arial", size:18, color:C.slate }),
            new TextRun({ text:"    Page ", font:"Arial", size:18, color:C.slate }),
            new TextRun({ children:[new PageNumber()], font:"Arial", size:18, color:C.blue })
          ]
        })
      ]})
    },
    footers: {
      default: new Footer({ children: [
        new Paragraph({
          spacing:{before:0,after:0},
          border:{top:{style:BorderStyle.SINGLE,size:2,color:C.border,space:4}},
          children:[new TextRun({ text:"Confidential — SKILLabUs Capstone Project", font:"Arial", size:16, color:C.gray, italics:true })]
        })
      ]})
    },
    children
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("/mnt/user-data/outputs/SKILLabUs_Phase7_AI_Architecture.docx", buf);
  console.log("Done");
});
