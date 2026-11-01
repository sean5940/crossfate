<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: active
epic-key: result-expectation-gap
task-id: TASK-3
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-3.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 접힌 구획 목록과 불러오는 중 표시를 클라이언트 컴포넌트로 짓고 결과 화면 새 문구를 문구 파일에 둔다

## 판정 요약

- 만드는 것: (1) 결과 화면 새 문구 3개를 `result-layout.json`(ko·en)에 두고 TASK-0a 스텁 `messages.ts` 가 읽게 한다. (2) `FoldedSectionList` 를 채운다. 구획마다 제목 버튼(48px 이상, 오른쪽 장식 화살표)과 `hidden` 본문이고 펼침은 `useState` 뿐이다. (3) `ResultLoadingIndicator` 를 채우고 `loading.tsx` 를 이것 하나만 그리게 바꾼다. 결과 페이지(`page.tsx`)에는 끼우지 않는다(TASK-5).
- 지금 판정할 것:
  1. 문구 파일을 `ui.json` 대신 새 `apps/web/i18n/result-layout.json`({ko, en})으로 둔다. `ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 파일 9개를 함께 고쳐야 하고(`messages.ts` 주석, `open-step.json` 이 같은 이유로 따로 있다), task 2절이 "`ui.json` 이나 TASK-0a 대응표가 정한 파일"이라 허용한 범위다. TASK-0a 대응표에는 이 파일 이름이 없다(task 2절·ADR-0016 6절 "파일 이름은 TASK-0a 가 정한다" 미이행). 선례는 `open-step.json`.
  2. ko·en 밖 로캘(ja·zh 등 7개)은 값을 두지 않고 한국어로 돌린다(`getOpenStepMessages` 와 같은 대체 규칙). ADR-0016 2절 "한쪽 값으로 대신 채우지 않는다"는 ko·en 사이 규칙으로 읽었다. 지금 켠 로캘은 `ko` 뿐이라(`config.ts` `enabled`) 노출 영향은 없다. 이 읽음이 틀리면 아래 미결 표 1행이 풀릴 때 고친다.
  3. 구획 제목은 `h3` 등 제목 요소로 감싸지 않고 `button` 만 둔다. brief 5.2 가 요소를 `button`·`div` 로만 적었고 제목 수준은 절에 없다. 스크린 리더 제목 탐색에서 구획이 빠지는 대가가 있다. 필요하면 화면 명세 쪽에서 정한다.
  4. 지금 `loading.tsx` 는 `LoadingScreen`(전체 화면 덮개, 단계 문구, body 스크롤 잠금)이다. 유형 이름·그림은 담지 않지만 brief 5.1 `loading`(role=status 글 + 회색 자리표시 셋)과 모양이 달라 교체한다. `LoadingScreen` 자체는 다른 곳(폼·궁합·초대)이 쓰므로 고치지 않는다.
  5. V3 의 브라우저 확인(375·1280 폭, 키보드, 동작 줄이기)은 무인 세션이 dev 서버를 띄울 수 없을 수 있어 `out-of-scope` 행으로 두었다. task V3 는 이 부분을 범위 밖이라 적지 않았으므로 이 배정은 오케스트레이터 지시에 따른 것이고 위 규칙 예외다. PR 본문 「사람 확인」 칸에 `미확인` 으로 남긴다.
  6. 브랜드 토큰에 `--fs-lead`·전역 포커스 표시가 없다(`globals.css` 확인). 이 task 는 Tailwind 클래스와 기존 `--color-*` 변수만 쓰고 `globals.css` 를 고치지 않는다. 포커스 표시는 각 버튼 클래스(`focus-visible:outline`)로 둔다.
- 남은 위험: (a) V3 브라우저 확인 미실행. (b) 접힌 본문 안 `section_sentence` Key 는 본문을 만드는 TASK-5 몫이라 이 task 의 인수 테스트는 Key 를 보지 않는다. (c) `ui_lint.py` 와 `verify_gate_mapping.py` 는 이 세션이 셸을 쓰지 못해 돌리지 못했다(`GATE_MAPPING` 미확인). 워커·오케스트레이터가 돌린다. (d) 오프라인에서 접힌 본문이 이미 담겨 있다는 가정은 TASK-5 가 서버에서 본문을 `body` 로 넘길 때 성립한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 켠 로캘이 ko·en 밖에 있을 때 `resultLayout` 값을 어떻게 둘지(INDEX N절 상류 확인 요청 2 미답) | 상류(Product) 답 | 답 전에는 ko·en 값만 두고 나머지는 한국어로 돌린다. PR 본문에 적는다 |

## 1. 가정·전제

- A1: 인수 테스트 TC-004·005·023 과 `expectLayoutMessages` 가 구현 계약이다. 고치지 않는다. `FoldedSectionList` 는 `{ sections: {id,title,body}[] }` 만 받고, 제목 버튼의 접근 이름은 `title` 과 정확히 같아야 한다(`getByRole("button", {name})`). 화살표는 `aria-hidden` 이다.
- A2: "보이지 않음"의 기준은 본문 요소 또는 조상의 `hidden` 속성이다(`isHidden`). 본문은 접혀도 DOM 에 남는다. `display` 클래스로 숨기지 않는다(ADR-0016 3절).
- A3: 접힘 컴포넌트 안에서 `fetch`·`XMLHttpRequest`·`sendBeacon`·`useRouter` 를 쓰지 않는다. `next/navigation` 를 import 하지 않는다(TC-005 는 라우터를 mock 하고 호출 수 0 을 본다).
- A4: 구획별 펼침 상태는 컴포넌트 안 `useState<ReadonlySet<string>>` 하나다. 처음은 빈 집합(전부 접힘)이고 저장·복원하지 않는다. 구획 `id` 는 목록 안에서 유일하다는 가정이다(TASK-5 가 `PERSONALITY_SECTION_ID` 등 고유 id 를 넘긴다). 중복이면 둘이 함께 펼쳐진다.
- A5: `aria-controls` 대상 id 는 `useId()` 접두어 + 구획 id 로 만든다. SSR·하이드레이션이 같은 값을 내고 한 페이지에 목록이 둘이어도 겹치지 않는다.
- A6: 불러오는 중 표시는 `useParams()` 의 `locale` 이 문자열이고 사전에 있는 키(ko·en)일 때만 그 값을 쓰고, 아니면 한국어다. `useParams()` 가 null 이어도 던지지 않는다. `isEnabledLocale` 은 쓰지 않는다(en 은 꺼져 있어 TC-023 의 en 단언이 깨진다).
- A7: 새 화면·뷰가 아니라 기존 라우트의 `loading.tsx` 규약 파일과 화면 안 요소이므로 컨테이너 대안(모달·바텀시트 등)은 해당 없다.
- A8: Next 16 문서(`useParams` 는 Client Component 훅, `loading.tsx` 는 params 를 받지 않는다)를 `apps/web/node_modules/next/dist/docs/` 에서 확인했다. `import` 에 `.js` 확장자를 붙이지 않는다.
- A9: 사용자 노출 문구는 UX 명세 표의 값 그대로다. ko `올해와 이달의 운세`·`성격 설명`·`결과를 불러오고 있어요`, en `Your year and month ahead`·`Personality`·`Loading your result`. 새 문구를 지어내지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/result-layout.json` | 신규 | ko·en 문구 3개를 둔다(`open-step.json` 선례) | read |
| `apps/web/components/result-layout/messages.ts` | 수정 | TASK-0a 스텁의 빈 문자열을 사전 읽기로 바꾸고 `getResultLayoutMessages` 를 채운다. 인자가 `useParams` 값인 경우의 좁히기 도우미를 더한다 | read, qmd |
| `apps/web/components/result-layout/FoldedSectionList.tsx` | 수정 | 스텁(`<></>`)을 접힘 목록으로 채운다 | read, qmd |
| `apps/web/components/result-layout/ResultLoadingIndicator.tsx` | 수정 | 스텁을 진행 표시 + 회색 자리표시로 채운다 | read, qmd |
| `apps/web/app/[locale]/result/[id]/loading.tsx` | 수정 | `LoadingScreen` 대신 `<ResultLoadingIndicator />` 만 그린다 | read |
| `apps/web/components/result-layout/__tests__/messages.test.ts` | 신규 | ko·en 값과 대체 규칙 단위 테스트 | read |
| `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx` | 신규 | `aria-controls`↔본문 id, 초점, 중복 없는 상태 widget 테스트 | read |
| `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 신규 | `messages` prop 우선, `useParams` null·낯선 로캘 대체 widget 테스트 | read |

읽고 근거로 삼았으나 고치지 않는 파일: `apps/web/components/result-layout/ux-key.ts`(TASK-0a 가 이미 완성, `resultUxKey` 사용), `apps/web/components/LoadingScreen.tsx`(`LoadingOrbit` 만 import 해 재사용), `apps/web/i18n/open-step.json`·`components/open-step/messages.ts`(선례), `apps/web/app/globals.css`(`.loading-part` 계열 모션 줄이기 규칙이 이미 있다).

**손대지 말 것**: 결과 페이지 지금 렌더(`apps/web/app/[locale]/result/[id]/page.tsx`, `ResultBody.tsx`, `result-page-element.ts` — TASK-4·5 몫), 다른 페이지가 쓰는 `ui.json` 키와 로캘 9개 `ui.json`, `LoadingScreen` 본체(폼·궁합·초대·Paywall 이 씀), `apps/web/i18n/messages.ts`, 인수 테스트 파일 전부(`test/acceptance/**`, `integration_test/acceptance/**`).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면 새 문구를 ko·en 사전에 두고 getter 가 읽게 한다 | `apps/web/i18n/result-layout.json`, `apps/web/components/result-layout/messages.ts`, `apps/web/components/result-layout/__tests__/messages.test.ts` | 새 테스트 `messages.test.ts`(대체 규칙 = null·빈값 판정). `expectLayoutMessages` 는 TC-023 안에서 batch 3 이후 통과 |
| 2 | 접힌 구획 목록이 구획별로 펼치고 접힌다 | `apps/web/components/result-layout/FoldedSectionList.tsx`, `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx` | 새 테스트 `FoldedSectionList.test.tsx`(화면 동작 판정). 인수 TC-004·005 통과 |
| 3 | 불러오는 중 표시를 짓고 loading.tsx 를 그것 하나로 바꾼다 | `apps/web/components/result-layout/ResultLoadingIndicator.tsx`, `apps/web/app/[locale]/result/[id]/loading.tsx`, `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 새 테스트 `ResultLoadingIndicator.test.tsx`(로캘 좁히기 = null 빈값 판정). 인수 TC-023 통과 |

batch 순서는 1 → 2 → 3 이다. 2 는 1 과 독립이라 앞뒤가 바뀌어도 된다. 3 은 1 이 있어야 문구가 채워진다. 파일 수는 batch 마다 3개 이하이고 200줄을 넘기지 않는다. 위젯 신설과 그 배치(`loading.tsx`)는 batch 3 에 함께 있다.

### 구현 지침 (batch 별)

**batch 1.** `result-layout.json` 은 `{ "ko": {fortuneSummaryTitle, personalityTitle, loading}, "en": {...} }`. `messages.ts` 는 `i18n/messages` 가 아니라 이 JSON 만 import 한다(`ResultLoadingIndicator` 가 클라이언트라 전 로캘 `ui.json` 을 클라이언트 번들에 싣지 않기 위함). `RESULT_LAYOUT_MESSAGES_KO`·`_EN` 은 JSON 값을 그대로 잇는다. `getResultLayoutMessages(locale: AppLocale)` 는 `Object.hasOwn(DICTIONARY, locale)` 일 때 그 값, 아니면 KO. 도우미 `getResultLayoutMessagesForParam(value: unknown)` 는 문자열이 아니면 KO 를 돌려준다(`string[]`·undefined 포함). 던지지 않는다.

**batch 2.** `"use client"`, `useState`·`useId` 만 import 한다. 루트 `div[data-ux-key=section_list]` 에 `divide-y divide-[var(--color-line)]`. 구획마다 `button type="button"`(`data-ux-key=section_toggle`, `aria-expanded`, `aria-controls`, `min-h-12 w-full flex items-center justify-between gap-3 text-left font-semibold`, `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]`)과 `div`(`id`, `data-ux-key=section_body`, `hidden={!open}`). 화살표는 `svg aria-hidden="true"` 에 `focusable="false"`, 접힘이 아래(▽), 펼침이 위(△)가 되게 회전하고 `transition-transform motion-reduce:transition-none`. 초점 처리 코드를 따로 쓰지 않는다(네이티브 버튼이 누른 채 유지). `body` 는 그대로 `ReactNode` 로 넣는다.

**batch 3.** `"use client"`. `messages` prop 이 있으면 그것, 없으면 `getResultLayoutMessagesForParam(useParams()?.locale)`. 루트 `div[data-ux-key=loading_indicator]` 안에 (가) `div[role=status]`(진행 표시 `LoadingOrbit size={32}` + `<p>{messages.loading}</p>`; `aria-live` 는 role=status 기본값에 맡긴다) (나) `aria-hidden` 회색 자리표시: 운세 요약 칸 1(높이 약 `h-28`, `--color-card` 바탕), 유료 안내 칸 1(테두리 칸, `h-24`), 구획 줄 3(`h-12`, 구획 사이 가는 줄). 자리표시는 `animate-pulse motion-reduce:animate-none`. 결과 데이터 prop 이 없고 `img`·`03.*` Key 를 두지 않는다. `loading.tsx` 는 `ResultLoadingIndicator` 하나만 import 하고 인자 없이 반환한다(`Loading.length === 0`).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `test/acceptance/result-expectation-gap/folded-sections.test.tsx` TC-004: 구획 3개에서 A→B→A 누름 뒤 각 구획 본문 `hidden` 과 `aria-expanded`, 다른 구획 불변. TC-005: `fetch`·XHR·`sendBeacon`·라우터 호출 합 0 에서 B 펼침. 추가 `__tests__/FoldedSectionList.test.tsx`: `aria-controls` 값이 본문 `id` 와 같음, 누른 뒤 `document.activeElement` 가 그 버튼 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-004·005·023 이 통과한다. |
| V1 | 3 | widget | `test/acceptance/result-expectation-gap/loading-indicator.test.tsx` TC-023: ko·en 에서 `01.loading_indicator` 1개, `role=status` 텍스트가 `결과를 불러오고 있어요`/`Loading your result`, 유형 Key·`03.*` Key·`img` 0, 실제 유형 이름·성격 설명이 렌더 문자열에 없음, `Loading.length` 0. `expectLayoutMessages("ko"|"en")` 가 문구 값을 견줌. 추가 `__tests__/ResultLoadingIndicator.test.tsx` | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-004·005·023 이 통과한다. |
| V1 | 1 | unit | `__tests__/messages.test.ts`: ko·en 값이 UX 표와 같음, ja·`undefined`·`["ko"]`(배열) 은 한국어, `Object.prototype` 키(`"toString"`) 로 사전이 새지 않음 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-004·005·023 이 통과한다. |
| V2 | 2 | static | `rg -n "fetch\(\|useRouter\|router\.\|'use server'" apps/web/components/result-layout/FoldedSectionList.tsx` 결과 0줄(따옴표는 파일에 쓰는 `"use server"` 도 함께 보려고 패턴에 `use server` 를 더해 확인) | `rg -n "fetch\(|useRouter|router\.|'use server'" apps/web/components/result-layout/FoldedSectionList.tsx` 결과가 0줄이다. `loading.tsx` 의 import 가 `ResultLoadingIndicator` 하나다. |
| V2 | 3 | static | `apps/web/app/[locale]/result/[id]/loading.tsx` 의 `import` 줄이 `@/components/result-layout/ResultLoadingIndicator` 하나뿐임을 `rg -n "^import" "apps/web/app/[locale]/result/[id]/loading.tsx"` 로 확인 | `rg -n "fetch\(|useRouter|router\.|'use server'" apps/web/components/result-layout/FoldedSectionList.tsx` 결과가 0줄이다. `loading.tsx` 의 import 가 `ResultLoadingIndicator` 하나다. |
| V3 | 2 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 `FoldedSectionList.tsx` 위반 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. |
| V3 | 3 | static | 같은 명령에서 `ResultLoadingIndicator.tsx`·`loading.tsx` 위반 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. |
| V3 | 2, 3 | out-of-scope | 375px·1280px 폭, 키보드만(Tab·Enter·Space), 동작 줄이기에서 접힘 목록과 불러오는 중 표시를 띄워 본 결과를 PR 본문에 적는 부분. 무인 세션이 dev 서버와 브라우저를 띄울 수 없을 수 있어 이 task 에서는 검증하지 않는다. task V3 가 스스로 범위 밖이라 적은 것이 아니므로 판정 요약 「지금 판정할 것」 5번과 「남은 위험」에 올렸다. 정적으로 대신 본 것: 버튼 `min-h-12`, `focus-visible` 클래스, `motion-reduce:` 클래스 존재, 가로 넘침 방지 `min-w-0`·`break-words` | 375px·1280px 폭, 키보드만(Tab·Enter·Space), 동작 줄이기에서 접힘 목록과 불러오는 중 표시를 띄워 본 결과(가로 넘침 없음, 포커스 늘 보임)를 PR 본문에 적는다. |
| V4 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 래퍼 하나로 install·test(인수 제외)·typecheck·lint·build 를 돌린다. 각 batch 끝에도 같은 래퍼를 돌린다. 테스트 러너를 직접 부르지 않는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

테스트 파일 머리말은 기존 인수 테스트와 같게 둔다(`// @vitest-environment jsdom`, `/** @jsxRuntime classic */`, `/** @jsx React.createElement */`, `afterEach(cleanup)` 직접 호출). 루트 vitest 설정에 globals 가 없고 JSX 설정이 따로 없기 때문이다. `messages.test.ts` 는 jsdom 이 필요 없다. 테스트 이름과 주석은 한국어로 쓰고 "무엇을 넣으면 무엇이 보여야 하는가"를 적는다.

## 5. 리스크·트레이드오프

- 리스크 1 (로캘): ko·en 밖 로캘이 켜지면 한국어 문구가 나간다. 지금 켠 로캘은 ko 뿐이다. 대응: 사전에 로캘 키를 더하면 되는 구조, 미결 표에 올림.
- 리스크 2 (번들): `ResultLoadingIndicator` 가 클라이언트라 `messages.ts` 가 끌려온다. `i18n/messages.ts` 를 import 하면 9개 로캘 사전이 클라이언트 번들로 간다. 대응: `result-layout.json` 만 import 한다.
- 리스크 3 (공용 심볼 fan-in): 수정하는 export 는 `getResultLayoutMessages`·`RESULT_LAYOUT_MESSAGES_*`·`ResultLayoutMessages`(꼴 불변)·`FoldedSectionList`·`ResultLoadingIndicator`·`loading.tsx` 기본 export 다. 시그니처는 바꾸지 않고 몸체만 채운다. 호출처는 Grep 으로 셌다: `server/result-view/assemble.ts`(타입만), 인수 테스트 3곳(`head-checks.ts`, `page-order.test.ts`, `folded-sections.test.tsx`), 스텁이 있던 `ResultLoadingIndicator.tsx` 자신. 5 이하라 batch 분할은 필요 없다. graphify skip 사유: worktree 라 graphify MCP 가 막혀 있다. 대조군은 `LoadingScreen` 의 Grep 호출처(폼·궁합·초대·Paywall·loading.tsx)가 여럿 나오는 것으로 대신한다. `LoadingScreen` 은 고치지 않는다.
- 리스크 4 (`loading.tsx` 교체): 공유 링크 첫 진입 때 전체 화면 덮개가 사라지고 인라인 자리표시가 나온다. brief 5.1 `loading` 이 요구하는 모양이다. body 스크롤 잠금도 함께 사라진다. 대응: 화면 명세 대로이므로 유지하고 PR 본문에 적는다.
- 리스크 5 (접근성): 구획 제목에 제목 요소가 없다(판정 요약 3번). 대응: 명세에 없는 요소를 추측으로 더하지 않았다. 승인자가 제목 요소를 원하면 `button` 을 `h3` 로 감싸는 한 줄 변경이다.
- 리스크 6 (경쟁/하이드레이션): 서버와 브라우저가 같은 문자열을 내야 한다. `useId` 를 쓰고 `Math.random`·`Date` 를 쓰지 않는다. 자리표시 높이는 고정 클래스다.
- 리스크 7 (사용자 노출 문구 규칙): 새 문구는 UX 표의 값 그대로라 금지어·AI 투 테스트에 새로 걸리지 않는다. 걸리면 `docs/conventions.md` 7절 테스트가 알려 준다. 값을 임의로 고치지 않는다.
- 대응(공통): 각 batch 끝에 래퍼 `gate_verify.sh` 를 돌린다. 인수 테스트는 고치지 않는다. 인수 테스트가 계약과 어긋나 보이면 구현을 맞추지 말고 blocker 로 올린다.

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
| 1 | V1(batch 1) 충족 · unit `apps/web/components/result-layout/__tests__/messages.test.ts` (래퍼 GATE_VERIFY_RESULT=green checks=5). 인수 TC 는 래퍼가 제외해 batch 3 이후 확인 | skip: worktree 라 graphify 막힘. 시그니처 불변, 몸체만 채움. 새 export `getResultLayoutMessagesForParam` 은 호출처 0(신규) | 미실행 — 셸이 래퍼 명령만 허용해 테스트 대상을 되돌려 돌릴 수 없음 | 테스트: apps/web/components/result-layout/__tests__/messages.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응 (ko·en 값, ja 대체, toString 키, undefined·배열)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2) 구현 반영 · widget `__tests__/FoldedSectionList.test.tsx` 래퍼 green. 인수 TC-004·005 는 래퍼가 `**/acceptance/**` 를 제외해 직접 돌리지 못함 (satisfied: not-yet, 메인이 CIC-0002 로 확인)<br>V2 충족 · static Grep 0줄<br>V3 static ui_lint.py 는 Bash 거부로 미실행 (not-yet) | skip: worktree 라 graphify 막힘. 시그니처·props 불변, 몸체만 채움 (호출처는 인수 테스트와 TASK-5 예정 사용처뿐) | 미실행 — 셸이 래퍼 명령만 허용해 구현을 되돌려 돌릴 수 없음 | 테스트: apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응 (aria-controls 연결, 누른 뒤 초점)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(batch 3) 구현 반영 · widget `__tests__/ResultLoadingIndicator.test.tsx` 래퍼 green. 인수 TC-023 은 래퍼가 `**/acceptance/**` 를 제외해 직접 돌리지 못함 (satisfied: not-yet, 메인이 CIC-0002 로 확인)<br>V2 충족 · `loading.tsx` import 한 줄(ResultLoadingIndicator)을 파일 읽기로 확인<br>V3 static ui_lint.py 는 Bash 거부로 미실행 (not-yet). 브라우저 확인은 out-of-scope<br>V4 충족 · 래퍼 GATE_VERIFY_RESULT=green checks=5 | skip: worktree 라 graphify 막힘. 시그니처·props 불변, `loading.tsx` 기본 export 는 인자 없음 유지 | 미실행 — 셸이 래퍼 명령만 허용해 구현을 되돌려 돌릴 수 없음 | 테스트: apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응 (messages 우선, en, useParams null, 낯선 로캘)<br>모킹: next/navigation useParams 1개 ← V1 (상한 이내)<br>주석 문체: 직역·의인화·자리 0건 |
| 재실행(ad75ffb 위) | V1 충족 · widget `corepack pnpm test test/acceptance integration_test/acceptance -t "TC-result-expectation-gap-00[45]\|TC-result-expectation-gap-023"` 3건 통과(folded-sections·loading-indicator). 필터 없이 돌리면 다른 task 몫(반응 항목·페이지 조립 등) TC 가 red 다<br>V2 충족 · Grep 0줄<br>V3 미확인 · `ui_lint.py` 는 Bash 거부, 브라우저 확인은 dev 서버를 못 띄워 미실행<br>V4 충족 · 래퍼 GATE_VERIFY_RESULT=green checks=5 sha=a580cef | skip: worktree 라 graphify 막힘. 파일 내용은 첫 시도와 같다 | 미실행 — 셸이 래퍼·테스트 명령만 허용 | 테스트: 위 batch 1~3 과 같은 파일 3개, 내용 변경 없음 |

## N. Notes

- 착수 지점: 8a2890c (첫 시도). 다시 자른 지점: ad75ffb (TASK-1 머지 뒤 epic root)
- 다시 자른 사정: 첫 시도 브랜치(`feat/result-expectation-gap-TASK-3`, draft PR #275)는 TASK-1 머지 전 epic root 에서 잘려 TC-023 이 TASK-1 의 결과 읽기 픽스처에 걸려 red 였다. 무인 셸이 rebase·merge·cherry-pick 을 막아 epic root(ad75ffb)에서 `feat/result-expectation-gap-TASK-3-r2` 를 새로 자르고 첫 시도의 파일 9개를 그대로 옮겼다. epic root 쪽 변경과 겹치는 파일은 없다.
- 스텁 대응표: TASK-0a 스텁(`FoldedSectionList`, `ResultLoadingIndicator`, `RESULT_LAYOUT_MESSAGES_*`, `getResultLayoutMessages`)의 export 이름·props 는 그대로 두고 몸체만 채운다. `resultUxKey`·`RESULT_BODY_CHUNK_ELEMENTS` 는 이미 완성이라 건드리지 않는다.
- `section_sentence` Key 는 TASK-5 가 본문 `ReactNode` 를 만들 때 단다. 이 task 의 `FoldedSectionList` 는 `section_list`·`section_toggle`·`section_body` 만 단다.
- 이 plan 을 쓴 세션은 셸이 막혀 `verify_gate_mapping.py` 와 `ui_lint.py` 를 돌리지 못했다. 영향 파일 8개 가운데 신규 4개를 뺀 4개는 Read 로 실재를 확인했고 `result-layout.json` 선례(`i18n/open-step.json`)와 `LoadingScreen.tsx`, `globals.css` 도 읽었다.
