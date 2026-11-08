<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-08
last-reviewed: 2026-11-08
status: draft
epic-key: e2-e3-54-23
task-id: TASK-17
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-17.md
  - .planning/epics/e2-e3-54-23/context/TASK-17.md
  - .planning/epics/e2-e3-54-23/context/TASK-5.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-5.md
supersedes: null
superseded-by: null
---

# Impl: TASK-17 결과 읽기의 시기 특징·유형 키 칸, 성격 특징에서 E2·E3 빼기, 시기 항목·timing_block 그리기, 반응 API 의 시기 항목 키(TASK-5 를 대신한다)

## 판정 요약

- 만드는 것: dropped 된 TASK-5 가지(`origin/feat/e2-e3-54-23-TASK-5` 끝 `ab8b0d06`, 열린 PR #417)가 이미 구현한 코드 20개 파일을 지금 epic root(`d6b4c890`, TASK-16 머지 뒤) 위로 옮긴다. 두 쪽이 함께 바꾼 파일은 `apps/web/server/result-view/result-reading.ts` 하나다. epic root 쪽 변경(`buildProfile(..., splitCountOf(input))`)을 살리고 TASK-5 쪽 변경(`timing`·`typeKey` 칸, E2·E3 거르기)을 얹는다. 새 판에서 더해진 일은 `apps/web/test-support/timing-sample.ts` 의 `typeSnapshot` 이 유형 키를 그림 파일 이름 대신 `reading.typeKey` 에서 읽게 바꾸는 것이다.
- 지금 판정할 것(task V·brief·청사진과 다르게 가는 결정). TASK-5 구현 문서의 판정 1~6 을 그대로 이어받는다.
  1. 창작자의 `reactions` 는 늘 객체다(ADR-0027 2.3 「창작자면 늘 있다」, TC-016). 특징 3개 미만 창작자의 기존 기대값(`reactions` null)이 `{ items: [], saved: {} }` 로 바뀐다. 특징 3개 미만 결과는 실데이터에 없다.
  2. 시각 값은 DESIGN.md 의 hex 가 아니라 `var(--color-*)` 토큰 이름으로 쓴다. 3:1 테두리 `border` 토큰이 없어 `muted` 토큰으로 그린다.
  3. 시기 항목 선택지 모양은 화면 명세 02(반경 12, 14px 600, 저장됨 gold 2px 테두리와 gold-soft 글자)이고 같은 목록의 성격 특징 항목(03, 알약·gold 채움)과 다르다. `ReactionItem` 에 `variant="timing"` 을 두고 DOM 구조·reducer·요청은 한 벌을 쓴다.
  4. `ResultViewTracker` 는 `result_body` 직계가 아니라 `free_result` 래퍼 안 `ResultBody` 바로 앞에 둔다. 앞 에픽 덩어리 시험이 `result_body` 직계의 덩어리 밖 요소를 stray 로 센다.
  5. 지원 밖 로캘은 한국어 시기 문장으로 읽는다(`narrateLocaleOf`). 켜진 언어 판이 ko·en 이라 지금은 닿지 않는다.
  6. E2·E3 빼기는 실데이터에서 무동작이다(특징 출처가 A 영역뿐). ADR-0027 2.2 를 지키는 방어 코드로 두고 주입 문장 단위 시험으로 본다.
- 앞 판의 미결 1(유형 이름 앞말)은 TASK-15·16 이 풀었다. 결과 읽기의 유형 이름 칸은 TASK-16 의 `buildProfile(cross, undefined, locale, splitCountOf(input))` 그대로 두고 다시 셈하지 않는다.
- 남은 위험:
  - TASK-5 batch 7 에서 `test/acceptance/seo-geo-aeo/golden-private.test.ts` TC-seo-geo-aeo-010(다른 브라우저 결과 페이지 렌더 골든)이 red 였다. 다른 브라우저 화면에 `timing_block` 이 새로 생긴 탓이면 task 3절대로 시험 수정 경로(`needs_test_fix`)다. base 에서 통과하는지부터 가린다.
  - `TrackOnFirstView`·`ResultViewTracker` 는 스텁이다. 실제 전송은 TASK-7 의 TC-025 가 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 02 모양과 03 모양이 한 목록에 나란히 놓이는 것(판정 3)과 `border` 토큰 대체(판정 2) | 디자이너 또는 사용자 | 어색하면 03 을 02 에 맞추는 후속 task 를 올린다. 이 PR 은 02 명세대로 간다 |

## 1. 가정·전제

- A1: 시기 판정은 `judgeE2(computeTimingIndicators(input))`(`packages/axes`)와 `timingSentence`(`packages/narrate/src/timing.ts`)를 쓴다.
- A2: `ResultReading.typeKey` 는 `typeKeyOf(cross.verdicts)` 다. 화면 유형 이름(`shownTypeName`)과 추적 매개변수가 같은 키에서 나온다.
- A3: 옛 결과는 이관 없이 다시 계산으로 보인다. 저장 행은 `input` 만 담는다(TASK-0a 대응표 11행). 이 task 몫은 `seedLegacyResults` 다.
- A4: 덤프는 QA 소유 `test/acceptance/e2-e3-54-23/__golden__/legacy-results.json` 이고 `LEGACY_RESULT_FIXTURES_PATH` 만 그 파일로 맞춘다.
- A5: TASK-5 가지의 코드는 TASK-5 구현 문서 6절의 자가검증(batch 1~7, revert-to-red 포함)을 거쳤다. 이 task 는 그 코드를 옮기고 겹친 파일만 합친다. 옮긴 코드의 동작은 같은 시험으로 다시 확인한다.

## 2. 영향 파일

TASK-5 가지의 21개 파일 중 구현 문서(`impl/TASK-5.md`)를 뺀 20개와 새 판의 1개다.

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/server/results/timing-reading.ts` | 수정 | `timingReadingOf` 구현과 `narrateLocaleOf` |
| `apps/web/server/results/__tests__/timing-reading.test.ts` | 신규 | 구간→문장 단위 시험 |
| `apps/web/server/result-view/timing-item.ts` | 수정 | 키·`reactionItemKeysOf`·`TRAIT_AXES`·`traitAxisOfSource`·`isTimingSource` |
| `apps/web/server/result-view/__tests__/timing-item.test.ts` | 신규 | 키 형식·출처 판정 경계 |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `timing`·`typeKey` 필수, `isTimingAxisSource` |
| `apps/web/server/result-view/result-reading.ts` | 수정(합침) | 시기·유형 키 칸, E2·E3 거르기. epic root 의 `splitCountOf` 유지 |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | 기존 칸만 견주기, 새 칸 시험 |
| `apps/web/server/result-view/assemble.ts` | 수정 | `timing` 필수, 창작자 `reactions` 늘 객체, 저장값에 시기 키 |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 픽스처 새 칸, 시기 모델 시험 |
| `apps/web/server/reactions/handle-reaction.ts` | 수정 | 항목 확인을 `reactionItemKeysOf` 로 |
| `apps/web/server/reactions/__tests__/handle-reaction.test.ts` | 수정 | 시기 키 저장·`unknown_item` |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | `timingUxKey`, 덩어리 상수에 `timing_block` |
| `apps/web/components/result-layout/TimingBlock.tsx` | 수정 | `section > TrackOnFirstView > p` |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 다른 브라우저 `TimingBlock`, 창작자 `timingItem` |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | 덩어리 순서·시기 항목 |
| `apps/web/components/reactions/ReactionItem.tsx` | 수정 | `variant="timing"` |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | 성격 항목 뒤 시기 항목 |
| `apps/web/components/reactions/__tests__/reaction-item-timing.test.tsx` | 신규 | 저장·값 바꾸기·지우기 widget |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `ResultViewTracker typeKey`, 경고 조건 |
| `apps/web/test-support/legacy-results.ts` | 수정 | 덤프 경로와 `seedLegacyResults` |
| `apps/web/test-support/timing-sample.ts` | 수정(새 판) | `typeSnapshot` 의 유형 키를 `reading.typeKey` 에서 읽음 |

**손대지 말 것**: `test/acceptance/**`·`integration_test/acceptance/**`, `packages/**`, `TrackOnFirstView`·`ResultViewTracker` 몸체(TASK-7), luck-deep 진입(TASK-6), 반응 저장소, `timingItem?`·`afterTiming?` 선택 칸, 유형 이름 칸(TASK-16).

## 3. Commit 로드맵

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이다.

| Batch | 제목 (화면) | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시기 문장·시기 항목 키와 결과 읽기·본문 모델 필수 칸, 반응 API 시기 키 (화면 아님) | `timing-reading*`·`timing-item*`·`result-reading*`·`assemble*`·`handle-reaction*`·`timing-sample.ts` | 단위 시험 `--only` |
| 2 | 다른 브라우저 `timing_block`, 창작자 시기 항목, 결과 보기 추적 자리 (화면) | `ux-key.ts`·`TimingBlock.tsx`·`ResultBody*`·`ReactionItem.tsx`·`ReactionList.tsx`·`reaction-item-timing.test.tsx`·`page.tsx` | widget 시험 `--only`, 인수 TC-014·016·021·024 |
| 3 | 옛 결과 덤프 시드 (화면 아님) | `legacy-results.ts` | 인수 TC-020, 전체 게이트와 V3·V4 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1·2 | unit·widget·integration | `timing-reading.test.ts`·`timing-item.test.ts`·`assemble.test.ts`·`handle-reaction.test.ts`·`ResultBody.test.tsx`·`reaction-item-timing.test.tsx`, 인수 `task5-timing-block.test.ts` 의 TC-014·016 |
| V2 | 2·3 | integration | 인수 `task5-timing-block.test.ts` TC-024, `task5-result-view.test.ts` TC-020·021 |
| V3 | 3 | static | 게이트 래퍼(CIC-0001 다섯 명령), 필수 칸 grep 0줄, ui_lint 변경 파일 위반 0 |
| V4 | 3 | integration | 인수 전체를 base 와 testcase 이름으로 견줌, 인수 경로 diff 0 |

## 5. 리스크·트레이드오프

- 옮긴 코드가 epic root 의 TASK-14~16 변경과 의미로 부딪칠 수 있다(예: `typeSnapshot` 의 `shownTypeName`). 겹친 파일은 `result-reading.ts` 하나뿐이고 나머지는 게이트와 인수 시험으로 확인한다.
- 다른 브라우저 화면에 `timing_block` 이 생겨 앞 에픽 렌더 골든이 red 일 수 있다. base 와 견줘 새로 빨개진 것이면 고치지 않고 `needs_test_fix` 로 끝낸다(task 3절).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족 · unit 다섯 파일을 래퍼 `--only` 로 돌려 green(`GATE_PARTIAL_RESULT=green files=5`). 구간 문장·키 형식·출처 판정·결과 읽기 시기 칸·본문 모델 시기 칸·반응 API 시기 키 저장과 `unknown_item` 을 본다. TC-014·016 integration 은 batch 2 에서 돌렸다. 합성 표본 604명에서 E2·E3 를 뺀 특징 수는 32개 유형 모두 최솟값 5다(시험에 임시 단언을 넣어 읽고 지웠다). 커밋 2개로 나눴다(커밋 규모 훅이 운영 7파일을 막음): a5ffc9aa, fb52f4bf | skip: worktree 라 graphify 를 부르지 않았다. `ResultReading.timing`·`typeKey` 와 `ResultBodyModel.timing` 을 선택에서 필수로 바꿨고 `timing-item.ts` 스텁 몸체를 채웠으며 `distributePersonality`·`isTimingSource`·`narrateLocaleOf` 를 새로 내보낸다. 필수 전환으로 깨진 리터럴은 마지막 전체 게이트의 typecheck green 으로 확인했다 | 판별자: `isTimingSource` 정규식 `^E[23]_` 를 `^E[2]_` 로 임시 변이 → timing-item 「시기 항목 출처와 E2·E3 소축 문장은 참이고…」 와 result-reading 「특징에서는 E2·E3 문장을 빼고 나머지에서는 E2 문장만 뺀다」 red. 되돌려 green | 테스트: apps/web/server/results/__tests__/timing-reading.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(성별 없음, 지원 밖 로캘)·화면 동작 0 · 나머지 2개는 구간 문장 V1 직접 확인<br>테스트: apps/web/server/result-view/__tests__/timing-item.test.ts ← V1 — 케이스 7개 / 경계값 2(특징 2개, E20 대 E2)·판정 순서 1(영역 문장)·나머지 4개는 키 형식·소축 대응 V1 직접 확인<br>테스트: apps/web/server/result-view/__tests__/result-reading.test.ts ← V1 — 케이스 4개 더함·1개 고침(기존 칸만 견주기) / 경계값 1(604명 특징 3개 이상)·판정 순서 1·null 빈값 1·나머지 1개는 시기 칸 출처 확인<br>테스트: apps/web/server/result-view/__tests__/assemble.test.ts ← V1 — 케이스 2개 더함·1개 기대값 변경(판정 1) / null 빈값 1·나머지 2개는 시기 모델과 saved 확인<br>테스트: apps/web/server/reactions/__tests__/handle-reaction.test.ts ← V1 — 케이스 2개 더함 / 경계값 1(다른 구간·순번 키)·나머지 1개는 시기 키 저장 확인<br>테스트 이름: 제목 19개 대조, 걸린 것 없음(TASK-5 가지 제목 그대로)<br>케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V 대응. 옮긴 시험이라 더하거나 지운 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget apps/web/components/result-layout/__tests__/ResultBody.test.tsx, apps/web/components/reactions/__tests__/reaction-item-timing.test.tsx, integration integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts 의 TC-014·016 green. V2 부분 충족 · integration 같은 파일 TC-024 green, task5-result-view.test.ts 의 TC-021 green(TC-020 은 batch 3). 앞 에픽 result-expectation-gap 인수 23파일 green. ui_lint 는 바꾼 파일 중 `page.tsx:425` caps_label 1건이 걸리나 이 PR 이 건드리지 않은 머리글 줄이다. 개발 서버 375·1280 확인은 이 실행에서 하지 않았다. 커밋 2개로 나눴다: 46d23eaf, f7f908c2 | skip: worktree 라 graphify 를 부르지 않았다. `timingUxKey` 스텁 몸체를 채웠고 `RESULT_BODY_CHUNK_ELEMENTS` 끝에 Key 하나, `ReactionItemProps` 에 선택 칸 `variant` 를 더했고 `TimingBlock` 반환 타입을 좁혔다. 호출부는 batch 안 파일뿐이고 typecheck green | 판별자: `ReactionList` 의 `timingItem` 렌더를 `false &&` 로 임시로 끔 → ResultBody 「창작자 모델이면 반응 묶음의 성격 특징 항목 뒤 마지막에 시기 항목 하나가…」 와 인수 task5-timing-block 3건(TC-014 창작자 문맥·016·024) red. 되돌려 green | 테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V1 — 케이스 2개 더함·1개 고침 / 화면 동작 3(반응 묶음 없을 때만 시기 덩어리, 덩어리 안 문단 하나, 창작자 반응 묶음 끝 시기 항목)<br>테스트: apps/web/components/reactions/__tests__/reaction-item-timing.test.tsx ← V1 — 케이스 3개 / 화면 동작 3(저장, 값 바꾸기, 지우기)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 대체 협력자는 fetch 하나<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · integration task5-result-view.test.ts TC-020·021, task5-timing-block.test.ts TC-024 green. V3 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=f7f908c2`(이 batch 의 시험 도움 모듈은 게이트 범위 밖), 필수 칸 grep 0줄. ui_lint 는 batch 2 칸과 같다. V4 미충족 · `test/acceptance/seo-geo-aeo/golden-private.test.ts` TC-seo-geo-aeo-010 이 스냅숏 불일치로 red. 받은 HTML 은 `type_name` 바로 뒤에 `ux.e2_e3_54_23.01.timing_block` 섹션이 끼어든 꼴이고 유형 이름은 기대와 같다. task 3절대로 시험 수정 경로(needs_test_fix)다. e2-e3-54-23 인수에서 task6-luck-deep-entry·task7-events·task7-result-flow 3파일 9건 red(TASK-6 진입, TASK-7 추적 몸체 몫. base 대조는 못 돌렸다). global-launch 17파일 green. 커밋은 이 행과 같은 커밋 | skip: export 시그니처는 그대로다. `LEGACY_RESULT_FIXTURES_PATH` 값과 `seedLegacyResults` 몸체만 바꿨고 소비자는 인수 시험 task5-result-view.test.ts 하나다 | 판별자: 시드 반복을 `dump.rows.slice(1)` 로 임시 변이 → TC-020 「넣은 행 수: expected 20 but got 19」 red. 되돌려 green | 테스트: 미작성 — 시험 도움 모듈이라 운영 판정이 없고 덤프 20행을 넣는 일만 한다. 인수 TC-020 이 직접 쓴다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

### V4 base 대조와 시험 수정 요청 (메인이 직접 돌림)

- 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 HEAD(3767c315)와 base(`origin/epic/e2-e3-54-23` d6b4c890, `.worktrees/wt-e2-e3-54-23-TASK-17-base`)에서 각각 돌려 실패 testcase 이름으로 견줬다.
- base 에서만 red(이 PR 이 고침) 5건: TC-e2-e3-54-23-014·016·020·021·024.
- 둘 다 red(이 PR 과 무관) 10건: TC-e2-e3-54-23-017·019(TASK-6 진입), 018·022·023·025·026·028·029(TASK-7 추적 몸체), TC-epic-20261102-040(처리방침 골든. 프로젝트 메모리의 base red 와 같은 계열).
- HEAD 에서만 red(새로 빨개짐) 4건: TC-fortune-calendar-025·050·051, TC-seo-geo-aeo-010. 넷 다 「이 에픽 전 렌더와 같다」 를 보는 앞 에픽 골든·렌더 비교다.
- 원인 가르기(커밋하지 않은 탐침): 다른 브라우저 `TimingBlock` 만 `false &&` 로 끄면 025·050 green, 051·seo-010 red. 시기 항목·결과 보기 추적까지 `false &&` 로 꺼도 051·seo-010 red. 세 자리를 JSX 에서 아예 지우면 둘 다 green(`E2` 나머지 거르기를 끈 채). 즉 남은 차이는 새 요소가 React `useId` 트리 위치를 옮겨 접힘 버튼의 `aria-controls`·`id` 값이 바뀐 것이고 그 밖의 마크업 차이는 없다. 탐침은 모두 되돌렸다(`git status` 깨끗).
- 결정: 네 시험은 ADR-0027 2.3(다른 브라우저 유형 다음 `timing_block`, 창작자 반응 묶음 끝 시기 항목)과 6절(결과 보기 추적)이 의도해 바꾼 화면의 옛 기대값이다. task 3절 「앞 에픽 렌더 골든이 `timing_block`·시기 항목이 생긴 것만으로 red 면 고치지 말고 needs_test_fix」 에 따라 시험을 고치지 않고 시험 수정을 요청한다. 계획 원문 위치: `context/TASK-5.md` 2절(ADR-0027 2.3 발췌), task 3절.

- 결정 기록 (2026-11-08, 하네스): `test/acceptance/seo-geo-aeo/golden-private.test.ts`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-18(PR #428)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-18 -->

### 검증 게이트 red 재확인 (2026-11-08, 재개 워커)

- 하네스 검증이 head 9e20d999(트리 b94bb8b7)에서 단위 시험 게이트(`corepack pnpm test --exclude '**/acceptance/**'`) red 로 막았다. 남은 기록에는 어느 시험이 실패했는지가 없다.
- 같은 head·같은 트리에서 래퍼 `gate_verify.sh --base origin/epic/e2-e3-54-23` 를 두 번 이어 돌렸고 두 번 모두 `GATE_VERIFY_RESULT=green checks=5 sha=9e20d999 tree=b94bb8b754fee6fb80cefe2718acbe613f16e89a` 였다.
- 코드가 그대로인 채 결과만 갈렸으므로 AGENTS.md 「검증」 절이 적은 병렬 부하의 간헐 실패(파일 저장소 JSON 읽기, 5초 한도)로 판단한다. 코드는 고치지 않았고 이 기록 커밋으로 검증을 다시 받는다.

## N. Notes

- 옮긴 원본: `origin/feat/e2-e3-54-23-TASK-5` 끝 `ab8b0d06`(merge-base `5d3cb744`). 원본의 자가검증 기록은 그 가지의 `impl/TASK-5.md` 6절이다.
- PR 본문에 적을 수(task 3절): 바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 표본 0명(구조상), E2·E3 를 뺀 특징 수 유형별 최솟값 5(합성 표본 604명, 32개 유형 모두. batch 1 행). 3 미만인 유형이 없어 ADR-0027 N절 셋째 기본값을 쓸 일이 없다.
- TASK-6 인계: `afterTiming` 은 칸만 있고 그리지 않는다. TASK-7 인계: `trait_feedback`·추적 컴포넌트 몸체.
