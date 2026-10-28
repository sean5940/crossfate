<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-1
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 켜진 언어를 환경값 `ENABLED_LOCALES` 하나로 읽고 공개 경로 함수를 두며 기존 켜진 언어 판정을 모두 그 함수로 바꾼다

## 판정 요약

- 만드는 것: `i18n/config.ts` 의 스텁 몸체(`parseEnabledLocales`·`enabledLocales`·`isSupportedLocale`)와 `i18n/public-path.ts` 의 `publicPath`·`splitPublicPath` 를 채웁니다. 기존 상수 `ENABLED_LOCALES`·`LOCALE_SETTINGS[l].enabled`·`NEXT_PUBLIC_PREVIEW_LOCALES` 를 걷습니다. `generateStaticParams`·`isEnabledLocale`·`defaultLocaleRewrites` 는 호출 때마다 `enabledLocales()` 를 읽게 합니다. 운영이 Workers 라서 빌드 때 값을 번들에 박는 `next.config.ts` 의 `env` 를 더합니다. 새 단위 테스트 1개가 규칙과 `localePath`=`publicPath` 를 묶습니다.
- 지금 판정할 것:
  - Workers 런타임 대응(task 에 없는 결정). 빌드 셸의 `ENABLED_LOCALES` 는 Worker 의 `process.env` 에 없습니다. 그래서 `next.config.ts` 가 `env: enabledLocalesBuildEnv()` 로 빌드 때 값을 박습니다. `enabledLocales()` 는 `env` 인자가 없을 때 `process.env.ENABLED_LOCALES` 를 글자 그대로 읽습니다. Next 의 `env` 는 이 글자를 치환하고 구조 분해와 `env[KEY]` 는 치환하지 않습니다(근거 `apps/web/node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/env.md`). task 2절 추정 모듈에 없는 `next.config.ts` 를 영향 파일에 넣습니다.
  - `localePath` 는 몸체를 `publicPath` 에 맡기지 않고 시험으로 묶습니다(task 2절이 허용). `public-path.ts` 가 `config.ts` 를 런타임 import 하므로 반대 방향 import 는 순환이 됩니다. `next.config.ts` 가 읽는 `config.ts` 를 가볍게 두는 뜻도 있습니다.
  - 언어 바꾸기 컴포넌트와 `worker.ts` 의 언어 목록은 Source 에 없습니다(메인 확인). task 2절 셋째 항목의 "언어 바꾸기 주소를 `publicPath` 로" 는 해당 없음입니다.
  - `NEXT_PUBLIC_PREVIEW_LOCALES` 는 남기지 않고 `ENABLED_LOCALES` 로 대신합니다. 값 `all` 은 없어지고 언어 목록만 받습니다.
  - `DEFAULT_LOCALE` 타입은 `Locale` 그대로 둡니다(ADR 시그니처는 리터럴 `'ko'`). TC-054 는 값 `"ko"` 만 보며 TASK-0a 판정을 따릅니다.
  - V2 rg 는 `ENABLED_LOCALES_ENV` 를 쓰는 도우미 줄(`enabledLocalesBuildEnv` 몸체)도 잡습니다. task 가 허용한 `ENABLED_LOCALES_ENV` 줄로 보고 PR 본문에 남은 줄과 까닭을 적습니다.
  - V4 의 "지운 단언 줄 없음" 에서 지워지는 줄은 `i18n.test.ts`·`messages.test.ts` 의 import 줄 2~3개뿐입니다.
- 남은 위험:
  - `ENABLED_LOCALES=ko,en` 빌드에서 영어 정적 페이지가 만들어지는지는 돌려 봐야 압니다. 영어 문구가 이미 있다는 전제입니다. 실패하면 V3 가 드러내며 영어 문구는 이 task 범위 밖입니다.
  - V3 빌드 셋은 무인 환경 allowlist 에 막힐 수 있습니다. 못 돌면 PR 확인 기록에 미확인으로 넘깁니다.
  - 대시보드나 CI 쪽 설정에 `NEXT_PUBLIC_PREVIEW_LOCALES` 가 있는지는 저장소 밖이라 확인하지 못했습니다. 저장소 안 검색은 0건입니다.
  - `all` 지원 종료로 미리보기 배포를 쓰던 사람은 `ENABLED_LOCALES` 에 언어를 나열해야 합니다.
  - Next 가 `.env*` 를 `next.config` 보다 먼저 `process.env` 에 올린다는 동작에 기댑니다. 셸 값을 쓰는 V3 는 이를 확인해 주지 않으며 `.env.production` 에 값을 두는 경로는 쓰지 않습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 규칙 정본은 `context/TASK-0a.md` 2.1절 주석과 TC-054(66~124행)입니다. 쉼표로 나눠 trim 합니다. 빈 조각은 버리고 겹침은 하나로 합칩니다. 결과는 `SUPPORTED_LOCALES` 순서이고 비면 `['ko']` 입니다. 지원 밖 값이나 `ko` 없음은 `EnabledLocalesError` 입니다.
- A2: `publicPath(l, rest)` 는 `ko` 면 rest 그대로(`''` 면 `'/'`)이고 나머지는 `'/<l>' + rest` 입니다. `splitPublicPath(pathname, env?)` 는 `'/'` 와 `''` 에 `{ko,''}` 를 냅니다. 첫 칸이 `ko` 면 null 입니다. 첫 칸이 ko 아닌 지원 언어면 `enabledLocales(env)` 에 있을 때만 `{locale, rest: 나머지('' 또는 '/…')}` 이고 아니면 null 입니다. 그 밖의 첫 칸은 ko 경로 `{ko, pathname}` 입니다. `'/'` 로 시작하지 않는 입력은 null 입니다(입력 규칙 밖이라 추정).
- A3: 끝 `/` 정규화는 하지 않습니다. Next 가 끝 `/` 요청을 `/` 없는 주소로 308 보내므로 들어오지 않습니다. `'/en/'` 은 `{en, '/'}` 로 두고 단위 테스트로 고정합니다. `localePath` 의 `''` 입력은 현재 동작(`'/'` 로 정규화)을 지킵니다.
- A4: `enabledLocales(env?)` 는 `env` 가 있으면 `env[ENABLED_LOCALES_ENV]` 를 읽고 없으면 `process.env.ENABLED_LOCALES` 를 글자 그대로 읽어 `parseEnabledLocales` 에 넘깁니다. `enabledLocales({})` 는 `process.env` 로 새지 않고 `['ko']` 입니다(TC-054 96행).
- A5: 모듈 최상위에 켜진 언어를 캐시하지 않습니다. 인수 테스트가 `vi.stubEnv` 로 값을 바꿉니다. `generateStaticParams`·`isEnabledLocale`·`defaultLocaleRewrites` 는 호출 때마다 `enabledLocales()` 를 부릅니다.
- A6: `enabledLocalesBuildEnv()` 는 `{ [ENABLED_LOCALES_ENV]: enabledLocales().join(',') }` 를 냅니다. `ko,xx` 면 `next.config.ts` 로딩 때 `EnabledLocalesError` 가 나 빌드가 실패합니다(V3).
- A7: `LOCALE_SETTINGS` 에서 `enabled` 칸을 뺍니다. `lang`·`dir` 은 그대로입니다. 안내 주석도 새 방식에 맞게 고치며 그 주석에는 `ENABLED_LOCALES` 글자를 넣지 않습니다(V2 rg).
- A8: `isEnabledLocale` 시그니처와 술어 타입은 그대로입니다. 호출처 7곳(`i18n/server.ts:10`·`app/actions.ts:29,173`·`app/api/payment/return/.../route.ts:24`·`components/open-step/messages.ts:46`·`refund-policy-page.tsx:28`·테스트 지원 `premium-screens.tsx:44`)은 건드리지 않습니다.
- A9: 비-UI task 입니다. 컨테이너 대안 비교와 결함 근본 원인 표는 해당 없습니다.

## 2. 영향 파일

아래 경로는 모두 Read 또는 Grep 으로 실재를 확인했습니다. 새 테스트 파일은 `apps/web/lib/__tests__/` 에 같은 이름이 없음을 `ls` 로 확인했습니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/config.ts` | 수정 | 스텁 몸체 3개와 `enabledLocalesBuildEnv` 추가. `ENABLED_LOCALES` 상수·`PREVIEW`·`enabled` 칸 제거. `isEnabledLocale`·`defaultLocaleRewrites` 를 `enabledLocales()` 로 | read |
| `apps/web/i18n/public-path.ts` | 수정 | `publicPath`·`splitPublicPath` 몸체. 스텁 주석과 eslint-disable 줄 제거 | read |
| `apps/web/lib/__tests__/enabledLocales.test.ts` | 신규 | 켜진 언어 규칙·`publicPath`/`splitPublicPath`·`localePath` 동치·`enabledLocalesBuildEnv`·치환 글자 가드 | read |
| `apps/web/app/[locale]/layout.tsx` | 수정 | `generateStaticParams` 가 상수 대신 `enabledLocales()` 호출(5·15줄) | read |
| `apps/web/lib/__tests__/i18n.test.ts` | 수정 | import 를 `enabledLocales` 로 바꾸고 지역 상수 `ENABLED_LOCALES` 를 둠(단언 줄 불변) | read |
| `apps/web/components/open-step/__tests__/messages.test.ts` | 수정 | 위와 같음(3줄 import) | read |
| `apps/web/next.config.ts` | 수정 | `env: enabledLocalesBuildEnv()` 로 빌드 때 값을 박음 | read |
| `apps/web/.env.example` | 수정 | `ENABLED_LOCALES` 주석 줄과 설명 추가 | read |

**손대지 말 것**: `LOCALE_SETTINGS` 의 `lang`·`dir`. `DEFAULT_LOCALE`. `localePath` 몸체. `isEnabledLocale` 호출처 7곳. 기존 테스트의 단언 줄. `app/actions.ts` 의 결제 입구(TASK-6). 사이트맵·robots·llms.txt·rewrite 의 세 라우트 제외(TASK-7). 등록표(TASK-2). `.env.production`(값을 어디에도 넣지 않는다). `wrangler.jsonc`. 환경값이 없을 때 지금 동작(한국어만 열림·`/en` 404·접두어 없는 한국어 rewrite)은 회귀 대상입니다.

## 3. Commit 로드맵

순서는 B1 → B2 → B3 입니다. B1 은 `ENABLED_LOCALES` 상수를 남겨 두므로 기존 import 가 깨지지 않고 typecheck 가 통과합니다. B2 에서 상수를 걷고 사용처를 같은 commit 으로 바꿉니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 켜진 언어 읽기와 공개 경로 함수 몸체 | `apps/web/i18n/config.ts` `apps/web/i18n/public-path.ts` `apps/web/lib/__tests__/enabledLocales.test.ts` | 이 batch 는 경계값·null 빈값·판정 순서를 새로 씁니다(쉼표 조각·겹침·`ko` 없음·`ko` 접두어·꺼진 언어 접두어). 새 단위 테스트가 받습니다. 이어서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo`. 커밋 메시지 초안: `feat: 켜진 언어 읽기와 공개 경로 함수 몸체를 채움` |
| 2 | 켜진 언어 판정을 `enabledLocales()` 로 바꿈 | `apps/web/i18n/config.ts` `apps/web/app/[locale]/layout.tsx` `apps/web/lib/__tests__/i18n.test.ts` `apps/web/components/open-step/__tests__/messages.test.ts` `apps/web/lib/__tests__/enabledLocales.test.ts` | 판정 방식을 바꾸므로 `enabledLocales.test.ts` 에 `isEnabledLocale`·`defaultLocaleRewrites` 가 호출 때마다 값을 읽는 케이스(`vi.stubEnv`)를 더합니다. 래퍼 게이트. V2 rg 가 허용 줄만 냄. 커밋 메시지 초안: `refactor: 켜진 언어 상수를 걷고 호출 때마다 enabledLocales() 로 판정함` |
| 3 | 빌드 때 켜진 언어를 번들에 박음 | `apps/web/next.config.ts` `apps/web/.env.example` | 래퍼 게이트. 별도 확인 명령(4절 V3)의 빌드 셋. 커밋 메시지 초안: `feat: 켜진 언어 환경값을 빌드 때 번들에 박고 예시 파일에 적음` |

`enabledLocalesBuildEnv` 는 B1 에서 `config.ts` 에 함께 만듭니다. B3 은 그 함수를 `next.config.ts` 에 연결만 합니다. B2 는 파일이 5개이며 한 책임(상수 제거와 사용처 교체)이라 나누지 않습니다.

## 4. 검증 매핑

구현 쪽 게이트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 하나입니다. 래퍼 안에서 `corepack pnpm install --frozen-lockfile --prefer-offline` `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build` 가 돕니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~3 | integration | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `locale-paths.test.ts` 의 TC-seo-geo-aeo-054 한 건을 `-t` 로 골라 통과를 단언 | TC-seo-geo-aeo-054 가 CIC-0002 명령에서 통과한다. |
| V1 | 1~2 | unit | `apps/web/lib/__tests__/enabledLocales.test.ts`. 파싱 케이스(`undefined`·`''`·`' '`·`'ko'`·`'ko,en'`·`' en , ko ,en,'`·`'en'`·`'ko,xx'`). `publicPath` 아홉 언어 × `''`·`/type/x`·`/guides`. `splitPublicPath` 여덟 케이스와 `/en/`·`/english`. `localePath` 와 `publicPath` 동치 | TC-seo-geo-aeo-054 가 CIC-0002 명령에서 통과한다. |
| V2 | 2~3 | static | `rg -n "ENABLED_LOCALES\|\.enabled\b\|PREVIEW_LOCALES" apps/web --glob '!**/__tests__/**' --glob '!**/node_modules/**'` 의 결과 줄이 `ENABLED_LOCALES_ENV` 정의·`enabledLocales` 의 `process.env.ENABLED_LOCALES` 줄·그 상수를 쓰는 도우미 줄·`.env.example` 뿐임을 단언 | `rg -n "ENABLED_LOCALES|\.enabled\b|PREVIEW_LOCALES" apps/web --glob '!**/__tests__/**' --glob '!**/node_modules/**'` 의 결과가 `i18n/config.ts` 의 `ENABLED_LOCALES_ENV`·`enabledLocales` 몸체 줄과 `.env.example` 뿐이다(남긴 줄은 PR 본문에 까닭을 적는다). |
| V3 | 3 | static | 순서대로 (a) `ENABLED_LOCALES=ko,xx corepack pnpm build` 가 0 아님이고 출력에 `EnabledLocalesError`. (b) `ENABLED_LOCALES=ko,en corepack pnpm build` 가 0 이고 `node -e "const m=require('./apps/web/.next/prerender-manifest.json');console.log(Object.keys(m.routes).filter(k=>k==='/en'\|\|k.startsWith('/en/')).length)"` 가 1 이상. (c) 값 없는 `corepack pnpm build` 가 0 이고 같은 명령이 0. 빌드마다 바로 센다. 무인 allowlist 로 못 돌면 PR 확인 기록에 미확인 | `ENABLED_LOCALES=ko,xx corepack pnpm build` 가 `EnabledLocalesError` 로 0 아닌 종료 코드를 내고, `ENABLED_LOCALES=ko,en corepack pnpm build` 와 값 없는 `corepack pnpm build` 가 종료 코드 0 이다. 두 성공 빌드의 `apps/web/.next/prerender-manifest.json` 에서 `/en` 으로 시작하는 경로 수가 각각 1 이상과 0 이다. |
| V3 | 1~3 | unit | `enabledLocales.test.ts`. `enabledLocalesBuildEnv()` 가 `stubEnv('ENABLED_LOCALES','ko,en')` 에서 `{ENABLED_LOCALES:'ko,en'}` 이고 값이 없을 때 `'ko'` 이며 `'ko,xx'` 에서 `EnabledLocalesError`. `config.ts` 원문에 `process.env.ENABLED_LOCALES` 글자가 있는지 확인하는 치환 가드 | 두 성공 빌드의 `apps/web/.next/prerender-manifest.json` 에서 `/en` 으로 시작하는 경로 수가 각각 1 이상과 0 이다. |
| V4 | 1~3 | static | 래퍼 안의 CIC-0001 다섯 명령이 종료 코드 0. `git diff origin/epic/seo-geo-aeo...HEAD -- '**/__tests__/**'` 에서 `^-[^-]` 줄이 import 줄뿐이고 `expect`·`it(`·`describe(` 줄이 없음 | CIC-0001 다섯 명령이 종료 코드 0 이고 켜진 언어 판정 기존 시험이 기대값을 바꾸지 않고 통과한다(`git diff origin/epic/seo-geo-aeo...HEAD -- '**/__tests__/**'` 에 지운 단언 줄이 없다). |

## 5. 리스크·트레이드오프

- 리스크 1(Workers 치환): `env[KEY]` 나 구조 분해로 읽으면 빌드 때 치환이 안 되어 운영에서 항상 한국어만 열립니다. 대응은 단위 테스트가 `process.env.ENABLED_LOCALES` 글자를 원문에서 확인하는 것입니다. 실제 번들 확인은 V3 (b)의 `/en` 경로 수와 배포 B 단계(ADR-0011)의 눈 확인이 맡습니다.
- 리스크 2(fan-in): 공용 심볼 수정이 있습니다. `isEnabledLocale` 호출처가 7곳이며 시그니처를 유지하고 몸체만 바꿔 호환됩니다. `ENABLED_LOCALES` 상수 사용처 5곳(config 2·layout 1·테스트 2)은 이 task 가 모두 바꿉니다. `localePath` 는 30곳 넘게 쓰이지만 몸체가 불변이라 영향이 없습니다. graphify skip 사유는 worktree 라 graphify MCP 를 쓰지 않은 것입니다. 호출처 목록은 Grep 결과와 메인이 확인한 사실이며 대조군으로 `localePath` 가 30곳 넘게 잡혀 검색이 호출처를 놓치지 않음을 보았습니다.
- 리스크 3(호출 때마다 파싱): 요청마다 문자열 하나를 파싱합니다. 비용이 작아 캐시하지 않습니다. 캐시하면 `vi.stubEnv` 를 쓰는 인수 테스트가 깨집니다.
- 리스크 4(`next.config` 로딩 시점 오류): 잘못된 값이면 `next dev` 도 시작하지 못합니다. 의도한 동작(V3)이며 `.env.example` 설명에 적습니다.
- 리스크 5(순환 import): `config.ts` 는 `public-path.ts` 를 import 하지 않습니다. 방향은 `public-path.ts` → `config.ts` 하나입니다.
- 리스크 6(`all` 지원 종료): 판정 요약 남은 위험과 같습니다. 대응은 `.env.example` 설명과 PR 본문에 대체 방법을 적는 것입니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 unit 충족 · apps/web/lib/__tests__/enabledLocales.test.ts (래퍼 게이트 green). V1 integration(TC-054)은 isEnabledLocale 가 batch 2 몫이라 부분 통과(parse·enabledLocales·publicPath 단언은 통과하고 `isEnabledLocale en` 에서 멈춤), batch 2 뒤 재확인. V3 unit 충족(buildEnv·치환 글자 가드) | skip: 이 batch 는 스텁 몸체만 채움(시그니처 불변). 새 export `enabledLocalesBuildEnv` 는 caller 0 | 안 돌림: 몸체를 새로 채운 신규 코드라 되돌릴 이전 구현이 없음 | 테스트: apps/web/lib/__tests__/enabledLocales.test.ts ← V1·V3 — 케이스 16개 / 경계값 1·단위 변환 0·판정 순서 4·null 빈값 4·화면 동작 0 (나머지 7개는 입력 출처 2·buildEnv 오류와 값 2·localePath 동치 1·치환 글자 가드 1·ko 빠짐 1로 V3·V1 직접 대응)<br>테스트 이름: 제목 16개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration TC-seo-geo-aeo-054 통과(`vitest run integration_test/acceptance/seo-geo-aeo/locale-paths.test.ts -t TC-seo-geo-aeo-054` 1건 통과) · unit enabledLocales.test.ts. V2 부분 충족 · static Grep 결과가 config.ts 의 `ENABLED_LOCALES_ENV` 정의와 사용 줄·`process.env.ENABLED_LOCALES` 줄·주석 줄뿐(`.env.example` 은 batch 3). V4 충족 · 래퍼 GATE_VERIFY_RESULT=green(install·test·typecheck·lint·build) · 기존 테스트 변경은 import 줄과 지역 상수 줄뿐, 단언 줄 불변 | `ENABLED_LOCALES` 상수 삭제와 `isEnabledLocale` 몸체 변경: graphify 호출함. `isEnabledLocale` 노드는 config 파일 소속만 보이고 호출 엣지 0건이라 판정 불가(대조군 없이 0 을 근거로 쓰지 않음). 호출처는 Grep 전수로 확인: `isEnabledLocale` 7곳은 시그니처 불변, `ENABLED_LOCALES` 사용처 5곳(layout·테스트 2·config 2)은 이 batch 에서 모두 교체 | 안 돌림: 판정 몸체를 상수 읽기에서 호출 읽기로 바꿨고 새 케이스(환경값 바꾸기)는 상수 방식에서 구조적으로 불가능해 적용 전 코드에서 컴파일 전부터 실패함 | 테스트: apps/web/lib/__tests__/enabledLocales.test.ts ← V1 — 이 batch 가 더한 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(환경값 없음)·화면 동작 0 (나머지 3개는 환경값 변경 추종 1·env 인자 우선 1·rewrite 에서 켜진 언어 제외 1)<br>고친 기존 테스트: apps/web/lib/__tests__/i18n.test.ts · apps/web/components/open-step/__tests__/messages.test.ts ← V4 — 옛 상수 import 를 `enabledLocales` 로 바꾸고 지역 상수 `ENABLED_LOCALES` 를 둠. 단언 줄 불변, 새 케이스 0개<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · static Grep 결과가 `i18n/config.ts` 의 `ENABLED_LOCALES_ENV` 정의와 사용 줄·`process.env.ENABLED_LOCALES` 줄과 `.env.example` 설명 줄뿐. V3 부분 충족 · unit enabledLocales.test.ts(buildEnv 와 치환 글자 가드) 통과 · 값 없는 빌드(래퍼 build 게이트)의 prerender-manifest.json 에서 `/en` 경로 0건. `ENABLED_LOCALES=ko,xx` 와 `ko,en` 빌드는 무인 환경 allowlist 가 Bash 를 거부해 미확인(PR 확인 기록으로 넘김). V4 충족 · 래퍼 GATE_VERIFY_RESULT=green | skip: 공용 심볼 변경 없음(config 의 `enabledLocalesBuildEnv` 를 next.config.ts 가 처음 부름) | 안 돌림: 설정 연결 한 줄이라 판별할 테스트 없음 | 테스트: 미작성 — next.config.ts 연결과 .env.example 설명뿐이고 판정이 없다(buildEnv 판정은 batch 1 테스트가 받음)<br>테스트 이름: 해당 없음, 새 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 운영에서 영어를 켜는 때는 ADR-0011 배포 B 입니다. 이 task 는 켤 수 있게만 하고 환경값을 어디에도 넣지 않습니다(`.env.production`·`wrangler.jsonc` 포함).
- 구현 꼴 참고(이름은 정본 시그니처를 따른다):
  - `parseEnabledLocales(raw)`: `raw` 가 없거나 trim 후 비면 `['ko']`. 쉼표로 나눠 trim 하고 빈 조각을 버린다. 지원 밖 조각이 있으면 그 값을 메시지에 담아 `EnabledLocalesError`. `ko` 가 없어도 `EnabledLocalesError`. 결과는 `SUPPORTED_LOCALES.filter(l => 집합.has(l))` 로 순서를 맞추고 겹침을 없앤다. 클래스는 `this.name = 'EnabledLocalesError'` 를 둔다(TC-054 가 `constructor.name` 을 본다).
  - `enabledLocales(env?)`: `parseEnabledLocales(env ? env[ENABLED_LOCALES_ENV] : process.env.ENABLED_LOCALES)`.
  - `isEnabledLocale(raw, env)`: `(enabledLocales(env) as readonly string[]).includes(raw)`.
  - `defaultLocaleRewrites`: `keep` 에 `...enabledLocales()` 를 넣는다. `ko` 는 항상 포함된다.
- 새 테스트가 환경값을 바꿀 때는 `vi.stubEnv` 와 `vi.unstubAllEnvs` 로 되돌립니다. `i18n.test.ts` 는 지역 상수와 `defaultLocaleRewrites()` 가 같은 환경값을 읽으므로 개발자 셸에 `ENABLED_LOCALES` 가 있어도 스스로 일관됩니다.
- `AGENTS.md`·`docs/architecture.md` 의 배포 절에 `ENABLED_LOCALES` 한 줄을 더하는 일은 이 task 범위 밖이며 `/document-release` 가 맡습니다.
