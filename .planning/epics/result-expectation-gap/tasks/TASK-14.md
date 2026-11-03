<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-14
deps: [TASK-0m, TASK-1, TASK-3, TASK-8]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-002, REQ-result-expectation-gap-018]
tested-by: [TC-result-expectation-gap-024, TC-result-expectation-gap-025, TC-result-expectation-gap-026]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-15.md
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-14-770dbd267725
---

# TASK-14: 운세 요약을 올해 운세 글 문장 나누기로 바꾸고 결과 읽기·결과 문구·조립 모델의 꼴을 ADR-0016 새 판에 맞추며 올해 운세 글 문장 수와 기존 정확도 안내를 센다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 Q-result-expectation-gap-30~33 답 뒤 S3 재진입 판 ADR-0016 2절 운세 요약·문장 경계·0문장 글·출생 시각 없음 안내·문구, 6절 `fortune-summary.ts`·`ResultReading`·`ResultBodyModel`·`ResultElement01`·`ResultLayoutMessages`, 그리고 ADR-0019 2절 「올해 운세 글과 운세 요약」·`listYearFortuneTexts`(`context/TASK-0a.md` 2.1·2.4). REQ-result-expectation-gap-002(운세 요약은 올해 운세 글을 나눈 앞쪽 1~3문장), REQ-result-expectation-gap-018(다시 쓴 올해 운세 글이 요약으로 설 수 있다).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 페이지 조립(TASK-5)과 다시 쓴 인수 시험(TASK-15)이 기댈 새 심볼(`splitFortuneSentences`, `pickFortuneSummary(year)` 의 `{ lines, sentenceCount }`, `ResultReading.birthTimeKnown`, `birthTimeNotice` 문구, `birth_time_notice` Key, `ResultBodyModel.paidSaleOpen`)이 epic root 에 있다. 올해 운세 글 값마다 요약 줄이 1줄 이상 나온다는 것을 단위 시험이 지키고, 그 셈을 PR 본문에서 사람이 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/result-view/fortune-summary.ts`: `FORTUNE_SENTENCE_END`·`FORTUNE_SENTENCE_CLOSERS` 상수와 `splitFortuneSentences(text)`(ADR-0016 2절 「문장 경계」 규칙 그대로. 끝 부호 1개 이상 + 닫는 부호 0개 이상 뒤가 공백·줄바꿈·글 끝일 때만 끊고, 줄바꿈은 늘 경계, 줄임표 `…` 는 끝 부호가 아니며, 앞뒤 공백만 걷고 빈 조각은 버린다). `pickFortuneSummary(year)` 는 항목마다 나눈 문장을 이어 앞 `min(3, 길이)` 개를 `lines`(문자열), 전체 수를 `sentenceCount` 로 낸다. 옛 이달 인자·번갈아 모으기·`short` 는 없앤다.
  - `apps/web/server/result-view/result-reading-source.ts`·`result-reading.ts`: `ResultReading.monthFortune` 을 빼고 `birthTimeKnown` 을 더한다(저장된 입력에서 출생 시각을 넣었는지 읽는 칸은 지금 결과 페이지의 「시각 없음 안내」 분기가 쓰는 칸과 같다). `yearFortune` 은 지금 결과 페이지의 올해 칸이 보이는 글과 같은 글이다. 한국어 결과에서 fortune-calendar 올해 단계가 열려 페이지가 ADR-0005 `yearFortuneLine` 을 보이면 `yearFortune` 도 그 글을 따른다(ADR-0016 2절, 이 에픽이 나중에 머지되는 쪽). 그 분기가 `buildResultReading` 의 인자(입력·로캘·기준 시각)만으로 정해지지 않으면 분기를 넣지 말고 PR 본문에 그 사실과 페이지 쪽 분기 자리를 적는다(TASK-5 가 페이지에서 맞춘다).
  - `sentence-sources.ts`·`apps/web/server/results/korean-sentences.ts`·`selection-snapshot.ts`: `monthFortune` 을 읽는 곳을 고친다. 선택 스냅숏은 골든과 구획 id 목록이 같아야 하므로(TC-024) `month_fortune` 구획을 빈 출처·빈 글 목록 그대로 계속 낸다. 골든 `selection-base.json` 은 다시 뽑지 않는다.
  - `korean-sentences.ts` 에 `listYearFortuneTexts(locale)`(문장 고르는 규칙이 올해 운세 글로 고를 수 있는 사전 값 전부, 위 `yearFortuneLine` 분기가 있으면 그 값도)를 더한다.
  - `apps/web/components/result-layout/messages.ts` 와 `apps/web/i18n/{ko,en}/` 의 `resultLayout.*`: `fortuneSummaryTitle` 을 `올해의 운세`·`Your year ahead` 로, `birthTimeNotice` 를 더한다(값은 `context/TASK-0a.md` 2.1 6절 주석, ko·en 둘 다, 한쪽 값으로 채우지 않는다). 다른 켠 로캘 파일이 같은 키를 요구하면 그 로캘의 지금 대체 규칙을 따른다.
  - `apps/web/components/result-layout/ux-key.ts`: `ResultElement01` 에 `birth_time_notice`.
  - `apps/web/server/result-view/assemble.ts`: `ResultBodyModel` 에 `fortuneSummary.birthTimeNotice`·`paidSaleOpen`, `assembleResultBody` 입력에 `paidSaleOpen` 을 더한다(꼴만. 몸체 채우기는 TASK-5). 타입이 맞도록 지금 스텁이 새 칸의 기본값(`null`·`false`)을 낸다.
  - `ResultLoadingIndicator.tsx`: 운세 요약 자리표시가 줄을 그리면 줄을 그리지 않은 칸 하나로 바꾼다(ADR-0016 2절 불러오는 중).
  - 비인수 단위 시험(경로에 `acceptance` 없음, TC-ID 없음): `splitFortuneSentences` 를 테스트 계획 TC-002 의 경계 사례 (가)~(마)와 `R_FOUR`·`R_TWO` 글로, 기대값은 사람이 적은 목록으로 본다(함수를 오라클로 쓰지 않는다). `pickFortuneSummary` 의 `lines`·`sentenceCount`. `listYearFortuneTexts('ko')` 값마다 문장 수 1 이상(ADR-0019 2절). 옛 단위 시험(`messages.test.ts`·`result-reading.test.ts`·`ResultLoadingIndicator.test.tsx`, 고르기 함수 시험)의 이달·`short`·옛 제목 기대값을 새 판으로 고친다.
  - 조건부 사전 수정: `listYearFortuneTexts('ko')` 값 가운데 문장 끝을 줄임표로 맺어 두 문장이 한 줄로 붙는 값이 있으면 그 값의 글만 끝 부호로 맺게 고친다(ADR-0019 2절). 사전 키·목록 길이·순서는 바꾸지 않는다. 고친 값과 앞뒤 글을 PR 본문 표에 적는다.
- 명시적 제외 (non-goals): 결과 페이지(`page.tsx`)·`ResultBody`·`assembleResultBody` 몸체·`en` 의 빈 `paid_slot`·빈 구획 빼기·fortune-calendar 자리(TASK-5), 인수 시험과 그 지원 모듈·골든(`test/acceptance/**`·`integration_test/acceptance/**`, TASK-15·16), 선택 골든 다시 뽑기, 문장 고르는 규칙과 판정 계산, 새 운세 문장 만들기, 다른 운세 문장으로 요약 채우기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 선택 골든 견줌(TC-024·026)과 비인수 골든 단위 시험, 문체 시험(TC-025, 비인수 문체 단위 시험), 반응 항목·항목 키(`pickReactionItems`·`itemKeyOf`), `en` 결과 문장 글, 지금 결과 페이지 렌더.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(결과 읽기·고르기·선택 골든), TASK-3(결과 문구·불러오는 중), TASK-8(한국어 사전 다시 쓰기·문체 단위 시험)
- 외부 자원·결정: `listYearFortuneTexts('ko')` 나 `('en')` 에 문장 수 0 인 값이 있으면 이 task 를 blocked 로 두고 PRD N절대로 CR 로 돌린다(ADR-0016 2절 「0문장 글」). 선택 골든이 바뀌어야만 고칠 수 있으면 멈춘다(ADR-0019 2절).

## 4. 검증 기준

- [ ] V1 [integration]: 2절의 비인수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. `splitFortuneSentences` 시험이 경계 사례 다섯과 `R_FOUR`(4문장)·`R_TWO`(2문장) 글을 사람이 적은 목록과 글자 그대로 견준다는 것을 시험 파일 줄로 PR 본문에 옮긴다.
- [ ] V2 [golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-024·025·026 이 통과하고, `git diff --name-only origin/epic/result-expectation-gap...HEAD -- apps/web/server/results/__fixtures__ test/acceptance integration_test/acceptance` 가 비어 있다(골든과 인수 시험을 고치지 않음).
- [ ] V3 [static]: PR 본문에 표 셋을 싣는다. (1) `listYearFortuneTexts` 의 `ko`·`en` 값 수, `splitFortuneSentences` 문장 수 최소값, 1문장·2문장 값 수, 0문장 값 수(0 이어야 진행). (2) `birthTimeKnown` 을 읽는 저장 칸과 지금 결과 페이지의 시각 없음 안내 문구·자리, 그 문구와 `RESULT_LAYOUT_MESSAGES_KO.birthTimeNotice` 의 글 비교(다르면 남는 옛 문구 키를 계속 쓰는 곳). (3) 줄임표로 맺은 `ko` 올해 운세 값을 고쳤으면 그 키와 앞뒤 글, 없으면 0. 그리고 `yearFortune` 이 fortune-calendar 올해 단계를 따르는 분기를 어디에 두었는지(또는 TASK-5 로 넘긴 까닭) 한 줄.
- [ ] V4 [static]: `rg -n "monthFortune" apps/web --glob '!**/__fixtures__/**'` 결과가 0줄, `rg -n "short" apps/web/server/result-view/fortune-summary.ts` 가 0줄, `rg -n "올해와 이달|year and month ahead" apps/web` 가 0줄, `rg -n "birth_time_notice" apps/web/components/result-layout/ux-key.ts` 가 1줄 이상이다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 이 task 는 TASK-0a 가 done 이라 ADR-0016 N절이 TASK-0a 에 새로 맡긴 확인(올해 운세 글 문장 수, 출생 시각 칸, 지금 정확도 안내 문구)을 V3 로 맡는다. Product ADR N절에 옮겨 적는 일은 사람 몫이다.
- 인수 시험 TC-002 를 이 task 의 `tested-by` 에 두지 않는다. 그 TC 는 페이지 렌더를 함께 보므로 TASK-5 뒤에야 green 이다. 이 task 는 새 심볼을 먼저 두어 TASK-15 가 다시 쓴 TC 가 import 오류가 아니라 assertion 으로 red 가 되게 한다.
- `assembleResultBody` 몸체를 이 task 에서 채우지 않는다. 채우면 TASK-15 의 red-first 가 흔들리고 TASK-5 범위와 겹친다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 결과 읽기에서 monthFortune 을 빼자 인수 시험 TC-026 이 실패함. 명세가 인수 시험 수정을 막아 판정 필요(draft PR https://github.com/sean5940/crossfate/pull/307) · 세션 55488e20-8b7c-4863-864b-4993391ec152 · 기록: ultra_run_one (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #307 · head e4393be · scope: {"git_only": [], "own": [".planning/epics/result-expectation-gap/impl/TASK-14.md"], "partial": false, "paths": 17, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": "test/acceptance/result-expectation-gap/selection-golden.test.ts", "repo": "source"}]} · 검증: sdlc_task_verify (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: 검증 행이 있는 앞선 task 의 TC 가 이 PR 에서 red 다(래칫) (`regression`)
재개 조건: 깨뜨린 TC 를 green 으로 돌린 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #307 · head bed97e7 · tests: {"assigned": ["TC-result-expectation-gap-024", "TC-result-expectation-gap-025", "TC-result-expectation-gap-026"], "counts": {"TC-result-expectation-gap-004": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-005": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-010": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-011": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-012": {"run"… · 검증: sdlc_task_verify (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #307 · head fb84c4e · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "e215b7d948ddb85812ffab09ec1c4dccfc0dc64e2b9ba3fb7aef23a328b1091e", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1"], "survivors": [], "verdict": "impossible"} · 검증: sdlc_task_verify (2026-11-02)
