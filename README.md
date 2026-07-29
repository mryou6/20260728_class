# Arduino Project Lab AI

OpenAI Responses API를 활용해 아두이노 프로젝트의 아이디어, 회로, 알고리즘,
예제 코드와 오류 해결 방법을 생성하는 반응형 교육용 웹 애플리케이션입니다.

## 실행 방법

```bash
npm install
npm run dev
```

프로덕션 빌드는 다음 명령으로 생성합니다.

```bash
npm run build
```

Netlify에서는 빌드 명령을 `npm run build`, 게시 디렉터리를 `dist`로
설정합니다.

## API Key

API Key는 화면 상단에서 입력합니다. 입력값은 `localStorage`,
`sessionStorage`, 쿠키에 저장하지 않으며 현재 페이지의 입력 요소에서만
사용됩니다. 새로고침하면 입력값이 사라집니다.

이 구조는 교육용 실습을 위한 것입니다. 브라우저에서 OpenAI API를 직접
호출하면 개발자 도구를 통해 키가 노출될 수 있으므로 공개 서비스에서는 서버
측 프록시와 서버 환경변수를 사용해야 합니다.

## 주요 파일

- `index.html`: 페이지 구조
- `src/style.css`: 반응형 디자인과 인쇄 스타일
- `src/main.js`: 폼, API 요청, 추천, 결과 탭, 복사 및 다운로드 기능
- `vite.config.js`: Vite 빌드 설정

## 사용 라이브러리

- `marked`: 마크다운 렌더링
- `dompurify`: 렌더링된 HTML 정리
- `tippy.js`: 도움말 툴팁
