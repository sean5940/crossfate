<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: todo
epic-key: global-launch
task-id: TASK-13
deps: [TASK-0m, TASK-0e, TASK-6]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-004, REQ-global-launch-021, REQ-global-launch-024]
tested-by: [TC-global-launch-053]
decided-by: [ADR-0014, ADR-0022]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-13.md
related:
  - .planning/epics/global-launch/tasks/TASK-14.md
supersedes: null
superseded-by: null
---

# TASK-13: 켜진 언어를 ENABLED_LOCALES 하나로 두고 영어판 스위치와 판매 스위치를 그 위에 얹으며 틀린 조합은 빌드가 던지고 첫 진입은 en 일 때만 이동한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0014 2절 「로케일 켜기」·「스위치 둘」·「첫 진입 언어」·「진입 미들웨어」 와 ADR-0022(원문 사본 `context/TASK-13.md`). REQ-global-launch-004(판매 스위치가 영어판 스위치와 영어가 켜졌을 때만 열림, AC-global-launch-006), REQ-global-launch-021·024.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영 환경 값 `ENABLED_LOCALES=ko,en`·`GLOBAL_LAUNCH=on` 에서 영어 화면과 첫 진입 en 이동은 지금 그대로이고 판매 스위치는 꺼짐으로 읽힌다. `GLOBAL_SALES=on` 만 넣거나 en 이 꺼진 채 `GLOBAL_LAUNCH=on` 을 넣은 빌드는 `GlobalLaunchConfigError` 로 실패한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/config.ts`: `enabledLocales(env)` 가 `GLOBAL_LAUNCH` 로 en 을 더하지 않게 걷는다(ADR-0021 의 것만 남김, ADR-0014 N절). `isLocaleEnabled(locale, env?)`·`isGlobalLaunchEnabled(env?)`·`isGlobalSalesOpen(env?)`·`assertGlobalLaunchConfig(env?)` 를 ADR-0014 6절대로 채운다. `enabledLocalesBuildEnv` 가 `GLOBAL_LAUNCH`·`GLOBAL_SALES` 를 켜졌을 때 함께 싣는다(정적 페이지가 판매 스위치를 읽어 빌드 값이다, ADR-0014 2절). `process.env.GLOBAL_SALES` 를 글자 그대로 적어 빌드 치환이 되게 한다.
  - `apps/web/app/[locale]/layout.tsx` 의 `generateStaticParams`(ADR-0021 `parseEnabledLocales` 가 빌드에서 불리는 자리)가 `assertGlobalLaunchConfig()` 를 함께 부른다.
  - `localePath`: 한국어 공개 주소는 접두어 없는 경로다(ADR-0014 1절 제약, ADR-0021). `isGlobalLaunchEnabled()` 로 ko 에 `/ko` 를 붙이는 갈래가 base 에 남아 있으면 걷는다. base(main 반영)에서 이미 걷혔으면 그대로 둔다.
  - `apps/web/i18n/entry-locale.ts`: `entryRedirectLocation` 이 첫 조각 `ko` 와 켜진 로케일에서 null, `pickEntryLocale` 이 `ko` 면 null(ADR-0022), `en` 이면 `/en<경로><질의>` 다. 켜진 로케일 목록을 `enabledLocales({ GLOBAL_LAUNCH: 'on' })` 처럼 스위치로 만들지 않는다.
  - `apps/web/lib/geo/entry-gate.ts`: 이동 판정을 `env.GLOBAL_LAUNCH === 'on'` 대신 `isGlobalLaunchEnabled(env)` 로 한다. Worker 환경에 `ENABLED_LOCALES` 가 있어야 하므로 `EntryGateEnv` 에 칸을 더하고 `worker.ts`·`wrangler.jsonc` vars·`apps/web/.env.example` 설명을 맞춘다(`GLOBAL_SALES` 도 같은 자리에 적는다).
  - 시험 진입점 `apps/web/components/global-launch/__tests__/locale-screens.tsx`: `entryResponseForTest` 의 env 를 `globalLaunch` 칸에 따라 `{ ENABLED_LOCALES: 'ko,en', GLOBAL_LAUNCH: 'on' }` 로 만들고, `localePageElement` 는 en 을 늘 켜진 언어로 렌더하도록 `ENABLED_LOCALES` 를 함께 둔다(ADR-0014 6절). `sale-screens.tsx`·`premium-screens.tsx` 의 env stub 도 같다.
  - `isLocaleEnabled` 를 env 없이 부르는 운영 코드(`open-report.ts` 등)는 그대로 실행 환경을 읽는다.
  - 깨지는 `apps/web/**/__tests__/` 단위 시험을 새 뜻으로 고친다.
- 명시적 제외 (non-goals): 판매 제안·결제 시작이 `salesOpen` 을 읽는 판정(TASK-14), 체크리스트(TASK-15), `pickEntryLocale` 규칙(ADR-0014 2절 1~5 그대로), 막는 나라 판정, 인수 테스트, CI workflow 와 job 환경(세 값을 넣지 않는다, ADR-0015 7절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 영어 화면 전체(en 라우트·사이트맵·hreflang·`llms.txt`·가이드 리다이렉트가 `enabledLocales` 를 읽는다), 첫 진입 en 이동과 머리, 한국어 공개 주소 200, 막는 나라 응답, 접속 나라 서명 relay.

## 3. 의존성

- 선행 task: TASK-0m(머지 게이트), TASK-0e(TC-global-launch-053 을 쓰고 영어 켜기 지원 도우미를 `ENABLED_LOCALES` 로 옮긴 QA task), TASK-6(`config.ts`·`entry-locale.ts`·`entry-gate` 를 만든 task)
- 외부 자원·결정: 운영 환경 값 변경은 사람 몫이다. 이 task 머지 뒤 운영 빌드에 `ENABLED_LOCALES=ko,en` 이 없으면 en 이 꺼진다. 운영은 이미 `ko,en` 이다(ADR-0022, ADR-0015 2절 2). 2절 2 의 코드 배포 전 확인에 넣도록 TASK-15 가 체크리스트에 적는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-global-launch-053 의 테스트가 모두 통과한다(`isLocaleEnabled`·`isGlobalLaunchEnabled`·`isGlobalSalesOpen` 표와 `assertGlobalLaunchConfig` 다섯 조합).
- [ ] V2 [integration]: 같은 실행에서 TC-global-launch-001·026·035·036·041 과 영어 화면 TC(002·003·006·016·027·028)가 모두 통과한다. 결과 표를 PR 본문에 적는다.
- [ ] V3 [unit]: `apps/web/**/__tests__/` 에 `[locale]` 레이아웃의 `generateStaticParams` 를 부르는 단위 시험이 있고 통과한다. 그 시험은 `vi.stubEnv` 로 틀린 조합(en 이 꺼진 채 `GLOBAL_LAUNCH` 켬, `GLOBAL_LAUNCH` 없이 `GLOBAL_SALES` 켬)을 줬을 때 `GlobalLaunchConfigError` 가 나고 환경 값이 없을 때 `[{ locale: 'ko' }]` 인지 본다. 이 시험은 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돈다.
- [ ] V4 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 base 에 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- ADR-0014 2절이 정본이다. 사본은 `context/TASK-13.md`.
- 영어판 스위치를 켜도 en 이 `ENABLED_LOCALES` 에 없으면 `isGlobalLaunchEnabled` 는 false 다. 요청 처리 중에는 던지지 않고 꺼짐으로 읽는다. 던지는 곳은 빌드의 `assertGlobalLaunchConfig` 하나다.
- 남은 위험: `next.config` 가 빌드 env 를 넘기는 길(`enabledLocalesBuildEnv`)과 Worker vars 가 따로라 두 곳의 `GLOBAL_SALES` 가 다를 수 있다(ADR-0015 3절 리스크). 운영 배포 명령이 둘에 같은 값을 넣는지는 체크리스트(TASK-15)와 배포 뒤 연기 테스트가 본다.
