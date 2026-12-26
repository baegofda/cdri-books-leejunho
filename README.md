# cdri-books-leejunho

카카오 책 검색 API로 도서를 찾고 마음에 드는 책을 찜해 두는 웹앱 CERTICOS BOOKS의 저장소입니다. [frontend-starter](https://github.com/baegofda/frontend-starter) 템플릿으로 만들었습니다.

## 포함된 것

- Vite, React 19, TypeScript 6 (react-ts 템플릿 기반)
- React Router 데이터 모드(`createBrowserRouter`) (`src/routes.tsx`에 라우트 정의, 홈 페이지와 없는 경로용 페이지 예시)
- Tailwind CSS 4 (`@tailwindcss/vite` 플러그인)와 `clsx`
- TanStack Query 5 (`src/core/lib/queryClient.ts`의 `QueryClient`를 `App.tsx`에서 연결, devtools 제외)
- Vitest와 Testing Library (jsdom 환경, 홈 페이지 렌더 예시 테스트)
- ESLint 10 flat config (`eslint.config.js`)
- Prettier 설정과 import 정렬, Tailwind 클래스 정렬 플러그인 (`prettier.config.js`)
- Claude Code용 설정 (`CLAUDE.md`, 팀 에이전트와 검증 하네스, 프론트엔드 코드 규칙을 제공하는 monha 플러그인의 등록과 설정)
- pnpm 버전 고정(`packageManager`)과 Node 버전 파일(`.nvmrc`)
- 환경 변수 예시 (`.env.example`)

## 시작 방법

1. 저장소를 로컬에 clone합니다.
2. Node 버전을 `.nvmrc`에 맞추고(`nvm use`), pnpm을 준비합니다(`corepack enable`).
3. `.env.example`을 `.env`로 복사하고 `VITE_KAKAO_REST_API_KEY`에 카카오 REST API 키를 넣습니다. `.env`는 `.gitignore`에 들어 있어 커밋되지 않습니다.
4. 의존성을 설치하고 개발 서버를 실행합니다.

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Claude Code로 작업한다면 문서 검사 플러그인(사관)과 팀 에이전트, 검증 하네스 플러그인(monha)을 설치합니다. 설치하지 않아도 개발 서버와 검사 스크립트는 그대로 동작하지만, 팀 에이전트와 종료 전 검사, 리뷰 요청은 돌지 않습니다.

```bash
claude plugin marketplace add baegofda/sagwan
claude plugin install sagwan@sagwan --scope project
claude plugin marketplace add baegofda/monha
claude plugin install monha@monha --scope project
claude plugin install monha-frontend@monha --scope project
```

## 폴더 구조

```text
public/images/             아이콘과 그림
src/
  main.tsx                 진입점
  App.tsx                  QueryClientProvider와 RouterProvider 연결
  routes.tsx               라우트 정의
  core/                    도메인을 모르는 공용 코드
    api/                   Axios 인스턴스, 기본 주소, 요청 경로, 쿼리 키
    components/            공용 컴포넌트
    constants/             공용 상수
    lib/queryClient.ts     QueryClient 인스턴스
    mocks/                 테스트 setup과 테스트 보조 파일
    styles/globals.css     Tailwind 불러오기, 토큰과 글꼴
    templates/rootLayout/  헤더를 포함한 레이아웃
  domains/books/           도서 도메인
    api/                   요청 함수, 조회 훅, 타입, 상수
    libraries/search/      도서 검색 화면
    libraries/favorites/   내가 찜한 책 화면
  pages/                   라우트와 연결되는 페이지
```

## 명령어

| 명령어              | 설명                                   |
| ------------------- | -------------------------------------- |
| `pnpm dev`          | 개발 서버를 실행합니다.                |
| `pnpm build`        | 타입 검사 후 프로덕션 빌드를 만듭니다. |
| `pnpm preview`      | 빌드 결과물을 미리 봅니다.             |
| `pnpm lint`         | ESLint로 검사합니다.                   |
| `pnpm format`       | Prettier로 파일을 정리합니다.          |
| `pnpm format:check` | Prettier 규칙 위반을 검사합니다.       |
| `pnpm typecheck`    | TypeScript 타입 검사를 실행합니다.     |
| `pnpm test`         | 테스트를 한 번 실행합니다.             |
| `pnpm test:watch`   | 테스트를 감시 모드로 실행합니다.       |

## 설정 참고

- ESLint는 설정 파일(`*.config.*`)을 검사 대상에서 제외합니다.
- `react-hooks/set-state-in-effect`, `jsx-a11y`의 일부 규칙은 error가 아닌 warn으로 설정돼 있습니다.
- React 버전은 `eslint.config.js`의 `settings.react.version`에 직접 적습니다. React 메이저 버전을 바꾸면 이 값도 함께 바꿉니다.
- Prettier의 import 정렬은 외부 라이브러리, `@/` 경로, 상대 경로 순서로 정렬하고 그룹 사이에 빈 줄을 넣습니다. `@/` 경로 별칭은 `tsconfig.app.json`의 `paths`와 `vite.config.ts`의 `resolve.tsconfigPaths`로 설정돼 있고, `@/`는 `src/`를 가리킵니다.
- `prettier-plugin-tailwindcss`는 `prettier.config.js`의 `tailwindStylesheet`로 `src/core/styles/globals.css`를 읽어 Tailwind 4 기준으로 클래스를 정렬합니다. `clsx` 안의 클래스도 정렬합니다.
- Vitest 설정은 `vite.config.ts`의 `test` 필드에 있고, 테스트 setup은 `src/core/mocks/setup.ts`입니다. 전역 API 대신 `vitest`에서 `describe`, `it`, `expect`를 직접 import합니다.
- TypeScript는 `typescript-eslint`가 지원하는 6.0 버전대로 고정했습니다.

## 규칙 문서

코드 작성 규칙은 이 저장소에 두지 않고 monha-frontend 플러그인이 제공합니다. 에이전트가 시작될 때 플러그인의 훅이 규칙 문서의 위치와 읽는 때를 알려 주고, 에이전트는 작업과 관련된 문서만 읽습니다. 메인 세션에서는 `/monha-frontend:frontend-rules`로 불러옵니다. 규칙의 본문은 [monha 저장소](https://github.com/baegofda/monha)의 `plugins/monha-frontend/skills/frontend-rules/`에 있습니다.

## 문서 작성 규칙

문서는 사관(sagwan) 플러그인의 규칙을 따릅니다. 확인한 것만 적고, 받은 요구와 직접 정한 내용을 섞지 않으며, 번호만 가리키는 참조와 메타 문장을 넣지 않습니다. 확인하지 못한 내용은 작업 보고에 "미확인"으로 알립니다. 한국어 문서는 처음부터 습니다체로 다듬어 쓰고, 이 문체는 `.sagwan.json`에 정해 두었습니다. 사관의 규칙은 세션을 시작할 때 플러그인이 넣어 줍니다. 문체를 뺀 내용 규칙은 대화에도 적용됩니다. `.md` 파일을 고치면 사관 플러그인의 훅이 어긋나 보이는 줄을 알려 줍니다. 플러그인은 `.claude/settings.json`에 등록해 두었고, 저장소를 받은 뒤 `claude plugin marketplace add baegofda/sagwan`으로 마켓플레이스를 추가하고 `claude plugin install sagwan@sagwan --scope project`로 설치해야 훅이 돕니다.

## Claude Code 팀 에이전트와 검증 하네스

팀 에이전트와 검증 하네스는 이 저장소에 들어 있지 않고, monha 플러그인과 그 프론트엔드 묶음(monha-frontend)을 설치해 씁니다. 메인 세션이 지휘자가 되어 요청을 나눠 맡기고, 작업을 마치는 시점에 플러그인의 훅이 검사를 돌리고 리뷰를 요청합니다. 무엇을 고치고 언제 커밋할지는 사용자가 정합니다.

| 에이전트                  | 역할     | 결과물                                             |
| ------------------------- | -------- | -------------------------------------------------- |
| `monha:planner`           | 기획자   | `docs/spec.md`, 작업 계획, 확인할 질문             |
| `monha-frontend:designer` | 디자이너 | `docs/design.md`의 설계와 토큰 정의                |
| `monha:developer`         | 개발자   | 코드와 테스트, 바꾼 파일과 검사 결과 보고          |
| `monha:reviewer`          | 리뷰어   | 번호 붙은 지적 목록과 승인 또는 반려 판정          |
| `monha:qa`                | QA       | 완료 기준별 판정, 번호 붙은 결함 목록, 추가 테스트 |
| `monha:writer`            | 작성자   | `README.md`처럼 담당이 정해지지 않은 문서          |

언제 어떤 역할을 거치는지와 훅의 지시를 어떻게 따르는지는 `CLAUDE.md`의 "팀 구성"과 "검증 흐름"에 있습니다. 훅의 동작과 시간 제한, 설정 항목은 [monha](https://github.com/baegofda/monha) 저장소의 README에 있습니다.

### 이 저장소에 있는 파일

| 파일                                 | 역할                                                                                                                                                                                                                                                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/settings.json`              | 사관 마켓플레이스(`baegofda/sagwan`)와 monha 마켓플레이스(`baegofda/monha`)를 `extraKnownMarketplaces`에, `sagwan@sagwan`, `monha@monha`, `monha-frontend@monha`를 `enabledPlugins`에 등록합니다. `git commit`과 `git push`를 `permissions.ask`에 넣습니다. 이 저장소가 직접 등록하는 훅은 없습니다.                |
| `.monha.json`                        | monha가 읽는 프로젝트 설정입니다. 에이전트가 따를 규칙 문서로 `CLAUDE.md`를 적어 두었습니다. 검사 명령과 문서 경로는 적지 않아 기본값을 씁니다. 검사는 `package.json`의 `typecheck`, `lint`, `format:check`, `test`이고, 문서는 `docs/spec.md`와 `docs/design.md`입니다.                                            |
| `.sagwan.json`                       | 사관 플러그인의 문서 검사 훅이 읽는 설정입니다. `style`을 `습니다체`로 정해 해요체로 보이는 어미를 짚게 합니다. 훅은 `.md` 파일을 `Edit`이나 `Write`로 고칠 때 돌고, 어긋나 보이는 줄(em dash, 중간점, 해요체로 보이는 어미, 명사형 종결, 번호만 가리키는 참조)을 Claude에게 알려 줍니다. 문서를 고치지는 않습니다. |
| `CLAUDE.md`의 "팀 구성", "검증 흐름" | 어떤 요청을 어느 역할에 맡길지, 훅의 지시를 어떻게 따를지, 플러그인의 에이전트가 이 저장소에서 따를 규칙을 적어 둔 문서입니다.                                                                                                                                                                                      |

### 프로젝트에 맞게 고칠 곳

- **검사 명령**: `package.json`의 scripts에서 `typecheck`, `lint`, `format:check`, `test`를 찾아 실행합니다. 다른 명령을 쓰려면 `.monha.json`의 `checks`에 적습니다.
- **코드 변경으로 보는 확장자**: `.monha.json`의 `codeExtensions`에 적습니다.
- **문서 경로**: 요구사항 문서와 설계 문서를 다른 곳에 두려면 `.monha.json`의 `docs`에 적습니다.
- **역할별 규칙**: 에이전트 정의는 플러그인에 있어 이 저장소에서 고치지 않습니다. 이 프로젝트에만 맞는 규칙은 `CLAUDE.md`의 "역할별 프로젝트 규칙"이나 규칙 문서에 적습니다.
- **리뷰 다시 받기**: 같은 변경분으로 리뷰를 다시 받고 싶으면 Claude에게 "리뷰해줘"라고 요청합니다.
