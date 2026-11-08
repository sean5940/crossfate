<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-6
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-001, REQ-global-launch-003, REQ-global-launch-014, REQ-global-launch-021, REQ-global-launch-024, UX-global-launch-01, UX-global-launch-06]
tested-by: [TC-global-launch-001, TC-global-launch-004, TC-global-launch-005, TC-global-launch-026, TC-global-launch-035, TC-global-launch-036, TC-global-launch-041]
decided-by: [ADR-0014, UXDR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-6-59528d38909b-r1
---

# TASK-6: 스위치 GLOBAL_LAUNCH 로 로케일 en 을 켜고 로케일 없는 경로의 첫 진입을 브라우저 언어로 en·ko 경로에 보내며 영어 문구 파일에 한국어 키를 모두 채운다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0014 2절 「로케일 켜기」·「첫 진입 언어」·「진입 미들웨어」·「문서 언어」·「문구 키 짝 맞춤」과 6절 `config.ts`·`entry-locale.ts`·`message-keys.ts`·`entryResponseForTest`(원문 `context/TASK-6.md`), UX-global-launch-01·06(brief.md 5.1·5.6). REQ-global-launch-001·003·014(막는 나라 차단이 en 에도 같음)·021·024.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 스위치를 켠 빌드에서 `/en/...` 이 `<html lang="en">` 의 영어 화면이고, 로케일 없는 경로로 처음 온 방문자가 Accept-Language 우선값이 한국어가 아니면 en, 한국어이거나 없으면 ko 경로로 간다. 로케일이 있는 경로는 바꾸지 않는다. 영어 문구 파일에 빠진 키·빈 값이 없다. 스위치를 끄면 이 에픽 전 동작이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/config.ts`: `isGlobalLaunchEnabled`(`GLOBAL_LAUNCH === 'on'`, 빌드와 런타임 같은 값), `enabledLocales`, `isLocaleEnabled`. 기존 `LOCALE_SETTINGS.en.enabled`·`ENABLED_LOCALES`·`NEXT_PUBLIC_PREVIEW_LOCALES`·`defaultLocaleRewrites` 와 한 판정으로 묶는다. `next.config.ts` 가 이 파일을 읽으므로 런타임 import 를 두지 않는 규칙(파일 머리 주석)을 지킨다.
  - `apps/web/i18n/entry-locale.ts`: `pickEntryLocale`(2절 1~5), `entryRedirectLocation`, `ENTRY_REDIRECT_HEADERS`.
  - 진입 처리 자리: S4a 가 본 Source 에는 진입 미들웨어가 없고 로케일 없는 경로를 `next.config.ts` 의 rewrite(`defaultLocaleRewrites`)가 안쪽에서 `/ko` 로 돌린다(이동 응답이 아니다, `context/TASK-0a.md` 4절). 이 task 는 `apps/web/worker.ts` 에서 `withAccessCountryHeader`(TASK-1) 뒤, 처리기로 넘기기 전에 `entryRedirectLocation` 을 부르고 값이 있으면 이동 응답(`ENTRY_REDIRECT_HEADERS` 포함)을 낸다. 문서 요청이 아닌 경로(`/_next/*`·`/api/*`·정적 자산·RSC 요청)는 이동하지 않는다. 이동 상태 코드와 ko 경로 꼴은 INDEX N절 상류 확인 요청 2 의 권고(307, `/ko<경로>`)로 두고 답이 다르면 따른다. 스위치가 꺼지면 이 에픽 전 rewrite 그대로다.
  - 시험 진입점 `entryResponseForTest`·`localePageElement`(`locale-screens.tsx`)의 첫 화면·생년월일·유형·체계 해설·체계 비교 갈래와 `EN_PAGES_FOR_HANGUL_CHECK`, `hangulCount`·`visibleText` 몸체.
  - 루트 레이아웃 `apps/web/app/[locale]/layout.tsx` 의 `<html lang>` 이 로케일을 따르는지 확인(지금 `LOCALE_SETTINGS[locale].lang`).
  - `apps/web/i18n/message-keys.ts`: `flattenMessageKeys`·`missingMessageKeys`·`emptyMessageKeys`. 사전 읽기(`apps/web/i18n/messages.ts`·`server.ts`)가 en 에 없는 키를 ko 로 채우면 로케일 en 에서 그 대체를 끈다.
  - `apps/web/i18n/en/*.json`: `apps/web/i18n/ko/*.json` 의 모든 키에 영어 값. 화면 명세 3절 값이 있는 자리는 그 값(brief.md 5.1·5.6, UXDR-0013). 첫 화면 폼(`ux.global_launch.01.*`)과 유형·체계 페이지(`06.content`·`06.not_found`)의 기존 요소에 `data-ux-key` 를 단다.
- 명시적 제외 (non-goals): 결과·궁합·초대 페이지와 리포트 문장(TASK-7·9), 약관(TASK-8), 결제 화면 문구(TASK-10), 다른 로케일(ja 등) 켜기, 영어 문구의 모델 검수(사람·TASK-11 체크리스트).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국어 접두어 없는 주소와 이미 공유된 링크(스위치 끔), OpenNext 두 칸 이상 경로 rewrite(`/system/saju` 500 회귀, `config.ts` 주석), `apps/web/lib/__tests__/i18n.test.ts`, 막는 나라 응답, 정적 생성 경로(빌드), 출생지 도시 검색 동작.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`worker.ts` 를 함께 고치고 진입 순서가 막는 나라 → 나라 헤더 → 첫 진입 이동이다)
- 외부 자원·결정: INDEX N절 상류 확인 요청 2(진입 이동 자리·상태 코드·ko 경로 꼴). 도시 데이터가 한글뿐이면(ADR-0014 3절 리스크) TASK-0a 대응표대로 PO 질문으로 돌리고 이 task 는 그 칸을 뺀 나머지를 한다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(001|004|005|026|035|036|041)"` 이 통과한다(en 첫 화면·생년월일 `pass`·`lang="en"`·폼 Key 글이 영어 사전 값, 빠진 키·빈 키 0, 도우미 판정, SA·QA·CN 의 en·ko·스위치 끔 응답 같음, 네 Accept-Language 의 en·en·ko·ko 와 두 헤더·질의 문자열, 로케일 있는 경로 `pass`, 헤더 없음·빈 값·`en;q=0` 의 ko).
- [ ] V2 [static]: `GLOBAL_LAUNCH` 없이 `corepack pnpm build` 한 결과물에 `/en` 정적 경로가 없고, `GLOBAL_LAUNCH=on corepack pnpm build` 결과물에 유형·체계 해설·체계 비교의 `/en/...` 정적 경로가 있다(두 빌드의 경로 목록 차이를 PR 본문에 적는다). 스위치 끔 빌드에서 `/`·`/result/<id>`·`/system/saju` 가 이 에픽 전처럼 rewrite 로 200 인 것을 로컬 `wrangler dev` 나 OpenNext 미리보기로 확인한 기록이 PR 본문에 있다.
- [ ] V3 [static]: 이동 응답이 문서 요청에만 나는지 보는 단위 테스트(`/_next/static/x.js`·`/api/open-step/open`·RSC 헤더 요청은 이동 없음)가 CIC-0001 테스트 명령에서 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다(ko 경로 기대값, 테스트 계획 5절).

## N. Notes

- `pickEntryLocale` 의 `*` 은 `ko` 가 아니므로 en 이다. `q = 0` 과 꼴이 틀린 항목은 버리고 남는 것이 없으면 브라우저 언어 없음으로 ko 다(ADR-0014 2절·N절).
- 이동 응답은 `Vary: Accept-Language`·`Cache-Control: private, no-store` 를 단다. 연기 테스트가 같은 주소를 두 Accept-Language 로 연속 요청하는 확인은 TASK-11 의 `smoke.mjs` 몫이다(ADR-0014 3절 리스크).

### blocked 사유 (2026-10-29)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #227 · head 4994524 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "c0d1a5777c93af37e760e807f5a489d7eb448b74685710871c1b80177b5961ab", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1", "refute/build/be640fc5cfa3"], "survivors": ["TASK-global-launch-6|build-engineer-0… · 검증: sdlc_task_verify (2026-10-29)
