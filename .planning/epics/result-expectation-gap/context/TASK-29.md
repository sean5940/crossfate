# TASK-29 설계 사본 — TC-result-expectation-gap-003·004·005 의 Q-result-expectation-gap-40 뒤 판(성격 설명 한 구획은 처음부터 펼친다)

이 파일은 2026-11-25 S4a 재진입(PRD 재승인 뒤)에서 둔 사본이다. TASK-29(QA, `authors` TC-003·004, `tested-by` TC-005)가 따르고 TASK-30(엔지니어)이 2절 TC-004·005 원문을 함께 읽는다. 워커는 Product 를 읽지 못하므로 여기 옮겼다. TC-result-expectation-gap-003·004·005 에 한해 이 파일이 `context/TASK-28.md`·`context/TASK-22.md`·`context/TASK-0b.md` 의 사본을 이긴다. `context/TASK-28.md` 의 TC-003(조건 없이 모두 접힘)은 앞 판이고 이제 따르지 않는다.

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-25T13:35:52+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 4afad8a1316573adc84cdbfc415f5fb1e8bd5b7d | c71fb9e05beb24ab17a5f61a966d154996804a83d196b44b1d45c2efad08bfef |
| epics/result-expectation-gap/prd.md | 96510b0cce6b56bdc3b41186760cc6ef738905d3 | 5f827bb83616a89c6d284568cec66bcb30212625e3df7c39c2d7490ce0173548 |
| decisions/adr/0016-result-page-assembly.md | 0eb2a33e2006ceb68f4d030b106bdd4fa6995921 | 9a8da3b2c7cb7164a9ee9d93dc05fa7dbb14446c8edf64a4ef005af73593d930 |
| decisions/uxdr/0046-personality-open-on-first-render.md | 9874e2fa87925732ca7f8d4f78392b4473b50983 | 13ab4f752f1b400bb4506535947b37f406e57c4a1935439b4509c6f365963fca |

앞 판(`context/TASK-28.md` 1절)의 테스트 계획 blob 은 `3b8c5df…`, PRD 는 `b22ff1b…`, ADR-0016 은 `4ad1000…` 다. 바뀐 까닭은 하나다. Q-result-expectation-gap-40 답(선조치, 추천안 「성격 설명 한 구획은 처음부터 펼친다」)으로 PRD 가 재승인됐다.

## 2. 테스트 계획 원문

### 2.1 1절 「기준 코드」 가운데 처음 펼침·구획 묶음 줄

> - 처음 펼침: 재승인된 AC-result-expectation-gap-003·004·026(Q-result-expectation-gap-40 답 [log:41])과 ADR-0029 2.2 가 같은 조건을 정한다. TC-result-expectation-gap-003·004·035 가 새 AC 글로 판정한다. 판정 함수는 `initiallyOpenSectionKeys` 하나다(ADR-0016 2절 「처음 펼침」).
> - 구획 묶음: `02.section_toggle`·`02.section_body` 는 `02.section_list` 의 자손으로 찾고 묶음 요소(`section_group`)의 직계 자식인지는 보지 않는다. 묶음과 묶음 소제목은 구획이 아니라 구획 수·펼친 구획 수·덩어리 수에 세지 않는다(ADR-0016 2절 「처음 펼침」·「접힘 밖 덩어리 세기」).

### 2.2 1절 「처음 펼침 픽스처」

> - 처음 펼침 픽스처(ADR-0016 2절 「기존 인수 시험 맞추기」 의 「처음 펼침 시험」): `R_OPEN` 은 `READINGS` 를 `R_MAIN` 부터 목록 순서로 훑어 아래 셋을 모두 채우는 첫 결과다. (ㄱ) `pickReactionItems(personality.features)` 가 3개 이상이다. (ㄴ) 창작자 문맥에서도 성격 설명 구획이 남는다(특징 문장 수가 반응 항목 수 n 보다 많거나 `personality.others` 가 1개 이상). (ㄷ) 성격 설명을 뺀 구획(`sections` 가운데 문장이 1개 이상인 문장 구획과 `custom` 구획)이 3개 이상이다. `R_MAIN` 이 셋을 채우면 `R_OPEN` 은 `R_MAIN` 이다. 채우는 결과가 `READINGS` 에 하나도 없으면 시험에서 조건을 풀지 않고 red 로 두고 이 계획을 S3 에서 고친다. 변형 넷은 `withReading` 으로 `R_OPEN` 에서 만든다.
>   - `R_THREE`: `sections` 를 문장이 1개 이상인 문장 구획 앞 둘만 남긴다(구획 목록이 성격 설명과 그 둘, 3개. 펼침 조건의 경계).
>   - `R_TWO_SECTIONS`: `sections` 를 문장이 1개 이상인 문장 구획 앞 하나만 남긴다(구획 목록 2개).
>   - `R_NO_PERSONALITY`: `personality.features`·`personality.others` 를 빈 목록으로 둔다(성격 설명 구획 없음, 구획 목록 3개 이상).
>   - `R_ALL_REACTED`: `personality.features` 를 앞 n 개(`R_OPEN` 의 반응 항목 수)만 남기고 `personality.others` 를 빈 목록으로 둔다. 창작자 문맥에서는 특징 문장이 모두 반응 항목이 되어 성격 설명 구획이 없고 다른 브라우저 문맥에서는 있다.

### 2.3 TC-result-expectation-gap-003 전체

### TC-result-expectation-gap-003 처음 렌더에서 성격 설명 한 구획만 본문이 보이고 그 밖의 구획은 제목만 보인다
verifies: AC-result-expectation-gap-003, AC-result-expectation-gap-023; oracle: integration; baseline: green

- 전제: 사지 않음. 1절 「처음 펼침 픽스처」 의 `R_OPEN` 과 변형 넷(`R_THREE`·`R_TWO_SECTIONS`·`R_NO_PERSONALITY`·`R_ALL_REACTED`). 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
- 동작: 다섯 픽스처를 로캘 둘 × 문맥 둘로 렌더한다(스무 렌더). 렌더마다 그 결과 읽기와 문맥에서 아래 「기대 구획 목록」 규칙으로 기대 제목 목록(성격 설명 구획이 있으면 그 제목 + 나머지 구획 제목)을 만든다. 구매 상태가 판정에 들지 않는지 보려고 `R_OPEN` 을 `ko` 창작자 문맥에서 열기 전·연 구매로도 렌더한다. 따로 `initiallyOpenSectionKeys` 를 0·1·2·3·4·15 로 부른다.
- 세는 법: 렌더마다 `02.section_list` 안의 구획 수 t(`02.section_toggle` 수)와 펼친 구획 수 o(자신과 조상에 `hidden` 이 없는 `02.section_body` 수)를 센다. 구획마다 제목 `02.section_toggle` 의 `aria-expanded` 가 `"true"` 인 것과 그 `aria-controls` 가 가리키는 `02.section_body` 에 `hidden` 이 없는 것이 늘 같이 간다(한쪽만 참인 구획 0개). 그래서 `aria-expanded="true"` 인 `02.section_toggle` 수도 o 다.
- 관측 결과(모든 렌더): `02.section_toggle` 텍스트 목록이 기대 제목 목록과 같은 원소를 같은 개수로 담는다(성격 설명 밖 구획끼리의 차례는 AC 가 정하지 않아 원소로 견준다). 모든 `02.section_toggle` 이 `button` 이고 `aria-controls` 가 가리키는 id 의 요소가 `02.section_body` 이며 제목 버튼과 그 조상에 `hidden` 이 없다(구획마다 제목이 보인다). 모든 `02.section_sentence` 가 `02.section_body` 안에 있다. 읽기의 문장 구획마다 그 문장 글이 그 구획 `section_body` 안에 모두 있다(접힌 구획의 본문도 처음 HTML 에 담긴다). 성격 설명 구획이 있으면 그 본문은 창작자 문맥이면 특징 문장 앞 n 개(반응 항목 수)를 뺀 나머지와 `others` 이고, 다른 브라우저 문맥이면 특징 문장 전부와 `others` 이며 둘 다 원래 순서다. `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list` 와 그 조상에는 `hidden` 이 없다. 처음부터 펼친 구획도 다른 구획과 같은 Key(`02.section_toggle`·`02.section_body`)로 찾고 제목 버튼 텍스트는 제목 글뿐이다(펼쳤다는 것을 알리는 글이 붙지 않는다, UXDR-0046 2절).
- 펼침 갈래(o = 1 이어야 하는 렌더): `R_OPEN` 의 네 렌더, `R_THREE` 의 네 렌더, `R_ALL_REACTED` 의 다른 브라우저 문맥 두 렌더. 먼저 t ≥ 3 이고 텍스트가 그 로캘 `personalityTitle` 인 `02.section_toggle` 이 정확히 하나인지 본다(`R_THREE` 는 t = 3). o = 1 이고, 펼친 그 구획의 `02.section_toggle` 텍스트가 그 로캘 `personalityTitle` 이며 `02.section_list` 안 첫 `02.section_toggle` 이다. 그 밖의 모든 구획은 `aria-expanded="false"` 이고 `02.section_body` 에 `hidden` 이 있다. `R_OPEN` 의 열기 전·연 구매 렌더도 o = 1 이고 펼친 구획이 같은 성격 설명이다.
- 모두 접힘 갈래(o = 0 이어야 하는 렌더): `R_TWO_SECTIONS` 의 네 렌더(t = 2, 첫 `02.section_toggle` 텍스트가 그 로캘 `personalityTitle`), `R_NO_PERSONALITY` 의 네 렌더(t ≥ 3, 텍스트가 `personalityTitle` 인 `02.section_toggle` 0개), `R_ALL_REACTED` 의 창작자 문맥 두 렌더(t ≥ 3, `personalityTitle` 제목 0개, `03.reaction_item` 이 n 개). 이 렌더들은 o = 0 이고 모든 `02.section_toggle` 이 `aria-expanded="false"`, 모든 `02.section_body` 에 `hidden` 이 있다.
- 판정 함수: `initiallyOpenSectionKeys(0)`·`(1)`·`(2)` 가 `[]`, `(3)`·`(4)`·`(15)` 가 `['personality']` 다. 로캘 `en` 렌더가 같은 픽스처의 `ko` 렌더와 t·o 가 같다(AC-result-expectation-gap-023 의 접힘, 언어 판이 판정에 들지 않는다).
- 빈 단언이 아님: 같은 세는 함수가 펼침 갈래에서 1 을, 모두 접힘 갈래에서 0 을 낸다. 어느 한 갈래만 통과하는 구현(늘 펼침, 늘 접힘, 구획 수만 봄, 성격 설명 유무만 봄)은 `R_THREE`·`R_TWO_SECTIONS`·`R_NO_PERSONALITY` 가운데 하나에서 red 다. 이 TC 는 `skip`·`todo` 나 렌더를 보고 갈래를 고르는 분기를 두지 않는다. 어느 렌더가 어느 갈래인지는 위 목록이 픽스처와 문맥으로 미리 정한다.
- 빈 구획(Q-result-expectation-gap-31 답대로 [log:32]): `withReading` 으로 `R_OPEN` 의 문장 구획 하나(`R_EMPTY_SECTION`, 그 id 와 제목을 적어 둔다)의 `sentences` 를 빈 목록으로 바꾼 변형을 `ko` 두 문맥으로 렌더한다. 빈 구획은 구획 수 t 에 들지 않고(빼고 난 뒤의 수로 펼침 조건을 본다, ADR-0016 2절 「처음 펼침」 「세는 수」) 이 변형은 남은 구획이 3개 이상이라 o = 1 로 성격 설명이 펼쳐져 있다. 그 제목의 `02.section_toggle` 이 0개이고 빈 `02.section_body`(`02.section_sentence` 도 다른 자식도 없는 것)가 0개다. 나머지 `02.section_toggle` 텍스트는 원래 읽기의 렌더에서 그 구획 제목 하나만 뺀 것과 같은 원소·개수다. `kind: 'custom'` 구획은 빠지지 않는다. `READINGS` 전부의 렌더에서도 `02.section_sentence` 가 0개인 문장 구획 본문이 없다.
- 기대 구획 목록(Q-result-expectation-gap-35 답대로 [log:36], ADR-0016 2절 「기존 인수 시험 맞추기」): 위 단언의 기대 제목 목록은 그 픽스처 결과 읽기에서 문장이 1개 이상인 문장 구획과 `custom` 구획으로 만든다. 성격 설명 제목은 그 문맥의 성격 설명 본문 문장(창작자 문맥이면 특징 문장 앞 n 개를 뺀 나머지와 `others`, 다른 브라우저 문맥이면 특징 문장 전부와 `others`)이 1개 이상일 때만 목록 맨 앞에 넣는다. 모든 결과에 같은 고정 목록을 적지 않는다. 그래서 성별을 넣지 않은 입력처럼 대운 구획이 만들어지지 않는 결과에 그 구획을 요구하지 않는다. `READINGS` 에 성별 없는 입력이 있으면 그 결과의 `02.section_toggle` 텍스트에 대운 구획 제목이 0건이고 렌더가 오류 없이 끝나는지 본다. 없으면 `withReading` 으로 `R_MAIN` 의 대운 구획 `sentences` 를 빈 목록으로 바꾼 변형이 이 경우를 대신한다(위 빈 구획 단언과 같은 규칙이다).

### 2.4 TC-result-expectation-gap-004 전체

### TC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 그대로이고 처음부터 펼친 구획도 제목을 누르면 접힌다
verifies: AC-result-expectation-gap-004; oracle: widget; baseline: green

- 전제: `FoldedSectionList` 에 `groups`(ADR-0016 6절 `FoldedSectionListProps`) 둘을 넘긴다. 첫 묶음은 `{ id: 'self', heading: '묶음-가', sections: [P, A] }`, 둘째 묶음은 `{ id: 'more', heading: '묶음-나', sections: [B] }` 다. 구획 P·A·B 의 `id` 와 `sectionKey` 는 `personality`·`love`·`work`, `title` 은 `제목-P`·`제목-A`·`제목-B`, `body` 는 각각 `본문-P`·`본문-A`·`본문-B` 글을 담은 `p` 다. `initiallyOpen` 은 P 만 true 이고 A·B 는 false 다(P 가 AC 의 「처음부터 본문이 보이는 성격 설명 구획」, A·B 가 「접힌 구획 A 와 B」). `window.gtag` 를 두지 않는다. 둘째 마운트는 같은 묶음에서 P 의 `initiallyOpen` 만 false 로 바꾼 것이다(모두 접힌 채 여는 갈래).
- 동작(첫 마운트): 차례로 A 의 `02.section_toggle` 을 누른다. A 의 제목을 한 번 더 누른다. A 의 제목을 다시 눌러 펼쳐 둔다. P 의 제목을 누른다. P 의 제목을 한 번 더 누른다. (둘째 마운트): B 의 제목을 누른다.
- 관측 결과(첫 마운트): 렌더 직후 P 본문이 보이고 P 제목이 `aria-expanded="true"`, A·B 본문은 보이지 않고 `aria-expanded="false"` 다(서버 렌더와 같은 처음 모양, TC-result-expectation-gap-003). 첫 누름 뒤 A 본문이 보이고 A 제목이 `aria-expanded="true"`, B 본문은 보이지 않으며 P 는 그대로 보인다. 둘째 누름 뒤 A 본문이 보이지 않고 `aria-expanded="false"`, B 는 숨은 채이고 P 는 보인다. 셋째 누름 뒤 A 가 다시 보인다. 넷째 누름(P) 뒤 P 본문이 보이지 않고 P 제목이 `aria-expanded="false"` 이며 A 는 보이는 채, B 는 숨은 채로 누르기 전과 같다. 다섯째 누름(P) 뒤 P 본문이 다시 보이고 `aria-expanded="true"`, A·B 는 그대로다. 누를 때마다 초점이 누른 버튼에 있다. 다섯 번 누르는 동안 P·A·B 의 `02.section_body` 요소는 DOM 에 그대로 있고(`hidden` 만 바뀐다) 묶음 소제목 `묶음-가`·`묶음-나` 글은 늘 보인다.
- 관측 결과(둘째 마운트): 렌더 직후 세 본문 모두 보이지 않고 세 제목 모두 `aria-expanded="false"` 다. B 를 누른 뒤 B 본문만 보이고 P·A 는 숨은 채다.

### 2.5 TC-result-expectation-gap-005 전체

### TC-result-expectation-gap-005 오프라인에서도 접힌 구획을 펼치면 본문이 보이고 네트워크 요청이 0이다
verifies: AC-result-expectation-gap-005; oracle: widget

- 전제: TC-result-expectation-gap-004 의 첫 마운트 묶음(P 는 처음부터 펼침, A·B 는 접힘). 렌더 뒤 `navigator.onLine` 을 false 로 두고 전역 `fetch`, `XMLHttpRequest.prototype.open`, `navigator.sendBeacon` 을 부르면 reject·throw 하면서 수를 세는 대역으로 바꾼다. `next/navigation` 의 `useRouter` 를 모듈 대체해 `push`·`replace`·`refresh`·`prefetch` 호출을 센다.
- 동작: B 의 제목을 누른다.
- 관측 결과: B 본문이 보이고 `aria-expanded="true"` 다. 누른 동안 `fetch`·`XMLHttpRequest`·`sendBeacon` 호출 수 합이 0이고 라우터 호출 수가 0이다.

### 2.6 5절 epic-20261104 줄

> - epic-20261104 인수 테스트와 그 에픽이 고친 이 에픽 시험 줄(ADR-0029 2.9): 이 에픽은 그 에픽 시험을 건드리지 않고 그 에픽 코드(묶음·소제목, 안내 카드, 다음 행동 덩어리, 유형 먼저 순서)를 되돌리지 않는다(1절 「기준 코드」). 줄마다 다르게 다룬다. 결제 진입 Key 와 진입 도우미의 길(TC-result-expectation-gap-006·007·008, `submitPaidCheckoutEntryForTest`)은 AC-result-expectation-gap-006·007 의 뜻이 그대로라 그 에픽이 `GUIDE_BUTTON` 으로 옮긴 줄이 그대로 서고 이 계획 글도 같은 판이다. 처음 펼침(TC-result-expectation-gap-003·004, TC-result-expectation-gap-035 의 (4))은 AC 가 재승인으로 바뀌어 이 에픽 task 가 새 AC 글로 다시 쓴다(ADR-0016 2절 「기존 인수 시험 맞추기」 의 「처음 펼침 시험」). 순서(TC-result-expectation-gap-001, TC-result-expectation-gap-036 의 첫 요소 자식)는 AC-result-expectation-gap-001 글 그대로이고 그 AC 가 바뀐 뒤에만 고친다. 그 에픽의 「앞 에픽 시험 묶음」(TC-epic-20261104-034)은 이 에픽 인수 시험이 통과해야 green 이라 처음 펼침 몫은 이 고침으로 풀리고 순서 몫은 순서 답 전까지 풀리지 않는다(ADR-0020 7절). 그 TC 의 판정과 TC-ID 는 그 에픽 것이다.

### 2.7 N절 24 요지(TC-003·004·005 에 닿는 줄)

- Q-result-expectation-gap-40 답 [log:41] 은 사람 답이 아니라 선조치다. 사람이 배포 뒤 받지 않으면 PRD 와 ADR-0016 「처음 펼침」, TC-003·004·035 를 함께 되돌린다.
- TC-003 은 펼침 갈래와 모두 접힘 갈래 둘을 픽스처로 미리 갈랐다. 어느 렌더가 어느 갈래인지는 픽스처와 문맥이 정하고 렌더를 보고 고르지 않는다.
- TC-004 는 `FoldedSectionListProps.groups` 꼴과 새 AC-004 글로 다시 썼다. TC-005 는 같은 묶음을 쓰게 전제 한 줄만 고쳤다(단언은 그대로다).
- `baseline: green` 을 TC-003·004·035 링크 줄에 달았다. 이 셋이 보는 동작은 epic-20261104 가 지어 epic root 코드에 이미 있고 이 에픽 S4 는 그 동작의 운영 코드를 바꾸지 않는다. 다시 쓴 시험은 쓰자마자 green 이다. 실패 확인을 건너뛰는 대신 빈 단언을 막는 대조를 글로 두었다(TC-003 의 두 갈래와 경계 픽스처, TC-004 의 둘째 마운트).
- 순서: TC-001 과 TC-036 의 순서 단언은 AC-001 글 그대로 두었다. 지금 코드의 순서가 유형 먼저라 그 줄은 계획 글로는 red 다. 순서 답 전에는 고치지 않는다.
- 확인하지 못한 것(TASK 가 확인한다): `R_MAIN` 이 `R_OPEN` 조건을 채우는지.

## 3. PRD 원문(재승인본)

> ### AC-result-expectation-gap-003 처음 렌더에서 성격 설명 한 구획만 본문이 보이고 그 밖의 구획은 제목만 보인다
> refines: REQ-result-expectation-gap-003
>
> 나머지 구획(운세 요약, 유료 안내 자리, 유형 이름·그림, 반응 항목 말고 남은 구획)이 3개 이상이고 그 가운데 성격 설명 구획이 있는 개인 결과 페이지를 처음 렌더하면 본문 문장이 화면에 보이는 구획은 성격 설명 구획 1개뿐이고, 그 밖의 나머지 구획은 모두 제목이 보이고 본문 문장은 화면에 보이지 않는다. 나머지 구획이 2개인 픽스처와 성격 설명 구획이 없는 픽스처의 결과 페이지를 처음 렌더하면 본문 문장이 화면에 보이는 구획이 0개이고 구획마다 제목이 보인다.

> ### AC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 접힌 채이고 다시 누르면 접힌다
> refines: REQ-result-expectation-gap-004
>
> 접힌 구획 A 와 B 가 있는 결과 페이지에서 A 의 제목을 누르면 A 의 본문이 보이고 B 의 본문은 보이지 않는다. A 의 제목을 한 번 더 누르면 A 의 본문도 보이지 않는다. 같은 페이지에서 처음부터 본문이 보이는 성격 설명 구획의 제목을 누르면 그 본문이 보이지 않고 A 와 B 의 본문은 누르기 전과 같으며, 그 제목을 한 번 더 누르면 성격 설명 본문이 다시 보인다.

## 4. ADR-0016 원문

### 4.1 2절 「처음 펼침」

> - 처음 펼침(REQ-result-expectation-gap-003, AC-result-expectation-gap-003, Q-result-expectation-gap-40 답 [log:41] 으로 재승인된 PRD, UXDR-0046, UX-result-expectation-gap-02 1절 처음 상태 표). 판정은 ADR-0029 2.2·6절의 `initiallyOpenSectionKeys(totalSections)` 하나이고 이 에픽은 규칙을 새로 두지 않는다.
>   - 세는 수. `totalSections` 는 그 렌더의 구획 목록에 실제로 든 구획 수다. 위 「접힌 구획 목록」 의 빈 구획 빼기를 한 뒤에 성격 설명 구획을 넣어 센다. PRD 의 「나머지 구획」(운세 요약·유료 안내 자리·유형 이름·그림·반응 항목을 뺀 구획)과 같은 집합이다. ADR-0027 의 `timing_block` 은 구획 목록의 구획이 아니라 세지 않고 ADR-0029 의 묶음 소제목도 세지 않는다.
>   - 조건. `totalSections` 가 3 이상이고 목록에 성격 설명 구획(`PERSONALITY_SECTION_ID`, 구획 키 `personality`)이 있으면 그 한 구획만 `initiallyOpen` 이 참이다. 2 이하이거나 성격 설명 구획이 없으면 `initiallyOpen` 이 참인 구획이 0개다. 그 밖의 구획은 어느 경우에도 거짓이다. 구매 상태·언어 판·화면 폭은 판정에 들지 않는다.
>   - 문맥마다 따로 센다. 성격 설명 구획 본문은 창작자와 다른 브라우저에서 다르므로(위 「접힌 구획 목록」) 구획이 있는지도 문맥마다 다를 수 있다. 창작자 문맥에서 특징 문장이 모두 반응 항목이 되고 그 밖의 성격 설명 문장이 0개면 성격 설명 구획이 목록에서 빠져 모두 접힌 채 열리고, 같은 결과가 다른 브라우저에서는 펼친 채 열린다(UX-result-expectation-gap-02 empty, UXDR-0046 3절 Negative). 조건을 문맥마다 그대로 적용한 결과이고 따로 맞추지 않는다.
>   - 마크업. 처음 펼친 구획은 서버 렌더 HTML 에서부터 `section_toggle` 이 `aria-expanded="true"` 이고 `section_body` 에 `hidden` 속성이 없다. 그 밖의 구획은 `aria-expanded="false"` 와 `hidden` 이다. 클라이언트 상태의 초깃값을 같은 `initiallyOpen` 에서 얻어 스크립트가 돌기 전과 뒤가 같은 모양이다. 처음 펼친 구획의 제목 줄과 본문은 다른 구획과 같은 요소·Key·클래스이고 「처음부터 펼침」 을 알리는 글·표지·Key·클래스를 더하지 않는다(UXDR-0046 2절).
>   - 누름(REQ-result-expectation-gap-004, AC-result-expectation-gap-004). 처음 펼친 구획도 다른 구획과 같은 `useState` 상태를 쓴다. 제목을 누르면 그 구획만 접히고 한 번 더 누르면 다시 펼쳐지며 다른 구획의 상태는 바뀌지 않는다. 서버를 부르지 않아 오프라인에서도 같다(UX-result-expectation-gap-02 collapsed·offline). ADR-0029 2.2 의 `result_section_open` 이벤트는 처음에 접혀 있던 구획을 처음 펼칠 때만 나가므로 처음 펼친 구획을 접었다 펼쳐도 나가지 않는다. 이 에픽은 그 이벤트 규칙을 바꾸지 않는다.
>   - 불러오는 중 표시는 구획 제목 줄 자리표시만 두고 펼친 본문 자리표시를 두지 않는다(UX-result-expectation-gap-01 loading). `ResultLoadingIndicator` 는 바뀌지 않는다.
>   - 지금 코드. 이 동작은 epic-20261104 가 지어 epic root 코드에 이미 있다(1절 「2026-11-25 사실」). 그래서 이번 판으로 이 에픽 S4 에 생기는 일은 이 조건을 AC-result-expectation-gap-003·004·026 대로 보는 시험을 다시 쓰는 것이고 운영 코드 변경은 없다고 본다(아래 「기존 인수 시험 맞추기」). S4a 첫 task 가 epic root 의 `initiallyOpenSectionKeys` 와 `FoldedSectionList` 가 위 항목들대로인지(특히 서버 렌더 HTML 의 `hidden`·`aria-expanded`, 성격 설명 구획이 없을 때 펼친 구획 0개, 처음 펼친 구획의 접기·다시 펼치기) 확인해 N절에 적는다. 어긋난 줄이 있으면 그 줄만 고치는 task 를 둔다.

### 4.2 2절 「기존 인수 시험 맞추기」 의 「처음 펼침 시험」

> - 처음 펼침 시험(2026-11-25, Q-result-expectation-gap-40 답으로 재승인된 AC-result-expectation-gap-003·004·026). 「처음 렌더에서 모든 구획 본문이 숨어 있다」 를 단언하던 이 에픽 시험 줄(TC-result-expectation-gap-003, TC-result-expectation-gap-004 의 「처음에는 세 본문 모두 보이지 않는다」, TC-result-expectation-gap-035 의 (4))은 새 AC 글로 다시 쓴다. 글은 QA 트랙이 테스트 계획에 정하고 시험 코드는 이 에픽 task 가 고친다. AC 가 PRD 재승인으로 바뀐 것이라 테스트 계획 1절이 적은 「AC 글이 정한 줄은 그 AC 의 CR 승인 뒤에만 고친다」 조건이 채워졌다.
>   - 픽스처는 6절의 기존 칸만으로 만든다. 성격 설명 펼침 갈래는 구획이 3개 이상인 결과 읽기다. 모두 접힘 갈래는 둘이다. 결과 읽기의 `sections` 를 하나만 남긴 변형(구획 목록이 성격 설명과 그 하나, 2개)과 `personality.features`·`personality.others` 를 빈 목록으로 둔 변형(성격 설명 구획 없음, 구획 3개 이상)이다.
>   - 관측은 서버 렌더 HTML 의 `section_toggle` `aria-expanded` 값과 `section_body` 의 `hidden` 유무다. 성격 설명 펼침 갈래는 `hidden` 이 없는 `section_body` 가 1개이고 그 구획의 `section_toggle` 글이 그 로캘 `personalityTitle` 이다. 모두 접힘 갈래는 0개다.
>   - 위젯 시험은 `FoldedSectionList` 에 `initiallyOpen` 이 참인 구획 하나와 거짓인 구획 둘 이상을 넘겨 처음 모양, 접힌 구획 펼치기, 처음 펼친 구획 접기와 다시 펼치기, 다른 구획 상태가 그대로임을 본다(6절 `FoldedSectionListProps`).
>   - epic-20261104 의 「앞 에픽 시험 묶음」(TC-epic-20261104-034)은 이 시험들이 통과해야 green 이다(이 에픽 `discoveries.md` 2026-11-25 TASK-28 줄). 이 고침이 그 TC 의 처음 펼침 몫을 푼다.
>   - 순서를 단언하는 줄(TC-result-expectation-gap-001 과 TC-result-expectation-gap-036 의 순서 단언)은 N절 상류 확인 요청 「결과 본문 순서」 의 답 전에는 고치지 않는다.

### 4.3 6절 `section-groups.ts`·`FoldedSectionList.tsx` 블록

```text
apps/web/server/result-view/section-groups.ts   // ADR-0029 6절이 정본이고 epic-20261104 가 지었다. 이 에픽 시험이 기대는 줄만 옮겼다. 부수 효과 없음
  export type ResultSectionKey = (typeof RESULT_SECTION_KEYS)[number]   // 'personality' 가 성격 설명 구획(PERSONALITY_SECTION_ID)의 키다. 'love'·'work' 등 나머지 값은 ADR-0029 6절 RESULT_SECTION_KEYS
  export type ResultSectionGroupId = 'self' | 'timing' | 'more'
  export function resultSectionKeyOf(sectionId: string): ResultSectionKey
  export function initiallyOpenSectionKeys(totalSections: number): readonly ResultSectionKey[]   // 3 이상이면 ['personality'], 아니면 []. totalSections 는 빈 구획을 뺀 뒤 그 렌더의 구획 목록에 든 구획 수(성격 설명 포함)
  export function buildSectionGroups(sections: readonly FoldedSectionModel[], headings: ResultSectionGroupMessages): readonly SectionGroupModel[]
    // SectionGroupModel.sections 의 원소마다 sectionKey 와 initiallyOpen: boolean 이 있다. initiallyOpen 은 initiallyOpenSectionKeys(전체 구획 수)에 든 키이고 그 구획이 sections 에 있을 때만 true 다. 그래서 true 는 한 렌더에 0개나 1개다

apps/web/components/result-layout/FoldedSectionList.tsx   // 'use client'. sectionKey·initiallyOpen·groups 는 ADR-0029 6절이 더한 칸이고 epic root 코드에 있다
  export interface FoldedSectionProps { id: string; title: string; body: React.ReactNode; sectionKey: ResultSectionKey; initiallyOpen: boolean }   // body 는 서버가 만든 노드. 문장 구획이면 문장마다 data-ux-key=section_sentence
  export interface FoldedSectionGroupProps { id: ResultSectionGroupId; heading: string; sections: readonly FoldedSectionProps[] }
  export interface FoldedSectionListProps { groups: readonly FoldedSectionGroupProps[] }
  export function FoldedSectionList(props: FoldedSectionListProps): JSX.Element
    // Key: section_list(컨테이너) > 묶음(ADR-0029 의 section_group·section_group_heading) > 구획마다 section_toggle(button, aria-expanded, aria-controls, 높이 48px 이상) + section_body(div, id, 접힘 동안 hidden)
    // 처음 렌더(서버 HTML 포함): initiallyOpen 이 true 인 구획은 section_toggle 이 aria-expanded="true" 이고 section_body 에 hidden 이 없다. false 인 구획은 aria-expanded="false" 와 hidden (REQ-result-expectation-gap-003)
    // 펼침 상태는 구획마다 useState 이고 초깃값이 initiallyOpen 이다. 제목을 누르면 그 구획만 뒤집힌다. 처음 펼친 구획도 같다(REQ-result-expectation-gap-004). fetch·router·server action 을 부르지 않는다
    // 2026-11-21 까지의 판은 FoldedSectionListProps { sections } 이고 처음은 모두 접힘이었다. sections → groups 는 ADR-0029 2.9 가 필수 칸으로 바꿨다
```

## 5. S4a 가 Source 에서 본 것 (작업 트리 `epic/result-expectation-gap`, HEAD `b0700865` 머지 #845 뒤, 2026-11-25)

ADR-0016 2절 「처음 펼침」 「지금 코드」 가 S4a 첫 task 에 맡긴 확인을 이 계획 세션이 코드를 읽어서 했다(돌려 보지는 못했다).

| 확인 항목 | 본 것 | 판정 |
|---|---|---|
| `initiallyOpenSectionKeys` | `apps/web/server/result-view/section-groups.ts` 91행. `totalSections >= 3 ? ["personality"] : []` | ADR 대로 |
| `buildSectionGroups` 의 `initiallyOpen` | 96행. `initiallyOpenSectionKeys(sections.length)` 로 키를 얻고 구획마다 `openKeys.includes(sectionKey)`. 성격 설명 구획이 목록에 없으면 참인 구획이 0개다 | ADR 대로 |
| 성격 설명 구획 id 와 키 | 조립 id `personality_features`(`PERSONALITY_SECTION_ID`)가 키 `personality` 로 간다(`SECTION_KEY_OF_ID`) | ADR 대로 |
| 서버 HTML 의 `hidden`·`aria-expanded` | `FoldedSectionList.tsx` 46행 `useState` 초깃값이 `initiallyOpen` 인 구획 id 집합이고 `aria-expanded={open}`·`hidden={!open}` 이 같은 `open` 에서 나온다 | ADR 대로 |
| 처음 펼친 구획의 접기·다시 펼치기 | `toggle` 이 그 id 를 집합에서 빼고 넣는다. 다른 id 는 그대로다. `result_section_open` 은 `initiallyOpen` 구획에서 보내지 않는다 | ADR 대로 |
| `FoldedSectionListProps` 꼴 | 타입은 `{ groups }` 뿐인데 몸체 43행이 `props` 를 캐스팅해 옛 칸 `sections` 를 읽고(`legacySections`) 있으면 묶음 소제목 없이 한 목록으로 그린다(104~110행). 주석은 「인수 시험이 옛 입력을 부르는 동안 둔다(result-expectation-gap 의 folded-sections 시험이 `sections` 로 부른다)」 다 | 6절과 어긋난 줄. TASK-29 가 시험을 `groups` 로 옮긴 뒤 TASK-30 이 걷는다 |
| `FoldedSectionList` 를 부르는 곳 | 운영은 `apps/web/components/result-layout/ResultBody.tsx` 174행 `groups` 하나. 단위 시험 `__tests__/FoldedSectionList.test.tsx` 는 모두 `groups`. `sections` 로 부르는 곳은 `test/acceptance/result-expectation-gap/folded-sections.test.tsx` 62·87행 둘뿐이다 | — |

시험 파일의 지금 모양:

- `integration_test/acceptance/result-expectation-gap/page-order.test.ts`: `it` 둘(TC-001, TC-003). TC-003 `it`(198행부터)은 TASK-28 이 고친 앞 판 글이다. `R_MAIN` 하나만 돌고, 260~263행 `expect.soft` 로 펼친 수 0 을, 272행 모든 토글 `aria-expanded="false"`, 277행 모든 본문 `hidden`, 282행 모든 문장 숨김, 258행 첫 구획 제목이 `personalityTitle` 을 단언한다. `it` 이름 뒷글은 옛 제목(「나머지 구획은 제목만 보이고 본문은 숨어 있다」)이다.
  - 같은 `it` 에 계획이 요구하지 않는 덧단언이 있다: 구획 제목 차례(257·362~365행 `shownOrder` 와 같은 차례), 모델 대조(`assembleUnpurchased`). 처음 펼침과 무관하다. 새 판에서 남겨도 되지만 변형 픽스처에서 맞지 않으면 걷는다(계획 글은 원소·개수만 요구한다).
  - 도우미: `loadRepresentatives`(`head-checks.ts`), `withReading(baseId, patch)`·`resetReadingVariants`·`createReadingSource`·`loadReadings`(`support/reading-fixture.ts`. `patch` 는 값이나 `(base, locale) => 값` 이다), `purchaseStoreFor(state, id)`(`support/store-swap.ts`. 상태 이름 `none`·`before-open`·`opened`), `personalityBodySentences`·`selectReactionItemsFor`(`@/server/result-view/reaction-items`. 화면의 반응 항목은 `selectReactionItemsFor` 가 고른다).
  - TC-001 `it` 에는 지금 코드 순서(유형 먼저)로 적힌 「CR 대기」 줄이 있다. 계획 글과 어긋난 줄이지만 순서 답 전에는 고치지 않는다(4.2 끝 줄). 이 task 범위가 아니다.
- `test/acceptance/result-expectation-gap/folded-sections.test.tsx`: `it` 둘(TC-004, TC-005). 30행 `SECTIONS`(구획 셋, `sectionKey`·`initiallyOpen` 없음)를 `sections` 로 넘긴다. TC-004 는 처음 세 본문 모두 숨음을 단언한다(68행). 이 파일은 jsx 를 `React.createElement` 로 옮기는 머리 주석을 쓴다.
- `test/acceptance/epic-20261104/__golden__/prior-acceptance-inventory.json` 이 위 두 파일의 TC-ID·`total: 2`·`skipped: 0` 을 적어 두고 `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 가 읽는다. `it` 수·TC-ID 앞머리·skip 을 바꾸지 않으면 그 대조는 그대로다.

## N. Notes

- TC-result-expectation-gap-035(`page-chunks.test.ts`)의 새 판은 이 파일 범위가 아니다. `context/TASK-27.md` 6절과 TASK-27 이 맡는다(TASK-25 PR 가지 위).
- `R_OPEN` 과 변형 넷은 `page-order.test.ts` 파일 안 도우미로 둔다(계획 1절이 `withReading` 변형을 테스트 파일 안 도우미로 적었다). TASK-27 이 다른 가지에서 같은 규칙으로 `page-chunks.test.ts` 안에 따로 둔다. 두 파일이 한 가지에 모인 뒤 지원 모듈로 합치는 일은 이 계획에 없다.
