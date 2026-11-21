<!-- template: task-context/v1.0 -->
# TASK-1 설계 사본 (ADR-0045 2.1~2.3, UXDR-0037, 화면 명세 01)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0045-reaction-slot-and-type-page-overlap.md` / git_blob `d17943f419d65fec8c0f3e1deceaf4671d8e1c09` (2.1·2.2·2.3·6절 발췌)
- 원본: `decisions/uxdr/0037-reaction-slot-subtype.md` / git_blob `816ff62695c965229fae6f21f0b1c9d77d64d0ec` (Decision)
- 원본: `epics/epic-20261116-i2/analytics-spec.md` / git_blob `3a1dcd79120c552629fd1e38de7cc1ac45229544` (EVT-01·02)
- 이 task 가 따르는 TC 원문(TC-epic-20261116-i2-001·002·003·004)은 `context/TASK-0d.md` 3절 사본에 있다(같은 해시 원본). 인수 시험은 TASK-0d 가 이미 썼고 epic root 에 머지돼 있다. 시험 파일을 고치지 않는다.

## 1. 반응 자리 (ADR-0045 2.1)

- 새 규칙: `selectReactionItemsFor(personality)` 가 반응 항목을 고른다(TASK-0a 가 지금 규칙 그대로인 스텁으로 두고 호출처를 이미 바꿔 놓았다).
  1. `base = pickReactionItems(personality.features)`. 비어 있으면 `base` 를 돌려준다.
  2. `personality.features` 에 출처 `system` 이 `SUBTYPE_SYSTEM`(`subtype32`)인 문장이 하나라도 있으면 `selectReactionItems(personality.features)` 그대로다.
  3. 없으면 `personality.others` 의 `SUBTYPE_SYSTEM` 문장 가운데 `source.slot` 이 가장 작은 `c` 를 고른다. `c` 가 있고 `base` 가 비어 있지 않으면 `[...base.slice(0, -1), { itemKey: itemKeyOf(c.source), text: c.text, source: c.source }]` 이다. `c` 가 없으면 `base` 그대로다.
- 후보를 `others` 에서 고르는 것은 UXDR-0037 이 넘긴 「제목줄이냐 설명이냐」 의 답이다. 가장 작은 `slot` 은 공용 목록에서 가장 앞선 세부형 문장이라 한국어와 영어가 같은 항목 키를 낸다. TASK-0a 가 `impl/TASK-0a.md` 에 후보 글이 서술문이 아닌 결과가 있다고 적었으면 둘째로 작은 `slot` 으로 넘기는 규칙을 이 함수에 더하고 `impl/TASK-1.md` 에 적는다.
- 항목 키는 `itemKeyOf` 가 내는 `subtype32:<세부형 코드>:<공용 목록 순번>` 이다. 나눌 수 없는 대유형의 결과는 `subtype32` 출처 문장이 없어 `pickReactionItems` 와 같은 값을 낸다.
- 출처·결과 읽기는 바꾸지 않는다. `ResultReading` 의 문장·출처·순서는 그대로다(REQ-005). 바뀌는 것은 어느 문장이 반응 항목으로 올라가느냐뿐이다.
- 창작자 문맥의 성격 설명 본문 `personalityBodySentences(personality, items)` 는 시그니처·동작 그대로이고 반응 항목 키에 든 문장을 뺀다(`features` 와 `others` 모두). 그래서 후보 문장이 본문에서 빠지고 자리를 내준 특징 문장이 본문에 남는다(UXDR-0037). 본문이 0문장이 되면 구획이 빠지는 지금 규칙(UXDR-0015)을 따른다.
- 반응 API 요청·응답 꼴과 저장소는 고치지 않는다. 자리를 내준 마지막 항목에 이미 저장된 반응은 지우지도 옮기지도 않는다(그 키는 지금 항목 키에서 빠져 새 저장이 `unknown_item` 이다).
- 호출처는 TASK-0a 가 `selectReactionItemsFor(reading.personality)` 로 바꿔 놓았다. 이 task 가 남은 호출처를 찾으면 같이 바꾼다.

## 2. `reaction_view` 와 `variant` (ADR-0045 2.2, analytics-spec EVT-01·02)

- `AnalyticsEventParamMap` 에 `reaction_view: { variant: SubtypeCode }` 를 더한다. `ANALYTICS_EVENT_PARAMS` 에 `reaction_view: ['variant']`. `ANALYTICS_PARAM_VALUES.variant` 는 TASK-0a 가 이미 `SUBTYPE_CODES` 로 넓혔다. `sanitizeEventParams('reaction_view', { variant })` 는 `variant` 가 `SUBTYPE_CODES` 안일 때만 통과하고 아니면 null 이다.
- 값은 그 결과 읽기의 `reading.subtype.code` 다. 나눌 수 없는 대유형의 결과는 `<유형 코드>-1` 이다.
- 보내는 때: 결과를 만든 브라우저에서 반응 항목 묶음이 결과 페이지에 그려질 때 결과를 연 한 번에 한 번이다(UXDR-0037). 스크롤로 화면 안에 들어올 때가 아니다. 새 클라이언트 컴포넌트 `ReactionViewTracker`(`apps/web/components/reactions/ReactionViewTracker.tsx`)가 `TrackOnMount`(ADR-0024, 마운트마다 한 번)로 `reaction_view` 를 보낸다. 결과 본문이 `ReactionList` 를 그리는 자리에서 반응 항목이 1개 이상일 때만 같이 그린다. 다른 브라우저(반응 항목 없음)와 반응 항목이 0개인 결과에는 나지 않는다. `ReactionList` 의 props 는 바꾸지 않는다.
- 동의: 분석 쿠키를 허용하지 않은 방문자에게는 `trackEvent` 가 아무것도 보내지 않는다(ADR-0024). 동의 장치를 바꾸지 않는다. 측정 ID 는 `GA4_MEASUREMENT_ID` 환경 값이고 코드에 값을 적지 않는다.
- `trait_feedback` 은 그대로다. 저장·값 바꾸기 응답을 받은 뒤 한 번, 항목이 세부형 문장이면(`variantOfSource` 가 값을 내면) `variant` 를 더한다. 새 후보 항목은 출처가 `subtype32` 라 저절로 선다.
- 매개변수에 출생 입력(생년월일·성별·출생 시각·출생지)과 결과 아이디가 실릴 칸이 없다.

## 3. 세부형별 집계 (ADR-0045 2.3)

- `tallyReactionsBySubtype(records, period)` 는 기존 `ReactionStore.listReactionRows()` 의 행과 기간 `[from, to)`(ADR-0018 `Period`)만 읽는다. `variantOfItemKey(itemKey)` 가 꼴 `<system>:<verdict>:<slot>` 에서 `system` 이 `subtype32` 이고 `verdict` 가 `SUBTYPE_CODES` 안이면 그 코드, 아니면 `null` 이다.
- 출력은 세부형 코드별 묶음(`subtypes`, 코드 오름차순)과 세부형 코드가 없는 항목 키의 행을 따로 모은 한 묶음(`unclassified`)이다. 묶음마다 `yes`·`no`·`yesRatePercent`(`Math.round(yes / (yes + no) * 10000) / 100`, 합이 0 이면 null)와 항목 키별 줄(항목 키 오름차순)을 둔다. 기간 안에 행이 없는 코드·항목 키는 줄이 없다. 판정 자리가 `A_<쪽>` 인 바꾸기 전 키와 소축 출처 키, 시기 항목 키는 모두 `unclassified` 에 든다.
- 스크립트 `apps/web/scripts/ops/reaction-tally.ts` 에 옵션 `--by-subtype` 을 더한다. 없으면 출력은 지금 그대로다(`formatReactionTally`). 있으면 `formatSubtypeTally` 가 첫 줄에 기간(`formatKst`), 세부형 묶음·`unclassified` 줄, 끝에 JSON 한 줄을 낸다. 종료 코드 규칙은 ADR-0018 그대로다.
- 읽기만 한다. 읽는 칸은 항목 키·값·시각뿐이고 저장소 행을 쓰거나 지우는 호출이 없다. 출력에 결과 아이디·생년월일·성별·출생 시각이 없다.

## 4. 시그니처 (ADR-0045 6절 발췌)

```text
apps/web/server/result-view/reaction-items.ts: selectReactionItemsFor(personality: Pick<ResultReading['personality'], 'features' | 'others'>): readonly ReactionItem[]
apps/web/server/result-view/timing-item.ts: reactionItemKeysOf(reading): readonly string[]   // selectReactionItemsFor(reading.personality) 의 키들 + 시기 항목 키. 시그니처 그대로
apps/web/lib/analytics/events.ts: AnalyticsEventParamMap.reaction_view = { variant: SubtypeCode }
apps/web/components/reactions/ReactionViewTracker.tsx: ReactionViewTracker({ variant }): null   // <TrackOnMount event="reaction_view" params={{ variant }} />
apps/web/server/metrics/subtype-tally.ts: variantOfItemKey, SubtypeTallyItem, SubtypeTallyGroup, SubtypeTallyResult, tallyReactionsBySubtype, formatSubtypeTally
apps/web/scripts/ops/reaction-tally.ts: CLI 인자 --from <ISO 8601 + 오프셋> --to <ISO 8601 + 오프셋> [--by-subtype]
```

필수 게이트 시험(비인수, CIC-0001 안. 이름이 곧 시험 이름): `reaction candidate for every divided result`·`reaction keys match selected items`·`reaction_view params are subtype codes`·`trait_feedback variant is subtype sentence code`·`tally by subtype matches hand count`. 내용은 ADR-0045 6절 마지막 목록이고 요지는 이 task 의 V2 에 적었다.

## 5. 화면 명세 01 의 이 task 몫 (UX-epic-20261116-i2-01)

- 반응 항목 묶음 제목·항목 카드·버튼·저장됨·처리 중·오류 표시는 UX-result-expectation-gap-03 그대로다. 항목은 3개 이상 4개 이하다. 세부형 문장 항목과 그 밖의 항목은 모양이 같다. 표시·배지·안내를 붙이지 않는다(UXDR-0031). 이 증분은 화면의 고정 문구를 바꾸지 않는다.
- 성격 설명 구획 본문(결과를 만든 브라우저): 반응 항목으로 간 문장은 본문에서 빠지고 자리를 내준 특징 문장은 본문에 지금 순서대로 남는다. 다른 브라우저는 성격 절 문장 전부를 지금 순서대로 보인다.
- 이 화면에는 이 에픽이 새로 만든 UX Key 가 없다. 기존 Key(`ux.result_expectation_gap.03.*`)를 바꾸지 않는다.
