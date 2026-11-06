<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-13
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-13.md
  - .planning/epics/global-launch/context/TASK-13.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-13 켜진 언어를 ENABLED_LOCALES 하나로 두고 영어판 스위치와 판매 스위치를 그 위에 얹으며 틀린 조합은 빌드가 던지고 첫 진입은 en 일 때만 이동한다

## 판정 요약

base 는 `origin/epic/global-launch` `1c039500` 이다. 코드는 worktree 안 `apps/web` 과 시험 폴더만 읽었다.

- 만드는 것: `enabledLocales` 가 `GLOBAL_LAUNCH` 로 en 을 더하지 않게 걷는다. `isLocaleEnabled`·`isGlobalLaunchEnabled`·`isGlobalSalesOpen`·`assertGlobalLaunchConfig` 가 `env` 인자를 읽게 채운다(ADR-0014 2절). `[locale]` 레이아웃의 `generateStaticParams` 가 `assertGlobalLaunchConfig()` 를 불러 틀린 조합이면 빌드가 멈춘다. 첫 진입 이동(`entry-locale.ts`·`entry-gate.ts`)은 `ENABLED_LOCALES` 에 en 이 있을 때만 난다. `localePath` 에 남은 "스위치를 켜면 ko 에 `/ko` 를 붙임" 갈래도 걷는다(base `config.ts:94` 에 남아 있다). 이 값에 기대던 단위 시험은 새 뜻으로 고친다.
- 지금 판정할 것:
  - (a) `entryRedirectLocation` 에 선택 인자 `env?: SwitchEnv` 를 4번째로 더한다. ADR-0014 6절 시그니처(3인자)의 확장이다. Worker 는 `process.env.ENABLED_LOCALES` 를 못 읽는다. `wrangler.jsonc` 의 compatibility_date 가 2025-03-01 이고 `nodejs_compat_populate_process_env` 플래그가 없어 vars 가 `process.env` 로 안 들어간다. 3인자 호출(인수 시험 TC-035)은 그대로 `process.env` 를 읽는다.
  - (b) `wrangler.jsonc` 에는 `vars` 값을 박지 않는다. 세 키(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES`)를 대시보드나 배포 때 넣는다는 주석만 더한다. 값을 박으면 `keep_vars` 로 지켜 둔 대시보드 값을 덮는다. 개발 서버(`env.dev`)와 프리뷰까지 영어가 켜진다. task 2절의 "wrangler.jsonc vars" 를 주석으로 읽었다.
  - (c) `enabledLocalesBuildEnv` 는 `GLOBAL_LAUNCH`·`GLOBAL_SALES` 의 원값이 `on` 이면 싣는다(판정 함수로 거르지 않는다). 틀린 조합은 빌드 안 `generateStaticParams` 가 던져 번들이 나가기 전에 멈춘다.
  - (d) `ENABLED_LOCALES` 문자열 자체가 틀린 값(예: `xx`)이면 `EnabledLocalesError` 는 요청 처리 중에도 그대로 던진다(ADR-0021 동작 유지). "꺼짐으로 읽는다"는 조합 판정(en 없음, 스위치 없음)에만 적용한다.
  - (e) 시험 진입점 `localePageElement`·`applySaleInput` 은 `ENABLED_LOCALES=ko,en` 을 `salesOpen` 과 상관없이 늘 둔다. `GLOBAL_LAUNCH` 는 기존 조건(`salesOpen !== false`)을 유지한다. `salesOpen: false` 의 en 이 어떻게 그려지는가는 TASK-14 몫이다.
- 남은 위험: 운영 Worker 환경값과 빌드 셸에 `ENABLED_LOCALES=ko,en` 이 없으면 이 task 배포 뒤 en 화면과 en 이동이 함께 꺼진다(아래 미결 사안). 인수 시험 경로는 typecheck·lint 밖이라 그 지원 코드의 타입 오류는 게이트가 못 잡는다(이 task 는 지원 코드를 고치지 않는다). 검증 매핑 배정 검사(`verify_gate_mapping.py`)는 task 파일에서 V 항목을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)로 끝났다. 통과로 세지 않고 4절을 task V1~V4 와 손으로 대조했다(V 4개 모두 배정, 게이트 칸은 integration·integration·unit·static).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 운영 빌드 셸과 운영 Worker 환경값에 `ENABLED_LOCALES=ko,en` 추가(지금은 `GLOBAL_LAUNCH=on` 만 있는 것으로 가정) | 사람(운영 값은 사람 몫, task 3절) | 이 task 코드 배포 전에 두 곳에 넣는다. TASK-15 체크리스트가 코드 배포 전 확인 항목으로 적는다 |

## 1. 가정·전제

- A1: 운영은 이미 `ENABLED_LOCALES=ko,en` 이다(ADR-0022, ADR-0015 2절 2). Worker 쪽 값은 코드 저장소에 없어(`wrangler.jsonc` 에 `vars` 없음) 확인하지 못했다. 미결 사안 표에 올렸다.
- A2: `isGlobalLaunchEnabled(env)` 는 `env` 를 넘기면 그 객체만 읽는다(`env.GLOBAL_LAUNCH`, `enabledLocales(env)`). 안 넘기면 `process.env.GLOBAL_LAUNCH`·`process.env.ENABLED_LOCALES` 를 글자 그대로 읽는다. 글자 그대로 적어야 Next `env` 설정이 빌드 때 값을 치환한다(`config.ts:181` 주석). `process.env.GLOBAL_SALES` 도 같다.
- A3: `isLocaleEnabled(locale, env?)` 는 `locale` 이 `ko` 나 `en` 이고 `isEnabledLocale(locale, env)` 가 참일 때 참이다. `enabledLocales` 는 늘 `ko` 를 낸다.
- A4: `assertGlobalLaunchConfig(env)` 의 검사 순서는 둘이다. (1) `GLOBAL_LAUNCH=on` 인데 켜진 언어에 en 이 없으면 던진다. (2) `GLOBAL_SALES=on` 인데 `isGlobalLaunchEnabled(env)` 가 거짓이면 던진다. 메시지에 환경 변수 이름을 넣는다.
- A5: `EntryGateEnv` 는 interface 라 `SwitchEnv`(인덱스 시그니처 타입)에 바로 안 들어간다. `entry-gate.ts` 가 `ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES` 세 칸을 뽑아 새 객체로 넘긴다.
- A6: 컨테이너(라우트·모달·시트) 판단은 해당 없다. 새 화면을 띄우지 않는다.
- A7: 이 task 는 `OVERSEAS_SALES`(`server/global-launch/sale-offer.ts:39`)·`paidCheckoutRejection`·`access-country-source.ts` 의 `salesOpen` 을 바꾸지 않는다(TASK-14). `access-country-source.ts` 가 부르는 `isGlobalLaunchEnabled()` 는 새 뜻(en 이 켜져야 참)을 자동으로 받는다.
- A8: 인수 시험 경로(`integration_test/acceptance/`, `test/acceptance/`)는 QA 소유라 고치지 않는다. `support/switch.ts` 의 `englishOnConfig` 는 `isGlobalLaunchEnabled`·`enabledLocales`·`isLocaleEnabled`·`isEnabledLocale` 를 env 인자 없이 부르면 `{ ENABLED_LOCALES: 'ko,en', GLOBAL_LAUNCH: 'on' }` 를 얹어 부른다. 그래서 새 판정 위에서도 이 모듈 대체를 쓰는 인수 시험이 영어 켬으로 돈다. 에픽 `epic-20261102` 인수 시험의 `stubEnglishEnv` 도 같은 짝을 stub 한다(`stubGlobalLaunchEnv` 의 별칭).

## 2. 영향 파일

실재를 Read 나 Grep 으로 확인한 경로만 적었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/config.ts` | 수정 | `enabledLocales` 의 `GLOBAL_LAUNCH` en 추가 제거(183-188). `isGlobalLaunchEnabled`·`isGlobalSalesOpen`·`assertGlobalLaunchConfig`·`isLocaleEnabled` 채움(51-86). `localePath` 의 ko `/ko` 갈래 제거(94). `enabledLocalesBuildEnv` 가 `GLOBAL_LAUNCH`·`GLOBAL_SALES` 싣기(191-195) | read, qmd |
| `apps/web/app/[locale]/layout.tsx` | 수정 | `generateStaticParams`(19-21)가 `assertGlobalLaunchConfig()` 를 먼저 부른다 | read |
| `apps/web/i18n/entry-locale.ts` | 수정 | `entryRedirectLocation` 의 켜진 로케일 목록을 `enabledLocales({ GLOBAL_LAUNCH: "on" })`(53)에서 `enabledLocales(env)` 로 바꾸고 선택 인자 `env` 추가 | read |
| `apps/web/lib/geo/entry-gate.ts` | 수정 | `EntryGateEnv` 에 `ENABLED_LOCALES`·`GLOBAL_SALES` 칸 추가(17-19). 이동 판정을 `env.GLOBAL_LAUNCH === "on"`(42)에서 `isGlobalLaunchEnabled(switchEnv)` 로 바꾸고 `entryRedirectLocation` 에 같은 env 를 넘김 | read |
| `apps/web/wrangler.jsonc` | 수정 | 세 값을 대시보드나 배포 때 넣는다는 주석(값은 박지 않음) | read |
| `apps/web/.env.example` | 수정 | `GLOBAL_LAUNCH` 설명(14-22)이 "en 로케일을 켠다·`/ko` 경로로 보낸다"로 낡았다. `ENABLED_LOCALES` 가 en 을 켜고 `GLOBAL_LAUNCH` 는 이동만 켠다고 고치고 `GLOBAL_SALES` 항목을 더한다 | read |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 수정 | `localePageElement`(72)·`birthForm`(152)이 `ENABLED_LOCALES=ko,en` 을 함께 stub. `entryResponseForTest`(182)의 env 를 `{ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" }`(끔이면 `{ ENABLED_LOCALES: "ko,en" }`)로 | read, qmd |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | `applySaleInput`(60)이 `ENABLED_LOCALES=ko,en` 을 늘 stub | read, qmd |
| `apps/web/lib/__tests__/enabledLocales.test.ts` | 수정 | "해외 판매 스위치와 켜진 언어" describe(57-89)가 옛 뜻(GLOBAL_LAUNCH 가 en 을 더함)이라 새 뜻으로 다시 쓴다. 새 판정 시험 추가 | read, qmd |
| `apps/web/lib/__tests__/i18n.test.ts` | 수정 | 39-44(스위치를 켜면 `/ko` 접두어)와 58-66(`GLOBAL_LAUNCH` 만으로 `/en` 이 rewrite 에서 빠짐)이 깨진다 | read |
| `apps/web/lib/__tests__/entryLocale.test.ts` | 수정 | 켜진 로케일 목록을 `env` 로 받는 새 갈래 시험 추가 | read |
| `apps/web/lib/__tests__/entryGate.test.ts` | 수정 | `ON` 에 `ENABLED_LOCALES` 추가. en 없음과 `ENABLED_LOCALES` 만 있음 시험 추가 | read |
| `apps/web/lib/__tests__/entryGateRelay.test.ts` | 수정 | `ENV`(20)와 112 의 `env` 에 `ENABLED_LOCALES` 추가 | read |
| `apps/web/lib/__tests__/legalPageGlobalEn.test.ts` | 수정 | `beforeEach` 가 `GLOBAL_LAUNCH` 만 stub(20)해 en 약관이 404 가 된다. `ENABLED_LOCALES` 추가 | read |
| `apps/web/lib/__tests__/birth-submit.test.ts` | 수정 | `beforeEach`(24)가 `GLOBAL_LAUNCH` 만 stub. en 폼이 ko 로 읽힌다. `ENABLED_LOCALES` 추가 | read |
| `apps/web/lib/__tests__/birth-submit-start.test.ts` | 수정 | `beforeEach`(20)가 같은 모양 | read |
| `apps/web/server/open-step/__tests__/open-report.test.ts` | 수정 | 220-231 의 표가 `GLOBAL_LAUNCH` on/off 와 `ENABLED_LOCALES=ko` 로 en 을 켜고 끈다. `ENABLED_LOCALES` 로만 켜고 끄게 바꾼다 | read |
| `apps/web/app/__tests__/locale-layout-static-params.test.ts` | 신규 | V3. `[locale]` 레이아웃 `generateStaticParams` 시험. `app/[locale]/` 아래가 아니라 기존 `app/__tests__/` 에 둔다 | read |

**손대지 말 것**:
- `apps/web/next.config.ts`: `enabledLocalesBuildEnv()`(13)를 이미 부른다. `config.ts` 가 바뀌면 따라온다. 수정 없음.
- `apps/web/worker.ts`: `decideEntryWithRelay(request, cf.country, env)` 로 `env` 전체를 넘긴다(28). `EntryGateEnv` 만 넓히면 수정 없이 컴파일된다.
- `integration_test/acceptance/**`·`test/acceptance/**`(QA 소유)와 `support/switch.ts`.
- `server/global-launch/sale-offer.ts`·`app/actions.ts`·`access-country-source.ts`(TASK-14), `scripts/lib/launch-checklist.ts`(TASK-15).
- CI workflow 와 job 환경(세 값을 넣지 않는다, ADR-0015 7절).
- 회귀 대상: en 라우트·사이트맵·hreflang·`llms.txt`·가이드 리다이렉트(`enabledLocales` 호출 11개 파일), 첫 진입 en 이동과 머리, 한국어 공개 주소 200, 막는 나라 응답, 접속 나라 서명 relay.

## 3. Commit 로드맵

게이트와 단위 시험은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 로만 돌린다. batch 시험만 볼 때는 `--only <시험 파일>` 을 붙인다.

순서의 이유: batch 1·2 는 시험이 `ENABLED_LOCALES` 를 함께 두게만 고친다. 옛 뜻과 새 뜻 양쪽에서 통과하므로 판정 코드(batch 3~5) 앞에 둔다. 그래서 batch 3 이후 커밋에서 이 시험들이 빨개지지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 진입점과 영어 약관 시험이 `ENABLED_LOCALES` 로 영어를 켠다 | `components/global-launch/__tests__/locale-screens.tsx`, `components/global-launch/__tests__/sale-screens.tsx`, `lib/__tests__/legalPageGlobalEn.test.ts` | `--only apps/web/lib/__tests__/legalPageGlobalEn.test.ts`, `--only apps/web/components/global-launch/__tests__/en-paywall-pages.test.tsx`. 이어 인수 시험 `corepack pnpm test integration_test/acceptance/global-launch` 가 base 와 같은 결과(진입점 변경이 옛 뜻에서 무해한지) |
| 2 | 제출·열어보기 시험이 `ENABLED_LOCALES` 로 영어를 켜고 끈다 | `lib/__tests__/birth-submit.test.ts`, `lib/__tests__/birth-submit-start.test.ts`, `server/open-step/__tests__/open-report.test.ts` | 세 파일 각각 `--only`. 판정 순서 결함 종류에 해당해 open-report 표의 en 켬·끔 케이스를 `ENABLED_LOCALES` 기준으로 고친다(같은 batch 포함 파일) |
| 3 | 켜진 언어와 스위치 판정 | `i18n/config.ts`, `i18n/entry-locale.ts`, `lib/__tests__/enabledLocales.test.ts`, `lib/__tests__/i18n.test.ts`, `lib/__tests__/entryLocale.test.ts` | `--only` 세 시험 파일. 새 시험 이름은 아래. 인수 `switch-config.test.ts`(TC-053 네 케이스)가 통과 |
| 4 | 빌드 검사를 `generateStaticParams` 에 연결 | `app/[locale]/layout.tsx`, `app/__tests__/locale-layout-static-params.test.ts` | `--only apps/web/app/__tests__/locale-layout-static-params.test.ts`. 새 시험 이름은 아래 |
| 5 | Worker 진입 판정과 설정 설명 | `lib/geo/entry-gate.ts`, `lib/__tests__/entryGate.test.ts`, `lib/__tests__/entryGateRelay.test.ts`, `wrangler.jsonc`, `.env.example` | `--only` 두 시험 파일. 새 시험 이름은 아래. 이어 인수 `entry-routing.test.ts` 통과 |
| 6 | 전체 게이트와 잔여 수정 | 게이트와 인수가 내는 실패 시험 중 위 목록에 없는 단위 시험(예상 없음. 있으면 시험 쪽 stub 만 고친다) | 4절 V4 명령 순서 전부. 인수 시험 `corepack pnpm test integration_test/acceptance/global-launch` 와 CIC-0002 명령. 결과 표를 PR 본문에 적는다 |

새로 쓰는 시험 이름(결함 종류는 판정 순서·경계값·null 빈값이고 모두 같은 batch 포함 파일 안에 있다):

- Batch 3 `enabledLocales.test.ts`:
  - "GLOBAL_LAUNCH 를 켜도 ENABLED_LOCALES 에 없는 en 은 켜진 언어에 들지 않는다"
  - "ENABLED_LOCALES 에 en 이 있으면 GLOBAL_LAUNCH 없이도 en 이 켜진 언어다"
  - "영어판 스위치는 GLOBAL_LAUNCH 가 on 이고 켜진 언어에 en 이 있을 때만 참이다"
  - "판매 스위치는 영어판 스위치가 참이고 GLOBAL_SALES 가 on 일 때만 참이다"
  - "틀린 조합은 assertGlobalLaunchConfig 가 GlobalLaunchConfigError 로 던지고 맞는 조합 셋은 던지지 않는다"
  - "isLocaleEnabled 는 env 를 넘기면 그 객체를 안 넘기면 process.env 를 호출할 때마다 읽는다"
  - "빌드 환경값은 켜진 GLOBAL_LAUNCH 와 GLOBAL_SALES 를 싣고 꺼진 것은 싣지 않는다"
  - "config.ts 가 process.env.GLOBAL_SALES 를 글자 그대로 읽는다"(옛 `process.env.GLOBAL_LAUNCH` 소스 단언 옆)
  - 고치는 옛 시험: 57-89 의 옛 뜻 케이스(예: "스위치가 켜지고 ENABLED_LOCALES 가 비면 ko 와 en 이 켜진다")는 새 뜻 케이스로 바꾸고 이름도 맞춘다.
- Batch 3 `i18n.test.ts`: "해외 판매 스위치를 켜도 한국어 주소에는 접두어를 붙이지 않는다"(옛 "…/ko 접두어가 붙는다"를 대체). "GLOBAL_LAUNCH 만 켜면 /en 주소는 한국어 경로로 돌려지고 ENABLED_LOCALES 에 en 이 있으면 돌려지지 않는다".
- Batch 3 `entryLocale.test.ts`: "켜진 로케일은 env 로 받아 en 과 ja 접두어 주소는 이동하지 않는다". "ko 로 고른 접속은 켜진 언어와 상관없이 null 이다".
- Batch 4 `locale-layout-static-params.test.ts`: `vi.mock("server-only")` 와 `vi.mock("next/headers")` 를 두고 `../[locale]/layout` 의 `generateStaticParams` 를 부른다. 환경 값은 `vi.stubEnv`, `afterEach` 에서 `vi.unstubAllEnvs()` 로 되돌린다.
  - "환경 값이 없으면 ko 하나만 돌려준다"(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES` 를 `""` 로 stub)
  - "en 이 꺼진 채 GLOBAL_LAUNCH 를 켜면 GlobalLaunchConfigError 로 던진다"
  - "GLOBAL_LAUNCH 없이 GLOBAL_SALES 만 켜면 GlobalLaunchConfigError 로 던진다"
  - "ENABLED_LOCALES=ko,en 에 두 스위치를 켜면 ko 와 en 을 돌려준다"
- Batch 5 `entryGate.test.ts`: "ENABLED_LOCALES 에 en 이 없으면 GLOBAL_LAUNCH 가 on 이어도 이동 없이 넘긴다". "GLOBAL_LAUNCH 없이 ENABLED_LOCALES 만 있으면 이동 없이 넘긴다". "ENABLED_LOCALES=ko,en,ja 에서 /ja 접두어 주소는 이동 없이 넘긴다". `entryGateRelay.test.ts` 는 기존 케이스의 env 만 고친다.

각 batch 의 구현 요지(워커용):

- Batch 1: `localePageElement` 와 `birthForm` 에서 `vi.stubEnv("ENABLED_LOCALES", "ko,en")` 을 `salesOpen` 과 무관하게 둔다. `GLOBAL_LAUNCH` stub 은 `localePageElement`·`applySaleInput` 에서 기존 조건을 그대로 둔다. `entryResponseForTest` 의 env 는 `(input.globalLaunch ?? true) ? { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" } : { ENABLED_LOCALES: "ko,en" }` 로 둔다. 변수로 받아 `decideEntry` 에 넘기므로 `EntryGateEnv` 에 칸이 없어도 컴파일된다. 파일 머리 설명의 "스위치" 문장은 뜻에 맞게 고친다.
- Batch 3 `config.ts`:
  - `enabledLocales(env)` 는 `parseEnabledLocales(env ? env[ENABLED_LOCALES_ENV] : process.env.ENABLED_LOCALES)` 만 돌려준다. `GLOBAL_LAUNCH` 줄을 지우고 위 주석도 고친다.
  - `isGlobalLaunchEnabled(env)` 는 `(env ? env.GLOBAL_LAUNCH : process.env.GLOBAL_LAUNCH) === "on"` 이고 `enabledLocales(env)` 에 en 이 있을 때 참이다.
  - `isGlobalSalesOpen(env)` 는 `(env ? env.GLOBAL_SALES : process.env.GLOBAL_SALES) === "on" && isGlobalLaunchEnabled(env)` 이다.
  - `isLocaleEnabled` 는 A3. `localePath` 는 `locale === DEFAULT_LOCALE` 이면 접두어 없이 돌려준다.
  - `enabledLocalesBuildEnv` 는 `process.env.GLOBAL_LAUNCH === "on"` 과 `process.env.GLOBAL_SALES === "on"` 일 때 각 키를 `"on"` 으로 싣는다. 파일 머리의 "스텁이고 TASK-13 이 채운다" 주석은 걷는다.
- Batch 3 `entry-locale.ts`: `entryRedirectLocation(url, acceptLanguage, globalLaunch, env?: SwitchEnv)`. 53행을 `(enabledLocales(env) as readonly string[]).includes(first)` 로 바꾼다. `pickEntryLocale`·`ENTRY_REDIRECT_HEADERS`·ko 이동 없음(59행)은 그대로다.
- Batch 4: `generateStaticParams` 는 `assertGlobalLaunchConfig();` 를 먼저 부르고 `enabledLocales().map(...)` 를 돌려준다.
- Batch 5 `entry-gate.ts`: `EntryGateEnv` 에 `ENABLED_LOCALES?: string; GLOBAL_SALES?: string` 추가. `{ ENABLED_LOCALES: env.ENABLED_LOCALES, GLOBAL_LAUNCH: env.GLOBAL_LAUNCH, GLOBAL_SALES: env.GLOBAL_SALES }` 객체를 만들어 `isGlobalLaunchEnabled(switchEnv) && isDocumentRequest(request)` 일 때 `entryRedirectLocation(url, accept, true, switchEnv)` 를 부른다. 막는 나라 판정(38)과 나라 머리(41)는 그대로 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 6 | integration | `corepack pnpm test integration_test/acceptance/global-launch` 에서 `switch-config.test.ts` 네 케이스(`isLocaleEnabled` false·true·true / `isGlobalLaunchEnabled` true·false·false / `isGlobalSalesOpen` true·false·false·false / `assertGlobalLaunchConfig` 다섯 조합)가 모두 통과 | `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-global-launch-053 의 테스트가 모두 통과한다(`isLocaleEnabled`·`isGlobalLaunchEnabled`·`isGlobalSalesOpen` 표와 `assertGlobalLaunchConfig` 다섯 조합). |
| V2 | 1, 5, 6 | integration | 같은 실행의 `entry-routing.test.ts`(TC-026·035·036·041)와 영어 화면 TC(002·003·006·016·027·028)와 TC-001 이 통과한다. TC 번호별 통과 표를 PR 본문에 적는다 | 같은 실행에서 TC-global-launch-001·026·035·036·041 과 영어 화면 TC(002·003·006·016·027·028)가 모두 통과한다. 결과 표를 PR 본문에 적는다. |
| V3 | 4 | unit | `locale-layout-static-params.test.ts` 가 `vi.stubEnv` 로 (en 꺼짐에 `GLOBAL_LAUNCH` 켬)과 (`GLOBAL_LAUNCH` 없이 `GLOBAL_SALES` 켬)을 줘 `GlobalLaunchConfigError` 를 단언하고 환경 값 없음에서 `[{ locale: 'ko' }]` 를 단언한다. `corepack pnpm test --exclude '**/acceptance/**'` 에서 돈다 | `apps/web/**/__tests__/` 에 `[locale]` 레이아웃의 `generateStaticParams` 를 부르는 단위 시험이 있고 통과한다. 그 시험은 `vi.stubEnv` 로 틀린 조합(en 이 꺼진 채 `GLOBAL_LAUNCH` 켬, `GLOBAL_LAUNCH` 없이 `GLOBAL_SALES` 켬)을 줬을 때 `GlobalLaunchConfigError` 가 나고 환경 값이 없을 때 `[{ locale: 'ko' }]` 인지 본다. 이 시험은 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돈다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 6 | static | CIC-0001 다섯 명령을 `gate_verify.sh` 래퍼로 순서대로 돌린다(설치, 단위 시험, typecheck, lint, build). CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 를 base 와 견준다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 base 에 통과하던 테스트가 하나도 실패하지 않는다. <!-- style-exempt: V 원문 인용 --> |

실행 규칙:
- 게이트와 단위 시험은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 래퍼로만 돌린다. batch 시험만 볼 때는 `--only <시험 파일>` 을 붙인다. `~` 를 절대 경로로 풀지 않는다.
- 인수 시험은 `corepack pnpm test integration_test/acceptance/global-launch` 로 따로 본다. 게이트 green 은 인수 시험 통과를 뜻하지 않는다(AGENTS.md 검증 절).
- base 에서 이미 빨간 인수 시험은 `TC-epic-20261102-040`(GA4 처리방침 골든, TASK-0e 기록)이다. V4 의 "base 에 통과하던 테스트" 에 들지 않는다. 변경 전후 CIC-0002 결과를 testcase 이름으로 견준다.

## 5. 리스크·트레이드오프

- 리스크 1(배포 순서): 코드 배포 전에 Worker 환경값과 빌드 셸에 `ENABLED_LOCALES=ko,en` 이 없으면 en 화면과 en 이동이 꺼진다. 한국어 공개 주소는 영향이 없다. 대응은 미결 사안 표, TASK-15 체크리스트, 배포 뒤 연기 테스트다.
- 리스크 2(두 곳의 값): 빌드 셸 값(번들에 박힘)과 Worker vars 가 다르면 화면은 열리는데 이동이 안 나거나 반대가 된다. `GLOBAL_SALES` 는 정적 페이지가 읽어 빌드 값이다. 대응은 `.env.example` 에 "두 곳에 같은 값" 을 세 키 모두 적는 것이다. 점검은 TASK-15 가 한다.
- 리스크 3(fan-in): 바뀌는 공용 심볼은 `isGlobalLaunchEnabled`(비시험 호출 `access-country-source.ts`·`app/actions.ts`·`app/[locale]/birth/page.tsx`와 `config.ts` 안 2곳), `isLocaleEnabled`(`open-report.ts`·`app/actions.ts`), `enabledLocales`(11개 파일 15곳), `localePath`(21개 파일 39곳)다. 시그니처는 `env?` 를 받는 것 말고 바뀌지 않아 호출부 수정은 없다. 동작은 둘이 바뀐다. `GLOBAL_LAUNCH=on` 만으로는 en 이 켜지지 않고 `localePath("ko", …)` 는 스위치와 무관하게 접두어가 없다(ADR-0022 이후 한국어 공개 주소). caller 가 5곳을 넘어 batch 를 판정(3)·연결(4)·진입(5)으로 나눴다. 호출부는 단위 전체와 인수 시험이 회귀로 지킨다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 쓰지 못했다. caller 수는 비시험 파일 한정 `Grep` 으로 셌다.
- 리스크 4(요청 중 던짐): `ENABLED_LOCALES` 가 `xx` 같은 틀린 문자열이면 `isGlobalLaunchEnabled(env)` 가 `EnabledLocalesError` 를 던진다. Worker 에서는 막는 나라 판정(38)이 먼저라 막는 나라 응답은 지켜진다. 그 밖의 문서 요청은 500 이 된다. 대응은 빌드의 `parseEnabledLocales` 가 같은 값을 이미 거르는 것과 Worker 값 오타를 TASK-15 체크리스트가 보는 것이다. 판정 요약 (d) 에 올렸다.
- 리스크 5(진입 env): 인수 시험의 `englishOnConfig` 는 env 없는 호출에만 영어 켬 env 를 얹는다. `entry-gate` 가 넘기는 `switchEnv` 는 그대로 쓰이므로 `entryResponseForTest` 의 env 가 판정을 정한다. 그래서 batch 1 에서 env 에 `ENABLED_LOCALES` 를 넣어야 batch 5 뒤 TC-035 등이 통과한다.
- 리스크 6(숨은 의존): `salesOpen: false` 로 en 을 그리는 시험이 옛 뜻(GLOBAL_LAUNCH 가 안 서면 en 404)에 기대면 batch 1 의 `ENABLED_LOCALES` 상시 stub 으로 결과가 바뀐다. 의심한 곳은 `sale-offer.test.ts` 216·242 와 `unlock-report-en-sale.test.ts` 190 이다. 앞의 둘은 `saleContextFor` 순수 함수 시험이고 뒤의 것은 이미 `ENABLED_LOCALES` 를 stub 한다(확인함). 그 밖은 batch 6 게이트가 드러낸다.
- 트레이드오프: `entryRedirectLocation` 4번째 인자는 ADR 시그니처 확장이다. 대안(첫 조각이 `ko` 나 `en` 이면 목록 없이 null)은 `ENABLED_LOCALES=ko,en,ja` 의 `/ja` 를 `/en/ja` 로 보내므로 택하지 않았다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 부분 충족 · integration `corepack pnpm test integration_test/acceptance/global-launch` (batch 5 뒤 실행, 아래 batch 5 행에 결과). 이 batch 단독으로는 `--only` 래퍼 green 2건(`legalPageGlobalEn.test.ts`, `en-paywall-pages.test.tsx`)과 인수 시험이 batch 1 적용 상태에서 69 통과 15 실패로 base 와 같은 실패 집합(TC-007 6건·029·052 2건·053 4건·054 2건, 모두 다른 task 몫이거나 batch 3 대상) | skip: 시험 지원 코드와 시험 파일만 바꿨고 export 시그니처 변경 없음 | 해당 없음: 시험 진입점·stub 고침이라 옛 코드를 되돌릴 대상이 없다. 판정 코드(batch 3) 뒤에도 같은 시험이 통과하는 것으로 갈음 | 테스트: 미작성 — 새 판정 없이 기존 시험의 환경 stub(`ENABLED_LOCALES=ko,en`)만 더했다<br>테스트 이름: 제목 0개 대조, 새 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개, 기존 케이스를 그대로 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 부분 충족 · unit `birth-submit.test.ts`·`birth-submit-start.test.ts`·`open-report.test.ts` (`--only` 래퍼 green). open-report 표를 `ENABLED_LOCALES` 만으로 en 을 켜고 끄게 고침 | skip: 시험 파일만 바꿨고 export 변경 없음 | 안 돌림: stub 을 새 뜻에 맞춘 것이라 batch 3 의 판정 변경과 짝으로 batch 3 revert-to-red 가 갈음한다. batch 6 전체 게이트에서 `birth-submit-start.test.ts` 의 "/ko 접두어" 단언 하나가 새 뜻과 어긋나 빨개져 이 batch 파일 안에서 고쳤다 | 테스트: `apps/web/server/open-step/__tests__/open-report.test.ts` ← V2 — 케이스 5개(표) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (켜진 언어 판정 3)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음 (`$situation $expected 로 읽는다` 표 제목과 상황 문구를 `켜진 언어에 en 이 있으면/없으면` 으로 고침)<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration `integration_test/acceptance/global-launch/switch-config.test.ts` TC-053 네 케이스 통과(batch 5 뒤 인수 실행 73 통과, TC-053 실패 0). 단위 `enabledLocales.test.ts`·`i18n.test.ts`·`entryLocale.test.ts` `--only` green | 변경 공용 심볼: `enabledLocales`(동작 변경, 시그니처 그대로), `isGlobalLaunchEnabled`·`isGlobalSalesOpen`·`assertGlobalLaunchConfig`·`isLocaleEnabled`(몸체 채움, 시그니처 그대로), `localePath`(ko 접두어 제거), `entryRedirectLocation`(4번째 선택 인자 추가, 3인자 호출 호환). skip: worktree 에서 graphify MCP 가 막혀 쓰지 못했다. 영향 caller 는 impl 문서 5절 리스크 3 의 Grep 집계(`enabledLocales` 11개 파일 15곳, `localePath` 21개 파일 39곳, 비시험 `isGlobalLaunchEnabled` 3곳·`isLocaleEnabled` 2곳)를 따른다. 호출부 수정은 없고 전체 게이트 green 이 회귀를 지켰다. 호환 주석: 시그니처 변경은 `entryRedirectLocation` 의 선택 인자 추가뿐이고 caller 전수 수정은 필요 없다 | revert-to-red: `enabledLocales` 에 `GLOBAL_LAUNCH` 가 en 을 더하는 옛 갈래를 임시로 넣고 네 시험 파일을 돌려 5건 빨강(`assertGlobalLaunchConfig` 던짐 단언, `i18n.test.ts` "GLOBAL_LAUNCH 만 켜면 /en 주소는 한국어 경로…" 등). 되돌린 뒤 green | 테스트: `apps/web/lib/__tests__/enabledLocales.test.ts`·`apps/web/lib/__tests__/i18n.test.ts`·`apps/web/lib/__tests__/entryLocale.test.ts` ← V1 — 케이스 12개(enabledLocales 8 신규·i18n 2 새 뜻으로 교체·entryLocale 2 신규) / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 3·화면 동작 3<br>테스트 이름: 제목 12개 대조, 걸린 것 없음 (새 제목 "GLOBAL_LAUNCH 를 켜도 …", "ENABLED_LOCALES 에 en 이 있으면 …", "영어판 스위치는 …", "판매 스위치는 …", "틀린 조합은 …", "isLocaleEnabled 는 env 를 …", "빌드 환경값은 …", "config.ts 가 process.env.GLOBAL_SALES …", "해외 판매 스위치를 켜도 한국어 주소에는 …", "GLOBAL_LAUNCH 만 켜면 /en 주소는 …", "켜진 로케일은 env 로 받아 …", "ko 로 고른 접속은 …")<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · unit `apps/web/app/__tests__/locale-layout-static-params.test.ts` (`--only` 래퍼 green, 전체 게이트 단위에 포함) | 신규 호출 `assertGlobalLaunchConfig`(batch 3 에서 채운 export) 하나를 `generateStaticParams` 에 더했다. 공용 심볼 변경 없음. skip: graphify MCP 가 worktree 에서 막힘 | revert-to-red: `generateStaticParams` 에서 `assertGlobalLaunchConfig()` 호출을 임시로 빼고 돌려 던짐 단언 2건 빨강(en 꺼짐+GLOBAL_LAUNCH, GLOBAL_SALES 단독), 환경 값 없음·정상 조합 2건은 green. 호출을 되돌린 뒤 4건 green | 테스트: `apps/web/app/__tests__/locale-layout-static-params.test.ts` ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 1 (정상 조합의 켜진 언어 목록)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>모킹: `server-only` ← 모듈 로드 허용, `next/headers` ← 레이아웃 import 허용 (둘 다 판정의 관측점이 아니라 로드 전제라 2개)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · integration `integration_test/acceptance/global-launch/entry-routing.test.ts`(TC-026·035·036·041)와 영어 화면 TC(001·002·003·006·016·027·028 중 029 제외)가 batch 5 뒤 인수 실행에서 통과(73 통과 11 실패, 실패 11건은 TC-007 6·029·052 2·054 2). 단위 `entryGate.test.ts`·`entryGateRelay.test.ts` `--only` green. TC-029 는 영어 환불 문장 문구(`COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency`)가 화면 명세와 달라 빨갛고 이 task 범위 밖이다 | 변경 공용 심볼: `EntryGateEnv` 인터페이스에 선택 칸 둘 추가(호환). `decideEntry`·`decideEntryWithRelay` 시그니처 그대로. skip: graphify MCP 가 worktree 에서 막힘. `worker.ts` 는 env 전체를 넘기므로 수정 없음 | revert-to-red: 진입 조건을 옛 `env.GLOBAL_LAUNCH === "on"` 으로 임시로 되돌려 `entryGate.test.ts` 를 돌리면 "ENABLED_LOCALES 에 en 이 없으면 GLOBAL_LAUNCH 가 on 이어도 이동 없이 넘긴다" 1건 빨강. 되돌린 뒤 10건 green | 테스트: `apps/web/lib/__tests__/entryGate.test.ts` ← V2 — 케이스 3개 새로 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0. `entryGateRelay.test.ts` 는 env 칸만 고침<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 를 `--only` 없이 돌려 `GATE_VERIFY_RESULT=green checks=5`(설치·단위·typecheck·lint·build). 첫 회차는 `birth-submit-start.test.ts` 1건 빨강이라 batch 2 파일 안에서 고쳐 둘째 회차 green. CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance` 는 819 통과 12 실패, 실패는 global-launch 11건(다른 task 몫)과 base 에서 빨갛던 `TC-epic-20261102-040` 이고 이 task 로 새로 빨간 TC 는 없다 | skip: 신규 코드 없음 | 해당 없음: 게이트 실행 batch | 테스트: 미작성 — 게이트 실행 batch 라 새 판정이 없다<br>테스트 이름: 제목 0개 대조, 새 제목 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 (리뷰 반영) | V2 보강 · unit `apps/web/lib/__tests__/entryGate.test.ts` (`--only` 래퍼 green). 리뷰 권고: Worker env 의 `ENABLED_LOCALES` 가 틀린 문자열이면 `decideEntry` 가 `EnabledLocalesError` 를 던져 문서 요청이 500 이 됐다. `launchSwitchOn` 이 그 오류만 잡아 꺼짐으로 읽는다(ADR-0014 2절 "요청 처리 중에는 꺼짐") | 변경 공용 심볼 없음(모듈 안 함수 추가). skip: graphify MCP 가 worktree 에서 막힘 | revert-to-red: 고치기 전에 시험을 먼저 더해 `EnabledLocalesError: ... xx` 로 1건 빨강을 확인했고 고친 뒤 green | 테스트: `apps/web/lib/__tests__/entryGate.test.ts` ← V2 — 케이스 1개(값 둘: 지원하지 않는 언어, ko 빠짐) / null 빈값 0·판정 순서 1<br>테스트 이름: "Worker 의 ENABLED_LOCALES 값이 틀리면 던지지 않고 스위치를 꺼진 것으로 읽어 넘긴다"<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- ADR-0014 2절이 정본이다. 사본은 `context/TASK-13.md`. TC-053 원문은 `context/TASK-0e.md` 4절.
- 영어판 스위치를 켜도 en 이 `ENABLED_LOCALES` 에 없으면 `isGlobalLaunchEnabled` 는 false 다. 요청 처리 중에는 조합 때문에 던지지 않고 꺼짐으로 읽는다. 조합 오류를 던지는 곳은 빌드의 `assertGlobalLaunchConfig` 하나다.
- 이 task 밖 후속: 프로젝트 `AGENTS.md` 검증 절의 "`GLOBAL_LAUNCH=on` 을 `vi.stubEnv` 로 켠다" 문장은 이 task 뒤 틀린 안내가 된다(`ENABLED_LOCALES=ko,en` 을 함께 stub 해야 en 이 켜진다). 살아있는 문서라 이 task 의 PR 에서 함께 고칠지 사람이 정한다.
- 인수 시험이 쓰는 도우미 `stubGlobalLaunchEnv` 는 `ENABLED_LOCALES: 'ko,en'` 과 `GLOBAL_LAUNCH: 'on'` 을 함께 둔다. 단위 시험 stub 도 같은 짝을 쓴다.
- 착수 지점: (승인 뒤 /implement 가 적는다)
