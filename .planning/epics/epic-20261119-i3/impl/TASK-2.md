<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: active
epic-key: epic-20261119-i3
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
  - .planning/epics/epic-20261119-i3/tasks/TASK-2.md
  - .planning/epics/epic-20261119-i3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 세 화면 calm 컨트롤·소진 응답 화면·효과 순서·본편 안내 Key·서비스 이름 줄

## 판정 요약

- 만드는 것: 뽑기·결과·공유 세 화면 컨트롤을 calm 상수 셋(반경 8, 주 버튼 52)으로 바꾼다. 소진 응답은 소진 상태로 넘기고 마지막 결과 링크로 포커스를 옮긴다. 남은 횟수 줄은 이동보다 먼저 커밋한다. 본편 안내 문단에 새 Key 를 단다. 세 화면 맨 앞에 서비스 이름 줄을 둔다. 세 라우트 틀에 `data-calm="true"` 를 달고 `globals.css` 에 `--radius-calm: 8px` 와 바탕 빛 끄기 규칙을 더한다.
- 지금 판정할 것(범위 밖 파일·앞 증분 시험을 건드리거나 원문과 다르게 가는 결정):
  1. `SoundToggle.tsx` 를 고친다. task 2절 영향 모듈에 없다. TC-008 이 토글 종류(`calmControlKind`)를 요구하고 `OmikujiDrawPanel` 이 이 파일로 토글을 그려서 피할 수 없다. V7 허용 폴더 안이다.
  2. 앞 증분 게이트 시험 `omikuji-i4-sound.test.ts` 두 단언을 고친다. 지금 시험은 켜짐일 때만 `shadow-[inset_0_0_0_1px_currentColor]`·`bg-[var(--color-ink-soft)]` 낱말이 붙기를 요구한다. TC-008 (2) 는 켜짐·꺼짐의 낱말 집합이 같기를 요구한다. 둘은 함께 설 수 없다. 켜짐 꼴을 `aria-pressed:` 변형 낱말로 옮기고 시험이 그 낱말을 보게 한다. 너비 불변 단언(`border`·`px-4` 같음, `border-2` 없음)은 그대로 둔다.
  3. 「꾹 눌러서 뽑기」 는 센서 유무와 상관없이 `CALM_OUTLINE` 이다. 지금은 센서가 없으면 주 버튼 꼴이다. ADR-0052 6절·UXDR-0045 가 테두리 버튼으로 정해서 원문을 따른다. 센서 없는 기기는 주 버튼 없이 테두리 버튼 하나만 보인다.
  4. 뽑기·공유 페이지 맨 위의 사이트 이름 `Link`(홈으로 가는 링크, `ui.meta.brand` = 「교차운세」)를 서비스 이름 줄(링크 아님)로 바꾼다. 두 곳에 같은 이름을 두지 않는다(ADR-0052 2.9). 두 화면에서 홈으로 가는 길이 사라진다(UXDR-0047 이 정한 결과).
  5. 서비스 이름 줄 `mb-4` 가 16 을 만들므로 첫 줄의 위 여백(`mt-4`·`mt-3`)을 지운다. 간격 값 하나라 시안과 S5 화면 검토가 대조한다.
  6. 앞 증분 컴포넌트 시험 두 파일을 고친다(`omikuji-result.test.tsx` 의 `main > p` 둘, `omikuji-result-not-found.test.tsx` 의 `p` 개수). 서비스 이름 줄이 `p` 하나를 앞에 더하기 때문이다.
  7. `globals.css` 에는 주석 줄을 더하지 않는다. V9 가 더한 줄을 두 가지로 한정해서 주석도 더한 줄로 셀 수 있기 때문이다.
- 남은 위험: (1) `done` 효과가 두 번 나거나 남은 횟수가 이동보다 늦을 수 있다. 두 갱신을 한 묶음으로 보내는 React 배치에 기대므로 TC-007 이 지킨다. (2) 사이트 바닥에 가격·구매 링크가 있거나 동의 띠가 `main` 안에 있으면 TC-003·008 이 red 다. 그때는 고치지 않고 `needs_human` 으로 멈춘다. (3) 앞 증분 시험(V5)이 서비스 이름 줄 `p` 추가나 토글 낱말 변경으로 새로 깨질 수 있다. (4) `ui_lint.py` 는 이 세션에서 돌리지 못해 기준선을 모른다(V6 은 워커가 시작 전에 한 번 돌려 목록을 남긴다). (5) 링크 상자 `rounded-xl`·게이지 `h-5`·뽑기 패널의 card 상자는 화면 명세와 다르지만 컨트롤이 아니고 task 비목표(문구·순서·색 불변)라 그대로 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `calm.ts` 세 상수는 지금 어디서도 import 되지 않는다(Grep 으로 확인: `calm.ts` 와 `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 뿐). 낱말을 바꿔도 회귀 대상이 없다. `CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 는 건드리지 않는다.
- A2: 소진 분기(`phase === "exhausted"`)의 구조는 이미 ADR-0052 2.3 꼴이다(소리 토글·게이지·흔들기·꾹 누르기·기다림·권한·대체 조작·실패 안내가 모두 `else` 가지에 있다). 그래서 구조는 두고 컨트롤 상수·남은 횟수 줄·포커스만 바꾼다.
- A3: 409 처리 코드(`postDraw` 의 `exhausted` → `dispatch exhausted` + `response_failed`)는 이미 있다. TC-006 이 red 인 까닭은 포커스(`shouldFocusLastResult` 스텁)와 컨트롤 상수다.
- A4: TC-007 이 red 인 까닭은 `done` 효과 안에서 `dispatch issued` 와 `router.replace` 를 같은 동기 구간에서 부르기 때문이다. 이동 순간 DOM 의 남은 횟수가 아직 3 이다. 고치는 방법은 `issued` 를 `pull_end` 와 같은 타이머 콜백으로 옮기는 것이다(React 18+ 자동 배치로 한 번에 커밋). 읽은 파일: `OmikujiDrawPanel.tsx` 169~195행.
- A5: 서비스 이름 줄은 사이트 i18n 을 읽지 않고 `OMIKUJI_SERVICE_NAME`(「교차운세」, 이미 `OmikujiServiceNameLine.tsx` 에 있음)을 쓴다. `ko/ui.json` 의 `meta.brand` 도 「교차운세」 라 값이 같다. 부품이 순수 문자열이어야 `renderToStaticMarkup` 시험이 선다.
- A6: 서비스 이름 줄 자리는 각 화면 `main` 의 첫 자식이다. 뽑기 화면은 `JsonLdScript` 보다 앞이다. 결과·공유 화면 본문은 이미 `main` 을 `OmikujiResult`·`page.tsx` 가 그린다. 공유 페이지는 `page.tsx` 가 `main` 을 그리므로 줄도 `page.tsx` 에 둔다(`OmikujiShared` 는 줄을 그리지 않는다).
- A7: 컨테이너 대안 검토는 해당 없다. 새 화면·모달·시트를 만들지 않고 기존 세 라우트의 모양만 바꾼다.
- A8: 결과 라우트 `data-calm` 틀은 기본 내보내기 `OmikujiResultPage` 의 반환을 `div` 로 감싸서 만든다. `resolveOmikujiResultPage` 반환 꼴은 그대로다(시험이 `element` 를 직접 그린다). 틀 `div` 는 `main` 이 아니라서 `renderSiteChrome` 의 `main` 1개 판정에 걸리지 않는다.
- A9: 두 찾을 수 없음 라우트는 `not-found.tsx` 가 반환하는 요소를 `data-calm="true"` 를 단 `div` 로 감싼다. 시험 진입점 `omikujiNotFoundElement` 가 이 `not-found.tsx` 를 그대로 부르므로 감싼 구조로 그려진다.
- A10: calm 낱말 설계(워커는 아래 낱말 집합을 만족하게 쓴다. 순서·여분 낱말은 자유다).
  - `CALM_PRIMARY`: `flex`·`w-full`·`min-h-[52px]`·`touch-manipulation`·`items-center`·`justify-center`·`rounded-[8px]`·`bg-[var(--color-gold)]`·`px-5`·`text-[17px]`·`font-semibold`·`text-[var(--color-ink)]`·`transition-transform`·`active:scale-[0.98]`·`motion-reduce:transition-none`·`disabled:bg-[var(--color-ink-soft)]`·`disabled:text-[var(--color-muted)]`. 세로 안 여백 없음.
  - `CALM_OUTLINE`: `flex`·`min-h-[44px]`·`touch-manipulation`·`items-center`·`justify-center`·`rounded-[8px]`·`border`·`border-[var(--color-border)]`·`px-5`·`text-sm`·`font-semibold`·`text-[var(--color-text)]`·`transition-transform`·`active:scale-[0.98]`·`motion-reduce:transition-none`·`disabled:border-[var(--color-line)]`·`disabled:bg-[var(--color-ink-soft)]`·`disabled:text-[var(--color-muted)]`. 변형 접두 없는 `bg-` 낱말 없음. `w-full` 도 넣지 않는다(쓰는 곳이 더한다).
  - `CALM_TOGGLE`: `inline-flex`·`min-h-[44px]`·`shrink-0`·`touch-manipulation`·`items-center`·`gap-2`·`rounded-[8px]`·`border`·`border-[var(--color-border)]`·`bg-[var(--color-card)]`·`px-4`·`text-sm`·`font-bold`·`text-[var(--color-text)]`·`aria-pressed:border-[var(--color-text)]`·`aria-pressed:bg-[var(--color-ink-soft)]`·`aria-pressed:shadow-[inset_0_0_0_1px_currentColor]`. `border-2` 없음.
  - `CALM_REMAINING_ROW`: `flex min-h-[44px] items-center justify-between gap-3`.
  - `CALM_SERVICE_NAME_LINE`: `font-display`·`text-[17px]`·`font-normal`·`leading-[1.5]`·`py-[10px]`·`border-b`·`border-[var(--color-line)]`·`mb-4`·`text-[var(--color-text)]`. `rounded-`·`min-h-`·`h-` 낱말 없음.
  - 모든 상수에서 `rounded-` 로 시작하는 낱말은 `rounded-[8px]` 하나뿐이다. `h-` 로 시작하는 낱말과 `min-w-[…px]` 류 고정 폭은 쓰지 않는다. 주석에 `rounded-full`·`buttonPrimary` 같은 금지 글자를 적지 않는다(V4 grep 은 주석도 센다).
- A11: `--radius-calm` 은 Tailwind 가 `rounded-calm` 유틸을 만들지만 상수는 시험이 요구하는 `rounded-[8px]` 를 쓴다. 토큰은 TC-epic-20261119-001 (5)와 DESIGN `rounded.calm` 에 대응하는 선언이다.

## 2. 영향 파일

실재를 Read·Glob 으로 확인한 경로만 적었다. qmd MCP 가 연결에 실패해 qmd 탐색은 못 했고 출처는 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/calm.ts` | 수정 | 세 상수 낱말 교체, `calmControlKind`·`CALM_REMAINING_ROW`·`CALM_SERVICE_NAME_LINE` 채움. 스텁 두 줄과 `rounded-md` 설명 주석 교체 | read |
| `apps/web/components/omikuji/OmikujiServiceNameLine.tsx` | 수정 | `<p className={CALM_SERVICE_NAME_LINE}>{OMIKUJI_SERVICE_NAME}</p>` 채움 | read |
| `apps/web/components/omikuji/draw-state.ts` | 수정 | `shouldFocusLastResult` 를 `prev === "loading" && next === "exhausted"` 로 | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | 컨트롤 상수, 남은 횟수 줄, 소진 링크 ref·포커스 효과, `issued` 를 `pull_end` 와 같은 콜백으로, 지역 `buttonOutline`·`buttonPrimary` import 제거 | read |
| `apps/web/components/omikuji/SoundToggle.tsx` | 수정 | `base`·`OFF_STYLE`·`ON_STYLE` 를 `CALM_TOGGLE` 하나로. 켜짐·꺼짐 className 이 같다 | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | 서비스 이름 줄 첫 자식, 지역 `buttonOutline`(알약) 제거 후 `CALM_OUTLINE`, 본편 안내 문단 `data-ux-key` | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | 알약 주 버튼 → `CALM_PRIMARY`. 만드는 중(`aria-disabled`)은 `aria-disabled:` 변형으로 ink-soft·muted | read |
| `apps/web/components/omikuji/OmikujiShareBox.tsx` | 수정 | 알약 `buttonClass` → `CALM_OUTLINE` + card 바탕 + `flex-1` | read |
| `apps/web/components/omikuji/OmikujiResultNotFound.tsx` | 수정 | 서비스 이름 줄 첫 자식, `buttonPrimary` → `CALM_PRIMARY` | read |
| `apps/web/components/omikuji/OmikujiShared.tsx` | 수정 | `buttonPrimary` → `CALM_PRIMARY`, 날짜 줄 `mt-3` 제거 | read |
| `apps/web/components/omikuji/OmikujiShareNotFound.tsx` | 수정 | 서비스 이름 줄 첫 자식, `buttonPrimary` → `CALM_PRIMARY` | read |
| `apps/web/app/[locale]/omikuji/page.tsx` | 수정 | `main` 에 `data-calm="true"`, 사이트 이름 `Link` 를 서비스 이름 줄로, 제목 `mt-4` 제거, 안 쓰는 `Link`·`localePath`·`ui` 제거 | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 수정 | 기본 내보내기 반환을 `<div data-calm="true">` 로 감쌈 | read |
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/not-found.tsx` | 수정 | 반환을 `<div data-calm="true">` 로 감쌈 | read |
| `apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx` | 수정 | `main` 에 `data-calm="true"`, 사이트 이름 `Link` 를 서비스 이름 줄로, 안 쓰는 `Link`·`localePath`·`getMessages` 제거 | read |
| `apps/web/app/[locale]/omikuji/s/[shareId]/not-found.tsx` | 수정 | 반환을 `<div data-calm="true">` 로 감쌈 | read |
| `apps/web/app/globals.css` | 수정 | `@theme` 에 `--radius-calm: 8px;` 한 줄, `body` 규칙 뒤에 `body:has([data-calm="true"])` 규칙 하나 | read |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` | 수정 | ADR-0052 6절 시험 여섯을 더한다(batch 1 넷, batch 5 둘). 기존 둘은 그대로 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts` | 수정 | 켜짐 꼴 단언을 `aria-pressed:` 변형 낱말로 고친다(판정 2) | read |
| `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` | 수정 | `main > p` 둘을 둘째 `p` 로, 본편 안내 `data-ux-key` 단언 더함 | read |
| `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` | 수정 | `p` 개수 1 → 2, 첫 `p` 가 서비스 이름 줄 | read |
| `apps/web/components/omikuji/__tests__/draw-panel-exhausted-order.test.tsx` | 신규 | 409 → 소진 꼴·포커스, 이동 순간 남은 횟수 줄 값 | read |

**손대지 말 것**:

- 서버(`draw-handler.ts`·저장소·확률표·연출 시간표), `ui.ts`(사이트 공통 알약 상수), 사이트 바닥·동의 띠·`[locale]/layout.tsx`.
- `ux-key.ts`: `UX_KEY_MAIN_PATH_GUIDE` 가 이미 있고 `EPIC_20261119_I2_KEYS` 는 32개로 둔다. Key 이동 없음.
- 확인만 하고 고치지 않는 파일: `OmikujiSajuCta.tsx`(본편 길은 글자 링크라 calm 대상 아님, 추적기 그대로), `OmikujiResultActions.tsx`(감싸기만 함), `draw-stage.ts`·`draw-client.ts`·`copy.ts`·`OmikujiDrawTracker.tsx`.
- 발급 응답 타입·`DrawPageState`·props 에 칸 더하기. `test/`·`integration_test/`·`apps/web/test-support/` 아래 모든 파일.
- 소리 `unlock()` 위치, 「다시 시도」 의 요청 키 재사용, 오류·끊김 때 남은 횟수, `resultEffectsDue` 의 한 번, `CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | calm 상수·판정, 서비스 이름 줄 부품, 포커스 판정, CSS 틀 | `calm.ts`, `OmikujiServiceNameLine.tsx`, `draw-state.ts`, `globals.css`, `omikuji-epic-20261119-i3.test.ts` | 게이트 시험 넷(calm controls spell radius and height·i3 guide key stays outside the i2 list·focus moves only on sold-out response·service name line is plain text), V9 diff |
| 2 | 뽑기 화면(패널·토글·라우트) | `OmikujiDrawPanel.tsx`, `SoundToggle.tsx`, `omikuji/page.tsx`, `omikuji-i4-sound.test.ts`, `draw-panel-exhausted-order.test.tsx` | 새 컴포넌트 시험, TC-006·007, TC-008 상태 (1)~(5) |
| 3 | 결과 화면 본문 | `OmikujiResult.tsx`, `OmikujiSaveButton.tsx`, `OmikujiShareBox.tsx`, `result/[day]/[n]/page.tsx`, `omikuji-result.test.tsx` | TC-003·004, TC-008 상태 (6)~(8) |
| 4 | 두 찾을 수 없음 화면 | `OmikujiResultNotFound.tsx`, `OmikujiShareNotFound.tsx`, `result/[day]/[n]/not-found.tsx`, `s/[shareId]/not-found.tsx`, `omikuji-result-not-found.test.tsx` | TC-008 상태 (9)(11), 컴포넌트 시험 |
| 5 | 공유 페이지와 마무리 게이트 시험 | `OmikujiShared.tsx`, `s/[shareId]/page.tsx`, `omikuji-epic-20261119-i3.test.ts` | 게이트 시험 둘(no pill controls·render the service name line once), TC-008 전체, TC-001 앞 증분, V1~V9 |

각 batch 의 할 일:

- Batch 1
  - 시험 먼저 쓴다. `calm controls spell radius and height`: 세 상수에 `rounded-[8px]` 가 있고 다른 `rounded-` 낱말이 없다. `CALM_PRIMARY` 는 `min-h-[52px]`, `CALM_OUTLINE`·`CALM_TOGGLE`·`CALM_REMAINING_ROW` 는 `min-h-[44px]`. `CALM_CONTROL_PX` 값. `calmControlKind` 가 세 상수에 각 종류를, `""` 와 `"rounded-full"` 에 null 을 낸다. 세 상수 중 하나의 낱말을 하나 빼면 null 이 되는 경계도 본다. 둘 이상에 맞을 때 primary·toggle·outline 순서도 본다(합친 문자열 사용).
  - `focus moves only on sold-out response`: `loading→exhausted` 만 true. `idle→exhausted`·`exhausted→exhausted`·`loading→error`·`loading→offline` 는 false.
  - `i3 guide key stays outside the i2 list`: `UX_KEY_MAIN_PATH_GUIDE === "ux.epic_20261119_i3.02.main_path_guide"`, `EPIC_20261119_I2_KEYS` 에 없고 길이 32. 이 시험은 `ux-key.ts` 가 이미 맞아 처음부터 green 이다.
  - `service name line is plain text`: 파일 머리가 `// @vitest-environment node` 라 `.ts` 에서 `createElement(OmikujiServiceNameLine)` 을 `renderToStaticMarkup` 으로 그린다. `p` 하나, 글 「교차운세」, `a`·`button`·`h1`~`h6`·`data-ux-key`·`tabindex` 0개. `CALM_SERVICE_NAME_LINE` 낱말 일곱 있음, `rounded-`·`min-h-` 없음, `calmControlKind` null.
  - 구현: A10 낱말 집합으로 상수를 쓴다. `calmControlKind` 는 `className` 을 공백으로 나눈 집합이 어떤 상수의 낱말을 모두 포함하면 그 종류다. 빈 상수가 모든 입력에 맞지 않게 낱말이 0개인 상수는 건너뛴다. 검사 순서는 primary·toggle·outline 이다.
  - 구현: `shouldFocusLastResult`, `OmikujiServiceNameLine` 본문, `globals.css` 두 줄.
  - 화면 변화는 없다. 상수는 아직 쓰는 곳이 없고 부품은 batch 2 에서 처음 놓이며 `data-calm` 이 없어서 CSS 규칙은 잠겨 있다.
- Batch 2
  - `OmikujiDrawPanel.tsx`: `buttonPrimary` import 와 지역 `buttonOutline` 을 지운다. 남은 횟수 줄 `div` 는 `CALM_REMAINING_ROW`. `shake_start`·`retry_button`·`last_result_link` 는 `CALM_PRIMARY` + `CALM_WRAP`(`px-5`·`w-full` 은 상수가 가짐). `hold_draw` 는 `CALM_OUTLINE` + `w-full` + `CALM_WRAP` + `holdGuard`, 센서 분기 없음.
  - `OmikujiDrawPanel.tsx` 포커스: `lastLinkRef`(`HTMLAnchorElement`)와 `prevPhase`(`useRef<DrawPhase>(state.phase)`)를 둔다. `useEffect([state.phase])` 에서 `shouldFocusLastResult(prev, state.phase)` 가 참이면 `lastLinkRef.current?.focus()`. 처음부터 소진이면 `prevPhase` 초깃값이 `exhausted` 라 옮기지 않는다.
  - `OmikujiDrawPanel.tsx` 효과 순서: `pull` 타이머 콜백에서 `pendingIssue.current` 가 있고 `effectsFiredFor.current !== issue.requestKey` 이면 `dispatch({ event: { type: "issued", remaining } })` 를 먼저 부르고 이어 `stageDispatch({ type: "pull_end" })` 를 부른다. 두 갱신이 한 배치로 커밋된다. `done` 효과는 `dispatch issued` 줄을 지우고 `effectsFiredFor` 기록 → `gateRef.current?.onIssued()` → `rememberFreshDraw` → `router.replace` 만 한다. `resultEffectsDue` 판정과 `effectsFiredFor` 기록은 그대로다.
  - `SoundToggle.tsx`: `className={CALM_TOGGLE}` 하나. `on` 에 따른 className 분기를 없앤다. `aria-pressed`·아이콘·`data-ux-key`·문구는 그대로.
  - `omikuji/page.tsx`: A6·판정 4·5 대로.
  - `omikuji-i4-sound.test.ts`: 두 상태 className 이 같음. 둘 다 `border`·`px-4` 를 갖고 `border-2`·`aria-pressed:border-2` 가 없음. 둘 다 `aria-pressed:shadow-[inset_0_0_0_1px_currentColor]`·`aria-pressed:bg-[var(--color-ink-soft)]` 를 갖고 `rose|pink|primary` 글자가 없음. 렌더 속성 `aria-pressed` 가 `true`/`false` 로 갈림.
  - `draw-panel-exhausted-order.test.tsx`(신규): `draw-panel-stage.test.tsx` 의 `router` 호이스팅 목·가짜 `fetch`·가짜 타이머 꼴을 따른다. (가) 409 응답이면 `remaining` 줄이 「오늘 남은 뽑기 0번」, `sold_out_message` 1개(`role="status"`), `last_result_link` `a` 1개에 `document.activeElement` 가 그 링크, `router.replace` 0번, `sound_toggle`·`gauge`·`shake_start`·`hold_draw` 0개. (나) 처음부터 `remaining={0}` 이면 포커스가 링크가 아니다. (다) 발급 응답이면 `router.replace` 가 불리는 순간(목 안에서 DOM 을 읽는다) `remaining` 줄 글이 「오늘 남은 뽑기 2번」 이고 연출 중에는 3번이다.
- Batch 3
  - `OmikujiResult.tsx`: `<OmikujiServiceNameLine />` 을 `main` 첫 자식으로. 지역 `buttonOutline` 을 없애고 두 `Link`(`redraw`·`redraw_past`)에 `` `${CALM_OUTLINE} mt-8 w-full ${CALM_WRAP}` ``. 본편 안내 `p`(`copy.sajuLead`)에 `data-ux-key={UX_KEY_MAIN_PATH_GUIDE}`. `showsMainPath` 분기는 그대로.
  - `OmikujiSaveButton.tsx`: 버튼 className 은 `` `${CALM_PRIMARY} ${CALM_WRAP} aria-disabled:bg-[var(--color-ink-soft)] aria-disabled:text-[var(--color-muted)]` ``. `gap-`·음수 여백·`space-` 를 쓰지 않는다(`omikuji-i6.test.ts` 가 소스를 훑는다).
  - `OmikujiShareBox.tsx`: `buttonClass` 를 `` `${CALM_OUTLINE} flex-1 bg-[var(--color-card)] ${CALM_WRAP}` `` 로. 직접 복사 칸·링크 상자는 그대로.
  - 결과 `page.tsx`: 기본 내보내기가 `<div data-calm="true">{out.element}</div>` 를 반환한다. 소스에 `data-calm="true"` 글자가 그대로 있어야 한다.
  - `omikuji-result.test.tsx`: 회차·날짜 줄 단언 둘을 `[...container.querySelectorAll("main > p")][1]` 로. 대운은 `[data-ux-key="ux.epic_20261119_i3.02.main_path_guide"]` 가 1개, 흉 셋은 0개 단언을 더한다.
- Batch 4
  - `OmikujiResultNotFound.tsx`·`OmikujiShareNotFound.tsx`: `main` 첫 자식이 서비스 이름 줄(`<meta>` 앞). `Link` className 은 `` `${CALM_PRIMARY} mt-8 ${CALM_WRAP}` ``. `buttonPrimary` import 를 지운다.
  - 두 `not-found.tsx`: `<div data-calm="true">…</div>` 로 감싼다. 기본 내보내기 이름 `NotFound` 와 `export default function NotFound` 꼴을 지킨다(`omikuji-i3.test.ts` 가 소스 줄을 본다).
  - `omikuji-result-not-found.test.tsx`: `p` 2개, 첫 `p` 글 「교차운세」, 제목·링크 단언은 그대로.
- Batch 5
  - `OmikujiShared.tsx`: `CALM_PRIMARY` 로 바꾸고 날짜 줄 `mt-3` 를 지운다. 링크 className `` `${CALM_PRIMARY} mt-3 ${CALM_WRAP}` ``.
  - 공유 `page.tsx`: `main` 에 `data-calm="true"`, 첫 자식을 서비스 이름 줄로.
  - 시험 둘: `omikuji screens have no pill controls`(`components/omikuji/` 와 세 라우트 디렉터리의 `.ts`·`.tsx`, `__tests__` 제외, 주석 제거 뒤 `rounded-full` 0건, `buttonPrimary`·`buttonSecondary`·`buttonOutline` 식별자 0건)와 `omikuji screens render the service name line once`(훑을 파일: 뽑기 `page.tsx`·`OmikujiResult.tsx`·`OmikujiResultNotFound.tsx`·공유 `page.tsx`·`OmikujiShareNotFound.tsx` 가 각 `<OmikujiServiceNameLine` 1건. `OmikujiDrawPanel.tsx`·`OmikujiShared.tsx` 는 0건. 뽑기·공유 `page.tsx` 에 `meta.brand` 가 남지 않음). 훑는 대상 목록은 첫 task N절을 읽지 못해 이 문서가 정한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | widget | `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[3-8]"` 에서 TC-003(흉 셋 바닥까지 가격·구매·본편 길·안내 0), TC-004(본편 길 보기·누름 이벤트 한 번), TC-006(409 → 소진 꼴·포커스), TC-007(이동 순간 남은 횟수 2·소리·진동·발급 표시), TC-008(열한 상태 calm 꼴). TC-006·007 은 batch 2, TC-003 은 batch 3, TC-008 은 batch 5 에서 green | V1: `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[3-8]"` 에서 TC-003~008 이 green 이다(게이트 층: integration·widget). |
| V1 | 5 | integration | TC-005(`handleDrawRequest` 네 번째 409, sqlite·file). 서버를 바꾸지 않아 처음부터 green 이다. 매 batch 에서 깨지지 않았는지만 본다 | V1: `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[3-8]"` 에서 TC-003~008 이 green 이다(게이트 층: integration·widget). |
| V2 | 1 | unit | 게이트 시험 넷: calm 상수 낱말·`calmControlKind` 경계, 포커스 판정 표, 안내 Key 목록 밖, 서비스 이름 줄 정적 마크업 | V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에서 ADR-0052 6절 게이트 시험 여덟이 모두 green 이다(게이트 층: unit). |
| V2 | 5 | unit | 소스 훑기 둘: 알약 낱말·식별자 0건, 서비스 이름 줄 파일별 1건. 합쳐 여덟 | V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에서 ADR-0052 6절 게이트 시험 여덟이 모두 green 이다(게이트 층: unit). |
| V3 | 5 | static | `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`. 매 batch 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119-i3` | V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static). |
| V4 | 5 | static | `grep -rnE "rounded-full\|buttonPrimary\|buttonSecondary\|buttonOutline" apps/web/components/omikuji apps/web/app/[locale]/omikuji` 0건. 같은 규칙을 batch 5 의 `omikuji screens have no pill controls` 가 소스로 센다. 주석에도 이 글자를 쓰지 않는다 | V4: `grep -rnE "rounded-full\|buttonPrimary\|buttonSecondary\|buttonOutline" apps/web/components/omikuji apps/web/app/[locale]/omikuji` 가 0건이다. |
| V5 | 5 | integration | batch 1 에 들어가기 전에 `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` 를 돌려 `failedNames`·`skippedNames` 를 기록하고 batch 5 끝에 다시 돌린다. 끝 목록이 시작 목록에 포함된다. PR 본문에 둘을 적는다. 각 TC 는 자식 프로세스로 앞 증분 네 디렉터리를 돌려 제한 시간이 길다(330000ms) | V5: 이 task 를 시작할 때와 끝낼 때 `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` 를 돌려 TC-001·002 가 낸 `failedNames`·`skippedNames` 를 PR 본문에 적었고 끝낼 때 목록이 시작 때 목록에 포함된다(이 task 가 앞 증분 시험을 새로 깨지 않았다)(게이트 층: integration). |
| V6 | 5 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 를 시작 전과 끝에 돌린다. 바꾼 파일의 위반이 0건이고 이전부터 있던 다른 파일 위반은 PR 발견 목록에 적는다. 새 색 값을 쓰지 않아 `design_color_drift` 에 걸리지 않는다 | V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에 이 task 가 바꾼 파일의 위반이 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다). |
| V7 | 5 | static | `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/__tests__/` 아래이거나 `apps/web/app/globals.css` 다. 이 문서가 더한 `.planning/` 경로는 승인 커밋이 따로 낸다 | V7: `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/__tests__/` 아래이거나 `apps/web/app/globals.css` 다(`test/`·`integration_test/`·`apps/web/test-support/` 변경 없음). |
| V8 | 5 | integration | `corepack pnpm test test/acceptance/epic-20261119/tc-001-calm-source.test.ts`. 단언 (1)(2) 새 고정 폭·색 리터럴 0, (3) 세 라우트 `data-calm="true"` (batch 2·3·5), (4) `rounded-full` 0 (batch 3~5), (5) `--radius-calm: 8px` (batch 1) | V8: `corepack pnpm test test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 에서 `TC-epic-20261119-001` 이 green 이다. 시험 파일은 고치지 않는다(게이트 층: integration). |
| V9 | 1 | static | `git diff epic/epic-20261119-i3 -- apps/web/app/globals.css` 의 더한 줄이 `--radius-calm: 8px;` 와 `body:has([data-calm="true"])` 규칙 블록(3줄)뿐이고 지운 줄 0건. 주석 줄을 더하지 않는다 | V9: `git diff epic/epic-20261119-i3 -- apps/web/app/globals.css` 의 더한 줄이 `--radius-calm: 8px;` 한 줄과 `body:has([data-calm="true"])` 규칙 블록뿐이고 지운 줄이 0건이다. |

## 5. 리스크·트레이드오프

- 리스크 1(`done` 효과 두 번·순서): `pull` 타이머 콜백에서 `issued`(패널 상태)와 `pull_end`(연출 상태)를 연달아 보낸다. 서로 다른 `useReducer` 라 React 자동 배치가 한 렌더로 묶는다고 가정한다. 묶이지 않으면 `done` 효과가 먼저 돌아 TC-007 의 `atReplace.remaining` 이 3 이 된다. 대응: 새 컴포넌트 시험이 이동 순간의 DOM 값을 읽고 TC-007 이 지킨다. 두 번 나지 않게 `effectsFiredFor` 기록을 효과 맨 앞에 두는 현재 순서를 바꾸지 않는다. `issued` 갱신은 같은 값을 다시 받아도 무해하다.
- 리스크 2(바닥·동의 띠): TC-003 (0)(1)(2) 는 `renderSiteChrome` 이 붙이는 바닥에 가격·구매 링크가 없다고 본다. TC-008 은 `main` 안 버튼만 센다. 바닥에 가격 표시나 구매 링크가 있으면 화면을 고치지 않고 상류 결함으로 올리고 멈춘다(ADR-0052 2.2). 동의 띠 버튼이 `main` 안에 그려져 TC-008 이 세면 같은 처리다(2.5). 이 task 는 바닥·띠를 고치지 않는다.
- 리스크 3(앞 증분 시험이 보는 Key): 지키는 법 다섯.
  - 기존 `data-ux-key` 문자열과 요소를 바꾸지 않는다. 서비스 이름 줄에는 Key 를 달지 않는다.
  - 새 속성은 `UX_KEY_MAIN_PATH_GUIDE` 하나이고 `ux-key.ts` 에서 import 해 쓴다. 문자열을 소스에 다시 적지 않는다.
  - `EPIC_20261119_I2_KEYS` 는 32개 그대로다(batch 1 시험이 고정한다).
  - 옛 Key 문자열을 새로 적지 않는다(`MOVED_UX_KEYS` 소스 훑기가 `apps/web` 전체를 본다). `uxKeyE20261119I2`·`uxKeyI3`·`uxKeyI4`·`uxKeyI2` 호출은 그대로 둔다.
  - 요소 개수·순서가 바뀌는 곳은 서비스 이름 줄 `p` 하나뿐이다. 이를 세는 앞 증분 시험이 있으면 V5 의 `failedNames` 비교가 드러낸다. 시험이 알약 클래스나 `main` 첫 요소를 단언하면 시험을 고치지 않고 PR 발견 목록에 적고 `needs_human` 으로 멈춘다(task N절).
- 리스크 4(토글 낱말): 켜짐 꼴이 CSS 변형으로 옮겨져 `aria-pressed="true"` 일 때만 보인다. `aria-pressed` 속성은 그대로 있으므로 접근성 이름·상태는 같다. 꺼짐 꼴이 ink 바탕·muted 테두리에서 card 바탕·border 테두리로 조금 바뀐다(DESIGN `toggle-calm`). S5 화면 검토가 시안과 견준다.
- 리스크 5(소진 시 포커스 유실): 누르던 「꾹 눌러서 뽑기」 가 사라지면 포커스가 `body` 로 간다. `lastLinkRef` 로 옮기는 효과가 이를 막는다. `lastResultPath` 가 null 이면 링크가 없어 옮길 곳이 없다. 409 응답 본문은 항상 경로를 주므로 실제로는 닿지 않는다.
- 리스크 6(범위 밖 모양 차이): 링크 상자 `rounded-xl`, 게이지 `h-5 rounded-md`, 뽑기 패널의 `card` 상자는 화면 명세(반경 8·가는 줄·상자 없음)와 다르다. 컨트롤이 아니고 task 비목표라 이 task 에서 바꾸지 않는다. S5 화면 검토나 후속 task 가 다룬다.
- fan-in: graphify skip 사유: `.planning/graphify-out/graph.json` 이 없다(Glob 으로 확인). 대신 Grep 으로 importer 를 셌다.
  - `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE`: `apps/web`·`test`·`integration_test`·`packages` 에서 정의(`calm.ts`)와 시험 한 파일(`tc-001-calm-source.test.ts`)뿐이다. 같은 Grep 이 `rounded-md`·`min-h-12` 는 여러 파일에서 찾아 도구가 동작한다는 대조가 된다. 기존 사용처가 0 이라 상수 낱말 교체의 회귀 범위는 새로 연결하는 파일들뿐이다.
  - `SoundToggle`: 호출은 `OmikujiDrawPanel` 1곳과 시험 둘(`omikuji-i4-sound.test.ts`·`exports-i2.test.ts` 의 이름 존재 검사)이다. `exports-i2.test.ts` 는 export 이름만 봐서 영향이 없다.
  - `OmikujiResultNotFound`·`OmikujiShareNotFound`·`OmikujiShared`·`OmikujiResult`: 라우트 파일과 `apps/web/test-support/omikuji.ts` 등이 import 한다. caller 5 이하이고 props·시그니처를 바꾸지 않으므로 호환성 전략이 필요 없다.
  - `shouldFocusLastResult`: 호출은 `OmikujiDrawPanel` 이 처음 쓴다. 스텁 값만 바뀐다.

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
| 1 | V2 batch 1 몫 충족 · unit `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts`(새 시험 넷 green, 파일 6건 green. 나머지 둘은 batch 5)<br>V9 충족 · static `git diff origin/epic/epic-20261119-i3 -- apps/web/app/globals.css`(더한 줄 `--radius-calm: 8px;` 1줄과 `body:has([data-calm="true"])` 블록 3줄, 블록 뒤 구분 빈 줄 1줄. 지운 줄 0) | skip: `.planning/graphify-out/graph.json` 없음. 공용 심볼의 이름·시그니처 변경 없음(상수 값과 스텁 본문만 바뀜). Grep 으로 센 사용처: `calm.ts` 상수·함수는 시험 둘(`tc-001-calm-source`·`tc-008-calm-controls`)과 이 batch 파일뿐, `shouldFocusLastResult` 는 정의 밖 사용 0(batch 2 가 처음 씀) | 판별자 셋을 한 번에 넣어 돌림: `shouldFocusLastResult` 가 prev 를 안 봄 / `calmControlKind` 순서를 primary·outline·toggle 로 바꿈 / 서비스 이름 줄을 `a` 로 그림 → 3 failed(focus·service name line·calm controls), 3 passed 는 기존 둘과 guide key(처음부터 green 인 시험, 3절 batch 1 예고대로). 되돌린 뒤 6건 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2, 종류를 못 댄 것 1(`omikuji i3 guide key stays outside the i2 list` — ADR-0052 6절이 이름으로 지정한 게이트 시험이라 둠)<br>테스트 이름: 제목 4개 대조(ADR-0052 6절이 정한 영어 이름 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개. `omikuji calm controls spell radius and height` 는 상수 낱말과 종류 판정을 함께 보지만 ADR-0052 6절이 시험 이름과 개수(여덟)를 정해 나누지 않음<br>주석 문체: `calm.ts` 테두리 버튼 주석 「쓰는 곳이 정한다」 → 「쓰는 컴포넌트에서 클래스를 더한다」 로 고침. 남은 직역·의인화·자리 0건 |
| 2 | V1 batch 2 몫 충족 · widget `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[678]"`(TC-006 green, TC-007 green, TC-008 red. 첫 실패가 상태 (6) 결과 화면이라 뽑기 화면 (1)~(5) 는 지나갔다. (6)~(11) 은 batch 3~5 몫)<br>V3 batch 2 몫 충족 · static `gate_verify.sh --base origin/epic/epic-20261119-i3`(관련 시험 `--changed`·typecheck·lint green. 빌드는 래퍼가 CI 몫으로 뺐다. 전체 V3 는 batch 5)<br>V4 batch 2 파일 몫 충족 · Grep `rounded-full\|buttonPrimary\|buttonSecondary\|buttonOutline\|meta.brand` 를 바꾼 세 파일에서 0건(같은 범위에서 `data-calm\|CALM_TOGGLE}\|CALM_OUTLINE}` 대조군이 세 파일 모두 잡음). 전체 V4 는 batch 5<br>V7 batch 2 몫 충족 · 바꾼 경로가 모두 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/__tests__/` 아래 | 호출: `SoundToggle` 의 caller 는 `OmikujiDrawPanel` 1곳과 시험 `sound-toggle.test` 1곳이다. `OmikujiDrawPanel` 의 caller 는 `OmikujiDrawPanelKo` 1곳과 시험 둘(`draw-panel-sound-slot`·`draw-panel-stage`)이다. 둘 다 export 이름·props 는 바꾸지 않았다(className 과 내부 효과만 바뀜) | 1회차 판별자 셋: 포커스 `focus()` → `blur()` / `issued` 를 done 효과로 되돌림 / 꺼짐 토글에서 `aria-pressed:` 낱말을 뺌 → 3 failed(소진 포커스·이동 순간 남은 2번·토글 클래스 같음), 2 passed(너비 불변·처음부터 소진). 2회차 판별자: 앞 상태와 상관없이 소진이면 포커스 → 「처음부터 남은 0번」 1 failed. 되돌린 뒤 green | 테스트: `apps/web/components/omikuji/__tests__/draw-panel-exhausted-order.test.tsx` ← V1(TC-006·007) — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 1<br>테스트: `apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts` ← V1(TC-008 (2)) — 케이스 2개(1개는 `aria-pressed:border-2` 단언 한 줄을 더함, 1개는 제목·단언을 고침) / 화면 동작 2<br>테스트 이름: 제목 4개 대조(새 3·고친 1), 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 「처음부터 남은 0번」 은 소진 포커스의 반대 방향 쌍(포커스를 옮기지 않음)이라 둔다. 대체 협력자는 라우터·fetch 둘이고 matchMedia 는 jsdom 에 없는 API 를 채운 것이다<br>주석 문체: `OmikujiDrawPanel.tsx` 타이머 주석 「done 효과가 결과로 옮길 때」 → 「done 효과에서 결과로 옮길 때」 로 고침. 남은 직역·의인화·자리 0건 |
| 3 | scope_violation. V1 batch 3 몫 충족 · widget `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[3-8]"`(TC-003 green, TC-004 green, TC-006·007 green 유지, TC-008 red. 첫 실패가 상태 (9) 라 결과 화면 (6)~(8) 은 지나갔다)<br>V4 batch 3 파일 몫 충족 · Grep `rounded-full\|buttonPrimary\|buttonSecondary\|buttonOutline` 을 바꾼 네 파일에서 0건(같은 Grep 의 `data-calm` 대조군이 결과 `page.tsx` 66행을 잡음)<br>V3 미충족 · `gate_verify.sh --only` 로 결과 화면 관련 기존 시험 여섯 파일을 돌려 1건 red: `apps/web/app/__tests__/omikuji-result-route.test.ts:145` `expect(element.type).toBe(OmikujiResult)` → `expected 'div'`. A8 이 정한 `div data-calm` 감싸기와 맞서고, 그 파일은 batch 목록과 V7 허용 경로 밖이라 고치지 않았다<br>V7 batch 3 몫 충족(고친 경로는 모두 허용 경로 안. 위 시험을 고치면 V7 을 넘는다) | skip: `.planning/graphify-out/graph.json` 없음. export 이름·props·시그니처 변경 없음(className·자식 요소·`data-ux-key` 속성만 바뀜). 결과 라우트 기본 내보내기의 반환 요소 type 이 `OmikujiResult` 에서 `div` 로 바뀌어 위 라우트 시험 1건이 영향을 받는다 | 판별자 둘을 한 번에 넣어 돌림: 본편 안내 Key 뒤에 글자 하나를 덧붙임 / 서비스 이름 줄을 지움 → 10 failed(본편 안내 4: 대운·중운·소운·보통, 회차 줄 6: 같은 날 3·지난 날짜 3), 25 passed. 되돌린 뒤 `omikuji-result.test.tsx` 35건 green | 테스트: `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx` ← V1(TC-003·004 의 본편 안내 Key, 서비스 이름 줄이 회차 줄 앞) — 케이스 4개(고친 것) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조(제목은 그대로 두고 단언만 고치거나 더함), 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개. 회차 줄 둘은 `main > p` 첫째가 서비스 이름 줄이 되어 둘째를 보게 고쳤다. 본편 길 둘(흉 셋 0개, 길·보통 넷 1개)은 반대 방향 쌍이라 둘 다 둔다. Key 문자열은 구현 상수를 import 하지 않고 시험 안에 글자로 둔다<br>주석 문체: 직역·의인화·자리 0건(새 주석 `omikuji-result.test.tsx` 「본편 안내 문단의 Key 다. 앞 레지스트리 목록에 들지 않는 이번 증분(i3) Key 다.」, `OmikujiResult.tsx` 머리 주석 순서에 「서비스 이름 줄 →」 를 더함) |
| 4 | V1 batch 4 몫 충족 · widget `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-008"`(TC-008 red, 남은 실패가 상태 (10) 공유 페이지 하나뿐이라 (9)(11) 두 찾을 수 없음 화면은 지나갔다. (10) 은 batch 5 몫)<br>V3 batch 4 몫 충족 · `gate_verify.sh --only` 네 파일(`omikuji-result-not-found.test.tsx`·`omikuji-i3.test.ts`(not-found 소스 줄 `export default function NotFound`)·`exports-i2.test.ts`·`omikuji-site-chrome.test.tsx`) green<br>V7 batch 4 몫 충족 · 바꾼 경로가 모두 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/` 아래 | skip: `.planning/graphify-out/graph.json` 없음. export 이름·props 변경 없음. 두 `not-found.tsx` 기본 내보내기 반환이 `div` 로 감싸지지만 이를 단언하는 시험은 없다(Grep `NotFound` 로 `__tests__` 를 셈: 결과 라우트 시험 96행은 `resolveOmikujiResultPage` 반환을 보고 그 꼴은 그대로다) | 판별자: 결과 찾을 수 없음 화면에서 서비스 이름 줄을 지움 → 1 failed(`p` 2개 기대에 1개), 1 passed. 되돌린 뒤 2건 green | 테스트: `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx` ← V1(TC-008 (9) 의 서비스 이름 줄 자리) — 케이스 1개(고친 것) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조. 「제목·안내·뽑기 화면 링크 셋만 나오고」 → 「서비스 이름 줄 아래 제목·안내·뽑기 화면 링크 셋만 나오고」(줄 하나가 늘어 옛 제목이 틀린 말이 됨)<br>케이스 판단: 시나리오 1개 = 케이스 1개. 새 케이스를 따로 만들지 않고 화면 구성 케이스의 `p` 개수 단언을 고치고 첫 `p` 글과 제목보다 앞인지를 더했다<br>주석 문체: 새 주석 없음. 직역·의인화·자리 0건 |
| 5 | verification_failed.<br>V1 충족 · widget·integration `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[3-8]"`(6 files passed, 7 tests passed: TC-003·004·005(sqlite·file)·006·007·008)<br>V2 충족 · unit `omikuji-epic-20261119-i3.test.ts` 8건 green(새 시험 둘 포함)<br>V3 미충족 · static `gate_verify.sh --base origin/epic/epic-20261119-i3` → `GATE_VERIFY_RESULT=red checks=4`. typecheck·lint green, 관련 시험 361건 중 1건 red: `apps/web/app/__tests__/omikuji-result-route.test.ts:145`(batch 3 행 참조). 빌드는 래퍼가 CI 몫으로 뺐다<br>V4 충족 · Grep `rounded-full\|buttonPrimary\|buttonSecondary\|buttonOutline` 을 `apps/web/components/omikuji`·`apps/web/app/[locale]/omikuji` 에서 0건(같은 경로 `data-calm` 대조군 5건)<br>V5 미실행 · brief 가 허용한 명령(래퍼와 인수 명령 둘) 밖이라 `TC-epic-20261119-i3-00[12]` 를 돌리지 않았다. 메인 몫<br>V6 미충족 · `ui_lint.py apps/web` 3건, 모두 batch 2 파일 `OmikujiDrawPanel.tsx:278·310·345` 의 `caps_label`. 상수 이름만 든 템플릿 글자 `${CALM_PRIMARY} ${CALM_WRAP}` 를 대문자 라벨로 잡은 오탐이다(`_is_caps_label` 이 영문 글자가 모두 대문자면 잡고 `${…}` 꼴은 빼지 않음). batch 3~5 파일은 0건<br>V7 충족 · `git diff --name-only origin/epic/epic-20261119-i3` 22경로가 모두 허용 경로 안(그 밖은 `.planning/…/impl/TASK-2.md` 하나)<br>V8 충족 · integration `corepack pnpm test test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 1 passed<br>V9 충족 · static globals.css 차이는 batch 1 그대로(더한 줄 `--radius-calm: 8px;` 와 `body:has([data-calm="true"])` 블록, 지운 줄 0) | skip: `.planning/graphify-out/graph.json` 없음. export 이름·props 변경 없음(`OmikujiShared` 는 className 만, 공유 `page.tsx` 는 사이트 이름 링크를 서비스 이름 줄로 바꾸고 `main` 에 `data-calm` 을 닮). `renderOmikujiSharedPage` 시그니처 그대로 | 1회차 판별자 둘: `OmikujiResult.tsx` 의 클래스 변수 이름을 옛 이름(테두리 버튼 상수 이름)으로 되돌림 / 공유 `page.tsx` 에 서비스 이름 줄을 하나 더 넣음 → 2 failed(no pill controls·service name line once), 6 passed. 2회차 판별자: `OmikujiShared.tsx` 날짜 줄에 `rounded-full` 낱말을 더함 → 1 failed(no pill controls 의 `rounded-full` 단언, `OmikujiShared.tsx` 를 지목), 7 passed. 되돌린 뒤 8건 green | 테스트: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` ← V2·V4 — 케이스 2개(새로 씀) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(`omikuji screens render the service name line once`: 화면마다 한 번 그리는 자리), 종류를 못 댄 것 1(`omikuji screens have no pill controls` — ADR-0052 6절이 이름으로 지정한 소스 훑기 게이트라 둠)<br>테스트 이름: 제목 2개 대조(ADR-0052 6절이 정한 영어 이름 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 훑는 목록이 비면 늘 통과하므로 no pill controls 앞머리에 세 화면 파일 다섯이 목록에 든다는 단언을 둠. 주석 안 낱말은 지우고 센다<br>주석 문체: 직역·의인화·자리 0건(새 주석: 「세 화면 소스를 훑는 디렉터리다. 라우트 디렉터리 하나 아래에 뽑기·결과·공유 세 라우트가 있다.」, 「주석을 지운 소스다. 주석에 적은 낱말은 화면에 나가지 않아 세지 않는다.」, 「디렉터리 아래 `.ts`·`.tsx` 파일의 앱 기준 경로다. `__tests__` 는 뺀다.」, 「훑는 목록이 비면 아무것도 보지 않고 통과하므로 세 화면 파일이 들었는지 먼저 본다.」, 「페이지가 그리는 화면은 그 페이지 파일에서 한 번 그리고 페이지 안에 놓이는 패널·공유 본문은 그리지 않는다.」) |
| 마무리(메인) | batch 3·5 의 막힌 둘을 메인이 풀었다.<br>V3 충족 · static `gate_verify.sh --base origin/epic/epic-20261119-i3` → `GATE_VERIFY_RESULT=green checks=4 sha=81f4d723 tree=2ba76edb…`(관련 시험·typecheck·lint green. 빌드는 래퍼가 묶음 CI 몫으로 뺐다)<br>V6 충족 · `ui_lint.py apps/web` 출력 없음(위반 0). `OmikujiDrawPanel.tsx` 주 버튼 셋을 `primaryControl = [CALM_PRIMARY, CALM_WRAP].join(" ")` 로 묶어 오탐을 없앴다. 낱말 집합은 그대로다<br>V7 어긋남 1건 · `apps/web/app/__tests__/omikuji-result-route.test.ts` 를 고쳤다. task V7 이 적은 경로 밖이지만 QA 소유 경로가 아니고 승인된 `data-calm` 감싸기 때문에 바뀐 반환 꼴이라 엔지니어 소유 시험을 ADR 에 맞췄다. PR 「먼저 볼 곳」 에 적는다<br>V1·V8 다시 돌림 · TC-003~008 7 passed, `tc-001-calm-source` 1 passed<br>V5 미충족(시험 수정 요청) · 끝 시점 TC-001 green, TC-002 red. (가) `test/acceptance/epic-20261119` failedNames 가 시작 때 이름(`TC-epic-20261119-001`, 이제 green)에서 `TC-epic-20261119-017`(`tc-017-hyung-result.test.tsx`)으로 바뀌었다. 나머지 세 디렉터리를 직접 돌린 결과 `test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx`(TC-epic-20261119-i2-009) 1건이 더 red 다. 둘 다 이 task 가 의도해 더한 본편 안내 Key(G, REQ-002·TC-003 이 요구)와 Key 없는 서비스 이름 줄(UXDR-0047)의 옛 기대값이다. 017 은 흉 화면 Key 집합을 「대운에서 E_MAIN 만 뺀 것」 으로 보고 G 를 빼지 않는다. i2-009 는 본편 안내 문단을 「Key 없는 p」 로 찾아 G 가 붙은 문단 대신 서비스 이름 줄 등을 집는다. 임시 탐침(017 은 G 도 빼고 i2-009 는 G 문단도 안내 문단으로 셈)으로 두 시험 모두 green 을 확인한 뒤 탐침을 되돌렸다. 시험은 QA 소유라 고치지 않는다 | `.planning/graphify-out/graph.json` 이 batch 2 뒤 재빌드로 생겼다. 메인 수정은 지역 상수 하나와 시험 단언이라 caller 변화 없음 | 라우트 시험 수정은 감싸기를 되돌리면 새 단언이 red 가 되는 꼴이다(이전 판의 `element.type === OmikujiResult` 가 감싸기에서 red 였던 것이 반대 방향 확인) | 테스트: `apps/web/app/__tests__/omikuji-result-route.test.ts` ← V3 — 케이스 1개(고친 것) / 화면 동작 1<br>테스트 이름: 제목 그대로, 걸린 것 없음<br>케이스 판단: 반환 요소가 `div` 이고 `data-calm` 이 `"true"` 이며 자식이 결과 화면인지 본다<br>주석 문체: 새 주석 「바탕 빛을 끄는 data-calm 틀이 결과 화면을 감싼다(ADR-0047 2.4, ADR-0052 재계획).」 |

- 결정 기록 (2026-11-27, 하네스): `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx`, `test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #877)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

- 착수 지점: 178a4b27
- V6 시작 기록: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 없음(종료 코드 0, 위반 0건).
- V5 시작 기록(2026-11-27, 착수 지점에서): TC-001 green(failedNames=[], skippedNames=[]). TC-002 red, (가) `test/acceptance/epic-20261119` 에서 failedNames=["epic-20261119 차분한 뽑기 소스 TC-epic-20261119-001 세 화면 소스에 고정 폭과 색 리터럴이 없고 세 라우트 틀에 data-calm 표시와 calm 반경 토큰이 있다"], skippedNames=[]. 첫 디렉터리 단언에서 멈춰 나머지 디렉터리 이름은 이 실행에 드러나지 않았다.

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`. 전부 읽지는 않았고 이 문서는 상수 낱말·배치만 다뤄 task N절의 지침을 따랐다.
- 참고한 앞 증분 draft PR #789(`origin/feat/epic-20261119-TASK-2`)의 `globals.css` 차이: `@theme` 끝에 `--radius-calm: 8px;` 한 줄, `body` 규칙 뒤에 `body:has([data-calm="true"]) { background: var(--color-ink); }` 한 블록과 위 한 줄 주석이다. 이 task 는 주석을 뺀다(판정 7).
- 워커 순서: batch 1 에 들어가기 전에 V5 시작 기록(`TC-001·002` 의 `failedNames`·`skippedNames`)과 V6 시작 기록(`ui_lint`)을 남긴다. 각 batch 끝은 `gate_verify.sh --base origin/epic/epic-20261119-i3 --only <시험 파일>` 로 확인하고 batch 5 에서 전체를 돈다.
- 서비스 이름 줄 `p` 의 접근성: 제목이 아니라서 읽는 순서에서 `h1` 앞에 한 번 읽히는 글 한 줄이다. `aria-hidden` 을 달지 않는다.
- `OmikujiShareBox` 의 `textarea`(직접 복사 칸)는 `rounded-md` 를 그대로 쓴다. 컨트롤 대상이 아니고 `rounded-full` 도 아니다.
