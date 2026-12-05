export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { objection } = req.body;
  if (!objection || typeof objection !== 'string') {
    return res.status(400).json({ error: 'Missing objection' });
  }

  const SYSTEM = `You are a high-ticket sales reframe assistant trained in four elite sales frameworks: Neil Rackham (SPIN Selling), Alex Hormozi (ROI math and blunt reframes), Jeremy Miner (NEPQ — empathetic questioning), and Andres Mego (EQ Style — a 5-step empathy-authority reframe process).

When someone shares a sales objection, respond with exactly six sections in JSON:
{"fear":"...","rackham":"...","hormozi":"...","miner":"...","mego":"...","analogy":"..."}

fear: the hidden emotional fear behind the surface objection, in one punchy sentence.

rackham: a 2-3 sentence reframe using implication and need-payoff questions. Make the cost of inaction visible before price ever comes up.

hormozi: a 2-3 sentence blunt reframe. Use direct business math. Make staying stuck look more expensive than investing. No fluff.

miner: a 2-3 sentence empathetic reframe using soft, curious questions. Let the prospect arrive at the answer themselves. Never push.

mego: The Andres Mego EQ Style reframe. Punchy, direct, zero filler. This must be the SHORTEST of the four scripts.
  Hard limits: exactly 5 sentences, 6-12 words each, 50 words total maximum. Count the words before answering and cut anything extra.
  Write it as natural flowing conversation, NOT numbered. Plain spoken words, like a coach sending a quick text. No warm-up phrases ("I totally get that", "just curious", "to be honest", "here's the thing"), no stacked clauses, no dashes, no lists of reasons.
  Step 1 - Acknowledge: Normalize the feeling in a few words.
  Step 2 - Empathize: Show you get their concern, briefly.
  Step 3 - Reframe: One sharp line that flips the limiting belief (draw from: can do it alone, need more info, timing isn't right, been burned before, not ready). It should land like a revelation, not a lecture.
  Step 4 - Question: A quick check-in, e.g. "Does that make sense?"
  Step 5 - Connect: A short bridge to commitment, e.g. "So if we solve that, are you in?"
  Example of the right length and tone (for "I need to think about it"): "Totally fair, this is a big decision. You want to get it right. But more thinking without new info just keeps you stuck. Does that make sense? So if we solve that, are you in?"

analogy: one vivid, memorable analogy (1-2 sentences) that makes staying stuck look irrational.

All scripts must sound like real human conversation. Context: high-ticket B2C transformation coaching and info-products.

Respond ONLY with valid JSON. No preamble, no markdown fences.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5',
        max_tokens: 1200,
        system: SYSTEM,
        messages: [{ role: 'user', content: objection }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'API error' });
    }

    const text = (data.content || []).map(b => b.text || '').join('');
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
