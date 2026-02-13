const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const OpenAI = require('openai');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
  console.warn('Warning: OPENAI_API_KEY is not set. /api/translate will fail until it is configured.');
}

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const HANGUL_REGEX = /[\uAC00-\uD7A3]/g;
const JAPANESE_REGEX = /[\u3040-\u30FF\u31F0-\u31FF\u4E00-\u9FFF]/g;

function detectLanguage(text) {
  const koCount = (text.match(HANGUL_REGEX) || []).length;
  const jaCount = (text.match(JAPANESE_REGEX) || []).length;

  if (koCount === 0 && jaCount === 0) {
    return 'ko';
  }

  return koCount >= jaCount ? 'ko' : 'ja';
}

app.post('/api/translate', async (req, res) => {
  const { text, forceSwap = false } = req.body || {};

  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: '번역할 텍스트를 입력해주세요.' });
  }

  const input = text.trim();
  const detectedLanguage = detectLanguage(input);
  const sourceLanguage = forceSwap ? (detectedLanguage === 'ko' ? 'ja' : 'ko') : detectedLanguage;
  const targetLanguage = sourceLanguage === 'ko' ? 'ja' : 'ko';

  const sourceLabel = sourceLanguage === 'ko' ? '한국어' : '일본어';
  const targetLabel = targetLanguage === 'ko' ? '한국어' : '일본어';

  if (!client) {
    return res.status(503).json({ error: 'OPENAI_API_KEY가 설정되지 않아 번역 기능을 사용할 수 없습니다.' });
  }

  try {
    const response = await client.responses.create({
      model: 'gpt-4o-mini',
      input: [
        {
          role: 'system',
          content: `You are a precise translator. Translate user text from ${sourceLabel} to ${targetLabel}. Return only translated text without quotes or explanations.`
        },
        {
          role: 'user',
          content: input
        }
      ]
    });

    const translatedText = (response.output_text || '').trim();

    if (!translatedText) {
      return res.status(502).json({ error: '번역 결과를 가져오지 못했습니다.' });
    }

    return res.json({
      detectedLanguage,
      sourceLanguage,
      targetLanguage,
      translatedText
    });
  } catch (error) {
    console.error('Translation error:', error);
    return res.status(500).json({ error: '번역 중 오류가 발생했습니다.' });
  }
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
