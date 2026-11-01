<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: result-expectation-gap
task-id: TASK-4
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 반응 항목 묶음을 응답 뒤에만 바뀌는 눌림 버튼 두 개로 짓고 진행 중·오류·오프라인 상태와 문구를 둔다

## 판정 요약

- 만드는 것: 반응 항목 상태 리듀서(`reactionItemReducer`·`requestFor`)와 ko·en 문구 여덟 값과 클라이언트 `ReactionList`를 만듭니다. 항목마다 맞다·아니다 눌림 버튼이 있고 저장됨·진행 중·오류·오프라인 표시가 붙습니다. 결과 페이지에 끼우는 일은 TASK-5 입니다.
- 지금 판정할 것:
  - 문구 JSON 위치. task 2절과 ADR-0017 2절은 "기존 문구 파일 자리의 `resultReaction.*` 키"라고 적었습니다. 그런데 `ko/ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 아홉 파일을 함께 고쳐야 합니다. 그래서 `open-step` 선례(`i18n/open-step.json`)대로 `apps/web/i18n/result-reaction.json`(ko·en) 한 파일에 둡니다. 키 이름은 ADR 의 여덟 이름 그대로입니다.
  - ko·en 밖 로캘은 ko 문구로 돌립니다(`getOpenStepMessages` 와 같은 방식). ADR-0014 의 "한쪽 값으로 대신 채우지 않는다"와 부딪힐 수 있어 미결 사안에 올렸습니다.
  - UXDR-0016 과 UX-03 의 "흰 바탕에 테두리만"은 이 앱의 어두운 팔레트로 옮깁니다. 바탕은 `--color-card` 이고 테두리는 `--color-line` 입니다. 채운 모양은 `--color-gold` 바탕에 `--color-ink` 글자입니다. brief 5.3·5.6 에 색 지정이 없어 워커 판단으로 정한 값입니다.
  - task V2 는 `[widget]` 이라 적었지만 리듀서와 `requestFor` 는 순수 함수라 게이트를 `unit` 으로 배정했습니다. V3 의 `[static]` 은 문구 일치 시험을 `unit` 으로 배정했습니다.
  - 리듀서는 결과 이벤트(`saved`·`cleared`·`server_failed`·`network_failed`)를 phase 와 관계없이 받습니다. 스텁 주석("saved·cleared 는 idle 과 새 saved")을 글자 그대로 따랐습니다. 요청은 loading 동안에만 나가고 UI 의 `useRef` 잠금이 겹침을 막으므로 늦은 응답이 상태를 잘못 바꾸지 않습니다.
- 남은 위험:
  - V4 의 브라우저 확인(375px·1280px·키보드만·다크 모드)은 무인 워커가 dev 서버를 못 띄워 하지 못합니다. PR 확인 표에 `미확인` 으로 넘깁니다. 이 V 의 `device` 행은 기계 게이트로 세지 않습니다.
  - 색 대비 쌍(오류 글자 `--color-split` 등)은 `ui_lint` 가 못 잡는 조합이 있을 수 있습니다. 위 `미확인` 칸에서 사람이 봅니다.
  - 클라이언트 번들이 서버 모듈을 끌어오지 않도록 `RESULT_REACTIONS_ENDPOINT` 를 import 하지 않고 같은 값을 지역 상수로 둡니다. 값이 어긋나면 batch 3 의 일치 시험이 깨뜨립니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| ko·en 밖 로캘(ja·zh-hant·zh-hans·th·vi·id·ar)의 반응 문구 | 사람(ADR-0014 번역 담당) | 로캘을 켤 때 사전에 항목을 더한다. 그 전까지 ko 로 돌려도 되는지 확인 |
| 어두운 팔레트에서 UXDR-0016 "흰 바탕"을 카드 바탕으로 옮긴 색 선택 | 디자인 확인 | PR 확인 표의 다크 모드·375px 줄을 사람이 채운 뒤 승인 |

## 1. 가정·전제

- A1: 문구 값의 정본은 새 JSON 한 파일입니다. `REACTION_MESSAGES_KO`·`_EN`·`getReactionMessages` 가 그것을 읽습니다. ko 는 `context/TASK-0a.md` 2.2 끝 줄(UXDR-0016 2절)과 글자 그대로 같습니다. en 은 task N절 「반응 문구 en 값」 소절이 정본입니다. 그 출처는 UX-result-expectation-gap-03 3절이고 승인 blob 은 `c5615ee7b8d6b53c82f2060219a96485efe2ba62` 입니다. 이 소절로 "사람이 값을 주기 전에는 blocked" 조건은 채워졌습니다.
- A2: 서버 쪽 route 와 `handleReactionRequest` 와 `RESULT_REACTIONS_ENDPOINT`(TASK-2)는 바꾸지 않습니다. 요청 본문은 `{ resultId, itemKey, op: "save", value }` 또는 `{ resultId, itemKey, op: "clear" }` 입니다. 성공 응답은 `{ status: "saved", itemKey, value, reactedAt }` 또는 `{ status: "cleared", itemKey }` 입니다(`context/TASK-0a.md` 2.2 6절).
- A3: 컨테이너 대안. 이 task 는 화면 안 요소(결과 페이지 안 `section`)만 만듭니다. 라우트·모달·바텀시트는 "결과 본문 안에서 특징 문장 바로 아래에서 답한다"는 UX-03 흐름과 맞지 않고 brief 5.1 이 반응 항목 묶음을 `type_block` 다음 형제로 정했습니다. 끼우는 자리는 TASK-5 입니다.
- A4: 낙관적 표시는 하지 않습니다(UXDR-0016 4절 B 배제). 새 모양은 응답을 받은 뒤에만 그립니다.
- A5: 처리 뒤 초점은 누른 버튼에 둡니다. 누르는 순간 두 버튼이 `disabled` 가 되면 브라우저가 초점을 잃을 수 있습니다. 그래서 loading 이 끝난 뒤 effect 로 누른 버튼에 `focus()` 를 다시 겁니다.
- A6: 항목 하나의 상태는 컴포넌트 안 `useReducer` 가 갖습니다. 서버에서 받은 `saved` prop 은 처음 값으로만 쓰고 이후 prop 변화는 읽지 않습니다(TASK-0b 재열기 TC 는 새로 마운트합니다).
- A7: 체크 표시는 이모지가 아닌 인라인 SVG(`aria-hidden`)로 그립니다. 진행 표시는 `open-step` 의 `animate-spin` 원과 `motion-reduce:animate-none` 을 따릅니다.
- A8: 자동 재전송은 하지 않습니다. `online` 이벤트도 듣지 않습니다(TC-016).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/reactions/reaction-state.ts` | 수정 | TASK-0a 스텁(`return state`·`"save"`)에 전이 다섯과 `requestFor` 몸체를 채운다. 타입 export 는 그대로 | read |
| `apps/web/components/reactions/messages.ts` | 수정 | 빈 문자열 스텁을 JSON 읽기로 바꾸고 `getReactionMessages(locale)` 를 구현한다. `ReactionMessages` 인터페이스는 그대로 | read |
| `apps/web/i18n/result-reaction.json` | 신규 | ko·en 여덟 값. `open-step.json` 과 같은 꼴(최상위 키가 로캘) | read |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | 빈 조각 스텁을 `section` 묶음(제목과 항목 목록)으로 바꾼다. `ReactionListProps` 꼴은 그대로 | read, qmd |
| `apps/web/components/reactions/ReactionItem.tsx` | 신규 | 항목 하나(`reaction_item`)의 상태와 요청과 버튼과 표시. `ReactionList` 가 200줄을 넘지 않게 나눈다 | read |
| `apps/web/components/reactions/__tests__/reaction-state.test.ts` | 신규 | V2: 전이 다섯과 `requestFor` 단위 시험 | read |
| `apps/web/components/reactions/__tests__/messages.test.ts` | 신규 | V3: ko 여덟 값과 en 여덟 값이 글자 그대로 일치하는지 | read |
| `apps/web/components/reactions/__tests__/reaction-endpoint.test.ts` | 신규 | 클라이언트 지역 상수와 `RESULT_REACTIONS_ENDPOINT` 의 일치 | read |

실재 확인: 수정 대상 세 스텁(`reaction-state.ts`·`messages.ts`·`ReactionList.tsx`)과 선례(`i18n/open-step.json`, `components/open-step/{OpenStepReport.tsx,open-step-state.ts,messages.ts,notice-style.ts}`)는 worktree 에서 읽었습니다. `components/reactions/__tests__/` 는 `privacy-page-element.test.ts` 가 이미 있는 디렉터리입니다. 읽기만 하고 고치지 않는 파일은 `apps/web/server/reactions/handle-reaction.ts`(상수와 응답 꼴)와 `apps/web/components/result-layout/ux-key.ts`(`resultUxKey("03", ...)` 가 이미 구현됨)와 `apps/web/app/globals.css`(토큰)입니다.

**손대지 말 것**:
- TASK-2 의 route 계약(요청 본문과 응답 꼴)과 `apps/web/server/reactions/*`, `apps/web/app/api/result-reactions/route.ts`.
- `apps/web/components/result-layout/*`. `ResultBody.tsx` 는 `ReactionMessages` 타입만 import 하므로 이 타입의 꼴을 바꾸지 않습니다.
- `apps/web/i18n/*/ui.json` 아홉 파일. 문구는 새 JSON 으로만 둡니다.
- `test/acceptance/**` 와 `integration_test/**`(TASK-0b 가 만든 인수 테스트). 읽기만 합니다.
- 결과 페이지에 끼우는 일과 창작자 판정(TASK-5).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 반응 항목 상태 전이와 ko·en 문구를 채운다 | `apps/web/components/reactions/reaction-state.ts`, `apps/web/components/reactions/messages.ts`, `apps/web/i18n/result-reaction.json`, `apps/web/components/reactions/__tests__/reaction-state.test.ts`, `apps/web/components/reactions/__tests__/messages.test.ts` | 새 테스트 둘(`reaction-state.test.ts`, `messages.test.ts`). 래퍼 한 줄 |
| 2 | ReactionList 와 ReactionItem 을 지어 TC-010~017 을 통과시킨다 | `apps/web/components/reactions/ReactionList.tsx`, `apps/web/components/reactions/ReactionItem.tsx` | V1 인수 시험 세 파일(4절의 단일 명령). 래퍼 한 줄 |
| 3 | 엔드포인트 상수 일치 시험과 lint·타입·ui_lint 정리 | `apps/web/components/reactions/__tests__/reaction-endpoint.test.ts` 와 batch 1·2 파일 중 lint·`ui_lint` 가 짚은 곳의 보정 | 래퍼 한 줄. `ui_lint` 위반 0 |

batch 설계 근거:
- Batch 1 의 `reactionItemReducer` 는 눌림에서 loading 으로 가는 순서와 실패 때 saved 를 유지하는 전이를 정합니다. 결함 종류 「판정 순서」를 새로 쓰므로 검증 칸에 새 테스트 파일을 적고 포함 파일에도 넣었습니다.
- Batch 2 는 위젯 신설이고 화면에 끼우는 일은 TASK-5 입니다. 위젯 신설과 배치를 나누지 않는 규칙을 어기지 않습니다.
- Batch 2 는 파일 둘이고 각각 200줄 미만으로 씁니다. 넘기면 `ReactionItem` 의 SVG 와 진행 표시를 같은 디렉터리 작은 파일로 떼고 영향 파일 표에 더합니다.

### Batch 1 구현 요지

`reaction-state.ts` 전이는 다음과 같습니다.

```ts
press: state.phase === "loading" 이면 state 그대로. 아니면 { saved: state.saved, phase: "loading" }
saved(value): { saved: value, phase: "idle" }
cleared: { saved: null, phase: "idle" }
server_failed: { saved: state.saved, phase: "error" }
network_failed: { saved: state.saved, phase: "offline" }
requestFor(state, pressed): pressed === state.saved ? "clear" : "save"
```

`messages.ts` 는 `import dictionary from "@/i18n/result-reaction.json"` 으로 JSON 을 읽어 `REACTION_MESSAGES_KO = dictionary.ko` 와 `REACTION_MESSAGES_EN = dictionary.en` 을 냅니다. `getReactionMessages(locale)` 는 `en` 이면 EN 을 그 밖에는 KO 를 냅니다. 사전 조회는 `open-step/messages.ts` 처럼 `Object.hasOwn` 으로 합니다. 기존 스텁의 `Locale as AppLocale` import(`@crossfate/narrate`)는 유지합니다. 화면 문장은 코드에 두지 않고 JSON 에만 둡니다.

### Batch 2 구현 요지

`ReactionList.tsx`('use client')는 `<section 03.reaction_list>` 안에 `<h2 03.reaction_heading>{messages.heading}</h2>` 를 두고 그 아래 항목마다 `<ReactionItem>` 을 그립니다. 항목 간격은 `space-y-3` 입니다.

`ReactionItem.tsx` 는 다음을 맡습니다.
- 바깥 `div role="group" aria-labelledby={textId} aria-busy={loading ? true : undefined}` 에 `03.reaction_item` 을 답니다. 모양은 테두리 칸(`rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-4`)입니다.
- `<p id={textId} 03.reaction_text>{text}</p>` 아래 가로 줄(`flex flex-wrap items-center gap-3`)에 버튼 둘과 줄 끝 슬롯을 둡니다.
- 버튼은 `type="button"`, `aria-pressed={saved === value}`, `disabled={loading}`, `min-h-11 min-w-[88px]`(높이 44px, 최소 너비 88px)입니다. 고르지 않은 모양은 카드 바탕과 `--color-line` 테두리와 `--color-text` 글자입니다. 저장된 모양은 `--color-gold` 바탕과 `--color-ink` 글자에 SVG 체크(`aria-hidden`)가 붙습니다. 저장된 버튼에만 `aria-describedby={hintId}` 를 답니다. loading 중 저장된 버튼은 모양을 그대로 두고 `disabled:opacity-60` 으로 흐리게 합니다. 포커스 링은 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]` 로 늘 보이게 합니다.
- 줄 끝 슬롯. loading 이면 `<span role="status" 03.reaction_progress>` 에 진행 원과 `messages.processing` 을 그립니다. loading 이 아니고 `saved !== null` 이면 `<span 03.reaction_saved>{messages.saved}</span>` 를 그립니다. 그 밖에는 비워 둡니다. 저장된 값은 채운 바탕과 체크와 `저장됨` 글과 `aria-pressed` 가 함께 알립니다.
- 숨김 안내. `saved !== null` 이면 `<span id={hintId} className="sr-only" 03.reaction_clear_hint>{messages.clearHint}</span>` 를 그립니다.
- 오류. phase 가 `error` 나 `offline` 이면 버튼 줄 아래에 `<p role="alert" 03.reaction_error className="... font-semibold text-[var(--color-split)]">` 로 `errorServer` 또는 `errorOffline` 을 그립니다.
- 두 id 는 `useId()` 로 만듭니다.
- 누르기. `const requesting = useRef(false)` 를 둡니다. `onPress(value)` 는 잠금이 걸렸거나 loading 이면 아무것도 하지 않습니다(AC-012). 아니면 잠금을 걸고 누른 버튼 ref 를 `pressedRef` 에 담고 `requestFor(state, value)` 로 op 를 정한 뒤 `dispatch({ type: "press", value })` 를 부르고 `fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body })` 를 보냅니다. `fetch` 가 reject 되면 `network_failed` 입니다. `response.ok` 가 아니면 `server_failed` 입니다. ok 이면 본문을 읽습니다. `status === "saved"` 이고 `value` 가 yes·no 면 `{ type: "saved", value }` 를 보냅니다. `status === "cleared"` 면 `{ type: "cleared" }` 를 보냅니다. 그 밖의 본문은 `server_failed` 입니다. 잠금은 `finally` 에서 풉니다.
- 초점. phase 가 loading 에서 다른 값으로 바뀐 순간 `useEffect` 가 `pressedRef.current?.focus()` 를 부릅니다.
- endpoint. 지역 상수 `const DEFAULT_ENDPOINT = "/api/result-reactions"` 를 쓰고 `endpoint` prop 이 있으면 그것을 씁니다. 요청 꼴 타입은 `import type { ReactionRequest } from "@/server/reactions/handle-reaction"` 로만 가져옵니다.
- Key 열 가지는 `03.reaction_list`·`reaction_heading`·`reaction_item`·`reaction_text`·`reaction_yes`·`reaction_no`·`reaction_saved`·`reaction_clear_hint`·`reaction_progress`·`reaction_error` 입니다. 속성 이름은 `data-ux-key` 이고 값은 `resultUxKey("03", ...)`(`apps/web/components/result-layout/ux-key.ts`)로만 만듭니다.

### 화면 명세 표 (brief 5.3 UX-result-expectation-gap-03 대조)

| 요소 | UX Key | 모양·속성 | brief 5.3 대조 |
|---|---|---|---|
| 묶음 | `03.reaction_list` | `section` | 같음. 창작자에게만 그리는 일은 TASK-5 |
| 제목 | `03.reaction_heading` | `h2` `이 특징이 나와 맞나요?` | 같음. 설명 문단 없음(UXDR-0016 부연) |
| 항목 | `03.reaction_item` | `role="group"`, `aria-labelledby` 는 문장 id, loading 이면 `aria-busy="true"`, 테두리 칸 | 같음 |
| 문장 | `03.reaction_text` | `p` | 같음 |
| 맞다·아니다 | `03.reaction_yes`·`03.reaction_no` | `button` 높이 44px 최소 너비 88px, `aria-pressed` | 같음. 색은 팔레트로 옮김(판정 요약) |
| 저장됨 | `03.reaction_saved` | 저장된 값이 있고 loading 이 아닐 때만 | 같음 |
| 숨김 안내 | `03.reaction_clear_hint` | `sr-only`, 저장된 버튼의 `aria-describedby` 대상 | 같음 |
| 진행 | `03.reaction_progress` | `role="status"` 진행 원과 `처리하는 중…`, loading 동안만 | 같음 |
| 오류 | `03.reaction_error` | `role="alert"`, 버튼 줄 아래, error·offline 에만 | 같음. 다시 누르면 loading 이 되어 사라짐 |

brief 에 없는 요소는 만들지 않습니다. brief 와 다르게 가는 곳은 색 선택(판정 요약)뿐입니다.

### V3 문구 대조표

출처 줄. ko 는 UXDR-0016 2절(`decisions/uxdr/0016-reaction-item-states.md`, 승인 blob `393a4dddd5aaa81c82f6d1c0e4f6f62e8b5e20d2`)과 `context/TASK-0a.md` 2.2 끝 줄입니다. en 은 UX-result-expectation-gap-03 3절 표(승인 blob `c5615ee7b8d6b53c82f2060219a96485efe2ba62`)를 옮긴 TASK-4 N절 「반응 문구 en 값」 소절(2026-11-01 대화 세션이 승인본에서 옮김)입니다. en `That's me`·`Not me` 는 UXDR-0016 부연과도 같습니다.

| 키 | ko 값 (정본: TASK-0a 2.2 끝 줄) | task 표 ko 열 | ko 일치 | en 값 (TASK-4 N절 소절) |
|---|---|---|---|---|
| heading | 이 특징이 나와 맞나요? | 이 특징이 나와 맞나요? | 같음 | Does this sound like you? |
| yes | 맞다 | 맞다 | 같음 | That's me |
| no | 아니다 | 아니다 | 같음 | Not me |
| saved | 저장됨 | 저장됨 | 같음 | Saved |
| clearHint | 같은 답을 다시 누르면 저장한 답을 지워요 | 같은 답을 다시 누르면 저장한 답을 지워요 | 같음 | Tap the same answer again to remove it |
| processing | 처리하는 중… | 처리하는 중… | 같음 | Processing… |
| errorServer | 처리하지 못했어요. 다시 눌러 주세요. | 처리하지 못했어요. 다시 눌러 주세요. | 같음 | We couldn't process that. Please tap again. |
| errorOffline | 인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요. | 인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요. | 같음 | You're offline, so we couldn't process that. Check your connection and tap again. |

ko 정본과 task 표 ko 열이 다른 줄은 없습니다. 줄임표 `…` 는 한 글자(U+2026)로 두고 `messages.test.ts` 가 그 글자까지 비교합니다. 이 표를 PR 본문에 그대로 옮깁니다.

### V4 확인 계획

- `ui_lint`: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 를 batch 3 에서 돌려 이 task 가 더하거나 고친 파일(`ReactionList.tsx`, `ReactionItem.tsx`)의 위반을 0으로 만듭니다. 래퍼가 이 명령을 포함하는지는 워커가 `gate_verify.sh` 출력으로 봅니다. 없으면 이 명령 한 줄을 따로 돌려 결과를 6절에 적습니다. 감싸지 않습니다.
- 브라우저 확인(375px·1280px·키보드만·다크 모드에서 고르지 않음·저장됨·진행 중·오류 모양, 대비 미달 쌍 없음, 포커스 늘 보임)은 무인 워커가 dev 서버를 못 띄워 하지 못합니다. PR 확인 표에 항목별 `미확인` 으로 적어 사람에게 넘깁니다. 이 줄은 draft PR 사유가 됩니다.

## 4. 검증 매핑

게이트와 테스트는 아래 래퍼 한 줄로만 돌립니다. 파이프·서브셸·리다이렉트로 감싸지 않습니다.

- verification_commands: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/result-expectation-gap-TASK-2`
- V1 인수 시험(감싸지 않은 단일 명령): `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/reaction-save.test.tsx test/acceptance/result-expectation-gap/reaction-pending-error.test.tsx test/acceptance/result-expectation-gap/reaction-offline-clear.test.tsx --exclude '.worktrees/**'`. task 의 `tested-by` 는 TC-010·011(save), 014·015(pending-error), 016·017(offline-clear)입니다. `reaction-reopen.test.tsx`(TC-034)는 결과 페이지 렌더가 필요해 TASK-5 소관이라 뺐습니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `reaction-save.test.tsx`(TC-010 맞다·아니다 저장 뒤 `저장됨`과 `aria-describedby`, TC-011 값 바꾸기 본문 `{op:"save",value:"no"}`), `reaction-pending-error.test.tsx`(TC-014 hold 중 `aria-busy`·`disabled`·`role="status"` 와 요청 1건, TC-015 500 뒤 `role="alert"` 와 초점), `reaction-offline-clear.test.tsx`(TC-016 오프라인 문구와 자동 재전송 없음, TC-017 지우기 실패 뒤 저장 모양 유지). 입력은 `fireEvent.click` | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-010·011·014·015·016·017 이 통과한다. |
| V2 | 1 | unit | `components/reactions/__tests__/reaction-state.test.ts`. loading 중 press 는 상태 그대로, idle 에서 press 는 `{saved 그대로, phase:"loading"}`, `saved`·`cleared` 는 idle 과 새 saved(null 포함), `server_failed`·`network_failed` 는 saved 그대로 error·offline. `requestFor` 는 saved 와 같으면 `clear` 다르거나 null 이면 `save` | `reactionItemReducer` 비인수 단위 시험이 6절 주석의 전이 다섯(loading 중 press 무변화, press → loading 이고 saved 그대로, saved·cleared → idle, 실패 둘 → saved 그대로 error·offline)과 `requestFor` 의 save·clear 를 확인하고 통과한다. |
| V3 | 1 | unit | `components/reactions/__tests__/messages.test.ts`. `REACTION_MESSAGES_KO` 여덟 값을 위 대조표 ko 열 리터럴과 `toEqual`. `REACTION_MESSAGES_EN` 여덟 값을 en 열과 `toEqual`. `getReactionMessages("ko")`·`("en")` 이 각 상수와 같고 ko·en 밖 로캘은 ko. PR 본문 대조표(출처 줄 포함)는 위 표가 초안이다 | `REACTION_MESSAGES_KO` 값이 UXDR-0016 2절 문장과 글자 그대로 같고 `REACTION_MESSAGES_EN` 여덟 값이 UX-result-expectation-gap-03 3절 표와 같다는 대조표(출처 줄 포함)가 PR 본문에 있다. |
| V4 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 `ReactionList.tsx`·`ReactionItem.tsx` 위반 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. 375px·1280px, 키보드만, 다크 모드에서 반응 항목의 고르지 않음·저장됨·진행 중·오류 모양을 띄워 본 결과(대비 미달 쌍 없음, 포커스 늘 보임)를 PR 본문에 적는다. |
| V4 | 3 | device | 375px·1280px, 키보드만(Tab·Enter·Space), 다크 모드에서 고르지 않음·저장됨·진행 중·오류 모양을 띄워 대비와 포커스를 본다. 기록 경로 `.planning/epics/result-expectation-gap/measurements/YYYY-MM-DD-TASK-4.md`. 무인 워커는 dev 서버를 못 띄워 `미확인` 으로 PR 확인 표에 넘긴다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. 375px·1280px, 키보드만, 다크 모드에서 반응 항목의 고르지 않음·저장됨·진행 중·오류 모양을 띄워 본 결과(대비 미달 쌍 없음, 포커스 늘 보임)를 PR 본문에 적는다. |
| V5 | 3 | static | 래퍼가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돌린다. 모두 종료 코드 0 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

V2 의 task 태그 `[widget]` 은 대상이 순수 함수라 `unit` 으로 재배정했습니다. V3 의 `[static]` 은 문구를 읽어 비교하는 검사 스크립트가 따로 없어 같은 일을 하는 `unit` 시험을 만들고 게이트를 `unit` 으로 적었습니다.

## 5. 리스크·트레이드오프

- 리스크: 클라이언트 번들 오염. `ReactionList` 가 `RESULT_REACTIONS_ENDPOINT` 를 `handle-reaction.ts` 에서 가져오면 그 파일이 import 하는 `server-only` 모듈(`creator-check`, `result-reading-source`)이 클라이언트에 실려 빌드가 깨집니다. 대응: 지역 상수를 쓰고 타입만 `import type` 으로 가져옵니다. batch 3 의 일치 시험이 값 어긋남을 막습니다.
- 리스크: 초점 유지. 두 버튼이 `disabled` 가 되는 순간 브라우저에 따라 초점이 body 로 갑니다. 대응: loading 에서 다른 phase 로 바뀔 때 effect 가 누른 버튼에 `focus()` 를 겁니다. TC-015 가 `document.activeElement` 를 단언합니다.
- 리스크: 겹쳐 누름. 상태 갱신 전에 같은 항목을 또 누르면 요청이 둘 나갈 수 있습니다. 대응: `useRef` 잠금과 리듀서의 loading 무변화입니다. TC-014 가 요청 수 1 을 단언합니다.
- 리스크: 2xx 인데 본문이 JSON 이 아니거나 꼴이 다른 응답. 대응: `server_failed` 로 보내 오류 문구를 그리고 저장됨을 그리지 않습니다. 문구가 저장 여부를 단정하지 않으므로(UXDR-0016) 거짓 표시를 하지 않습니다.
- 리스크: 문구 글자 어긋남(`…` U+2026 등). 대응: `messages.test.ts` 와 TASK-0b 의 `expectReactionMessages` 두 곳이 같은 값을 비교합니다.
- 리스크: 다른 로캘 문구 없음. 대응: ko 로 돌리고 미결 사안으로 올렸습니다.
- 공용 심볼 fan-in. 수정하는 export 는 `reactionItemReducer`·`requestFor`·`REACTION_MESSAGES_KO`·`REACTION_MESSAGES_EN`·`getReactionMessages`·`ReactionList` 입니다. graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없습니다(`graphify explain "ReactionList"` 가 graph file not found 로 끝났고 qmd lex 질의도 0건). 대신 단일 파일 Grep 으로 `apps/web/components/result-layout/ResultBody.tsx` 가 `ReactionMessages` 타입만 `import type` 하는 것을 확인했습니다. 나머지 사용처는 `test/acceptance/result-expectation-gap/*.test.tsx` 의 import 입니다. 모두 시그니처를 바꾸지 않고 스텁 몸체를 채우는 변경이라 호환성 전략은 필요 없습니다. TASK-5 가 `ReactionList` 를 `ResultBody` 에 끼웁니다.
- 트레이드오프: 문구를 `ui.json` 이 아닌 별도 JSON 에 둡니다. 번역 흐름이 `ui.json` 만 본다면 새 파일을 따로 챙겨야 합니다. `open-step.json`·`blocked.json` 선례와 같은 비용입니다.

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
| 1 | V2 충족 · unit apps/web/components/reactions/__tests__/reaction-state.test.ts (재조정: widget → unit, 대상이 순수 함수)<br>V3 충족 · unit apps/web/components/reactions/__tests__/messages.test.ts (재조정: static → unit, 문구 비교 스크립트 없음) | skip: worktree 에 graphify-out/graph.json 없음(구현 문서 5절과 같음). 수정한 export 는 스텁 몸체 채우기라 시그니처 불변 | 미실행 — 래퍼 안에서 되돌려 보는 절차를 따로 두지 않음. 대신 전이 여섯과 requestFor 셋이 각기 다른 반환값을 단언함 | - 테스트: apps/web/components/reactions/__tests__/reaction-state.test.ts ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 3·화면 동작 0<br>- 테스트: apps/web/components/reactions/__tests__/messages.test.ts ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (사전에 없는 로캘의 한국어 대체와 문구 글자 대조)<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/acceptance/result-expectation-gap/{reaction-save,reaction-pending-error,reaction-offline-clear}.test.tsx 세 파일 6건 통과(TC-010·011·014·015·016·017, 단일 vitest 명령) | skip: worktree 의 graph 에 신규 컴포넌트 caller 없음. 수정한 export 는 ReactionList 하나이고 props 꼴 불변(스텁 몸체 채움). caller 는 인수 테스트 3파일 | 미실행 — 인수 테스트(TASK-0b 작성)가 이미 있어 스텁 상태에서 빨간 것을 구현 뒤 초록으로 확인하는 순서로 갈음 | - 테스트: 신규 테스트 파일 없음 — 이 batch 는 TASK-0b 인수 테스트 세 파일이 소유한다(V1). 새로 쓴 판정은 batch 1 의 reaction-state 리듀서가 소유함<br>- 테스트 이름: 이 batch 가 추가한 제목 0개<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V5 충족 · static 래퍼 5개 명령(install·test·typecheck·lint·build) 모두 green<br>V4 static 미충족 확인 불가 · ui_lint: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 를 Bash 가 두 번 거부해(don't ask 모드) 돌리지 못함. 래퍼 출력에도 ui_lint 줄 없음<br>V4 device 대기 — 375px·1280px·키보드·다크 모드 확인은 dev 서버를 못 띄워 미확인 | skip: 테스트 파일 신규만 추가, 공용 심볼 변경 없음 | 미실행 — 상수가 같은 값이라 한쪽 값을 바꾸면 빨개지는 구조(변이를 직접 돌리지 않음) | - 테스트: apps/web/components/reactions/__tests__/reaction-endpoint.test.ts ← 비인수 보조 시험(구현 문서 5절 리스크 대응) — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 모킹: server-only 대체 1개 (서버 모듈 import 에 필요, 같은 디렉터리 선례와 같음)<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 근거 인용: 전이 다섯과 `requestFor` 는 `context/TASK-0a.md` 2.2 6절 `reaction-state.ts` 주석입니다. 요청·응답 꼴과 초점 규칙은 같은 절 `ReactionList` 줄과 ADR-0017 2절 "클라이언트 ReactionList" 항목입니다. 화면 모양은 brief.md 5.3(UX-result-expectation-gap-03)과 5.6(UXDR-0016)입니다.
- 선례: `components/open-step/{OpenStepReport.tsx,open-step-state.ts,messages.ts,notice-style.ts}` 와 `i18n/open-step.json` 이 같은 꼴입니다(useReducer 와 useRef 잠금과 지역 endpoint 상수와 별도 문구 JSON 과 `role="alert"` 오류 문구). 구현 워커는 이 파일들의 문체와 토큰 사용을 따릅니다.
- 코드 주석과 테스트 이름은 한글 동료 문체로 씁니다(`korean-writing-style.md`). 새 한자는 쓰지 않습니다.
- Next 16 문서(`apps/web/node_modules/next/dist/docs/`)를 구현 전에 읽습니다. 이 task 는 'use client' 컴포넌트와 JSON import 뿐이라 라우팅·캐싱 API 를 건드리지 않습니다.
