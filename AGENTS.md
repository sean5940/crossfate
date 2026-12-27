# crossfate

이 파일이 프로젝트의 캐노니컬 메모리다. Claude Code의 `CLAUDE.md`는 이 파일을 import 한다.

색인 역할. 본문은 `docs/`에 둔다. 매 턴 자동 로드되므로 짧게 유지.

## 스택

- nextjs — pnpm workspace 모노레포. `apps/web`(Next.js 16 App Router, React 19, Tailwind 4) + `packages/{engines,axes,match,narrate}`(순수 TypeScript)
- 배포는 OpenNext 로 Cloudflare Workers, 저장은 D1(운영)과 파일(로컬 `next dev`)
- 테스트는 vitest(단위)와 Playwright 스크립트(브라우저 연기 테스트)
- 정확한 버전과 주요 라이브러리: `docs/architecture.md` 참조
- 글로벌 스택 지식: `~/.ai-config/stacks/nextjs/`(Next.js 16 App Router 일반 규칙). 이 프로젝트가 다르게 정한 곳은 `docs/architecture.md` 2번 섹션. 화면 작업 때는 `~/.ai-config/stacks/nextjs/ui-guidelines.md` 와 `~/.ai-config/references/design-korean.md` 를 읽는다. 색·글꼴·간격 기준은 Product 저장소의 `~/Product/crossfate/DESIGN.md` 다(이 저장소에는 없다).
- 하네스 인프라·도메인 지식: 로컬 프리뷰는 `~/.ai-config/references/infra/cloudflare-workers.md`, 결제는 `~/.ai-config/references/domains/payments-kr.md`, 사업자 표시·통신판매업 신고는 `~/.ai-config/references/domains/commerce-kr-legal.md`. 그 작업 전에 읽는다.

## 환경 설정 (clone 후)

`.claude/`, `.codex/config.toml`, `.codex/hooks.json`, `.gemini/` 는 ai-config가 생성하는 산출물이라 git으로 추적하지 않는다(gitignore). MCP·hook·generic 스택 지식은 ai-config에서 단일 관리한다.

- ai-config가 있는 환경: clone 후 `ai-config init-project` 실행 → hook·설정 재생성 + qmd 인덱스 등록.
- ai-config가 없는 환경(CI 등): 위 설정 없이도 빌드/실행은 정상, hook 자동화만 비활성.
- 의존성: `corepack pnpm install`. 시스템 pnpm 이 6.x 이하면 workspace 가 붙지 않으므로 `corepack prepare pnpm@10.15.0 --activate` 뒤 `corepack pnpm` 으로 부른다.
- Node 버전: 22.23.4. 루트 `.nvmrc`(`22.23.4`)가 로컬 `nvm use` 와 CI `setup-node` 의 판을 하나로 고정하고 `package.json` 의 `engines.node`(`>=22 <23`)가 허용 범위를 정한다. `.nvmrc` 가 `22` 이던 때는 CI 만 22 계열 최신 판을 받아 로컬과 판이 갈렸다(2026-11-04 `node:sqlite` 의 `?1` 묶기 차이로 인수 테스트가 CI 에서만 실패). Node 를 올릴 때는 `.nvmrc` 를 고치고 로컬에서 그 판으로 테스트를 돌린다. `engine-strict` 를 켜지 않아 범위 밖 Node 로 설치하면 pnpm 이 경고만 내고 설치는 이어 간다. `@types/node` 는 아직 20.x 다.
- `.mcp.json` 은 접근 토큰이 들어가므로 올리지 않는다(`.gitignore` 에 이미 있음).

## 핵심 결정 (ADR)

- 결정 인덱스: `docs/adr/`. ADR 다섯 편이 있다(0001 Cloudflare Workers + D1 / 0002 결과 주소에 생년월일을 넣지 않음 / 0003 교차 비교는 접힘 안 / 0004 약관은 나라 × 언어 판 / 0005 영역 순서). 옮기지 않은 나머지 결정은 `docs/architecture.md` 5번 섹션에 커밋 해시와 함께 있다.
- 핵심 결정 요약: `docs/architecture.md` 5번 섹션

## 컨벤션

- 코드 스타일·네이밍·테스트·커밋: `docs/conventions.md`
- 사용자 노출 문구 규약: `docs/conventions.md` 7번 섹션
- 글로벌 상속 + 프로젝트 오버라이드 구조

## 산출물 위치

- 하네스 에픽(brief·리뷰·task·구현 문서): `.planning/epics/{key}/` — `brief.md`, `reviews/`, `tasks/INDEX.md`, `tasks/TASK-N.md`, `impl/`. `/plan-tasks`·`/implement`·`/implement-worktree`·`task_index_sync.py` 가 이 경로를 읽는다.
- briefs(에픽 밖 단독 기획): `docs/briefs/`
- reviews: `docs/reviews/{ceo,eng}/`
- adr: `docs/adr/`
- retros: `docs/retros/`

## 즉시 적용 규칙

매 턴 자동 적용. 다른 곳에 적지 말고 여기만 유지.

### 패키지 경계

- 의존 방향은 한 방향이다: `engines` → `axes` → `match` → `narrate` → `apps/web`. 아래쪽 패키지가 위쪽을 import 하지 않는다.
- 도메인 계산(체계 계산, 축 판정, 궁합 결합, 서술 문장 고르기)은 `packages/` 에 둔다. `apps/web` 은 화면·라우팅·입력 파싱·저장·구매·해설 자료만 맡는다.
- `packages/engines` 는 순수 함수만 둔다. 외부 의존성 0, 브라우저·Node API를 쓰지 않는다. 현재 시각도 인자로 받는다(`computeAll(input, now)`).
- 엔진은 축을 모른다. 체계가 전통적으로 말하는 값(`SystemReading.raw`)만 내고, 축 점수로 옮기는 일은 `packages/axes/src/rules/<체계>.ts` 가 한다.
- 축 점수에는 근거(`basis`)를 반드시 붙인다. 소축 19개·규칙 64개·궁합 축 6개·유형 32개는 테스트가 고정하므로, 바꾸면 테스트와 `docs/conventions.md` 5번 섹션의 개수 줄을 함께 고친다. 설계 스펙(`docs/superpowers/specs/2026-09-06-crossfate-design.md`)은 시점 박제라 고치지 않는다. 예외로 E2·E3 정의 절은 에픽 e2-e3-54-23 이 ADR-0026 에 따라 고쳤다(경계 상수 표지 블록).
- 같은 입력이면 같은 판정·같은 문장이 나와야 한다(결정론 테스트가 지킨다).
- 워크스페이스 패키지는 빌드 없이 TS 소스를 내보낸다(`main: ./src/index.ts`). 새 패키지를 만들면 `apps/web/next.config.ts` 의 `transpilePackages` 에 더한다.
- import 경로에 `.js` 확장자를 붙이지 않는다. Next 번들러가 풀지 못해 빌드가 깨진 이력이 있다.
- 폼 파싱은 서버 액션 밖(`apps/web/lib/parse.ts`)에 두어 Next 런타임 없이 테스트한다.

### Next 16 · Cloudflare Workers 런타임

- Next 16 은 학습 데이터와 API가 다를 수 있다. Next 코드를 쓰기 전 `apps/web/node_modules/next/dist/docs/` 의 해당 안내를 먼저 읽는다(`apps/web/AGENTS.md` 는 `next dev` 가 만드는 파일이라 gitignore 됨).
- 페이지와 공유 이미지 라우트의 `params` 는 Promise 라 `await` 한다.
- 운영 서버 코드는 Workers 에서 돈다. `node:fs` 로 파일을 읽지 않는다(`fs.readFile` 이 없다). 정적 자산은 `requestOrigin()` 으로 자기 주소를 fetch 한다. 예외는 로컬 전용 `apps/web/lib/db/file.ts` 와 `apps/web/lib/design/type-art-server.ts` 의 물러서는 길이다. 뒤의 것은 자기 주소 fetch 가 실패할 때만 파일을 읽는다(요청 문맥 없이 부르는 시험용). Workers 에서는 그 길이 실패해 null 로 끝난다.
- Worker 경로에서 아이디는 Web Crypto 로 만든다(`node:crypto` 는 workerd 에서 미덥지 않다).
- 공유 이미지(Satori)는 웹피를 못 읽는다. 공유 이미지에는 `public/types/*.jpg` 를 쓴다.
- 서버와 브라우저가 같은 문자열을 내야 한다. 부동소수점 좌표는 자릿수를 고정한다(하이드레이션이 어긋난 이력). 렌더 중 `crypto.randomUUID()` 로 만든 값을 숨은 `input` 값으로 그리지 않는다. 컴포넌트가 `useState` 로 한 번 만들어 두고 제출할 때 FormData 에 붙이며 재전송에도 같은 값을 쓴다(`apps/web/components/fortune-calendar/JoinForm.tsx`).

### 개인정보 · 저장소

- 결과·궁합 주소에 생년월일을 넣지 않는다. 무작위 아이디만 쓴다.
- `/result/*`, `/match/*`, `/invite/*`, `/wish/*` 는 `robots: { index: false, follow: false }` 를 유지한다. 남의 결과·궁합·소원이 검색에 잡히면 사고다.
- `/wish/<열쇠>` 의 열쇠를 아는 사람은 소원지 글을 읽는다. 열쇠와 글을 로그·분석·화면 HTML·문서 제목에 싣지 않는다. 새벽 청소가 부르는 `apps/web/server/wish/` 파일은 `@/` 별칭 없이 상대 경로로 가져온다(`docs/architecture.md` 4절의 1,000원 소원지).
- 저장소 인터페이스 `apps/web/lib/db/types.ts` 는 파일·D1 두 구현이 함께 지킨다. 한쪽만 바꾸지 않는다. 구매(`apps/web/server/purchases/purchase-store.ts`)·그룹(`apps/web/server/groups/group-store.ts`)·반응(`apps/web/server/reactions/reaction-store.ts`) 저장소는 메모리·파일·D1 세 구현이 같은 의미를 지킨다(예: `findByPaymentKey` 의 빈 키는 `null`).
- 결과를 지우는 모든 경로는 그 결과를 쓰는 것을 함께 지운다. 궁합과 반응은 `deleteReading` 이 한 쓰기 묶음(D1 은 `db.batch`)에서 지우고 그룹 멤버 행과 남긴 판은 `onResultDeleted` 가 이어서 지운다. 그룹 정리가 실패하면 로그만 남기고 지우기는 성공으로 둔다. 범위와 근거는 `docs/architecture.md` 4.3.
- 같은 `store.json` 에 새 데이터를 얹으면 기존 쓰기(`saveReading`·`saveMatch`·`deleteReading`)도 `exclusive` 로 감싼다. 반응 조회(`listReactions`)는 결과 페이지의 만든 사람 분기 한 곳에만 둬 다른 브라우저 응답에 반응이 실리지 않게 한다. 분석 이벤트 주소는 `sanitizePageUrl` 이 `/invite/<id>` 의 아이디를 가리고 동의를 거두면 쌓인 이벤트 줄을 비운다(`apps/web/lib/analytics/`).
- `.data/` 에는 테스트로 넣은 생년월일이 있다. 커밋하지 않고 빌드 결과물에도 싣지 않는다.
- 상품 id `match-deep`·`bell-wish` 는 내용이 바뀌었어도 이름을 바꾸지 않는다. 구매 기록이 이 값으로 저장돼 있다.
- 개발용 결제 어댑터는 결제한 척하지 않는다(`settled` 거짓, 화면에 밝힘). 실제 결제는 `apps/web/lib/purchase.ts` 의 어댑터만 갈아끼운다.

### 사용자 노출 문구 (한국어 서비스)

- 교차 비교는 결과를 만드는 방법이지 화면의 주인공이 아니다. 어느 체계가 뭐라 했는지, 갈림·일치 같은 이야기는 접힘 안에만 둔다.
- 내부 용어를 화면 문장에 드러내지 않는다. 금지어 목록과 그것을 지키는 테스트는 `docs/conventions.md` 7번 섹션. 목록에 없는 내부어도 같은 원칙이다(예: "판정하지 않는 축" → "정답이 없는 축").
- 이름 뒤 조사를 고정해 쓰지 않는다. `withJosa` 로 받침을 보고 고른다(`packages/narrate/src/josa.ts`).
- 닉네임에만 "님"을 붙이고 기본 이름(`FALLBACK_NAMES`)에는 붙이지 않는다(`honor`). 개인 결과에서 닉네임이 없으면 "당신은" 같은 주어 없이 한 줄 설명부터 한다.
- AI 투를 쓰지 않는다: 누구에게나 들어맞는 칭찬, 서비스가 스스로를 설명하는 말, "대신·다만"으로 반대편을 붙여 달래는 말, 경영서 어휘, 기운·재물·흐름을 주어로 쓴 추상 은유. 사람과 장면으로 쓴다. 결과 겉면 문구에는 연결어미 뒤 쉼표도 찍지 않는다. 금지 표현 목록은 `docs/conventions.md` 7번 섹션.
- 없는 기능이나 아직 안 되는 것을 된다고 쓰지 않는다. 돈 받는 상품 설명은 표시·광고 기준을 받는다.
- 건강·의료·투자 조언으로 읽힐 표현을 쓰지 않는다. 모든 페이지 하단의 오락 목적 안내(`apps/web/app/layout.tsx`)를 유지한다.
- 문구 버그를 고치면 모든 조합을 도는 테스트를 더한다(예: 유형 32개의 모든 짝에서 조사 검사).

### 검증

- `corepack pnpm test` — 전체 단위 테스트(루트 `vitest run`, `@` 별칭만 둔 `vitest.config.ts` 로 모든 `*.test.ts`). 다른 세션의 worktree 가 `.worktrees/` 에 있으면 그 사본까지 돌아 파일 저장소 테스트가 서로 부딪혀 거짓 실패한다. 이 작업트리만 볼 때는 `corepack pnpm exec vitest run --exclude '.worktrees/**' --exclude '**/node_modules/**'` 로 돌린다(2026-10-11 58파일 741건 통과).
- 게이트 첫 회차에만 실패하고 변경과 무관해 보이면 그 파일만 단독으로 다시 돌려 가른다. 파일 저장소를 쓰는 시험이 `Unexpected end of JSON input` 으로, 병렬 부하에서 vitest 기본 5초 한도를 넘긴 시험이 시간 초과로 간헐 실패한 적이 있다. 앞의 것은 동시 실행 중 쓰다 만 `store.json` 을 읽은 것으로 추정할 뿐 확정하지 못했다. 전역 `testTimeout` 은 두지 않았고 렌더가 많은 시험은 파일 머리에서 `vi.setConfig({ testTimeout: 60_000 })` 처럼 올린다.
- `corepack pnpm --filter @crossfate/web lint` — ESLint(Next core-web-vitals + typescript). 2026-10-09 기준 오류 0 경고 2(`app/[locale]/layout.tsx` 의 `no-page-custom-font`, `components/TypeArt.tsx` 의 `no-img-element`)다. `--max-warnings` 가 없어 경고가 있어도 통과한다.
- `corepack pnpm build` — Next 프로덕션 빌드
- 연기 테스트: `corepack pnpm dev` 를 띄운 뒤 `node scripts/smoke.mjs http://localhost:3000`. 주소를 빼면 `http://localhost:4310` 을 보므로 주소를 꼭 넘긴다. 서버 액션은 curl 로 재현되지 않아 브라우저 흐름은 이 스크립트로만 본다.
- 개발 서버에서는 `ENABLED_LOCALES` 가 꺼져 있어 `/en/...` 화면이 404 다. 영어 화면은 시험에서 모듈 대체로 켜서 본다. `isGlobalLaunchEnabled` 만 바꾸면 이 판정 세 함수 `isEnabledLocale`·`enabledLocales`·`isLocaleEnabled`(`apps/web/i18n/config.ts`)는 그대로 꺼져 있으니 같은 `vi.mock` 에서 함께 바꾸거나 `ENABLED_LOCALES=ko,en` 과 `GLOBAL_LAUNCH=on` 을 함께 `vi.stubEnv` 로 켠다(`GLOBAL_LAUNCH` 만으로는 en 이 켜지지 않는다)(`integration_test/acceptance/global-launch/support/switch.ts`).
- 시험 하네스의 대표 결과(픽스처 아이디)는 개발 서버에 없어 404 다. 화면(375·1280·다크)을 확인할 때는 `apps/web/lib/db/file.ts` 의 `Database` 모양에 맞춰 지어낸 생년월일의 합성 결과 하나를 `apps/web/.data/store.json` 에 넣는다. 이전 worktree 의 `.data` 합성 결과를 복사해 써도 된다. 생년월일이 든 `.data/` 는 커밋하지 않는다.
- 저장소·런타임·정적 자산을 건드렸으면 workerd 프리뷰(`cd apps/web && corepack pnpm cf:preview`)에서도 연기 테스트를 돌린다. 프리뷰는 `http://localhost:8787` 에 뜨고 `node scripts/smoke.mjs http://localhost:8787` 로 본다. 이때 `apps/web/.dev.vars` 에 `PAYMENT_MODE=dev` 와 `OWNER_SECRET` 을 두고 포트원 값은 뺀다(81/81). 둘이 없으면 화면이 결제창 방식으로 바뀌어 궁합 열기에서 멈추고(29/30) `OWNER_SECRET` 이 없으면 결과 지우기 버튼이 숨는다(2026-10-10 확인). `cf:preview` 는 `--local-upstream localhost:8787` 을 고정한다. 빼면 프리뷰의 자기 주소 fetch 가 운영 도메인(`crossfate.app`)으로 나간다.
- `corepack pnpm typecheck` — 루트 `tsconfig.json` 이 패키지 넷과 `apps/web` 을 references 로 묶고 `tsc --build --force` 가 다섯 프로젝트를 모두 검사한다. 통과해야 한다. `noUncheckedIndexedAccess` 가 켜져 있어 배열 구조 분해 값은 `number | undefined` 다. `Number.isFinite` 는 타입을 좁히지 않으므로 `x !== undefined &&` 를 앞에 둔다(`packages/engines/src/julian.ts` 가 이 모양으로 실패했었다).
- CI: PR 을 올리거나 main 에 푸시하면 GitHub Actions(`.github/workflows/ci.yml`)가 job 두 개를 돌린다. `CIC-0001 local gates` 는 설치·단위 테스트(`acceptance` 경로 제외)·타입 검사·린트·빌드를 한 job 에서 차례로 돌리고 이것이 머지 기준이다. `CIC-0002 acceptance` 는 인수 테스트 경로만 돌리고 머지 기준이 아니다. 연기 테스트와 배포는 돌리지 않는다. 저장소는 CI 비용 때문에 공개로 둔다(2026-12-25 사용자 결정. 하루 1만 명이 오거나 실제 매출이 나면 비공개로 바꾼다). GitHub 브랜치 보호는 걸지 않았다. 병합 전에 `CIC-0001` 이 `success` 인지 사람이나 모델이 직접 본다. 인수 테스트 job 은 실패해도 vitest JSON 리포트를 artifact `ultra-acceptance-report` 로 올린다. 하네스가 골든 TC(테스트 계획 `oracle: golden`)를 이 리포트로 판정하므로 이름을 바꾸거나 단계를 지우지 않는다(2026-10-28 PR #143, fortune-calendar 에픽과 함께 main 에 들어옴).
- 게이트(위 `test`·`typecheck`·`lint`·`build`)는 인수 시험을 빼고 돈다. 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`)는 어느 tsconfig·eslint 범위에도 들지 않는다. `typecheck` references 는 패키지 넷과 `apps/web` 뿐이고 `lint` 는 `apps/web` 만 본다. 그래서 게이트 green 은 인수 시험이 통과한다는 말도 그 코드의 타입이 맞다는 말도 아니다. 인수 시험은 테스트 계획의 명령(CI `CIC-0002` 는 `corepack pnpm test test/acceptance integration_test/acceptance`)으로 따로 돌린다. 시험의 모듈 대체 규칙과 시험 위치는 `docs/conventions.md` 5번 섹션.

### 배포

- `.env*` 파일은 전부 Worker 번들에 들어간다. 어느 `.env` 에도 비밀을 두지 않고 `wrangler secret put` 으로 넣는다. 저장소에 올리는 것은 `apps/web/.env.example`, `apps/web/.env.production` 둘뿐이다.
- `NEXT_PUBLIC_SITE_URL` 은 빌드 때 코드에 박힌다. 바꾸면 다시 배포한다.
- `GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`SEO_GEO_AEO_INDEXING` 도 빌드 때 박힌다. 하네스 배포(`release:build`)는 `scripts/release/build-env.mjs` 가 빈 값일 때만 `on`·`ko,en`·`on` 으로 채운다. 이 채움이 없던 때 2026-11-27 배포가 영어판 404·빈 사이트맵으로 나갔다(2026-11-29 운영 확인). 손으로 `cf:deploy` 할 때는 세 값을 직접 넘긴다. `GLOBAL_SALES` 는 사업 결정이라 채우지 않는다.
- 서버 묶음은 `corepack pnpm cf:build`(apps/web)로만 만든다. `opennextjs-cloudflare build` 를 바로 부르면 글을 한 벌로 모으는 단계(`scripts/release/hoist-server-texts.ts`)가 빠져 크기가 크게 는다(한도 64MiB. 2026-12-25 에 이 단계와 아래 줄의 규칙으로 압축 전 55MiB 가 24MiB 로 줄었다).
- 배포할 폴더의 `.next` 를 지울 때 `apps/web/.next/cache/.rscinfo` 는 남긴다. 서버 액션의 제출 주소가 이 파일의 열쇠로 정해진다. 함께 지우면 배포 전에 열어 둔 화면에서 폼을 낼 수 없다(2026-12-26 까지 배포마다 그랬다). 열쇠는 만든 지 14일이 지나면 다음 빌드에서 저절로 바뀐다. 열쇠라서 저장소에 올리지 않는다.
- 한국어·영어 화면 글을 많이 더한 뒤에는 글꼴 핵심 벌을 다시 뽑는다(`apps/web/assets/fonts/README.md` 의 `fonts:core`). 빠뜨리면 새 글자가 있는 쪽이 글꼴을 더 받아 느려진다.
- 브라우저에서만 쓰는 무거운 모듈(three·Rapier·lottie)을 `import()` 하는 자리에는 `typeof window` 확인을 앞에 둔다. 없으면 Next 가 서버 묶음에도 싣는다.
- Workers Paid 요금제를 전제로 `wrangler.jsonc` 에 `limits.cpu_ms: 30000` 을 둔다. 무료 한도(요청당 10ms)로는 페이지와 공유 이미지가 503 으로 떨어진다. 무료 계정에서는 이 설정 때문에 배포가 거절된다.
- 표를 바꾸면 `apps/web/migrations/NNNN_이름.sql` 에 다음 번호 파일을 더한다. 적용된 파일은 고치지 않는다. `alter table` 도 적용 기록으로 한 번만 돌아 괜찮다. `d1 execute` 로 같은 변경을 손으로 먼저 하지 않는다(이관이 "열이 이미 있다"로 실패한다). 로컬은 `corepack pnpm d1:local`(apps/web)로 적용한다. 번호는 `origin/main` 의 최신 번호 다음으로 잡는다(에픽 가지가 낡으면 같은 번호가 겹친다). 이관을 더하면 「N번까지 적용한 DB 와의 칸 차이」를 고정한 시험(`apps/web/lib/__tests__/sqliteD1UpTo.test.ts`·`apps/web/server/purchases/__tests__/consent-record.test.ts`)이 새 번호 기준에 맞는지 함께 고친다.
- 배포 도구(`release:run`)는 main 에 있는 대기 이관을 모두 운영 D1 에 적용한다. 선언하지 않은 것도 적용한다(`apps/web/scripts/release/run.ts` 의 `migrateCore`). 승인받지 않은 이관이 든 PR 은 main 에 병합하지 않는다.
- S6 밖에서 손으로 운영 D1 을 적용할 때는 사용자 승인 뒤 이 순서로 한다. (1) `npx wrangler d1 migrations list crossfate-db --remote` 로 대기 목록 확인, (2) `npx wrangler d1 time-travel info crossfate-db` 로 북마크 기록, (3) `corepack pnpm d1:remote`, (4) 원격 `pragma table_info` 로 열 확인. 비대화형 환경에서는 wrangler 확인 질문이 자동 yes 라 승인 게이트는 이 규칙뿐이다.
- 새 열에 쓰는 코드는 그 열을 더하는 이관을 운영 D1 에 적용한 뒤에 배포한다. 거꾸로 하면 구매 기록 insert 가 `table purchases has no column named ...` 로 던져 결제 확인·모바일 복귀·웹훅이 모두 실패한다. 빈 값을 허용하는 `add column` 이관은 옛 코드와 함께 돌아 먼저 적용해도 된다.
- D1 id 를 바꾸면 로컬 프리뷰는 표 없는 새 DB 를 본다. `cf:preview` 가 `d1:local` 을 먼저 돈다.
- 앞단(`apps/web/front/`)을 켠 동안에는 뒤를 손으로 바꾸기 전에 앞단을 먼저 끈다. 비밀값 바꾸기, 손 `cf:deploy`, 판 되돌리기가 모두 든다. 명령은 `corepack pnpm exec wrangler versions deploy <꺼진 판>@100% --yes --config front/wrangler.jsonc`(apps/web)이고 꺼진 판은 `release.config.json` 의 `front.offVersion` 이다. Cloudflare 는 최근 판 100개만 다시 내준다. 거절되면 `corepack pnpm exec wrangler versions upload --config front/wrangler.jsonc --tag off` 로 새로 올려 그 id 를 낸다. 끄기를 잊으면 새로 뜬 앞단마다 옛 저장본을 한 번씩 더 낸다. 손님이 드물면 저장본이 끝날 때까지(최대 이레) 이어질 수 있다. `release:run` 과 `release:promote` 는 스스로 끄고 켠다.
- 앞단에는 비밀값·D1·`routes` 를 두지 않는다. Route 는 `front/routes.json` 을 보고 사람이 붙이고 뗀다. 붙였으면 `front.attachedSteps` 에 그 단계를 적는다.
- 유형 그림은 `scripts/import-type-art.mjs` 로만 넣는다. `apps/web/lib/artVersion.ts` 의 해시를 손으로 고치지 않는다(그림은 1년 immutable 캐시라 해시가 틀리면 옛 그림이 남는다).
- 개발 서버(`apps/web/wrangler.jsonc` 의 `env.dev`) 배포는 `cd apps/web && corepack pnpm cf:build && corepack pnpm exec opennextjs-cloudflare deploy --env dev`, 이관은 `corepack pnpm exec wrangler d1 migrations apply crossfate-dev-db --env dev --remote` 로 한다. 비밀값도 `wrangler secret put <이름> --env dev` 로 개발 서버에만 넣는다. 절차와 주의는 `docs/architecture.md` 4.5.
- 2026-11-26 결정(운영 승인 관문. 2026-11-18 결정(ADR-0043 2.8)을 관문에 맞춰 고친다. 근거는 2026-11-24 사용자 승인 설계 5절 「운영에 이미 판이 있는 프로젝트만 승인을 받는다」):
  - 운영 승인 관문(release.promote_gate)을 켠 동안에는 사람이 승인한 뒤에 하네스 프로젝트 실행이 운영 D1 이관과 운영 배포를 잇는다. 에픽 S6 는 스스로 배포하지 않는다.
  - 관문을 켠 동안에는 release:run·cf:deploy·opennextjs-cloudflare deploy 를 손이나 감시 세션이 직접 돌리지 않는다. 사람 승인을 건너뛰고 운영에 올라가기 때문이다.
  - 관문을 끈 동안에는 release.json target 이 cloudflare-workers 인 에픽을 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포로 잇는다.
  - S6 와 프로젝트 실행 밖에서 손으로 도는 d1:remote 는 사용자 승인 뒤에만 한다. 관문을 끈 동안의 손 cf:deploy 도 같다.
  - 관문을 켠 뒤에도 새로 여는 에픽의 release.json 은 target 을 cloudflare-workers 로 적고 이관이 있으면 db_migrations 에 적는다.
  - 조기 중단 때는 release.json target 을 none 으로 돌려 사용자 승인 배포로 돌아간다.
- 관문 길의 실행기는 두 단계다(하네스 계약 `release-stages/v1`, `apps/web/scripts/release/stages.ts`). 개발 단계 `release:dev` 는 미리보기까지 올리고 운영 Worker 에는 트래픽 없는 후보 버전만 올린다. 운영 단계 `release:promote` 는 승인 뒤 그 후보 하나를 운영에 낸다. 관문을 끈 길과 옛 커밋은 `release:run` 을 그대로 쓴다. 운영 Worker 의 버전 미리보기 주소(`preview_urls`)가 켜져 있으면 개발 단계가 사전 점검 실패로 멈춘다. 후보가 승인 전에 운영 D1 에 닿지 않게 하려는 것이다.

## 글로벌 기본값에서의 오버라이드

`docs/architecture.md` 2번 섹션 참조.

## 산출물 처리 규칙 (전역, 변경 금지)

- 살아있는 문서: in-place 갱신 가능 (`docs/architecture.md`, `docs/conventions.md`)
- 시점 박제: 본문 수정 절대 금지 (briefs, reviews, retros). frontmatter status만 변경 가능
- ADR: 본문 불변, status 전이만 허용
