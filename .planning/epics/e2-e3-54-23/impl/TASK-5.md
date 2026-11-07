<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-5
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-5.md
  - .planning/epics/e2-e3-54-23/context/TASK-5.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 결과 읽기에 E2 시기 특징 칸을 싣고 성격 특징 목록에서 E2·E3 문장을 빼며 결과를 만든 브라우저는 반응 묶음 끝 시기 항목, 다른 브라우저는 유형 다음 timing_block 으로 그리고 반응 API 가 시기 항목 키를 받는다

## 판정 요약

- 만드는 것: `timingReadingOf`·`timing-item.ts` 구현 → 읽기에 `timing`·`typeKey` 필수 칸 → `ResultBodyModel.timing` 필수와 반응 API 의 시기 키 허용 → 다른 브라우저 `timing_block` → 창작자 반응 묶음 끝 시기 항목 → 결과 보기 추적 자리 → 옛 결과 덤프 시드. 영향 파일 20개(신규 3 수정 17) batch 7개. 화면 batch 는 4·5·6.
- 지금 판정할 것(task V·brief·청사진과 다르게 가는 결정):
  1. 창작자의 `reactions` 는 늘 객체로 바꾼다(ADR-0027 2.3 「창작자면 늘 있다」 와 TC-016). 지금은 특징 3개 미만이면 `null` 이라 시기 항목을 둘 목록이 없다. 그래서 `assemble.test.ts` 66~70행 기존 기대값(`reactions` toBeNull)이 `{ items: [], saved: {} }` 로 바뀐다. task 2절의 「기존 기대값은 바꾸지 않는다」 는 칸 추가에 따른 통째 비교 고치기를 말하므로 이 줄은 ADR 이 정한 동작 변경으로 읽는다. 특징 3개 미만 결과는 실데이터에 없다(1절 A5).
  2. 시각 값은 DESIGN.md(brief 5.4절)의 파스텔 hex 가 아니라 `var(--color-*)` 토큰 이름으로 쓴다. 이 worktree 의 `globals.css` 는 밤하늘 판(`--color-card: #1a1e2c`)이고 파스텔 판은 `design/pastel-tokens` 가지로 병합 전이다. 3:1 테두리 `border` 토큰도 아직 없어 `border-[var(--color-border,var(--color-muted))]` 로 둔다.
  3. 시기 항목의 선택지 모양은 같은 목록의 성격 특징 항목과 다르다. 화면 명세 02 는 반경 12·14px 600·저장됨 gold 2px 테두리+gold-soft 글자+체크이고 지금 `ReactionItem`(03)은 알약·15px bold·gold 채움이다. ADR-0027 2.3 의 「같은 마크업·상태」 는 DOM 구조와 `reactionItemReducer` 로 읽고 클래스만 변형(`variant="timing"`)으로 나눈다. 03 은 앞 에픽 명세라 바꾸지 않는다.
  4. `ResultViewTracker` 는 `result_body` 안이 아니라 `free_result` 래퍼 안(ResultBody 바로 앞)에 둔다. ADR-0027 6절은 「result_body 안」 이다. TC-021 프로브는 `<i>` 를 그리고 앞 에픽 덩어리 시험은 `result_body` 직계 중 덩어리 Key 가 아닌 것을 stray 로 세므로 래퍼 안이어야 프로브 1개와 덩어리 5개 이하가 함께 선다.
  5. 지원 밖 로캘은 한국어 문장으로 읽는다. `TIMING_SENTENCES` 는 ko·en 뿐인데 `AppLocale` 은 9개다. `narrateLocaleOf` 가 `en` 이 아니면 `ko` 로 접는다(페이지 `reportLocale` 과 같은 접기). 근거 문서가 없는 기본값이고 켜진 언어 판이 ko·en 이라 지금은 닿지 않는다.
  6. E2·E3 빼기는 실데이터에서 무동작이다. 특징은 A 영역에서만 오고 출처가 소축 A1~A4 와 영역 문장뿐이다(TASK-0a 대응표 15·16행. 앞 4개에 E2·E3 가 든 표본 0명). ADR-0027 2.2 와 TC-016 단언을 지키는 방어 코드로 두고 주입 문장 단위 시험으로만 본다. PR 본문에 적을 수(특징 수 유형별 최솟값)는 batch 2 시험이 낸다.
- 남은 위험:
  - 화면 유형 이름의 갈림 앞말과 TC-020·021 의 `typeName(typeKey, locale)` 불일치 가능성(미결 1).
  - `TrackOnFirstView`·`ResultViewTracker` 는 스텁이다. 실제 전송은 TASK-7 의 TC-025 가 본다.
  - 화면 batch 4·5 의 개발 서버 확인(375·1280 폭 키보드 동작 줄이기 로딩 오류)은 사람이 보는 기록이라 게이트 밖이다.
  - base 에서 이미 빨간 open-to-unlock 대조 시험 2건(프로젝트 메모리)은 V4 회귀로 세지 않는다.
  - `verify_gate_mapping.py` 는 task 의 `V1 [integration]:` 꼴을 읽지 못해 `GATE_MAPPING=skipped`(형식 밖)로 끝났다. 통과로 세지 않고 4절을 task V1~V4 와 손으로 대조했다. V 네 개가 모두 있고 게이트 값은 unit·widget·integration·static 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. 화면 유형 이름 앞말. `typeBlock.name` 은 `profile.typeName`(`typeNameFor(key 갈림 수)`)이라 갈림 5 이상이면 앞말이 붙는다. 덤프 `before.typeName` 20행 중 14행에 앞말이 있다. TC-020·021 은 앞말 없는 `typeName(typeKey, locale)` 과 같기를 요구한다. 새 정의에서 갈림 수는 줄지만 5 이상이 남는 입력이 시험 입력에 있는지는 돌려 봐야 안다 | 테스트 계획 담당(TASK-0a 미결 마지막 줄과 같은 사안) | 기본값은 앞말 유지다. TASK-12 가 갈라 놓은 앞말 골든이 서야 V4 가 지켜진다. batch 6 끝에 TC-020·021 을 돌려 앞말 때문에 빨간 행이 나오면 batch 7 을 멈추고 blocker 로 올린다. 풀려면 시험을 앞말 없는 입력으로 한정하거나 `typeName` 이 갈림 수를 받게 정해야 한다 |
| 2. 02 모양과 03 모양이 한 목록에 나란히 놓이는 것(판정 3)과 `border` 토큰 대체(판정 2) | 디자이너(S3) 또는 사용자 | batch 5 끝에 개발 서버 375·1280 에서 보고 어색하면 03 을 02 에 맞추는 후속 task 를 올린다. 이 PR 은 02 명세대로 간다 |

## 1. 가정·전제

- A1: 시기 판정은 TASK-3·11 산출을 쓴다. `judgeE2(computeTimingIndicators(input))`(`packages/axes/src/timing/judge.ts:105` `indicators.ts:104`)와 `timingSentence`(`packages/narrate/src/timing.ts:29`). `typeName`(`typeNames.ts:92`)은 시험이 기대값으로 쓴다.
- A2: `ResultReading.typeKey` 는 한국어 다섯 방향 키다. `type32`(영문 코드)는 쓰지 않고 `buildReadingBundle` 이 이미 든 `cross` 로 `typeKeyOf(cross.verdicts)`(`packages/axes/src/keys.ts:66` 프로필 이름이 쓰는 `key` 와 같은 함수)를 부른다. 화면 이름과 추적 매개변수가 같은 키에서 나온다. TC-020 이 견주는 `computeAxes(input).typeKey` 와도 같다(TASK-4·11 의 기준 시각 무관 시험).
- A3: 옛 결과는 이관 없이 다시 계산으로 보인다. TASK-0a 대응표 11행: `StoredReading`·`StoredMatch`(`lib/db/types.ts:14-26`)는 `input` 만 담고 결과·OG·궁합·유료 본문이 요청마다 `crossRead`+`buildProfile` 로 계산한다. ADR-0026 2.7 이 말한 저장 읽기를 바꿀 코드는 없고 이 task 몫은 `seedLegacyResults` 뿐이다. 열람 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007)은 건드리지 않는다.
- A4: 덤프는 QA 소유 `test/acceptance/e2-e3-54-23/__golden__/legacy-results.json`(20행 `source_commit` 7734b7f6 행 모양 `{ id input createdAt before }`)에 있다. 상수 `LEGACY_RESULT_FIXTURES_PATH` 는 스텁 경로를 가리켜 TC-020 존재 단언이 빨갛다. 상수만 이 파일로 맞추고 파일은 고치지 않는다(TASK-0b 구현 문서 N절이 TASK-5 에 맡김).
- A5: 특징은 A 영역 `points`에서 앞 5개를 자르므로 E2·E3 를 빼도 줄지 않는다. 창작자 렌더의 `03.reaction_item` 은 4개이고 목록은 늘 있다. 판정 1 의 빈 목록은 주입 입력 시험으로만 닿는다.
- A6: 새 컨테이너는 없다. 시기 특징은 결과 페이지 라우트 안의 화면 요소다. 모달·바텀시트·별도 라우트는 UX-e2-e3-54-23-01·02 가 둔 적이 없고 시기 문장은 결과 읽기 흐름의 일부라 따로 열 이유가 없다.
- A7: 반응 저장소와 API 응답 꼴은 그대로다. `route.ts` 는 `handleReactionRequest` 를 부를 뿐이라 고치지 않는다. 키 `axis_e2:<구간>:0` 은 `ITEM_KEY_PATTERN` 을 이미 지킨다.
- A8: worktree 라 graphify 를 쓸 수 없다. 관계는 qmd 와 단일 파일 Grep 으로 확인했다(5절).

## 2. 영향 파일

실재는 Read 또는 Grep 으로 확인했다. 신규 3개의 부모 디렉터리도 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/results/timing-reading.ts` | 수정 | 스텁(늘 early)을 `judgeE2`+`timingSentence` 로 구현. `narrateLocaleOf` 추가 | read |
| `apps/web/server/results/__tests__/timing-reading.test.ts` | 신규 | 구간→문장 판정 단위 시험 | read |
| `apps/web/server/result-view/timing-item.ts` | 수정 | 키·`reactionItemKeysOf`·`TRAIT_AXES`·`traitAxisOfSource` 구현. E2/E3 출처 판정 추가 | read |
| `apps/web/server/result-view/__tests__/timing-item.test.ts` | 신규 | 키 형식·빈값·출처 판정 경계 단위 시험 | read |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `timing`·`typeKey` 필수. `isTimingAxisSource` 구현 | read, qmd |
| `apps/web/server/result-view/result-reading.ts` | 수정 | 읽기에 `timing`·`typeKey` 채움. 특징에서 E2·E3 문장 빼기 | read, qmd |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | 키 목록 단언을 기존 칸만 견주게 고침. 새 칸 시험 추가 | read, qmd |
| `apps/web/server/result-view/assemble.ts` | 수정 | `timing` 필수. 창작자 `reactions` 늘 객체. 저장값에 시기 키 포함 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 픽스처 새 칸. 66~70행 기대값 변경. 시기 모델 시험 | read, qmd |
| `apps/web/server/reactions/handle-reaction.ts` | 수정 | 항목 확인을 `reactionItemKeysOf` 로 | read, qmd |
| `apps/web/server/reactions/__tests__/handle-reaction.test.ts` | 수정 | `reading` 에 `timing` 추가(없으면 `store_failed`). 시기 키 시험 | read, qmd |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | `timingUxKey` 구현. 덩어리 상수에 다섯째 Key | read |
| `apps/web/components/result-layout/TimingBlock.tsx` | 수정 | 스텁(null)을 `section>TrackOnFirstView>p` 로 구현 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 다른 브라우저는 `TimingBlock` 창작자는 `timingItem` 전달 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | 모델 `timing`. 덩어리 4→5. 시기 Key·순서 시험 | read, qmd |
| `apps/web/components/reactions/ReactionItem.tsx` | 수정 | `variant="timing"`(Key 02 매핑 02 명세 모양 `TrackOnFirstView`) | read |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | `timingItem` 을 성격 특징 항목 뒤에 그림 | read |
| `apps/web/components/reactions/__tests__/reaction-item-timing.test.tsx` | 신규 | 시기 변형 누르기 흐름 widget 시험 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `ResultViewTracker typeKey` 배치. 경고 조건 정리 | read |
| `apps/web/test-support/legacy-results.ts` | 수정 | 경로 상수를 QA 덤프로. `seedLegacyResults` 구현 | read |

**질문 답**: (1) 스텁 상태 = `timingReadingOf`·`timing-item.ts`·`TimingBlock`·`timingUxKey`(빈 문자열)·덩어리 상수(길이 4)·`isTimingAxisSource`(늘 false)·`seedLegacyResults`(빈 배열)·`TrackOnFirstView`·`ResultViewTracker` 전부 TASK-0a 스텁이다. `ResultReading.timing`·`typeKey`·`ResultBodyModel.timing` 은 선택 칸이다. (2) `judgeE2`·`computeAxes`·`timingSentence`·`typeName` 은 위 A1 위치에 구현돼 있다. (3) 반응 API 는 `app/api/result-reactions/route.ts`(래퍼)와 `handle-reaction.ts:85` 다. 실패는 `failure("unknown_item")` HTTP 400 이고 읽기 로캘은 `"ko"` 고정이다. (4) 필수 전환으로 깨지는 비인수 시험은 `result-reading.test.ts:51`(`Object.keys` 통째 견줌) `assemble.test.ts`(리터럴 둘과 66~70행) `ResultBody.test.tsx`(`modelWith` 리터럴과 「네 덩어리」) `handle-reaction.test.ts`(캐스트 `reading` 에 `timing` 없음)다. (5) A3.

**손대지 말 것**: `test/acceptance/**`·`integration_test/acceptance/**`(QA 소유 덤프 포함). `packages/**`. `TrackOnFirstView`·`ResultViewTracker`·`events.ts` 몸체(TASK-7). `LuckDeepEntry`·`luck-deep-checkout-target`·`timing-messages`·`luckDeepEntryShownFor`·`luckDeepEntryShown` 두 자리(TASK-6). 반응 저장소 세 구현과 `route.ts`. `timingItem?`·`afterTiming?` 선택 칸. 03 Key·고르기 순서·`REACTION_ITEMS_MIN/MAX`. 접힌 성격 설명 본문. 열람 스냅숏과 굳힌 그룹 판. 결과 로딩 표시. TASK-4 의 기준 시각 흐름.

## 3. Commit 로드맵

batch 하나가 한 책임 한 commit 이다. 게이트 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이고 batch 중간은 `--only <시험 파일>` 이다. 판정 순서·null 빈값·경계값·화면 동작을 새로 쓰는 batch 는 새 시험 파일을 검증과 포함 파일에 함께 적었다.

| Batch | 제목 (화면) | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시기 문장 만들기와 시기 항목 키·축 대응 (화면 아님) | `timing-reading.ts` `__tests__/timing-reading.test.ts` `timing-item.ts` `__tests__/timing-item.test.ts` | 새 시험 둘 `--only` |
| 2 | 읽기에 `timing`·`typeKey` 필수와 특징에서 E2·E3 빼기 (화면 아님) | `result-reading-source.ts` `result-reading.ts` `__tests__/result-reading.test.ts` `__tests__/assemble.test.ts`(`readingWith` 만) | `result-reading.test.ts` `--only` 후 `corepack pnpm typecheck` |
| 3 | `ResultBodyModel.timing` 필수와 창작자 `reactions` 늘 객체 그리고 반응 API 시기 키 (화면 아님) | `assemble.ts` `__tests__/assemble.test.ts` `handle-reaction.ts` `__tests__/handle-reaction.test.ts` `ResultBody.test.tsx`(`modelWith` 리터럴만) | 시험 둘 `--only` 후 typecheck |
| 4 | 다른 브라우저의 `timing_block` (화면) | `ux-key.ts` `TimingBlock.tsx` `ResultBody.tsx` `ResultBody.test.tsx` | `ResultBody.test.tsx` |
| 5 | 창작자의 반응 묶음 끝 시기 항목 (화면) | `ReactionItem.tsx` `ReactionList.tsx` `ResultBody.tsx` `ResultBody.test.tsx` `__tests__/reaction-item-timing.test.tsx` | 새 시험과 `ResultBody.test.tsx` 와 인수 `task5-timing-block.test.ts` 전체. 개발 서버 확인 |
| 6 | 결과 보기 추적 자리 (화면 파일 보이는 변화 없음) | `app/[locale]/result/[id]/page.tsx` | 인수 `task5-result-view.test.ts` 의 TC-021. 앞 에픽 `result-expectation-gap` 덩어리·순서 시험 |
| 7 | 옛 결과 덤프 시드 (화면 아님) | `test-support/legacy-results.ts` | 인수 `task5-result-view.test.ts` 전체. 끝에 전체 게이트와 V3·V4 |

경로 머리: `timing-reading.ts` 는 `apps/web/server/results/` `timing-item.ts`·`result-reading*.ts`·`assemble*.ts` 는 `apps/web/server/result-view/` `handle-reaction*` 은 `apps/web/server/reactions/` `ux-key.ts`·`TimingBlock.tsx`·`ResultBody*` 는 `apps/web/components/result-layout/` `ReactionItem`·`ReactionList`·`reaction-item-timing` 은 `apps/web/components/reactions/` 아래다. 시험은 각 `__tests__/` 다.

**구현 요지**
- B1: `timingReadingOf` 는 `judgeE2(computeTimingIndicators(input))` 의 `band` 로 `timingSentence(band narrateLocaleOf(locale))` 를 낸다(기준 시각 인자 없음). `timingItemKey(band)` 는 `itemKeyOf({system: TIMING_ITEM_SYSTEM verdict: band slot: 0})`. `reactionItemKeysOf` 는 `pickReactionItems` 키들+시기 키. `traitAxisOfSource` 는 `axis_e2`→E2 `axis`→소축 `domain`→type. 출처 판정 `isTimingSource` 는 `axis_e2` 이거나 `axis` 의 verdict 가 `/^E[23]_/` 이다. 판정 본체를 `timing-item.ts` 에 둬서 `result-reading.ts` 가 `result-reading-source.ts`(server-only) 를 값으로 import 하는 순환을 피한다.
- B2: 읽기는 `timing={band text source:{system:"axis_e2" verdict: band slot:0}}` 와 `typeKey` 를 채운다. 특징은 E2·E3 출처를 거르고 others 에서는 E2 만 뺀다(E3 는 others 로). `result-reading.test.ts:51` 은 `timing`·`typeKey` 를 걸러 낸 뒤 기존 7개 목록과 견준다. 새 시험은 주입 문장 분배와 합성 표본 604명(ko)의 특징 수 최솟값·`typeKey ∈ TYPE_KEYS` 이고 파일 머리에 `vi.setConfig({ testTimeout: 60_000 })` 를 둔다.
- B3: `reactions = isCreator ? { items saved: items 키+시기 키 중 저장된 것 } : null`. 성격 설명 구획은 `features.slice(items.length)` 그대로. 주석은 `luckDeepEntryShown` 두 자리에만 「TASK-6 이 필수로 바꾼다」 로 남긴다. 핸들러는 `reactionItemKeysOf(reading).includes(itemKey)`.
- B4: `timingUxKey` 는 `ux.e2_e3_54_23.<NN>.<element>`. 덩어리 상수 끝에 `ux.e2_e3_54_23.01.timing_block`. `TimingBlock` 은 `section > TrackOnFirstView(result_section_view {section:"timing"}) > p(timing_text)` 에 `entry`(이 task 는 `null`). 문단은 카드·테두리·버튼 없이 16px 400 `text` 로 바탕에 얹는다. `ResultBody` 는 `type_block` 다음에 `model.reactions === null` 일 때 `TimingBlock` 을 둔다. 창작자 판별은 `model.reactions !== null` 이다.
- B5: `ReactionItem variant="timing"` 은 Key 를 `reaction_item→timing_item` `reaction_text→timing_item_text` `reaction_yes/no→timing_yes/no` `reaction_saved→timing_saved` `reaction_clear_hint→timing_clear_hint` `reaction_progress→timing_progress` `reaction_error→timing_error` 로 바꾸고 문장 `<p>` 만 `TrackOnFirstView` 로 감싼다(성격 항목은 감싸지 않는다. TC-024 가 프로브 1개를 본다). 모양은 02 명세: 문장 16px 선택지 `min-h-11 min-w-[88px] rounded-xl 14px 600` 사이 8px 문장과 12px. 저장됨은 gold 2px(1px 테두리+안쪽 1px 그림자) gold 12% 면 gold-soft 글자 16px 체크 줄 끝 `저장됨` 오류는 16px 경고 아이콘(`aria-hidden`)+`role="alert"` split 14px 600. 요청·reducer·초점 복귀·중복 클릭 잠금은 기존 코드 한 벌을 공유한다. `ReactionList` 는 같은 `space-y-3` 컨테이너에서 성격 항목 다음에 시기 항목을 그린다. `afterTiming` 은 TASK-6 이 그린다. `ResultBody` 는 시기 항목과 성격 항목에 `axis`(`traitAxisOfSource`)를 채워 넘긴다.
- B6: `<ResultViewTracker typeKey={reading.typeKey} />` 를 `free_result` 래퍼 안 `ResultBody` 앞에 둔다. `isCreator && model.reactions === null` 경고는 `reactions.items.length === 0` 기준으로 바꾼다.
- B7: 상수 `test/acceptance/e2-e3-54-23/__golden__/legacy-results.json`. `seedLegacyResults(db)` 는 뿌리에서 JSON 을 읽어 `insert into readings (id nickname input created_at)`(`d1.ts:104` 와 같은 SQL 덤프의 `id`·`createdAt` 사용)로 20행을 넣고 `{ resultId input }` 목록을 낸다.

## 4. 검증 매핑

사람이 눈으로 확인할 것 칸은 V 문구 그대로다. 결과 페이지 렌더는 SQLite D1 샌드박스 인수 시험이 닿고 요소 순서·Key·`aria-pressed` 는 jsdom 정적 렌더가 닿는다. 누른 뒤 상태는 RTL widget 시험이 닿는다. 구간 판정과 키 형식은 순수 함수라 unit 이다. 앞 에픽 `golden` TC 는 같은 인수 실행의 시험이라 integration 행에 든다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2·3 | unit | B1 두 시험: 성별 있음·없음 입력의 `band` 가 `judgeE2` 와 같고 `text` 가 `timingSentence` 와 같음. 지원 밖 로캘은 ko. 키 `axis_e2:<구간>:0`. `reactionItemKeysOf` 가 특징 5개에서 5개(중복 0) 2개에서 1개. 출처 판정 경계(`E2_positive` 참 `E1_positive`·`E20_x` 거짓). B2: `timing.source` 모양과 특징 필터. B3: `saved` 와 `unknown_item` 둘(다른 구간 다른 순번)과 창작자 `reactions` 객체 | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-014(두 문맥·지원 언어 판마다 시기 특징 문장 정확히 1, 구간 문장, 나이 숫자 0)·016(시기 항목 정확히 1이 성격 특징 항목 뒤, 맞다·아니다 `aria-pressed="false"`, 항목 키 `axis_e2:<구간>:0`, 저장 `saved`, 다른 키 `unknown_item`)의 테스트가 모두 통과한다. |
| V1 | 4·5 | widget | `ResultBody.test.tsx`: 반응 묶음 없는 모델에서 `type_block` 바로 다음이 `timing_block` 이고 안에 `timing_text` 하나. 창작자 모델에서 `reaction_list` 안 `timing_item` 하나가 모든 `reaction_item` 뒤이고 버튼 둘이 `aria-pressed="false"`. `reaction-item-timing.test.tsx`: 맞다 누름→`{op:"save" value:"yes" itemKey}` 요청→`aria-pressed="true"`·`timing_saved`·`timing_clear_hint`. 아니다 누름은 값 바꾸기. 같은 쪽 다시 누름은 `clear` | 위와 같음 |
| V1 | 5 | integration | `integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts` 의 TC-014 와 TC-016 | 위와 같음 |
| V2 | 5·6·7 | integration | `task5-timing-block.test.ts` 의 TC-024(두 문맥에서 `first-view` 프로브 1개 `result_section_view` `{"section":"timing"}` 안 Key 하나) `task5-result-view.test.ts` 의 TC-021(batch 6) 과 TC-020(batch 7) | 같은 실행에서 TC-e2-e3-54-23-020(옛 결과 덤프 20행이 새 유형 이름·유형 키·시기 문장으로 보임)·021(결과 보기 추적 프로브 정확히 1, 유형 키가 화면 유형과 같음)·024(처음 보임 추적 프로브 정확히 1, 안의 Key 가 시기 문장 요소 하나)의 테스트가 모두 통과한다. |
| V3 | 7 | static | `.github/workflows/ci.yml` CIC-0001 의 다섯 단계를 순서대로. `rg -n "timing\?:\|typeKey\?:" apps/web/server/result-view/result-reading-source.ts apps/web/server/result-view/assemble.ts` 0줄. `ui_lint.py apps/web` 출력 중 `git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 파일의 위반 0 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "timing\?:|typeKey\?:" apps/web/server/result-view/result-reading-source.ts apps/web/server/result-view/assemble.ts` 가 0줄이다(2절 「필수 칸」). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일(`git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 목록)에 걸린 위반이 0이다. |
| V4 | 7 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 base 와 견줘 base 통과 시험이 빨개지지 않음. jsdom 인수 시험(`result-expectation-gap/reaction-*.test.tsx` 가 `timingItem` 없이 그리는 바꾸기 전 마크업)과 골든 TC 가 이 실행에 든다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 에 인수 경로 없음 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(result-expectation-gap 반응 항목·덩어리 시험, TC-e2-e3-54-23-001~009·011~013·015·033·034·035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. |

## 5. 리스크·트레이드오프

- fan-in (graphify skip 사유: worktree 에서 MCP 를 hook 이 막는다. qmd 와 Grep 으로 센 값이고 호출이 확실한 `buildResultReading` 도 같은 방법으로 셌다):
  - `ResultReading` 소비자는 운영 7곳(생성 `result-reading.ts` `result-reading-source.ts` `assemble.ts` `handle-reaction.ts` `sentence-sources.ts` `timing-item.ts` `test-support/timing-sample.ts`)이고 필수 전환으로 깨지는 리터럴은 비인수 `assemble.test.ts` 한 곳이다. 인수 `env.test.ts` 의 `stubReading` 은 QA 가 이미 채웠다.
  - `buildResultReading` 은 시그니처가 그대로이고 반환 칸만 는다. `assembleResultBody` 호출부는 `page.tsx` 한 곳이다. `ResultBodyModel` 은 3곳이라 batch 3 에서 한 번에 바꾼다.
  - `ReactionList` 는 인수 시험 네 파일(`test/acceptance/result-expectation-gap/reaction-*.test.tsx`)이 직접 그린다. `variant`·`timingItem` 이 없으면 바꾸기 전 마크업이라 호환된다.
  - `RESULT_BODY_CHUNK_ELEMENTS` 를 읽는 인수 시험은 QA 가 뒤 에픽 Key 를 허용하게 이미 고쳤다(`TIMING_BLOCK_CHUNK_KEY` 분기).
- 리스크: 미결 1 때문에 TC-020·021 이 빨갛게 남을 수 있다. 대응: batch 6 끝에 돌려 확인하고 걸리면 batch 7 을 멈춘다. `typeBlock.name` 을 `typeName(typeKey)` 로 바꾸면 TASK-12 의 앞말 골든이 빨개져 V4 가 깨지므로 임의로 바꾸지 않는다.
- 리스크: batch 3 과 4 사이에 창작자 `reactions` 가 객체인데 `ResultBody` 는 옛 조건이다. 특징 3개 미만 입력에서만 제목만 보이고 실데이터에는 그 입력이 없다. batch 4 가 판별을 `reactions !== null` 로 맞춰 닫는다.
- 리스크: `ReactionItem` 이 커진다(약 170→230줄). 대응: 변형별 Key 표와 클래스를 상수로 올리고 동작은 한 벌만 둔다. 더 커지면 시기 변형만 떼되 reducer·요청은 공유한다.
- 리스크: 합성 표본 604명 시험이 느리면 단위 스위트가 길어진다. 대응: 한 파일에서 한 번만 돌리고 1분을 넘기면 유형별 대표 32명으로 줄인다.
- 트레이드오프: E2·E3 빼기 방어 코드는 실데이터 갈래가 없다. 빼면 「특징 출처에 E2·E3 없음」 단언이 구조에만 기대어 특징 고르기가 바뀔 때 조용히 깨지므로 둔다. `ResultViewTracker` 위치(판정 4)는 null 을 그리는 컴포넌트라 이벤트에 영향이 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족 · unit apps/web/server/results/__tests__/timing-reading.test.ts, apps/web/server/result-view/__tests__/timing-item.test.ts (batch 1 몫인 구간 문장·키 형식·출처 판정은 green). TC-014·016 의 integration 은 batch 5 몫이라 not-yet (돌리면 `timingUxKey` 가 빈 문자열이라 red). 커밋 78aa2d61 | skip: worktree 에서 graphify MCP 를 hook 이 막는다. 기존 export 의 시그니처는 그대로고 `narrateLocaleOf`·`isTimingSource` 가 새 export 다. `reactionItemKeysOf`·`timingItemKey` 는 스텁 몸체를 채웠을 뿐 시그니처가 같다 | 판별자 둘을 Edit 으로 임시 변이: `isTimingSource` 정규식 `^E[23]_` 를 `^E[23]` 로 → timing-item 시험 `E20_positive` 단언 red. `narrateLocaleOf` 를 `locale === "ko" ? "ko" : "en"` 으로 → timing-reading 시험 `ja` 단언 red. 둘 다 되돌려 green | 테스트: apps/web/server/results/__tests__/timing-reading.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(성별 없음, 지원 밖 로캘 기본값) · 나머지 2개(성별 있음의 구간 문장, 영어 문장)는 V1 직접 확인이라 종류를 못 댄다<br>테스트: apps/web/server/result-view/__tests__/timing-item.test.ts ← V1 — 케이스 7개 / 경계값 2(특징 2개·E20 대 E2)·단위 변환 0·판정 순서 1(영역 문장은 판정 이름이 E 로 시작해도 시기 출처가 아님)·null 빈값 0 · 나머지 4개는 키 형식·키 5개·소축 대응 V1 직접 확인<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개(it.each 한 줄은 시나리오 하나로 셈), 삭제·합침 없음. 상수와 같은 값으로 허용 목록 전체를 견주던 케이스 하나는 구현을 되읽을 뿐이라 쓰다가 지웠다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 부분 충족 · unit apps/web/server/result-view/__tests__/result-reading.test.ts (`timing.source` 모양, 특징 필터, 합성 표본 604명 `typeKey` 가 TYPE_KEYS 안). 게이트 래퍼 전체(install·test·typecheck·lint·build) green 으로 `timing`·`typeKey` 필수 전환의 타입 검사 통과. TC-014·016·020·021 integration 은 batch 4~7 몫이라 not-yet. 커밋 85a53c70 | skip: worktree 에서 graphify MCP 를 hook 이 막는다. `ResultReading` 의 `timing`·`typeKey` 를 선택에서 필수로 바꿨다. qmd·Grep 으로 센 소비자는 운영 7곳(구현 문서 5절)이고 필수 전환으로 깨진 리터럴은 `assemble.test.ts` 한 곳이라 고쳤다. 전체 typecheck green | 판별자: `distributePersonality` 의 나머지 거르기에서 E2 조건을 임시로 지움 → 「특징에서는 E2·E3 문장을 빼고 나머지에서는 E2 문장만 뺀다」 red. 되돌려 green | 테스트: apps/web/server/result-view/__tests__/result-reading.test.ts ← V1 — 케이스 4개(새로 더함) / 경계값 1(604명의 특징 3개 이상)·단위 변환 0·판정 순서 1(특징 거르기 뒤 나머지 거르기)·null 빈값 1(E2·E3 없는 입력에서 특징 보존과 중복 방지) · 나머지 1개는 `timing.source` 모양 확인. 기존 케이스 1개는 `timing`·`typeKey` 를 걸러 낸 뒤 기존 7개 칸만 견주게 고쳤다<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(시기 칸 모양 1개는 V1 직접 확인)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족 · unit apps/web/server/result-view/__tests__/assemble.test.ts, apps/web/server/reactions/__tests__/handle-reaction.test.ts (시기 모델, 창작자 `reactions` 늘 객체, `saved` 에 시기 키, 다른 구간·다른 순번 키는 `unknown_item`). 게이트 래퍼 전체 green. TC-014·016 integration 은 batch 4·5 가 화면을 채운 뒤라 not-yet. 커밋 481758c6 | skip: worktree 에서 graphify MCP 를 hook 이 막는다. `ResultBodyModel.timing` 을 선택에서 필수로 바꿨다. 소비자는 `assembleResultBody` 호출부 `page.tsx` 한 곳과 `ResultBody.tsx`·`ResultBody.test.tsx`·`assemble.test.ts`(리터럴 둘)이고 모두 batch 안에서 맞췄다. `handle-reaction.ts` 의 `pickReactionItems` 확인은 `reactionItemKeysOf` 로 바꿨다(호출자는 `route.ts` 래퍼 하나) | 판별자 둘: `handle-reaction.ts` 의 항목 확인을 옛 특징 키 비교로 되돌림 → 「시기 항목 키를 저장하면 200 saved」 red. `assemble.ts` 의 `saved` 키 목록에서 시기 키를 뺌 → 「저장된 시기 항목 반응은 saved 에 담긴다」 red. 둘 다 되돌려 green | 테스트: apps/web/server/result-view/__tests__/assemble.test.ts ← V1 — 케이스 2개 더함·1개 기대값 변경 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(특징 2개 창작자의 `reactions` 가 null 에서 `{ items: [], saved: {} }` 로 바뀜. 구현 문서 판정 1)·나머지 2개는 시기 모델과 `saved` 포함 확인<br>테스트: apps/web/server/reactions/__tests__/handle-reaction.test.ts ← V1 — 케이스 2개 더함 / 경계값 1(다른 구간·다른 순번 키)·단위 변환 0·판정 순서 0·null 빈값 0 · 나머지 1개는 시기 키 저장 확인<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개(기대값만 바꾼 1개 포함), 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · widget apps/web/components/result-layout/__tests__/ResultBody.test.tsx (반응 묶음 없는 모델에서 `type_block` 바로 다음이 `timing_block` 이고 안에 `timing_text` 하나. 창작자 모델에는 `timing_block` 없음). TC-014·016 integration 은 batch 5 몫이라 not-yet. 커밋 860fd1e2 | skip: worktree 에서 graphify MCP 를 hook 이 막는다. `timingUxKey` 는 스텁 몸체를 채웠을 뿐 시그니처가 같다. `RESULT_BODY_CHUNK_ELEMENTS` 끝에 Key 하나를 더했고 Grep 으로 센 읽는 곳은 인수 시험 셋(`head-checks.ts`·`page-chunks.test.ts`·`page-order.test.ts`, 모두 `TIMING_BLOCK_CHUNK_KEY` 분기)이고 운영 코드는 0곳이다. `TimingBlock` 반환 타입을 `JSX.Element \| null` 에서 `JSX.Element` 로 좁혔고 호출부는 `ResultBody.tsx` 하나다 | 판별자: `ResultBody` 의 `model.reactions === null` 을 `!== undefined` 로 임시 변이 → 「창작자는 요약·안내 자리·유형·반응 묶음·구획 목록 순서로 다섯 덩어리가 나온다」 red(창작자 직계 자식에 `timing_block` 이 끼어듦). 되돌려 green | 테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V1 — 케이스 2개(1개 고침·1개 더함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(반응 묶음이 없을 때만 시기 덩어리를 그리는 렌더 게이트, 덩어리 안 시기 문단 하나)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 기존 「네 덩어리」 케이스는 개수만 보던 것을 직계 자식 순서 전체로 바꿨다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · widget apps/web/components/reactions/__tests__/reaction-item-timing.test.tsx(맞다 저장·아니다로 값 바꾸기·같은 쪽 다시 눌러 지우기), widget apps/web/components/result-layout/__tests__/ResultBody.test.tsx(창작자 반응 묶음의 성격 항목 셋 뒤 마지막 `timing_item` 하나, 두 버튼 `aria-pressed="false"`), integration integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts 의 TC-014·TC-016 통과. V2 부분 충족 · integration 같은 파일 TC-024 통과(TC-021 은 batch 6, TC-020 은 batch 7 몫). ui_lint 는 batch 4·5 가 바꾼 다섯 파일에 위반 0. 개발 서버 375·1280 확인은 메인이 따로 해서 이 batch 에서 돌리지 않았다. 커밋 c69105ce | skip: worktree 에서 graphify MCP 를 hook 이 막는다. `ReactionItemProps` 에 선택 칸 `variant` 를 더했다(호출부는 `ReactionList.tsx` 하나라 바꿀 곳 없음). `ReactionList` props 는 그대로이고 선택 칸 `timingItem` 을 이제 그린다. `ReactionList` 를 직접 그리는 인수 시험 네 파일(`test/acceptance/result-expectation-gap/reaction-*.test.tsx`)은 `timingItem` 없이 그려 바꾸기 전 마크업이 나오고 batch 6 뒤 인수 전체 실행에서 넷 모두 통과했다 | 판별자 둘: `ReactionList` 의 `timingItem` 렌더를 임시로 끔 → ResultBody 「창작자 모델이면 반응 묶음의 성격 특징 항목 뒤 마지막에 시기 항목 하나가 고르지 않은 채 나온다」 red. `ReactionItem` 시기 변형의 저장됨 Key 를 `reaction_saved` 로 바꿈 → widget 「고르지 않은 시기 항목에서 맞다를 누르면 응답 뒤 맞다가 눌리고 저장됨과 지우기 안내가 보인다」 red. 둘 다 되돌려 green | 테스트: apps/web/components/reactions/__tests__/reaction-item-timing.test.tsx ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3(누른 뒤 나가는 요청의 op·값과 응답 뒤 눌림 상태: 저장, 값 바꾸기, 지우기)<br>테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V1 — 케이스 1개 더함 / 화면 동작 1(창작자 반응 묶음 끝 시기 항목)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. 저장·값 바꾸기·지우기의 op 판정 자체는 `reaction-state.test.ts` 가 unit 으로 보지만 매핑이 시기 변형의 누르기 흐름을 widget 으로 배정했고 세 케이스가 각각 시기 변형의 다른 Key(`timing_yes`·`timing_no`·`timing_saved`)를 관측해 남겼다. 대체 협력자는 fetch 하나다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 미충족 · integration integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts 의 TC-021 red. 추적 프로브 수 1·프로브 유형 키와 읽기 `typeKey` 일치는 통과했고 남은 4줄은 P1(1990-05-17) ko·en 두 문맥의 화면 유형 이름 앞말(미결 1. 「그때그때 다른 구름을 딛는 매」 대 기대 「구름을 딛는 매」)이다. 앞 에픽 result-expectation-gap 덩어리·순서 시험(`page-chunks`·`page-order`) 통과. 전체 게이트 래퍼 green(install·test·typecheck·lint·build, sha 808f5754). 커밋 808f5754 | skip: export 를 바꾸지 않았다. 페이지 안 컴포넌트 배치와 경고 조건만 바꿨다 | 판별자: batch 5 상태(추적 없음)에서 돈 TC-021 이 「result-view 프로브 수 0」 을 포함한 20줄로 red. batch 6 뒤 프로브 수·유형 키 줄이 사라지고 앞말 4줄만 남았다 | 테스트: 미작성 — 추적 배치는 인수 TC-021 이 페이지 렌더로 직접 보고 `page.tsx` 에 뽑을 분기가 없다. 경고 조건 변경은 로그를 남길지 가르는 판정이라 「쓰지 않는 것」 에 든다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 미충족 · integration integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts 의 TC-020 red. 덤프 존재·`source_commit`·20행·성별 있음/없음 단언과 시드 행 수·입력 집합 단언은 통과했다. 남은 실패 13행은 모두 유형 이름 줄 하나뿐이고(화면 이름이 기대 이름 앞에 「그때그때 다른」 또는 「알쏭달쏭한」 을 붙인 꼴. legacy-01·02·05·08·11~15·17~20) 추적 프로브 유형 키와 시기 문장 줄은 20행 모두 0건이다. 앞 말이 안 붙은 7행(03·04·06·07·09·10·16)은 통과한다. 즉 TC-020 의 빨간 원인은 미결 1(`typeNameFor` 갈림 앞말) 하나다. TC-021 도 같은 앞말 4줄(P1 ko·en 두 문맥)로 red. V1·V2(014·016·024)·앞 에픽 덩어리 시험은 통과. TC-017·019 는 TASK-6 몫(진입 문구 틀이 빈 문자열)이라 red. V3·V4 는 이 batch 에서 부분만 확인: 게이트 래퍼 전체 green(sha 414cf987). 인수 전체 실행에서 `test/acceptance/seo-geo-aeo/golden-private.test.ts` TC-seo-geo-aeo-010(에픽 전 `ko` 렌더 골든 스냅숏)이 불일치로 red 다. 원인은 다른 브라우저 결과 페이지에 batch 4 가 더한 `timing_block` 으로 보이나(골든에 `timing_block` 0건) 받은 HTML 전체 diff 는 확인하지 못했고 base 에서 통과하는지도 돌려 보지 못했다. 커밋 414cf987 | skip: export 를 바꾸지 않았다. `LEGACY_RESULT_FIXTURES_PATH` 값만 덤프 경로로 바꾸고 `seedLegacyResults` 몸체를 채웠다. 소비자는 인수 시험 `task5-result-view.test.ts` 한 곳(Grep 으로 확인)이다 | 안 돌림: 이 batch 는 시험 도움 모듈이라 되돌려 볼 운영 판정이 없다. 대신 구현 전에는 경로 상수가 스텁 경로를 가리켜 TC-020 이 존재 단언에서 멈췄고(구현 문서 A4), 구현 뒤에는 시드한 20행이 화면에서 열려 단언이 앞으로 나아간다 | 테스트: 미작성 — 시험 도움 모듈(운영 코드가 import 하지 않음)이라 판정 분기가 없고 20행을 넣는 일만 한다. 인수 TC-020 이 직접 쓴다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md` `~/.ai-config/references/ui-quality.md`. Next 코드를 쓰기 전 `apps/web/node_modules/next/dist/docs/` 의 해당 안내를 읽는다.
- 화면 batch 4·5 끝에 `ui-quality.md` 5절 출시 전 확인(375·1280 폭 키보드 동작 줄이기 빈·로딩·오류)을 개발 서버(`corepack pnpm dev`)에서 보고 6절에 적는다. 확인용 합성 결과는 `apps/web/.data/store.json` 에 지어낸 생년월일로 넣고 커밋하지 않는다. 시기 항목 저장됨 표시는 gold 글자가 아니라 gold-soft 글자다(DESIGN.md U-15 UXDR-0021 N절).
- PR 본문에 적을 수(task 3절): 바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 표본 0명(구조상) 그리고 E2·E3 를 뺀 특징 수 유형별 최솟값(batch 2 시험 값). 3 미만이면 ADR-0027 N절 셋째의 기본값(a 그대로 둔다)으로 진행하고 그 수를 적는다.
- TASK-6 인계: `afterTiming` 은 칸만 있고 안 그린다. 진입은 `reaction_list` 마지막 자식으로 시기 항목과 12px 간격을 둔다. `TimingBlock.entry` 는 `null` 만 넘긴다. TASK-7 인계: `trait_feedback` 보내기와 `ReactionListItem.axis` 필수 전환(값은 이 task 가 채움)과 추적 컴포넌트 몸체.
