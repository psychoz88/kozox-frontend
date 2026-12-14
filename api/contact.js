// Vercel serverless function: POST /api/contact
// Sends the Contact Us form to Telegram. The bot token and chat ids live only
// in server-side env variables and must never get a REACT_APP_ prefix.

const MAX_LENGTH = {name: 100, email: 254, note: 1000};
const EMAIL_REGEXP = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEGRAM_TIMEOUT_MS = 8000;

const parseBody = (req) => {
  try {
    // Vercel parses JSON lazily, so reading a malformed body throws here
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
};

const validate = (fields) => {
  for (const [key, max] of Object.entries(MAX_LENGTH)) {
    if (!fields[key]) return `Field "${key}" is required`;
    if (fields[key].length > max) return `Field "${key}" is too long`;
  }
  if (!EMAIL_REGEXP.test(fields.email)) return 'Field "email" is invalid';
  return null;
};

const sendMessage = async (token, chatId, text) => {
  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: chatId, text}),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    },
  );

  if (!response.ok) throw new Error(`Telegram responded ${response.status}`);
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ok: false, error: 'Method not allowed'});
  }

  const body = parseBody(req);
  if (!body) {
    return res.status(400).json({ok: false, error: 'Invalid request body'});
  }

  // Honeypot: people never see this field, so only bots fill it in
  if (body.website) return res.status(200).json({ok: true});

  const fields = {};
  for (const key of Object.keys(MAX_LENGTH)) {
    fields[key] = typeof body[key] === 'string' ? body[key].trim() : '';
  }

  const validationError = validate(fields);
  if (validationError) {
    return res.status(400).json({ok: false, error: validationError});
  }

  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  // One chat id or several separated by commas
  const chatIds = (process.env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  if (!token || !chatIds.length) {
    return res
      .status(503)
      .json({ok: false, error: 'Contact form is not configured'});
  }

  const text = `Name: ${fields.name}. Email: ${fields.email}. Note: ${fields.note}.`;
  const results = await Promise.allSettled(
    chatIds.map((chatId) => sendMessage(token, chatId, text)),
  );
  const failed = results.filter(({status}) => status === 'rejected');

  if (failed.length) {
    // Log only the message: the request URL contains the token
    failed.forEach(({reason}) =>
      console.error('Contact form:', reason?.message),
    );
    return res.status(502).json({ok: false, error: 'Failed to send message'});
  }

  return res.status(200).json({ok: true});
};
