<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-15
deps: [TASK-0m, TASK-14]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-001, TC-result-expectation-gap-002, TC-result-expectation-gap-003, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-009, TC-result-expectation-gap-028, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
  - .planning/epics/result-expectation-gap/tasks/TASK-14.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-15-7dbb059b2320
---

# TASK-15: 결과 페이지 인수 시험을 Q-30~33 뒤 판 글로 다시 쓰고 영어 문맥·읽기 변형 도우미를 두며 유료 안내 자리 골든을 지금 main 판 `ko` 세 상태로 다시 뽑는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 Q-result-expectation-gap-30~33 답 뒤 S3 재진입 판 테스트 계획(`context/TASK-0b.md` 2절 사본, 원문 N절 13)의 1절 「읽기 변형」·「영어 문맥」·문구 값과 TC-result-expectation-gap-001·002·003·006·007·008·035. AC-result-expectation-gap-001·002·003·006·007·008·023·026·033, NFR-result-expectation-gap-04 의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 페이지 조립 task(TASK-5)가 새 판 TC 로 판정된다. 첫 판 TC 는 이달 운세·`short`·3줄을 단언했고(Q-30 으로 바뀜), `en` 결과 페이지를 옛 켜기 방식으로 열어 404 로 끝났으며, 유료 안내 자리 골든은 옛 결제 화면으로 뽑혀 `en` 골든까지 두었다. TASK-5 는 2026-11-02 이 넷과 빈 구획 충돌로 `needs_human` 에 멈췄다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 지원 모듈(`integration_test/acceptance/result-expectation-gap/support/**`, `test/acceptance/result-expectation-gap/support/**`, QA 소유):
    - 영어 문맥 도우미: 테스트 파일이 `vi.mock("@/i18n/config", …)` 에 넘길 대체 공장을 한 곳에 둔다. `enabledLocales()` 가 `['ko', 'en']` 을 내고 같은 모듈의 켠 언어 판정(`isEnabledLocale`·`isLocaleEnabled` 등 원래 모듈이 환경 값을 직접 읽는 것)도 ko·en 켬으로 맞추며, `isGlobalLaunchEnabled` 가 있으면 true 로 둔다. 파일 끝에서 되돌린다. `isPaidSaleOpen` 은 대체하지 않는다. 지금 `privacy-item.test.ts`(TC-029)가 같은 꼴로 걸어 둔 대체를 본보기로 삼되 그 파일은 고치지 않는다.
    - 읽기 변형 `withReading(id, patch)`: `READINGS` 의 한 읽기에 칸 몇 개만 바꾼 읽기를 새 결과 id 로 같은 결과 읽기 모듈 대체에 더한다(테스트 계획 1절).
    - `env.test.ts`(지원 모듈 확인 시험)의 결과 읽기 꼴을 새 `ResultReading`(`monthFortune` 없음, `birthTimeKnown`)에 맞춘다. 문구 상수 확인 값을 1절 새 값(`올해의 운세`, `birthTimeNotice`)으로 바꾼다.
  - TC 파일(TASK-0b 가 둔 파일 그대로, 실제 경로는 `rg -l "TC-result-expectation-gap-0(0[1236789]|28|35)" test/acceptance integration_test/acceptance` 로 찾는다): TC-001·002·003·006·007·035 를 새 판 글로 다시 쓰고, `en` 렌더를 하는 TC-001·003·006·007·009·028·035 파일에 영어 문맥 도우미를 건다. TC-009·028 의 관측 결과 글은 그대로다. TC 마다 지금처럼 `it` 하나로 두어 진입 웨이브에서 얼린 TC 별 테스트 수를 바꾸지 않는다(TC-035 의 열네 경우와 TC-002 의 경계 사례도 그 `it` 안에서 돈다).
  - TC-008 골든: `test/acceptance/result-expectation-gap/__golden__/paid-slot.*.en.html` 셋을 지우고, `paid-slot.{unpurchased,locked,opened}.ko.html` 셋을 다시 뽑는다. 뽑는 커밋은 `git merge-base origin/main origin/epic/result-expectation-gap` 이다. 그 커밋과 지금 epic root 사이에 유료 안내 자리 안 렌더에 닿는 경로(`apps/web/components/open-step/**`·`apps/web/components/premium/**`·`apps/web/components/Paywall.tsx`·`apps/web/components/PremiumReports.tsx`·`apps/web/components/global-launch/**`·`apps/web/server/open-step/**`) 변경이 없으면 지금 epic root 에서 뽑아도 같다. 변경이 있으면 뽑지 말고 멈춰 PR 본문에 그 diff 목록을 적는다. 골든 머리 주석에 뽑은 커밋 sha 와 선택자를 적는다. TC-008 시험의 견줌은 `ko` 세 경우로 줄이고 머리 주석 sha 가 비지 않았는지 본다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일, 다른 TC(TC-004·005·010~027·029~034 는 같은 파일에 있어도 글자를 바꾸지 않는다. TC-029 는 TASK-10 판이 이미 1절 「영어 문맥」 과 맞다), 다른 에픽 인수 시험(TASK-16), 선택 골든 `selection-base.json`, job 환경 값(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`)으로 영어 켜기, `isPaidSaleOpen` 대체.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽의 다른 인수 TC 결과(TC-004·005·010~027·029·033·034), 앞 에픽 인수 TC 결과, 영어가 꺼진 지금 운영 동작을 보는 global-launch 시험(대체는 이 에픽 테스트 파일 안에서만).

## 3. 의존성

- 선행 task: TASK-0m, TASK-14(새 심볼 `splitFortuneSentences`·`pickFortuneSummary(year)`·`birthTimeKnown`·`RESULT_LAYOUT_MESSAGES_*.birthTimeNotice`·`birth_time_notice` Key 가 epic root 에 있어야 새 TC 가 import 오류가 아니라 assertion 으로 red 다)
- 외부 자원·결정: ADR-0016 N절 상류 확인 요청 「영어 화면의 유료 안내 자리」 의 답이 (b) 면 TC-001·006·007·035 의 `en` 기대값이 바뀌는 `[S2]` CR 이라 이 task 를 다시 연다(테스트 계획 N절 13). 답 전에는 제안 (a)(빈 `paid_slot`) 판 그대로 쓴다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-15.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. 같은 diff 에서 TC-004·005·010~027·029·033·034 의 `it` 블록 줄이 바뀌지 않았다는 확인을 PR 본문에 적는다.
- [ ] V2 [integration] red-first: base 의 epic root 는 TASK-5 가 머지되지 않아 결과 본문 조립이 스텁이다. `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·002·003·006·007·008·009·028·035 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 실패다. 모듈 import 오류·`notFound()`/404 로 끝난 렌더·`ENOENT` 로 끝나면 assertion 실패가 아니다. 다른 TC 의 결과는 base 와 같다. vitest 요약과 TC 별 실패 메시지 첫 줄이 PR 본문에 있다.
- [ ] V3 [static]: `rg -n "monthFortune|\.short\b|올해와 이달|year and month ahead" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄, `rg -n "process\.env\.(ENABLED_LOCALES|GLOBAL_LAUNCH)\s*=" test/acceptance integration_test/acceptance` 가 0줄, 두 디렉터리에서 `rg -n "\.skip|\.todo|\.only"` 가 0줄이다. `ls test/acceptance/result-expectation-gap/__golden__/` 에 `.en.html` 이 없고 `.ko.html` 셋의 머리 주석 sha 가 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같다. 2절의 유료 안내 자리 경로 diff 가 비었다는 명령 출력이 PR 본문에 있다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.

## N. Notes

- TASK-0b 는 done 이라 다시 열지 않는다. 이 task 는 TASK-10(TC-029)·TASK-12(TC-020·022)와 같은 꼴로 얼린 TC 의 글만 승인된 새 판에 맞춘다.
- 승인된 테스트 계획에 `baseline: green` 이 없다. 이 PR 에서 아홉 TC 가운데 green 인 것이 있으면 task 글로 풀지 않고 PR 본문에 적어 멈춘다(`plan-qa-04`).
- TC-002 의 문장 경계 기대값은 사람이 적은 목록이다. `splitFortuneSentences` 를 불러 기대값을 만들지 않는다(ADR-0016 2절).
- TASK-5 는 이 task 뒤에 아홉 TC 로 검증한다(TASK-5 deps).
