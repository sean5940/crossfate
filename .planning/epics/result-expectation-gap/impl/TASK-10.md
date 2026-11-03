<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-10
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/tasks/TASK-10.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-7.md
supersedes: null
superseded-by: null
---

# Impl: TASK-10 TC-result-expectation-gap-029 를 ko·en 둘 다 통과 조건으로 다시 쓴다

## 판정 요약

- 고치는 것: `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` 하나. 테스트 한 파일이라 batch 하나로 한다.
- 착수 조건: global-launch 의 `GLOBAL.en.json` 을 더한 main 커밋 `a08363c` 가 `origin/epic/result-expectation-gap` 의 조상이다(`git merge-base --is-ancestor` 참). epic root 에서 그 파일의 마지막 커밋은 `f10b5fa` 다.
- 지금 판정할 것(task V·테스트 계획과 다르게 가는 결정):
  1. `isGlobalLaunchEnabled` 만 대체하면 `en` 약관 페이지가 여전히 404 다. `@/i18n/config` 안의 `enabledLocales`·`isEnabledLocale`·`isLocaleEnabled` 는 같은 모듈 안에서 환경 값을 직접 읽어 export 대체를 거치지 않는다. global-launch `support/switch.ts` 머리 주석이 적은 사실과 같다. global-launch 시험은 여기에 환경 값(`vi.stubEnv`)을 함께 켠다. 이 task 는 CI 환경 값에 기대지 않아야 해서 같은 `vi.mock` 안에서 그 세 함수도 "ko·en 켬" 판정으로 바꿨다. 환경 값은 건드리지 않는다.
  2. `en` 판은 공통 영어 판 하나라 나라 `US` 로 한 번 렌더한다. 그 나라가 `GLOBAL.en` 을 고르는지 `pickLegalEdition` 으로 먼저 단언한다.
  3. 두 로캘의 실패가 한 번에 나오도록 판·로캘별 단언을 `expect.soft` 로 바꿨다. 렌더 실패(`notFound()` 포함)도 soft 단언으로 assertion 실패가 된다.
  4. 옛 판 머리의 `NEXT_PUBLIC_PREVIEW_LOCALES = "en"` 환경 값 설정을 지웠다. 영어 판 문맥은 모듈 대체로만 연다.
- 남은 위험: 대체한 켜진 언어 판정이 실제 스위치 켬(`ko`·`en`)과 어긋나면 이 TC 만 다른 문맥을 본다. global-launch `enabledLocales` 의 켬 동작(ko 에 en 을 더함)과 같은 결과를 내도록 맞췄다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 1. 가정·전제

- A1: `ko` 개인정보처리방침 판 목록은 옛 판처럼 `@/lib/legal` 의 `EDITIONS` 중 `locale === "ko"` 인 판의 나라로 고른다. 지금은 `KR.ko` 하나다.
- A2: `en` 은 공통 영어 판이라 나라와 상관없이 같은 판이다(TC-global-launch-027 이 네 나라 본문이 같음을 본다).
- A3: TC 별 테스트 수는 1 그대로다(`it` 하나).

## 2. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` | 영어 판 문맥 모듈 대체와 되돌리기, ko·en 판 목록, soft 단언, en 항목에 ko 값이 없음, ko·en 대조 페이지 |
| `.planning/epics/result-expectation-gap/impl/TASK-10.md` | 이 문서 |

## 3. Commit 로드맵

- batch 1: TC-029 다시 쓰기와 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `git merge-base --is-ancestor a08363c origin/epic/result-expectation-gap`, `git diff --name-only` |
| V2 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-029 가 실행 1·skip 0 이고 실패가 assertion 이며 ko·en 판이 모두 나옴 |
| V3 | 단일 파일 grep |
| V4 | 게이트 래퍼 |

## 5. 리스크·트레이드오프

- `vi.mock` 은 파일 단위라 다른 시험 파일의 영어 꺼짐 기대값에 닿지 않는다. 파일 끝 `afterAll` 에서 `vi.doUnmock`·`vi.resetModules` 로 되돌린다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` 의 `TC-result-expectation-gap-029 반응 저장이 든 판의 처리방침에 반응 기록 항목이 있다` | red(assertion). ko `KR.ko`·en `GLOBAL.en(US)` 두 판 모두 렌더되고 `04.reaction_privacy_item` 수 0 이다. 상수·JSON 도 없다. en·ko 이용약관·환불 정책 대조는 04.* Key 0 으로 통과 |

## N. Notes

- TASK-0b 는 done 이라 다시 열지 않았다. PR #278(TASK-7 draft) 브랜치의 TC 파일 변경은 가져오지 않았다.
