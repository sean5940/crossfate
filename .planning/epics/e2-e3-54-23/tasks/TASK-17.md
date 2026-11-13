<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-07
last-reviewed: 2026-11-07
status: done
epic-key: e2-e3-54-23
task-id: TASK-17
deps: [TASK-0m, TASK-4, TASK-16]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-e2-e3-54-23-010, REQ-e2-e3-54-23-012, REQ-e2-e3-54-23-014, UX-e2-e3-54-23-01, UX-e2-e3-54-23-02]
tested-by: [TC-e2-e3-54-23-014, TC-e2-e3-54-23-016, TC-e2-e3-54-23-020, TC-e2-e3-54-23-021, TC-e2-e3-54-23-024]
decided-by: [ADR-0027, ADR-0026, UXDR-0021]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-17.md
  - .planning/epics/e2-e3-54-23/context/TASK-5.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-5.md
supersedes: TASK-5
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-17-ca78b9411023
---

# TASK-17: 결과 읽기에 E2 시기 특징 칸과 유형 키 칸을 싣고 성격 특징 목록에서 E2·E3 문장을 빼며 결과를 만든 브라우저는 반응 묶음 끝 시기 항목, 다른 브라우저는 유형 다음 timing_block 으로 그리고 반응 API 가 시기 항목 키를 받는다(TASK-5 를 대신한다)

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 2.1(결과 읽기의 시기 특징)·2.2(성격 특징에서 E2·E3 빼기)·2.3(화면 조립)·2.7(필수 칸)과 6절의 `result-reading-source.ts`(같은 판 주석: 기존 유형 이름 칸은 `shownTypeName` 값)·`timing-item.ts`·`assemble.ts`·`ux-key.ts`·`TimingBlock.tsx`·`ReactionList.tsx`(시기 항목 그리기)·결과 페이지 자리, ADR-0026 2.7(저장된 옛 결과)·2.11 다섯째 줄(결과 읽기는 `shownTypeName` 을 그대로 그린다)과 6절의 `timingReadingOf`·`legacy-results.ts`, 화면 명세 UX-e2-e3-54-23-01 default·shared·loading, UX-e2-e3-54-23-02 전 상태(원문 사본 `context/TASK-5.md` 2·3·5절, 바뀐 TC 원문 `context/TASK-15.md` 3절, 이 task 의 차이 `context/TASK-17.md`, `brief.md` 5.1~5.4절). dropped 된 TASK-5 를 대신한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 만든 브라우저에서 성격 특징 3~4개 뒤에 시기 특징 항목 하나가 맞다·아니다와 함께 반응 묶음 끝에 있고 누르면 저장·값 바꾸기·지우기가 된다. 다른 브라우저에서는 유형 이름·그림 바로 다음에 시기 특징 문단 하나가 있다. 바꾸기 전에 만든 결과도 새 정의의 유형 이름(앞말 포함)·유형 키·시기 문장으로 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/results/timing-reading.ts`: `timingReadingOf(input, locale)`(기준 시각 인자 없음, E2 판정 구간과 `timingSentence`).
  - `apps/web/server/result-view/result-reading-source.ts`·`result-reading.ts`: `ResultReading.timing`(`source = { system: 'axis_e2', verdict: band, slot: 0 }`)과 `typeKey`(화면 유형과 같은 키), `isTimingAxisSource`, `personality.features` 에서 E2·E3 출처 문장 빼기(E3 문장은 `personality.others` 로). 유형 이름 칸은 TASK-16 이 바꾼 `shownTypeName(typeKey, splitCountOf(input), locale)` 그대로 두고 다시 셈하지 않는다.
  - `apps/web/server/result-view/timing-item.ts`: `TIMING_ITEM_SYSTEM`·`timingItemKey`·`reactionItemKeysOf`·`TraitAxis`·`TRAIT_AXES`·`traitAxisOfSource`(대응표는 TASK-0a 대응표).
  - 반응 API(ADR-0017 처리 순서 3): 항목 확인을 `reactionItemKeysOf(reading)` 로 바꾼다. 시기 항목 키가 아니면 지금처럼 `unknown_item`.
  - `apps/web/server/result-view/assemble.ts`: `ResultBodyModel.timing`, 창작자면 반응 묶음 끝 시기 항목, 아니면 `timing_block`. `luckDeepEntryShown` 칸은 받아 넘기기만 하고 진입은 그리지 않는다(TASK-6).
  - `apps/web/components/result-layout/ux-key.ts`(`timingUxKey`, `RESULT_BODY_CHUNK_ELEMENTS` 에 `ux.e2_e3_54_23.01.timing_block`), `TimingBlock.tsx`(문단을 `TrackOnFirstView`(event `result_section_view`, params `{ section: 'timing' }`)로 감싼다), `apps/web/components/reactions/ReactionList.tsx`(시기 항목: `02.timing_item > TrackOnFirstView > 02.timing_item_text`, `02.timing_yes`·`02.timing_no`·`02.timing_saved`·`02.timing_clear_hint`·`02.timing_progress`·`02.timing_error`, 기존 `reactionItemReducer` 와 `POST /api/result-reactions`, ko·en 문구는 화면 명세 02 3절). `trait_feedback` 보내기는 TASK-7 이다.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 결과 읽기의 시기 칸을 조립에 넘기고 `<ResultViewTracker typeKey={reading.typeKey} />` 를 결과 본문 안에 둔다(컴포넌트 몸체는 TASK-7). 시각 값은 DESIGN.md 토큰(`brief.md` 5.4절)과 화면 명세 수치를 따른다.
  - 저장된 옛 결과(ADR-0026 2.7): 결과 행·그룹 멤버·궁합·OG 가 유형 키·유형 이름·E2·E3 값을 저장해 화면이 그 값을 읽는 곳(TASK-0a 대응표)을 다시 계산으로 바꾼다. `apps/web/test-support/legacy-results.ts` 의 `seedLegacyResults`(덤프를 `sqliteD1()` 에 넣는다)를 채운다.
  - `apps/web/test-support/timing-sample.ts`: `typeSnapshot` 이 유형 키를 그림 파일 이름 대신 `ResultReading.typeKey` 칸에서 읽게 바꾼다(TASK-11 N절).
  - 결과 화면 그림·Key·덩어리를 박아 둔 비인수 단위 시험(`apps/web/**/__tests__/**`)을 고친다.
  - 필수 칸(ADR-0027 2.7, ADR-0028 7절 ④, 원문 사본 `context/TASK-5.md` 5절): 이 PR 에서 `ResultReading.timing`·`ResultReading.typeKey`(`result-reading-source.ts`)와 `ResultBodyModel.timing`(`assemble.ts`)을 선택 칸에서 필수 칸으로 바꾸고 `assemble.ts` 의 「선택 칸으로 둔다」 주석을 지운다. 같은 PR 안에서 그 타입을 통째로 견주던 비인수 시험(`toEqual`·`toStrictEqual`·스냅숏, 예: `apps/web/server/result-view/__tests__/assemble.test.ts`)을 기존 칸만 견주는 꼴로 고치고 기존 기대값은 바꾸지 않으며, 비인수 시험의 결과 읽기·본문 모델 픽스처 생성 함수가 새 칸을 채우게 한다. `luckDeepEntryShown` 두 자리는 TASK-6 이 필수로 바꾼다. `ReactionListProps.timingItem`·`afterTiming` 은 선택 칸 그대로 둔다.
- 명시적 제외 (non-goals): 앞말·갈림 수와 유형 이름 칸(TASK-16), luck-deep 진입과 목적지 함수·진입 문구(TASK-6), GA4 이벤트 몸체(`ResultViewTracker`·`TrackOnFirstView`·`trait_feedback`, TASK-7), 결제 화면, 성격 설명 접힌 본문에 시기 문장 다시 넣기, 반응 저장소 꼴 변경, 앞 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): result-expectation-gap 의 성격 특징 항목 3~4개·`03.reaction_item` Key·고르기 순서, 접힘 밖 덩어리 5개 이하, 반응 API 의 `unknown_item`, 열람한 유료 본문 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007), 결과 페이지 로딩 표시, TASK-16 이 정한 화면 유형 이름(앞말 포함).

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(같은 결과 읽기 파일에서 기준 시각 흐름을 먼저 정리했다), TASK-16(결과 읽기의 유형 이름 칸을 `shownTypeName` 으로 바꾼다. 그 앞의 TASK-15 가 TC-020·021 을 새 판으로 고쳐 쓴다). TASK-11·3 의 `judgeE2`·`timingSentence`·`typeName` 을 import 한다.
- 외부 자원·결정: TASK-0a 셈에서 E2·E3 를 뺀 특징 수가 3 미만인 유형이 있거나 바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 사람이 있으면 ADR-0027 N절 상류 확인 요청 셋째의 기본값(a, 그대로 둔다)으로 진행하고 PR 본문에 그 수를 적는다. 앞 에픽 렌더 골든(QA 소유)이 `timing_block`·시기 항목이 생긴 것만으로 red 면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 끝낸다(TASK-12·13 과 같은 시험 수정 경로).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-014(두 문맥·지원 언어 판마다 시기 특징 문장 정확히 1, 구간 문장, 나이 숫자 0)·016(시기 항목 정확히 1이 성격 특징 항목 뒤, 맞다·아니다 `aria-pressed="false"`, 항목 키 `axis_e2:<구간>:0`, 저장 `saved`, 다른 키 `unknown_item`)의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-020(옛 결과 덤프 20행이 `shownTypeName` 유형 이름(앞말 포함)·새 유형 키·시기 문장으로 보임)·021(결과 보기 추적 프로브 정확히 1, 유형 키가 화면 유형과 같고 화면 유형 이름이 `shownTypeName` 과 같음)·024(처음 보임 추적 프로브 정확히 1, 안의 Key 가 시기 문장 요소 하나)의 테스트가 모두 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `rg -n "timing\?:|typeKey\?:" apps/web/server/result-view/result-reading-source.ts apps/web/server/result-view/assemble.ts` 가 0줄이다(2절 「필수 칸」). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일(`git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 목록)에 걸린 위반이 0이다.
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(result-expectation-gap 반응 항목·덩어리 시험, TC-e2-e3-54-23-001~009·011~013·015·033·034·035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 2026-11-07 S4a 재계획에서 TASK-5 를 대신해 새로 두었다(INDEX N절). TASK-5 는 「유형 이름 앞말을 화면에서 지울지, TC-020·021 을 앞말 없는 입력으로 한정할지」 로 `needs_human` 에 막혔고 Q-e2-e3-54-23-03 답 「시험 고치기」 로 TC-020·021 의 관측 결과가 `shownTypeName` 대조로 바뀌었다. TASK-5 는 claim 된 박제 문서라 본문·deps 를 고치지 않고 dropped 로 두었다. 범위와 V1·V3·V4 는 TASK-5 와 같고, 1절·2절의 유형 이름 칸 줄·`typeSnapshot` 줄, 3절 선행 TASK-16 과 시험 수정 경로, V2 의 TC-020·021 설명이 새 판이다.
- TASK-5 워커가 남긴 가지(`feat/e2-e3-54-23-TASK-5` 류)에 결과 읽기·조립·시기 항목의 앞선 작업이 있다. 이 task 워커는 그 가지를 참고로 읽을 수 있지만 PR base·브랜치는 이 task 이름으로 새로 연다(TASK-16 머지 뒤 epic root 에서). 옛 PR 을 닫는 일은 사람 몫이다.
- 화면 batch 를 끝낼 때 `ui-quality.md` 5절 출시 전 확인(375·1280 폭, 키보드, 동작 줄이기, 빈·로딩·오류 상태)을 개발 서버에서 보고 구현 문서에 적는다. 시기 항목 저장됨 표시는 gold 글자가 아니라 gold-soft 글자다(DESIGN.md U-15, UXDR-0021 N절).
- 시기 항목은 `TrackOnFirstView` 로 감싸지만 이 task 에서 그 컴포넌트는 TASK-0a 스텁(자식만 그림)이다. 이벤트가 실제로 나가는지는 TASK-7 의 TC-025 가 본다.

### blocked 사유 (2026-11-08)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 멈춘 이유: 구현과 게이트는 green 이고 draft PR #426 을 열었지만 앞 에픽 렌더 골든 넷이 의도한 새 화면 요소 때문에 red 라 task 3절대로 QA 시험 수정이 필요하다 · 세션 f8696d91-6719-4443-b283-ccbfc85d96a7 · 기록: ultra_run_one (2026-11-08)

### 시험 수정 요청 (2026-11-08)

QA 시험 수정 task TASK-18 를 만들었다. 대상: `test/acceptance/seo-geo-aeo/golden-private.test.ts`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`. 그 PR 은 이 task PR 가지 `feat/e2-e3-54-23-TASK-17` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-08, TASK-18)

QA 시험 수정 task TASK-18 PR #428 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### blocked 사유 (2026-11-08)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #426 (https://github.com/sean5940/crossfate/pull/426) · head 9e20d99 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=9e20d999 tree=b94bb8b754fee6fb80cefe2718acbe613f16e89a tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-08)
