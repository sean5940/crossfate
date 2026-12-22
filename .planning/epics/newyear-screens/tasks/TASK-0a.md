<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-screens
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
implements: []
tested-by: []
authors: []
decided-by: [ADR-0077]
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0077 6절 인터페이스 스텁, 시험 진입점, 카카오 도우미, 의존성 추가와 코드 확인

## 1. 목적

ADR-0077 6절 시그니처대로 모든 새 모듈·라우트·부품을 타입 기본값 스텁으로 둔다. 시험 진입점 `apps/web/test-support/newyear-screens.ts` 는 실제로 돌게 짠다. 그래야 QA task TASK-0d 가 구현 없이 인수 시험을 쓰고, 그 시험이 컴파일된 뒤 assertion 으로 red 가 된다. 구현 task 셋이 같이 고칠 수밖에 없는 파일(이벤트 표, 등록표 종류, 문구 파일, `package.json`·lockfile)은 여기서 자리를 다 만들어, 뒤 task 는 자기 파일만 더한다.

- 연결되는 brief 능력: 진입 웨이브(REQ-newyear-screens-001~007 의 구현 바탕).
- 끝나면: `corepack pnpm typecheck`·`build` 가 스텁으로 지나간다. TASK-0d 가 6절 진입점만으로 TC-001~026(017 제외)을 쓸 수 있다. 구현 task 는 아래 확인표의 실제 경로·값을 따른다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 경로는 ADR-0077 6절(`context/TASK-0a.md` 사본 1)이 정본이다. Source 와 다르면 실제 경로로 바꾸고 `impl/TASK-0a.md` 확인표에 적는다.
  - 새 스텁(순수):
    - `apps/web/server/newyear/` 아래 `constants.ts`·`input.ts`·`texts.ts`·`view.ts`·`share.ts`·`paths.ts`·`kit.ts`·`kit-version.ts`(`KIT_VERSION = ""`)·`motion.ts`·`motion-version.ts`(`MOTION_VERSION = ""`)
    - `apps/web/content/newyear/readings.en.ts`(빈 표)
    - `apps/web/lib/newyear/kr-tokens.ts`(타입과 빈 값)
  - 새 스텁(라우트·부품):
    - `apps/web/app/[locale]/newyear/` 아래 `layout.tsx`·`page.tsx`·`actions.ts`·`me/page.tsx`·`r/[token]/page.tsx`·`r/[token]/opengraph-image.tsx`·`ddi/[slug]/page.tsx`. `generateStaticParams` 는 빈 배열이고, 페이지는 최소 요소를 낸다.
    - `apps/web/components/newyear/` 아래 6절 부품 전부. `fonts.ts` 는 `next/font/local` 을 부르지 않는다. 글꼴 파일이 아직 없어 빌드가 깨지기 때문이다. 그래서 `{ variable: "", className: "", style: {} }` 꼴 자리값만 둔다.
    - `scripts/import-newyear-kit.mjs`·`scripts/import-newyear-motion.mjs` 는 `checkKitOutputs`·`checkMotionOutputs` 가 `{ ok: false, problems: ["not implemented"] }` 를 돌려준다.
  - 카카오 도우미(Source 에 없다, `context/TASK-0a.md` 3절):
    - 새 스텁: `useKakaoShare(kakaoKey)`(늘 `not_ready` 류 상태), `kakaoShareArgs`, `KakaoShareStatus`, 서버 `kakaoJsKey()`(`null` 을 돌려준다)
    - 시험 도우미: `KAKAO_TEST_JS_KEY`, `withKakaoKeyForTest`
    - `apps/web/test-support/share-capture.ts` 의 `captureOutgoingShares(win, opts?)` 에 선택 인자 `{ kakao?: boolean }` 를 더한다. 기존 한 인자 호출은 그대로 돈다.
  - 공용 표(뒤 task 가 다시 고치지 않게 여기서 끝낸다):
    - `apps/web/lib/analytics/events.ts`: `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 에 열네 이벤트와 허용 값을 다 채운다(ADR-0077 6절·2.10). 기존 이벤트는 그대로 둔다.
    - `apps/web/server/seo/public-pages.ts`: `PublicPageKind` 에 `'newyear_ddi'` 를 더하고 `publicPageSlugs` 의 인자 합집합을 넓힌다. 등록표 항목 열둘은 넣지 않는다(TASK-3). `Record<PublicPageKind, …>` 표와 `page-seo.ts`·`llms-txt.ts`·`json-ld.ts` 의 종류 분기는 typecheck 가 지나는 자리값으로 둔다.
  - 문구 파일 자리(`apps/web/i18n/<locale>/` 의 JSON 직접 import 꼴, `components/home/omikuji-entry.ts` 선례):
    - `newyear.json`(TASK-2), `newyear-ddi.json`(TASK-3), `newyear-kit.json`(TASK-1), `home-newyear-entry.json`(TASK-3)
    - ko·en 두 판은 빈 최상위 키만 둔다. 다른 언어 판은 `apps/web/lib/__tests__/messageKeys.test.ts` 의 키 짝 규칙을 지키는 꼴로 둔다.
  - 시험 진입점 `apps/web/test-support/newyear-screens.ts`: 6절 함수 전부를 실제로 돌게 짠다. 서버 렌더 응답, 서버 액션 호출, 쓰기·로그 수집, OG JSX·그림 응답, jsdom 렌더, 그림·로띠 자리 파서, 자산 응답, 로띠 용량 측정이다. 기존 `fetchPublicAssetForTest`·`ogImageElementForTest` 장치를 다시 쓴다.
    - 공개 쪽·공유 쪽을 jsdom 에서 기본 내보내기로 그릴 수 없으면 `renderNewyearDdiPageForTest`·`renderNewyearSharedPageForTest` 를 더한다(test-plan N절 맞출 곳 4).
  - 내보내기 존재 시험 `apps/web/test-support/__tests__/adr-0077-exports.test.ts`(선례 `adr-0072-exports.test.ts`).
  - 의존성:
    - `apps/web` 에 `lottie-web` 을 더한다(MIT, 판 고정).
    - `sharp` 가 저장소에 없으면 루트 devDependency 로 더한다(ADR-0077 2.11).
    - lockfile 을 이 PR 에서 맞춘다.
  - 확인 문서 `impl/TASK-0a.md` 의 확인표(`context/TASK-0a.md` 4절 항목 열하나).
- 명시적 제외: 실제 계산·글·그림·화면(TASK-1~3), 인수 시험(`test/acceptance/`·`integration_test/acceptance/`, QA 소유, TASK-0d), CI 정의(`.github/`), `ultra.config.json`, 키트 사본·로띠 JSON·글꼴 파일(TASK-1).
- 건드리면 회귀 나는 것:
  - 기존 이벤트 매개변수 표와 동의 전 미호출 시험(ADR-0024·0027·0029)
  - 등록표 기존 항목과 순서(유형 32개·약관)와 사이트맵·llms.txt 시험
  - `ShareBar.tsx` 의 기존 카카오·복사 동작
  - `captureOutgoingShares` 한 인자 호출을 쓰는 앞 에픽 시험
  - 첫 화면(`app/[locale]/page.tsx`) 문구. 이 task 는 입구 띠를 넣지 않는다.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: npm 레지스트리(`lottie-web`, 필요하면 `sharp`).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 다섯 명령은 `corepack pnpm install --frozen-lockfile --prefer-offline`·`corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 CI 필수 체크에서 빠진다(plan-infra-07).
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__/adr-0077-exports.test.ts` 가 green 이다. 이 시험은 ADR-0077 6절의 모든 새 내보내기와 시험 진입점, 카카오 도우미 다섯(`useKakaoShare`·`kakaoShareArgs`·`kakaoJsKey`·`KAKAO_TEST_JS_KEY`·`withKakaoKeyForTest`)이 있고 타입이 맞는지 본다.
- [ ] V3: 스텁이 거짓 green 을 내지 않는다. 같은 시험 파일이 다음을 단언한다.
  - `submitNewyearInput` 이 성공 view 를 내지 않는다.
  - `DDI_SLUGS`·`KIT_ASSETS`·`listNewyearTextsEn()` 이 빈 목록이다.
  - `checkKitOutputs`·`checkMotionOutputs` 가 `ok: false` 다.
  - `listPublicPages()` 에 `newyear_ddi:` 키가 0개다.
- [ ] V4: `impl/TASK-0a.md` 확인표의 열한 항목(`context/TASK-0a.md` 4절)마다 확인한 방법과 결과가 있다. 그 결과로 ADR-0077 경로·값과 달라진 것은 「구현 task 가 따를 실제 값」 열에 적는다.
- [ ] V5: `git diff --name-only epic/newyear-screens...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/`·`ultra.config.json` 이 0줄이다.
- [ ] V6: `git grep -nE "from ['\"](three|@react-three)|\.glb" -- 'apps/web/app/[[]locale]/newyear' apps/web/components/newyear apps/web/server/newyear` 가 0줄이다.

층: static·unit.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 기본 갈래: ADR-0077 6절 기존 경로가 Source 와 다르다. 그러면 Source 경로를 따르고 확인표에 적는다(ADR-0077 6절 머리).
  - 이미 확인한 차이는 `context/TASK-0a.md` 3절이다. 문구 파일은 `apps/web/i18n/<locale>/*.json` 이다. 카카오 도우미는 새로 만든다. 인수 시험 루트는 `test/acceptance/newyear-screens/`·`integration_test/acceptance/newyear-screens/` 다.
- 기본 갈래: `kitOgDataUri` 는 6절에서 동기 함수다. 그런데 기존 `typeArtDataUri` 는 `async` 다.
  - 동기로 짤 수 있으면(빌드 때 base64 를 모듈로 내는 꼴) 동기로 둔다.
  - 아니면 `Promise<string>` 으로 바꾸고 확인표에 적는다. 그 경우 OG 쪽만 `await` 한다(ADR-0077 2.5 「같은 장치」).
- 기본 갈래: 카카오 SDK 를 부를 키가 Source·Worker 설정에 없다. 그래서 `kakaoJsKey()` 는 `KAKAO_JS_KEY`(Worker 바인딩이나 서버 환경값)를 읽고, 없으면 `null` 을 낸다.
  - 키가 없으면 공유는 웹 공유·주소 복사로 간다(ADR-0077 2.6, AC-newyear-screens-005).
  - 키 등록은 S6·운영자 몫으로 확인표에 적는다. 카카오 앱 키는 무료다.
- 기본 갈래: `SOLAR_TERM_TABLE` 이 1940 입춘부터 값을 갖지 않으면 표가 있는 첫 해를 확인표에 적는다. 입력 아래 끝은 ADR-0077 대로 1940 으로 두고, 상류 확인 요청 2 로 INDEX 열린 점에 올린다. 이 task 는 아래 끝을 바꾸지 않는다.
- 기본 갈래: `lottie_light` gzip 이 61440 바이트를 넘으면 다른 재생기로 바꾸지 않는다. 실측값을 확인표에 적고, PR 본문에 ADR-0077 2.14 를 고칠 확인 요청을 남긴다(ADR-0077 2.14 표 아래 문단).
- 남은 위험: 시험 진입점이 서버 렌더·OG 를 vitest 안에서 돌리는 방법은 앞 에픽 `type-art.ts` 선례에 기댄다. 선례로 덮이지 않는 길(서버 액션, `next/font`)은 TASK-0d 가 쓰기 전에 이 task 가 실제로 한 번 불러 본다.
