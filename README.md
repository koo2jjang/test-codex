# KO ↔ JA 번역 + 발음(TTS) 웹앱

한국어/일본어 텍스트를 자동 감지해서 반대 언어로 번역하고, 번역 결과를 브라우저 SpeechSynthesis로 읽어주는 웹앱입니다.

## 기능

- 입력 텍스트 자동 언어 감지 (한국어/일본어)
- `번역` 버튼으로 서버 번역 요청
- `언어 전환(강제)` 토글로 감지 언어를 강제로 뒤집어 번역 방향 전환
- 결과 영역 + `발음` 버튼
  - 번역 결과 언어 기준으로 `ko-KR` / `ja-JP` 음성 자동 선택
  - 사용 가능한 브라우저 음성 목록에서 언어 일치 voice 우선 선택
- 번역 로직은 서버(`Node.js + Express`)에서 수행
  - `/api/translate` 엔드포인트
  - OpenAI SDK 사용
  - API Key는 `.env`에서 로드 (클라이언트 노출 방지)

## 파일 구조

- `server.js`
- `package.json`
- `.env.example`
- `public/index.html`
- `public/app.js`
- `public/style.css`
- `README.md`

## 실행 방법

1. 의존성 설치

```bash
npm install
```

2. 환경 변수 설정

```bash
cp .env.example .env
```

`.env` 파일에 실제 키를 입력하세요.

```env
OPENAI_API_KEY=sk-...
PORT=3000
```

3. 서버 실행

```bash
npm start
```

4. 브라우저 접속

- 로컬: `http://localhost:3000`
- Codex 환경: 3000 포트를 포워딩해서 생성되는 Preview URL 접속
  - 예: `https://<your-port-forwarding-host>/` 또는 Codex의 Ports/Preview 패널에서 3000 포트 링크 클릭

## API

### `POST /api/translate`

Request body:

```json
{
  "text": "안녕하세요",
  "forceSwap": false
}
```

Response body:

```json
{
  "detectedLanguage": "ko",
  "sourceLanguage": "ko",
  "targetLanguage": "ja",
  "translatedText": "こんにちは"
}
```
