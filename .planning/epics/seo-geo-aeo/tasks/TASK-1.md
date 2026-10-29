<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-seo-geo-aeo-034, REQ-seo-geo-aeo-035, REQ-seo-geo-aeo-036]
tested-by: [TC-seo-geo-aeo-054]
decided-by: [ADR-0021]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-seo-geo-aeo-TASK-1-e1369f53413e
---

# TASK-1: 켜진 언어를 환경값 `ENABLED_LOCALES` 하나로 읽고 공개 경로 함수를 두며 기존 켜진 언어 판정을 모두 그 함수로 바꾼다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0021 2절 「켜진 언어 읽기」·「환경값으로 둔 까닭」·「시험 설정」·「공개 경로」·「언어 바꾸기」. REQ-seo-geo-aeo-034(영어를 켤 수 있다), 035(한국어 주소에 `/ko` 없음), 036(꺼진 언어 404·주소 목록 제외).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 빌드 환경값 `ENABLED_LOCALES=ko,en` 으로 영어를 켜고, 값이 없으면 지금처럼 한국어만 열린다. 이 뒤 모든 주소 목록(TASK-2·7)이 `enabledLocales()`·`publicPath()` 하나를 따른다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/config.ts`: `parseEnabledLocales`·`enabledLocales`·`isEnabledLocale(raw, env?)`·`isSupportedLocale` 몸체(2절 규칙: 쉼표로 나눠 다듬고 빈 조각을 버리고 겹침을 하나로, 지원 언어 순서, 비면 `['ko']`, 지원 언어 밖이나 `ko` 없음은 `EnabledLocalesError`). 기존 상수 `ENABLED_LOCALES`·`LOCALE_SETTINGS[l].enabled` 판정을 걷고 `enabledLocales()` 로 바꾼다. `defaultLocaleRewrites` 의 keep 목록도 `enabledLocales()` 를 돈다.
  - `apps/web/i18n/public-path.ts`: `publicPath`·`splitPublicPath` 몸체. 기존 `localePath` 는 `publicPath` 를 부르거나 같은 결과임을 시험으로 묶는다.
  - 켜진 언어를 판정하는 기존 코드(TASK-0a 대응표의 목록: `[locale]/layout.tsx` 의 `generateStaticParams` 와 꺼진 언어 404, 언어 바꾸기, `worker.ts` 나 다른 곳의 언어 목록)를 `enabledLocales()` 로, 언어 바꾸기 주소를 `publicPath` 로 바꾼다.
  - 기존 미리보기 환경값 `NEXT_PUBLIC_PREVIEW_LOCALES` 는 `ENABLED_LOCALES` 로 대신하고 `.env.example` 과 주석을 고친다. 남겨야 할 까닭이 있으면 PR 본문에 적고 그 값도 `enabledLocales` 안에서만 읽는다(ADR-0021 2절 "다른 목록을 두지 않는다").
- 명시적 제외 (non-goals): 사이트맵·robots·llms.txt·rewrite 의 세 라우트 제외(TASK-7), 등록표·대체 주소(TASK-2), 유료 결제 막기(TASK-6), 영어 문구 파일 채우기(해외 출시 에픽), `LOCALE_SETTINGS` 의 `lang`·`dir` 값.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 환경값이 없을 때 지금 동작(한국어만 켜짐, `/en` 404, 접두어 없는 한국어 주소의 rewrite), 켜진 언어 판정 기존 시험(꺼진 언어 404, `generateStaticParams`, 언어 바꾸기), `next.config.ts` 가 `i18n/config.ts` 를 읽는 것.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-054 가 CIC-0002 명령에서 통과한다.
- [ ] V2 [static]: `rg -n "ENABLED_LOCALES|\.enabled\b|PREVIEW_LOCALES" apps/web --glob '!**/__tests__/**' --glob '!**/node_modules/**'` 의 결과가 `i18n/config.ts` 의 `ENABLED_LOCALES_ENV`·`enabledLocales` 몸체 줄과 `.env.example` 뿐이다(남긴 줄은 PR 본문에 까닭을 적는다).
- [ ] V3 [static]: `ENABLED_LOCALES=ko,xx corepack pnpm build` 가 `EnabledLocalesError` 로 0 아닌 종료 코드를 내고, `ENABLED_LOCALES=ko,en corepack pnpm build` 와 값 없는 `corepack pnpm build` 가 종료 코드 0 이다. 두 성공 빌드의 `apps/web/.next/prerender-manifest.json` 에서 `/en` 으로 시작하는 경로 수가 각각 1 이상과 0 이다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 종료 코드 0 이고 켜진 언어 판정 기존 시험이 기대값을 바꾸지 않고 통과한다(`git diff origin/epic/seo-geo-aeo...HEAD -- '**/__tests__/**'` 에 지운 단언 줄이 없다).

## N. Notes

- 운영에서 영어를 켜는 때는 ADR-0011 배포 B 다. 이 task 는 켤 수 있게만 하고 환경값을 어디에도 넣지 않는다.
- `decided-by` 는 ADR-0021 이다(ADR 번호는 프로젝트 범위 Product `decisions/adr`).
