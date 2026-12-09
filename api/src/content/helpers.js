// Small builders so content files stay short and consistent.

const code = (strings, ...values) =>
  String.raw({ raw: strings }, ...values).replace(/^\n/, '').replace(/\s+$/, '') + '\n';

// A test case: input is the list of arguments passed to the function.
const test = (input, expected, options = {}) => ({
  input,
  expected,
  hidden: options.hidden ?? false,
  explanation: options.explanation,
});

// Builds a coding question. The prompt is markdown made from structured parts.
function coding({
  id,
  topic,
  difficulty,
  title,
  statement,
  input,
  output,
  examples,
  constraints,
  functionName,
  starterCode,
  hints,
  approach,
  solutionCode,
  explanation,
  timeComplexity,
  spaceComplexity,
  tests,
  tags = [],
}) {
  const exampleText = examples
    .map((example, i) => {
      const note = example.note ? `\nExplanation: ${example.note}` : '';
      return `**Example ${i + 1}**\nInput: \`${example.input}\`\nOutput: \`${example.output}\`${note}`;
    })
    .join('\n\n');

  const prompt = [
    statement,
    `**Input:** ${input}`,
    `**Output:** ${output}`,
    exampleText,
  ].join('\n\n');

  return {
    type: 'coding',
    id,
    topic,
    difficulty,
    title,
    prompt,
    constraints: constraints.map((line) => `- ${line}`).join('\n'),
    functionName,
    starterCode,
    hints,
    approach,
    solutionCode,
    explanation,
    timeComplexity,
    spaceComplexity,
    tests,
    tags,
  };
}

module.exports = { code, test, coding };
