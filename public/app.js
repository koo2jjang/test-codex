const sourceTextEl = document.getElementById('sourceText');
const translateBtn = document.getElementById('translateBtn');
const forceSwapEl = document.getElementById('forceSwap');
const resultTextEl = document.getElementById('resultText');
const metaInfoEl = document.getElementById('metaInfo');
const speakBtn = document.getElementById('speakBtn');

let lastResult = {
  text: '',
  lang: null
};

const HANGUL_REGEX = /[\uAC00-\uD7A3]/g;
const JAPANESE_REGEX = /[\u3040-\u30FF\u31F0-\u31FF\u4E00-\u9FFF]/g;

function detectLanguage(text) {
  const koCount = (text.match(HANGUL_REGEX) || []).length;
  const jaCount = (text.match(JAPANESE_REGEX) || []).length;

  if (koCount === 0 && jaCount === 0) return 'ko';
  return koCount >= jaCount ? 'ko' : 'ja';
}

function pickVoice(langCode) {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exactMatch = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  if (exactMatch) return exactMatch;

  const baseMatch = voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
  return baseMatch || null;
}

async function translate() {
  const text = sourceTextEl.value.trim();

  if (!text) {
    alert('텍스트를 입력해주세요.');
    return;
  }

  translateBtn.disabled = true;
  translateBtn.textContent = '번역 중...';
  resultTextEl.textContent = '';
  metaInfoEl.textContent = '번역 요청 중...';
  speakBtn.disabled = true;

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        forceSwap: forceSwapEl.checked
      })
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || '번역 실패');
    }

    const detectedLabel = payload.detectedLanguage === 'ko' ? '한국어' : '일본어';
    const sourceLabel = payload.sourceLanguage === 'ko' ? '한국어' : '일본어';
    const targetLabel = payload.targetLanguage === 'ko' ? '한국어' : '일본어';

    resultTextEl.textContent = payload.translatedText;
    metaInfoEl.textContent = `자동 감지: ${detectedLabel} | 번역 방향: ${sourceLabel} → ${targetLabel}`;

    lastResult = {
      text: payload.translatedText,
      lang: payload.targetLanguage
    };
    speakBtn.disabled = false;
  } catch (error) {
    metaInfoEl.textContent = error.message;
    resultTextEl.textContent = '';
  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = '번역';
  }
}

function speakResult() {
  if (!lastResult.text) return;

  if (!window.speechSynthesis) {
    alert('이 브라우저는 SpeechSynthesis를 지원하지 않습니다.');
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(lastResult.text);
  const fallbackDetected = detectLanguage(lastResult.text);
  const lang = (lastResult.lang || fallbackDetected) === 'ko' ? 'ko-KR' : 'ja-JP';

  utterance.lang = lang;
  const voice = pickVoice(lang);
  if (voice) {
    utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);
}

translateBtn.addEventListener('click', translate);
speakBtn.addEventListener('click', speakResult);

window.speechSynthesis?.addEventListener('voiceschanged', () => {
  // Keep voice list initialized for pickVoice.
  window.speechSynthesis.getVoices();
});
