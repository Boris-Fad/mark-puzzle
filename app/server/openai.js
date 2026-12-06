/**
 * Optional puzzle generator. v1 plays entirely from the built-in bank.
 * Set OPENAI_API_KEY on the server (never in the browser) to draft more.
 * Drafts are not shown to the child until a parent saves them.
 */

const SYSTEM = `You write original puzzles for a 6-year-old named Mark.
He understands spoken Russian or English but reads words poorly. He reads numbers.
Never ask him to type a word. Answers are pictures, numbers, or shapes.
No copyrighted characters, no brands, no scary violence.
Return JSON {"puzzles":[...]} only.
Each puzzle needs id, level (1-4), speak: {ru, en}, hint: {ru, en}, reveal: {ru, en}.
Rebus puzzles need lang ("ru" or "en"), op (add-end, add-start, remove, replace, insert, replace-end),
base (picture name), baseWord, letters, index (when needed), letter (when replace), choices (picture names), answer.
Use only common picture ideas a child knows: cat, dog, house, moon, apple, fish, star, car, book.
Math puzzles need kind (count, add, sub, pattern, story) and a numeric answer in choices.
Keep speech short, warm, and funny.`;

export async function generatePuzzles({ type, level, lang, count }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    const error = new Error('OPENAI_API_KEY is not set on the server');
    error.code = 'NO_KEY';
    throw error;
  }
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const n = Math.min(8, Math.max(1, Number(count) || 3));
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        {
          role: 'user',
          content: `Draft ${n} ${type} puzzles at level ${level} for language ${lang}. ids must start with "extra-".`,
        },
      ],
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${text.slice(0, 180)}`);
  }
  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content || '{}';
  const parsed = JSON.parse(content);
  return Array.isArray(parsed.puzzles) ? parsed.puzzles : [];
}
