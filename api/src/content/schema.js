const { z } = require('zod');
const { runTestCases } = require('./sandbox');

const id = z.string().regex(/^[a-z0-9][a-z0-9-]{1,80}$/, 'id must be lowercase letters, digits and dashes');
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/);
const difficulty = z.enum(['easy', 'medium', 'hard']);
const text = (min = 3) => z.string().trim().min(min);
const topicKey = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, 'topic must look like "track/topic"');

const common = {
  id,
  topic: topicKey,
  difficulty,
  title: text(2).max(150),
  prompt: text(10),
  hints: z.array(text()).max(5).default([]),
  tags: z.array(text(1)).default([]),
};

// The interview-ready answer: what to say out loud, a Hinglish explanation, the basics it rests on,
// follow-up questions with answers, and weak answers to avoid.
const interview = z.object({
  say: text(30),
  hinglish: text(30),
  basics: z.array(text(5)).max(6).optional(),
  followUps: z.array(z.object({ q: text(5), a: text(10) })).max(4).optional(),
  avoid: z.array(text(5)).max(4).optional(),
});

const flashcard = z.object({
  type: z.literal('flashcard'),
  ...common,
  shortAnswer: text(1),
  answer: text(10),
  example: text(3).optional(),
  interview: interview.optional(),
});

const concept = z.object({
  type: z.literal('concept'),
  ...common,
  shortAnswer: text(10),
  answer: text(40),
  example: text(10),
  useCase: text(10),
  followUp: text(10),
  interview: interview.optional(),
});

const testCase = z.object({
  input: z.array(z.any()),
  expected: z.any().refine((value) => value !== undefined, 'expected is required'),
  hidden: z.boolean().default(false),
  explanation: z.string().optional(),
});

const coding = z
  .object({
    type: z.literal('coding'),
    ...common,
    hints: z.array(text()).min(2).max(5),
    constraints: text(),
    functionName: z.string().regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/),
    starterCode: text(),
    approach: text(10),
    solutionCode: text(10),
    explanation: text(20),
    timeComplexity: text(),
    spaceComplexity: text(),
    tests: z.array(testCase).min(4, 'at least 4 test cases are required'),
  })
  .superRefine((q, ctx) => {
    if (q.tests.filter((t) => !t.hidden).length < 2) {
      ctx.addIssue({ code: 'custom', message: 'at least 2 visible test cases are required' });
    }
    if (q.tests.filter((t) => t.hidden).length < 1) {
      ctx.addIssue({ code: 'custom', message: 'at least 1 hidden test case is required' });
    }
    if (!q.starterCode.includes(`function ${q.functionName}`)) {
      ctx.addIssue({ code: 'custom', message: 'starterCode must declare the function' });
    }
    if (q.starterCode.trim() === q.solutionCode.trim()) {
      ctx.addIssue({ code: 'custom', message: 'starterCode must not equal the solution' });
    }
  });

const question = z.discriminatedUnion('type', [flashcard, concept, coding]);

const topic = z.object({ slug, title: text(2), description: z.string().default('') });
const track = z.object({
  slug,
  title: text(2),
  description: z.string().default(''),
  topics: z.array(topic).min(1),
});

const contentSchema = z.object({
  tracks: z.array(track).min(1),
  questions: z.array(question).min(1),
});

// Validates the whole content set and returns clean data, or throws one error listing every problem.
// With verifySolutions, each coding solution must pass all of its own test cases.
function validateContent(content, { verifySolutions = true } = {}) {
  const problems = [];
  const parsed = contentSchema.safeParse(content);

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const [section, index] = issue.path;
      const label =
        section === 'questions' && content.questions?.[index]
          ? `question "${content.questions[index].id ?? index}"`
          : issue.path.slice(0, 2).join('.');
      problems.push(`${label}: ${issue.path.slice(2).join('.') || '(root)'} ${issue.message}`);
    }
    throw new Error(`Content validation failed:\n- ${problems.join('\n- ')}`);
  }

  const data = parsed.data;

  const topics = new Set(data.tracks.flatMap((t) => t.topics.map((tp) => `${t.slug}/${tp.slug}`)));
  const trackSlugs = new Set();
  for (const t of data.tracks) {
    if (trackSlugs.has(t.slug)) problems.push(`duplicate track slug "${t.slug}"`);
    trackSlugs.add(t.slug);
    const seen = new Set();
    for (const tp of t.topics) {
      if (seen.has(tp.slug)) problems.push(`duplicate topic slug "${t.slug}/${tp.slug}"`);
      seen.add(tp.slug);
    }
  }

  const ids = new Set();
  const titles = new Set();
  for (const q of data.questions) {
    if (ids.has(q.id)) problems.push(`duplicate question id "${q.id}"`);
    ids.add(q.id);

    const titleKey = `${q.topic}|${q.title.toLowerCase()}`;
    if (titles.has(titleKey)) problems.push(`duplicate title "${q.title}" in topic ${q.topic}`);
    titles.add(titleKey);

    if (!topics.has(q.topic)) problems.push(`question "${q.id}" uses unknown topic "${q.topic}"`);

    if (verifySolutions && q.type === 'coding') {
      const failures = runTestCases({
        code: q.solutionCode,
        functionName: q.functionName,
        tests: q.tests,
      });
      failures.forEach((failure) => problems.push(`question "${q.id}" solution fails ${failure}`));
    }
  }

  if (problems.length) throw new Error(`Content validation failed:\n- ${problems.join('\n- ')}`);
  return data;
}

module.exports = { validateContent };
