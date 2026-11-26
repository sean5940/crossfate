<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: epic-20261116-i3
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/tasks/TASK-1.md
  - .planning/epics/epic-20261116-i3/context/TASK-1.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 calc_start 전송, 반응 항목 키 한 곳, 유형 페이지 Key 한 함수, 나눌 수 없는 대유형의 typePageSentences 읽기

## 판정 요약

- 만드는 것: 입력 화면이 열릴 때 동의한 방문자에게 `calc_start` 를 한 번 보낸다. 반응 항목 키를 `reactionKeysOfResult`·`reactionItemsForLocale` 두 함수로 모은다. 유형 페이지 Key 를 `typePageUxKey` 한 함수로 모으고 성격·재물운 묶음에 Key 요소 둘을 단다. 유형 페이지 두 절과 나눌 수 없는 대유형 개인 결과가 `typePageSentences` 를 읽게 잇는다. 아홉 batch 다.
- 지금 판정할 것: (1) 결과 페이지(`apps/web/app/[locale]/result/[id]/page.tsx`)를 영향 파일에 더한다. task 2절 목록에 없는 파일이다. (2) `applyTypePageSentences` 의 인자 꼴을 task 2절 (라) 문장대로 정했다. 둘 다 아래 표에 있다. task V·brief·청사진과 다르게 가는 결정은 없다.
- 남은 위험: `typePageUxKey` 와 성격·재물운 묶음이 앞 에픽 유형 페이지 시험·골든을 깰 수 있다(5절). 전체 단위 시험 명령은 앞 task 에서 40분 안에 끝나지 않은 적이 있다. ADR-0049 N절 상류 확인 「calc_start 와 나중에 한 동의」 가 (b) 로 답해지면 이 task 를 다시 계획한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 결과 페이지에서 정본(`ko`) 읽기를 한 번 더 읽어 `assembleResultBody` 에 넘겨도 되는가(영향 파일 추가) | 승인자 | 승인한다. 반대면 `canonicalReading` 없이 `reactionItemsForLocale(reading, reading)` 만 부르게 줄이고 batch 3 에서 page.tsx 를 뺀다. 이때 ADR-0049 2.3 의 「정본 읽기 기준」 은 화면 쪽에서 약해진다 |
| `applyTypePageSentences` 인자 꼴. 입력 문서(brief·task·context)에는 ADR 6절 서명이 없다 | 오케스트레이터(상류 ADR-0045 6절 확인) | 6절 서명이 다르면 batch 7 의 시그니처만 고친다. 호출처는 `typePageSentences` 안 한 곳이라 영향이 작다 |

## 1. 가정·전제

- A1: `CalcStartTracker` 는 `BirthForm` 이 아니라 `BirthPage`(서버 컴포넌트)의 JSX 에 둔다. 클라이언트 컴포넌트를 서버 페이지가 그릴 수 있다. `BirthForm` 은 초대 상대 입력 폼(`InviteFormClient`)도 쓴다. 거기에 두면 초대 화면에서도 `calc_start` 가 나간다. 보이지 않는 `span` 한 겹만 더한다.
- A2: 새 컴포넌트 위치는 `apps/web/components/analytics/CalcStartTracker.tsx` 다(ADR 6절의 `components/forms/` 는 가정이라고 INDEX 가 밝혔다).
- A3: 마운트 때 `getConsent() === 'granted'` 일 때만 `trackEvent('calc_start', {})` 를 부른다. 효과 안 첫 줄에서 `fired` ref 를 먼저 참으로 만든다. 그래서 StrictMode 두 번 실행에서도 한 번이다. 동의 구독·줄 세우기는 쓰지 않는다.
- A4: `reactionKeysOfResult` 는 `source.reading(resultId, REACTION_KEY_LOCALE, FIXED_READING_REFERENCE_TIME)` 으로 읽는다. 함수 인자는 둘이라 시각을 받지 못한다. 시각은 올해 운세 요약 한 줄에만 쓰여 키에 영향이 없다. 고정 시각(`apps/web/server/reading-reference-time.ts`)은 결과 읽기 원천이 이미 쓰는 값이다.
- A5: 결과 화면은 `assembleResultBody` 입력에 선택 칸 `canonicalReading` 을 더해 받는다. 없으면 `reading` 을 정본으로 쓴다(기존 시험 호출이 그대로 돈다). 결과 페이지는 창작자이고 화면 언어가 `ko` 가 아닐 때만 `ko` 읽기를 한 번 더 읽어 넘긴다.
- A6: 유형 페이지 성격·재물운 묶음은 `<div data-ux-key=... className="contents">` 로 감싼다. `contents` 는 상자를 만들지 않아 모양이 그대로다. 묶음은 headline 문단·설명 문단·짚을 점 목록이고 `h2` 절 제목은 밖에 둔다. 성격은 영역 A, 재물운은 영역 B 다. 영역 C·D·E 절에는 묶음을 달지 않는다.
- A7: 유형 페이지가 `typePageSentences` 를 읽는 화면 언어는 `ko`·`en` 뿐이다(`NarrateLocale`). 그 밖 언어는 지금처럼 `domainCopy` 를 읽는다.
- A8: 나눌 수 없는 대유형 개인 결과는 문장 출처(`source`)·순서·길이를 두고 글만 `typePageSentences(typeKey, section, locale)[typeSentenceIndexOf(source, section)]` 로 바꾼다. 해당 순번 문장이 없으면 그대로 둔다. `TYPE_PAGE_FIXES` 가 비어 있으면 글이 바뀌지 않는다.
- A9: 새 화면·뷰가 없다. 컨테이너 대안 검토는 해당 없다.
- A10: 앞 증분 TASK-0a 확인 6 의 B 기준 red 14건과 이 task 가 만든 red 는 구분한다. TC-004·007·008 은 지금 red 다. 이 task 가 끝나면 green 이어야 한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/analytics/CalcStartTracker.tsx` | 신규 | (가) 클라이언트 표지 컴포넌트. `TrackOnMount.tsx`(같은 디렉토리) 옆 | read |
| `apps/web/components/analytics/__tests__/calc-start-tracker.test.tsx` | 신규 | (가) 동의·거부·고르기 전→허용·StrictMode 단위 시험 | read |
| `apps/web/app/[locale]/birth/page.tsx` | 수정 | (가) 45행 `<main>` 안(`h1`·`p` 뒤, 51행 `div` 앞)에 `<CalcStartTracker />` 하나 | read |
| `apps/web/server/result-view/reaction-keys.ts` | 수정 | (나) 스텁(12~29행)을 실제로. `reactionItemKeysOf` 를 부르는 곳은 여기뿐이 된다 | read |
| `apps/web/server/result-view/__tests__/reaction-keys-locale.test.ts` | 신규 | (나) `reaction keys are language independent` 시험. 같은 디렉토리 `reaction-keys.test.ts` 는 앞 증분 시험이라 건드리지 않는다 | read |
| `apps/web/server/reactions/handle-reaction.ts` | 수정 | (나) 13행 import 와 84~86행 항목 확인을 `reactionKeysOfResult` 로 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | (나) 15행 import, 155~174행 입력 형, 176행 화면 항목을 `reactionItemsForLocale` 로 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | (나) `canonicalReading` 을 준 경우 키는 정본·글은 그 언어인 케이스 추가(기존 케이스는 그대로) | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | (나) 109행 `isCreator` 뒤에 정본 읽기, 312행 `assembleResultBody` 호출에 `canonicalReading` 전달 | read |
| `apps/web/server/type-pages/ux-key.ts` | 수정 | (다) 60~62행 `typePageUxKey` 실제. 66~70행 `TYPE_CTA_UX_KEY` 를 함수 출력으로. `TYPE_INTRO_UX_KEYS`(1~26행)와 `TYPE_PAGE_UX_ELEMENTS` 는 그대로 | read |
| `apps/web/server/type-pages/__tests__/ux-key.test.ts` | 신규 | (다) `type page ux keys match registry` 시험 | read |
| `apps/web/components/type-pages/TypeCtaLink.tsx` | 수정 | (다) 45행 `TYPE_CTA_UX_KEY[position]` 를 `typePageUxKey` 로 | read |
| `apps/web/components/type-pages/TypeExamplesSection.tsx` | 수정 | (다) 11·13·25행 `K.*` 를 `typePageUxKey` 로 | read |
| `apps/web/components/type-pages/TypeFaqSection.tsx` | 수정 | (다) 11·12·17·18·21행 `K.*` 를 `typePageUxKey` 로 | read |
| `apps/web/components/type-pages/TypeSystemsSection.tsx` | 수정 | (다) 10·12·22·23·26·29행 `K.*` 를 `typePageUxKey` 로 | read |
| `apps/web/components/type-pages/TypeIndexLink.tsx` | 수정 | (다) 9행 `uxKey` 타입의 32.01 리터럴 때문에 V4 grep·시험 (다)에 걸린다. 타입을 `string` 으로 넓힌다 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | (다)(라) 34행 import, 118~121행 절 목록, 163행 `page_title`, 195~218행 절 렌더(영역 A·B 묶음), 270행 `hub_link` | read |
| `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx` | 수정 | (다) 한국어·영어 판 모두 성격·재물운 Key 요소가 1개이고 절 제목을 담지 않는 케이스 추가 | read |
| `apps/web/server/type-pages/type-page-content.ts` | 수정 | (라) 영역 A·B 본문을 `typePageSentences` 로 읽는 작은 도우미 추가 | read |
| `packages/narrate/src/subtypes/type-page-fixes.ts` | 수정 | (라) 70~79행 `applyFixes` 를 감싸는 `applyTypePageSentences` export. `typePageSentences`(82~89행)가 이를 부른다 | read |
| `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | 수정 | (라) `applyTypePageSentences` 케이스 추가(기존 케이스는 그대로) | read |
| `apps/web/server/type-pages/__tests__/type-page-reads-sentences.test.tsx` | 신규 | (라) `type page reads typePageSentences`: 유형 페이지 쪽 | read |
| `apps/web/server/result-view/subtype-reading.ts` | 수정 | (라) 29~55행 `applySubtypeSentences` 의 `subtype.axis === null` 갈래에서 대유형 판정 문장을 바꾼다 | read |
| `apps/web/server/result-view/__tests__/undivided-reads-type-page.test.ts` | 신규 | (라) `type page reads typePageSentences`: 나눌 수 없는 대유형 결과 쪽 | read |

**손대지 말 것**:

- `apps/web/lib/analytics/events.ts`(칸은 TASK-0a 가 더했다), `consent-client.ts`, `client.ts`(`trackEvent` 의 줄 세우기).
- `apps/web/components/BirthForm.tsx`(초대 폼도 쓴다), 입력란·배치·문구·오류 표시.
- `apps/web/server/result-view/reaction-items.ts`(`selectReactionItemsFor` 규칙), `timing-item.ts`(`reactionItemKeysOf` 는 그대로 두고 `reaction-keys.ts` 만 부른다).
- `packages/narrate/src/subtypes/type-page-fixes-ko.ts`·`type-page-fixes-en.ts`(TASK-2·3).
- `apps/web/server/results/__fixtures__/selection-base.json`(`TYPE_PAGE_FIXES_KO`·`_EN` 이 비어 있으면 그대로).
- `apps/web/test-support/` 와 기준 파일, `test/acceptance`·`integration_test/acceptance`·`.github`, `.planning/epics/epic-20261116-i3/acceptance-diff.md`.
- 반응 API 요청·응답 꼴과 저장소, `type_page_view`·`result_view`·`trait_feedback` 이벤트, 유형 페이지 `main` 의 `uxKeyGL("06","content")`(시험이 틀 Key 로 허용한다).
- 허브 목록 `TypeIndexList.tsx` 와 홈 `app/[locale]/page.tsx` 의 `TypeIndexLink`(32.02·32.03 Key). `TYPE_INTRO_UX_KEYS` 의 허브 항목은 남긴다.

## 3. Commit 로드맵

검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i3 --only <시험 파일>` 이다. 파일마다 한 번 돌린다. 인수 시험은 task V 원문 명령을 그대로 쓴다. 이 task 를 시작할 때(batch 1 편집 전) `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**' --reporter=json --outputFile=/tmp/i3-task1-before.json` 으로 실패 목록을 먼저 떠 둔다(V5 마지막 항목).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | (가) 입력 화면 `calc_start` 표지 | `apps/web/components/analytics/CalcStartTracker.tsx`, `apps/web/components/analytics/__tests__/calc-start-tracker.test.tsx`, `apps/web/app/[locale]/birth/page.tsx` | `--only apps/web/components/analytics/__tests__/calc-start-tracker.test.tsx`. 인수 `corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx`. 회귀 `corepack pnpm test apps/web/lib/analytics apps/web/components/analytics test/acceptance/epic-20261104 integration_test/acceptance/age-limit-off`(입력 화면 골든·나이 제한 시험) |
| 2 | (나) 반응 항목 키 정본과 반응 API | `apps/web/server/result-view/reaction-keys.ts`, `apps/web/server/result-view/__tests__/reaction-keys-locale.test.ts`, `apps/web/server/reactions/handle-reaction.ts` | `--only apps/web/server/result-view/__tests__/reaction-keys-locale.test.ts`, `--only apps/web/server/reactions/__tests__/handle-reaction.test.ts`. 인수 `corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`(저장·`unknown_item` 부분) |
| 3 | (나) 결과 화면 항목을 `reactionItemsForLocale` 로 | `apps/web/server/result-view/assemble.ts`, `apps/web/server/result-view/__tests__/assemble.test.ts`, `apps/web/app/[locale]/result/[id]/page.tsx` | `--only apps/web/server/result-view/__tests__/assemble.test.ts`. 인수 `corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`(화면 키 부분). 회귀 `corepack pnpm test apps/web/server/result-view apps/web/server/results apps/web/app` |
| 4 | (다) `typePageUxKey` 실제 | `apps/web/server/type-pages/ux-key.ts`, `apps/web/server/type-pages/__tests__/ux-key.test.ts` | `--only apps/web/server/type-pages/__tests__/ux-key.test.ts`, `--only apps/web/test-support/__tests__/adr-0049-exports.test.ts`, `--only apps/web/components/type-pages/__tests__/type-index-link.test.tsx`(`TYPE_CTA_UX_KEY` 내보내기 확인) |
| 5 | (다) 유형 페이지 컴포넌트의 Key 를 함수로 | `apps/web/components/type-pages/TypeCtaLink.tsx`, `TypeExamplesSection.tsx`, `TypeFaqSection.tsx`, `TypeSystemsSection.tsx`, `TypeIndexLink.tsx` (모두 `apps/web/components/type-pages/` 아래) | `--only apps/web/components/type-pages/__tests__/type-page-ko.test.tsx`, `--only apps/web/components/type-pages/__tests__/type-index-link.test.tsx`. Key 값이 그대로여야 두 시험이 그대로 통과한다 |
| 6 | (다) 유형 페이지 Key 와 성격·재물운 묶음 | `apps/web/app/[locale]/type/[slug]/page.tsx`, `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx` | `--only apps/web/components/type-pages/__tests__/type-page-ko.test.tsx`. 인수 `corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`. V4 `git grep` 명령. 회귀 `corepack pnpm test test/acceptance/seo-geo-aeo test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32`(유형 페이지 본문 골든) |
| 7 | (라) `applyTypePageSentences` export | `packages/narrate/src/subtypes/type-page-fixes.ts`, `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | `--only packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` |
| 8 | (라) 유형 페이지 두 절이 `typePageSentences` 를 읽는다 | `apps/web/server/type-pages/type-page-content.ts`, `apps/web/app/[locale]/type/[slug]/page.tsx`, `apps/web/server/type-pages/__tests__/type-page-reads-sentences.test.tsx` | `--only apps/web/server/type-pages/__tests__/type-page-reads-sentences.test.tsx`, `--only apps/web/components/type-pages/__tests__/type-page-ko.test.tsx`. 인수 `corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`. 참고 `corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts -t "Key 요소가 1개씩"`(요소 글이 `typePageSentences` 와 같은지) |
| 9 | (라) 나눌 수 없는 대유형 결과가 `typePageSentences` 를 읽는다 | `apps/web/server/result-view/subtype-reading.ts`, `apps/web/server/result-view/__tests__/undivided-reads-type-page.test.ts` | `--only apps/web/server/result-view/__tests__/undivided-reads-type-page.test.ts`. 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i3`. V5 명령 전부 |

batch 별 변경 요지(워커가 코드를 쓸 때 따른다):

- batch 1: `CalcStartTracker` 는 `"use client"`, `useRef(false)` 와 `useEffect(..., [])`. 효과는 `fired.current` 면 돌아가고 아니면 참으로 둔 뒤 `getConsent() === "granted"` 일 때만 `trackEvent("calc_start", {})`. 반환은 `<span hidden data-ux-key="ux.epic_20261116_i3.03.calc_start_mark" />`. 시험은 `@/lib/analytics/client` 의 `trackEvent` 와 `@/lib/analytics/consent-client` 의 `getConsent` 두 개만 대체한다. 케이스: 동의→1건, 거부→0건, 고르기 전→0건 뒤 `granted` 로 바꿔도 0건, StrictMode→1건, 매개변수 `{}`, 표지 요소 글자 없음·`hidden`.
- batch 2: `reactionKeysOfResult` 는 읽기가 null 이면 null, 아니면 `reactionItemKeysOf(reading)`. `reactionItemsForLocale(canonical, localized)` 는 `selectReactionItemsFor(canonical.personality)` 항목마다 `localized.personality` 의 `features`·`others` 에서 `itemKeyOf(source)` 가 같은 문장의 글을 쓰고 없으면 정본 글을 쓴다. `handle-reaction.ts` 는 `reading === null` 이면 `not_found`, 키가 목록에 없으면 `unknown_item` 을 유지한다(`clock` 은 저장 시각에 계속 쓴다). 시험 `reaction keys are language independent`: 604명 표본, ko·en·`zz`(ko 읽기에서 `locale` 칸만 바꾼 사본) 키 집합 동일, `reactionKeysOfResult` 에서 `axis_e2:` 키를 뺀 집합과 동일, `reactionKeysOfResult.length <= 2`, 읽기 null 이면 null.
- batch 3: `assembleResultBody` 입력에 `canonicalReading?: ResultReading` 을 더하고 `const items = isCreator ? reactionItemsForLocale(input.canonicalReading ?? reading, reading) : []`. 결과 페이지는 `const canonicalReading = isCreator && locale !== REACTION_KEY_LOCALE ? await getResultReadingSource().reading(id, REACTION_KEY_LOCALE, now) : null` 로 읽고 `canonicalReading ?? undefined` 를 넘긴다. 반응 항목 개수(3~4)·모양은 그대로다.
- batch 4: `typePageUxKey(element)` 는 `personality_section`·`wealth_section` 이면 `ux.epic_20261116_i2.02.` 접두, 아니면 `ux.type_intro_pages_32.01.` 접두에 요소 이름을 붙인다. `TYPE_CTA_UX_KEY` 는 `{ top: typePageUxKey("cta_top"), systems: ..., bottom: ... }`. 시험 `type page ux keys match registry`: 요소 21개마다 출력이 레지스트리 값 21개(`context/TASK-1.md` 2.4 목록으로 시험에 적는다) 안에 있고 레지스트리 값이 출력 집합에 모두 있다. `TYPE_INTRO_UX_KEYS` 의 32.01 값 19개가 `typePageUxKey` 출력과 같다.
- batch 5: 컴포넌트는 `K.*` 를 `typePageUxKey("...")` 로 바꾼다. `TypeCtaLink` 는 `top→cta_top`, `systems→cta_systems`, `bottom→cta_bottom` 대응표를 둔다. `TypeIndexLink` 의 `uxKey` 타입을 `string` 으로 넓힌다(홈의 32.03 호출도 그대로 통과한다). 출력 Key 값은 그대로다.
- batch 6: `page_title`·`hub_link` 를 `typePageUxKey` 로 바꾼다. 영역 A·B 절의 문단 둘과 목록을 `<div data-ux-key={typePageUxKey("personality_section" | "wealth_section")} className="contents">` 로 감싼다. 한국어·영어 판 모두다. 절 제목 `h2` 는 밖에 둔다. 영역 C·D·E 에는 달지 않는다.
- batch 7: `applyTypePageSentences(shared, locale, typeKey, section, fixes = TYPE_PAGE_FIXES)` 가 `applyFixes(shared, fixes, locale, typeKey, section)` 을 그대로 낸다. `typePageSentences` 는 `applyTypePageSentences(sharedTypeSentences(...), locale, typeKey, section, fixes)` 를 부른다. 시험은 기록 비어 있음→공용 목록 그대로, 칸 하나→그 자리만 새 글·길이 같음을 본다.
- batch 8: `type-page-content.ts` 에 영역·쪽·유형 키·언어를 받아 `{ headline, copy, points }` 를 내는 도우미를 더한다. `ko`·`en` 이고 영역이 A·B 이면 `typePageSentences(typeKey, section, locale)` 의 `[headline, copy, ...points]` 를, 그 밖은 `domainCopy` 를 낸다. 라우트는 이 도우미로 문단 글을 읽는다. 시험은 `TYPE_PAGE_FIXES_KO` 모듈을 칸 하나(성격 절 한 자리)를 가진 대역으로 바꿔 그 자리 글이 성격 묶음 안에 나오는지, 대역 없이는 `domainCopy` 글과 같은지 본다.
- batch 9: `applySubtypeSentences` 의 `subtype.axis === null` 갈래에서, 로캘이 `ko`·`en` 이면 성격 `features`·`others` 와 재물 구획(`WEALTH_SECTION_ID`) 문장 중 `typeSentenceIndexOf` 가 순번을 내는 문장의 글만 `typePageSentences(subtype.typeKey, section, locale)[index]` 로 바꾼다. 나눌 수 있는 대유형 갈래·`{ subtypeSentences: false }`(`result-reading.ts` 243행이 이 함수를 거치지 않는다)는 건드리지 않는다. 시험은 대역(`TYPE_PAGE_FIXES_KO` 칸 하나)에서 나눌 수 없는 대유형 결과의 그 자리 글이 바뀌고 출처·개수가 그대로임, 나눌 수 있는 대유형 결과와 `{ subtypeSentences: false }` 읽기는 안 바뀜, 대역 없이는 글이 바뀌기 전과 같음을 본다. 나눌 수 없는 대유형 입력은 `apps/web/test-support/subtype-sample.ts` 의 `subtypeKindFixtures()` 에서 `kind === "undivided"` 인 것을 쓴다.

## 4. 검증 매핑

「사람이 눈으로 확인할 것」 칸은 task 4절 V 문구다. 한 V 에 게이트가 여럿이면 행을 나눴고 둘째 행부터는 「위 행과 같다」 로 줄였다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 9 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i3` 의 typecheck·lint·build 단계와 `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-ko.ts packages/narrate/src/subtypes/type-page-fixes-en.ts` 가 빈 출력 | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-ko.ts packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다(스냅숏을 다시 뽑았으면 그 경로만 나온다). |
| V1 | 9 | unit | 같은 래퍼의 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` | 위 행과 같다 |
| V2 | 1 | widget | `corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx`: 동의 허용에서 열 때마다 1건(StrictMode 1건, 입력·오류 뒤 그대로), `denied`·`unset` 0건, 나중에 허용해도 0건, 매개변수 키 0개, `calc_start_mark` 1개·`hidden`·글자 없음 | TC-epic-20261116-i3-008 이 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx`). 동의한 상태에서 입력 화면을 열 때마다 `calc_start` 가 1건이다(StrictMode 에서도 1건, 입력·오류 뒤 늘지 않음). `denied`·`unset` 에서 0건이다. 허용을 나중에 골라도 0건이다. 사용자 정의 매개변수가 0개다. `calc_start_mark` 요소가 정확히 1개이고 `hidden` 이며 글자가 없다. |
| V2 | 1 | unit | `apps/web/components/analytics/__tests__/calc-start-tracker.test.tsx`(동의·거부·고르기 전→허용·StrictMode)와 기존 `apps/web/lib/analytics/__tests__/events-calc-start.test.ts` | 위 행과 같다 |
| V3 | 2·3 | integration | `corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`: 604명 표본 세 언어 화면 키 집합 동일·`reactionKeysOfResult` 와 동일, 화면 키 저장 성공, 고르지 않은 키 400 `unknown_item`·행 불변 | TC-epic-20261116-i3-007 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`). 604명 표본 전수에서 세 언어 문맥의 화면 항목 키 집합이 같고 `reactionKeysOfResult` 와 같다. 화면이 고른 키로 보낸 저장이 세 문맥 모두 성공한다. 고르지 않은 키는 모두 400 `unknown_item` 이고 저장 행이 늘지 않는다. |
| V3 | 2·3 | unit | `apps/web/server/result-view/__tests__/reaction-keys-locale.test.ts`(`reaction keys are language independent`), `apps/web/server/reactions/__tests__/handle-reaction.test.ts`, `apps/web/server/result-view/__tests__/assemble.test.ts` | 위 행과 같다 |
| V4 | 4·5·6·8 | integration | `corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`: 64장 `data-ux-key` 가 출력 집합의 부분집합, `personality_section`·`wealth_section` 페이지마다 1개, (다) 소스 리터럴 0개 | TC-epic-20261116-i3-004 가 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`). 유형 페이지 64장의 `data-ux-key` 값이 `typePageUxKey` 출력 집합의 부분집합이다. `personality_section`·`wealth_section` Key 가 페이지마다 정확히 1개다. `git grep -n "ux.type_intro_pages_32.01\|ux.epic_20261116_i2.02" -- apps/web/app apps/web/components/type-pages apps/web/server/type-pages` 결과가 `apps/web/server/type-pages/ux-key.ts` 와 `__tests__` 안뿐이다. |
| V4 | 5·6 | static | `git grep -n "ux.type_intro_pages_32.01\|ux.epic_20261116_i2.02" -- apps/web/app apps/web/components/type-pages apps/web/server/type-pages` 결과가 `ux-key.ts` 와 `__tests__` 안뿐 | 위 행과 같다 |
| V4 | 4·6 | unit | `apps/web/server/type-pages/__tests__/ux-key.test.ts`(`type page ux keys match registry`)와 `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx` 의 새 케이스 | 위 행과 같다 |
| V5 | 6·8·9 | integration | `corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts` 에서 TC-002·003 통과 | 화면 글이 `TYPE_PAGE_FIXES` 위치 밖에서 바뀌지 않았다. `corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts` 에서 TC-002·003 이 통과한다. `corepack pnpm test apps/web/server/results` 가 통과한다. `selection-base.json` 은 epic root 의 `TYPE_PAGE_FIXES_KO`·`_EN` 이 비어 있으면 고치지 않는다. TASK-2·3 이 먼저 머지돼 비어 있지 않으면 다시 뽑고 차이가 `TYPE_PAGE_FIXES` 위치 안뿐임을 PR 본문에 적는다. `corepack pnpm test apps/web/server/result-view apps/web/lib/analytics apps/web/server/type-pages apps/web/components/analytics packages/narrate/src/subtypes` 에서 2절 비인수 단위 시험 넷과 `calc_start params are empty` 가 통과한다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 의 실패 목록이 이 task 를 시작할 때 epic root 에서 같은 명령으로 얻은 실패 목록보다 늘지 않는다(두 목록을 PR 본문에 적는다). |
| V5 | 9 | unit | `corepack pnpm test apps/web/server/results`, 그리고 `corepack pnpm test apps/web/server/result-view apps/web/lib/analytics apps/web/server/type-pages apps/web/components/analytics packages/narrate/src/subtypes`(비인수 단위 시험 넷: 반응 키·`ux-key`·`CalcStartTracker`·`type page reads typePageSentences` 두 파일, 그리고 `calc_start params are empty` 세 케이스) | 위 행과 같다 |
| V5 | 9 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**' --reporter=json` 실패 목록을 시작 때 목록과 대조(두 목록을 PR 본문에 적는다) | 위 행과 같다 |

## 5. 리스크·트레이드오프

- 리스크 1(유형 페이지 HTML 단언): 감싸는 `div` 가 앞 에픽 시험을 깰 수 있다. 계획 시점에 아는 것은 이 목록이다. 유형 페이지를 렌더하는 시험은 `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx`·`type-index-link.test.tsx`, `apps/web/lib/copy/__tests__/brand-link.test.ts`, `apps/web/components/global-launch/__tests__/locale-screens.tsx`, `test/acceptance/type-intro-pages-32/{task1-events,env}.test.tsx`, `integration_test/acceptance/type-intro-pages-32/{task1-type-page,task2-hub}.test.ts`, `integration_test/acceptance/seo-geo-aeo/support/page-call.ts`, `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts` 다. 글자 단언 여부는 읽어 확인하지 못했다. 본문 골든(`test/acceptance/seo-geo-aeo/golden-body-text.test.ts`)은 `textContent` 를 정규화한 글이라 모양 없는 `div` 에 영향이 없다고 본다. 대응: batch 6 에서 위 시험을 돌린다. `.snap` 같은 렌더 스냅숏이 깨지면 Product `pipeline.yaml` `owns.qa.snapshots`(이 worktree 에는 없다)에 드는 것만 다시 뽑는다(ADR-0054). 스냅숏이 아닌 시험 코드가 옛 HTML 을 글자로 단언해 깨지면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 멈춘다.
- 리스크 2(공용 심볼 fan-in): graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있다. 대신 Grep 으로 호출처를 센다(대조군: 호출된다고 아는 `assembleResultBody` 가 운영 1곳을 냈다).
  - `reactionItemKeysOf`: 운영 호출 1곳(`handle-reaction.ts` 86행)과 `reaction-keys.ts` 뿐으로 줄인다. 시험 호출 `__tests__/reaction-keys.test.ts`·`timing-item.test.ts` 는 그대로 통과한다.
  - `selectReactionItemsFor`: 운영 호출은 `assemble.ts`·`timing-item.ts`·`reaction-keys.ts`. 시험 도움 `fixed-judgment-screen.ts`·`subtype-screen.ts`·`subtype-regression.ts` 는 직접 호출을 그대로 둔다(운영 코드가 아니고 TASK-0a 목록 그대로다).
  - `assembleResultBody`: 운영 호출 1곳(결과 페이지)과 `assemble.test.ts` 다. 새 입력 칸은 선택이라 기존 호출이 깨지지 않는다.
  - `typePageUxKey`·`TYPE_CTA_UX_KEY`: 소비처는 `TypeCtaLink`·세 절 컴포넌트·유형 페이지 라우트와 시험(`events-epic-20261104.test.ts`·`type-index-link.test.tsx`)이다. `TYPE_CTA_UX_KEY`·`TYPE_INTRO_UX_KEYS` 내보내기를 남겨 호환을 지킨다.
  - `applySubtypeSentences`: 운영 호출 1곳(`result-reading.ts` 244행). 호출처가 5개 이하라 batch 를 더 나누지 않는다.
  - `TypeIndexLink`: 호출 둘(유형 페이지·홈). 타입을 넓히기만 한다.
- 리스크 3(전체 단위 시험 시간): `corepack pnpm test --exclude '**/acceptance/**'` 가 TASK-0a 때 40분 안에 끝나지 않은 적이 있다. 대응: batch 마다 `--only` 로 닫고 전체 게이트는 batch 9 에서 한 번 돈다. 첫 회차에만 실패하고 변경과 무관해 보이면 그 파일만 단독으로 다시 돌려 가른다(AGENTS.md 검증 절).
- 리스크 4(결과 페이지 추가 읽기): 창작자이고 `ko` 가 아닌 화면에서 결과 읽기가 한 번 더 돈다. 읽기는 고정 기준 시각의 순수 계산이라 결과가 같다. Workers CPU 한도 30초 안이다. 대응: 비창작자·`ko` 화면은 추가 읽기가 없다. 승인자가 이 방식을 받지 않으면 미결 사안 1 의 대안으로 줄인다.
- 리스크 5(동의 시점): ADR-0049 N절 상류 확인 「calc_start 와 나중에 한 동의」 가 (b) 로 답해지면 이 task 를 다시 계획한다(task N절). 허용한 뒤 `gtag` 가 아직 없으면 `trackEvent` 가 줄에 넣고 로더가 올라오면 보낸다. 이것은 기존 동작이고 시험 대역은 `gtag` 를 바로 놓는다.
- 리스크 6(`TYPE_PAGE_FIXES` 가 비어 있는 동안): 라우트와 개인 결과가 `typePageSentences` 를 읽어도 글이 같아야 한다. 대유형 판정 문장의 현재 글이 공용 목록 글과 정확히 같다는 것은 TASK-0a 확인 1 이 기준 파일 본문 32/32 로 확인했다. 개인 결과 쪽은 batch 9 시험이 나눌 수 없는 대유형 표본 3명 × ko·en 에서 대역 없이 글이 안 바뀌는지 직접 본다. 어긋나면 batch 9 를 멈추고 `BLOCK_REASON=spec_gap` 으로 보고한다.
- 리스크 7(인수 시험 red 로 남는 것): 이 task 뒤에도 `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts` 의 (라)·(마)·(바)·(가)·(나)·(다)는 `TYPE_PAGE_FIXES` 가 비어 있어 red 다(TASK-2·3 몫). 성격·재물 요소 시험(첫 케이스)은 이 task 가 통과시킨다. `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts`(B red 알려진 여덟 중 하나)는 `typePageUxKey` 가 생겨 일부가 바뀔 수 있다. 이 task 가 새로 만든 red 로 세지 말고 시작 때 목록과 대조한다.
- 리스크 8(시험과 ADR 의 어긋남): 시험이 ADR·task 와 다른 곳은 찾지 못했다. 시험 `type-page-ux-key.test.ts` 는 틀 Key `ux.global_launch.06.content` 만 출력 집합 밖으로 허용한다. 그래서 `main` 의 `uxKeyGL("06","content")` 를 그대로 둔다. 시험 `reaction-keys.test.ts` 는 읽기가 늘 `ko` 로 불리는지 본다. 이 계획의 `reactionKeysOfResult` 가 그렇게 읽는다. 화면 명세 UX-i3-01 이 「성격·재물운 Key 가 이미 있다」 고 적은 것은 틀렸다(B 에 없다). 이 task 가 둔다.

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
| 1 | V2 widget 부분 충족 · `corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx` 7건 중 6건 통과(표지 요소·(나)~(바)). (가) 1건 red: 유형 페이지 CTA Key 가 `typePageUxKey` 스텁의 빈 문자열이라 요소 0개다(batch 4 몫, 이 batch 파일과 무관)<br>V2 unit 충족 · `gate_verify.sh --only apps/web/components/analytics/__tests__/calc-start-tracker.test.tsx` green, `--only` 로 `events-calc-start`·`client`·`events-epic-20261104`·`analytics-components` 시험 함께 green<br>회귀 `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/age-limit-off` 230건 중 1건 red: TC-epic-20261104-034 가 묶어 도는 `result-expectation-gap/page-chunks.test.ts`(결과 화면 접힘 밖 덩어리 6개). 단독으로도 red 이고 이 batch 는 결과 화면을 건드리지 않아 base red 로 본다 | skip: 기존 export 를 바꾸지 않았다. 새 컴포넌트 `CalcStartTracker` 하나를 더했고 호출처는 `birth/page.tsx` 한 곳이다 | 동의 판정을 `!== "denied"` 로, ref 가드를 빼는 변이로 돌려 5건 중 2건 red(고르기 전→허용 0건, StrictMode 1건) 확인 뒤 되돌렸다 | 테스트: `apps/web/components/analytics/__tests__/calc-start-tracker.test.tsx` ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2·결함 종류 대응. test-conventions 「쓰지 않는 것」의 분석 이벤트 호출 단언에 해당하나 impl 계획 batch 1 이 V2 unit 게이트로 배정해 따랐다<br>모킹: `trackEvent`·`getConsent` 2개(상한 3 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 integration 충족(저장·`unknown_item` 부분) · `corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts` 4건 모두 통과. 처음 돌렸을 때 (라) 1건 red: 꼴이 틀린 키 넷(`""`·`"x"`·`"a b"`·300자)이 `invalid_input` 이었다. 승인된 TC-007 원문(context 95행)이 이 넷도 400 `unknown_item` 으로 정해 `parseReactionRequest` 의 키 꼴 검사를 빼고 항목 키 목록 대조로 넘겼다(계획에 없던 변경, 같은 batch 파일 안)<br>V3 unit 충족 · `gate_verify.sh --only` 로 `reaction-keys-locale`·`handle-reaction`·`reaction-keys`·`timing-item` 시험 green<br>회귀 `result-expectation-gap/reaction-api`·`epic-20261116-i2/reaction-save`·`e2-e3-54-23/task5-timing-block` 인수 시험 6건 통과 | skip: export 서명은 바뀌지 않았다(`reactionKeysOfResult` 인자 둘 그대로, `parseReactionRequest` 서명 그대로이고 동작만 넓어짐). 이 worktree 에 `graphify-out/graph.json` 이 없다. Grep 으로 `parseReactionRequest` 호출처는 같은 파일 1곳, `reactionKeysOfResult` 운영 호출처는 `handle-reaction.ts` 1곳 | `reactionKeysOfResult` 를 늘 null 로 되돌리는 변이로 `reaction keys are language independent` red(s000 반응 API 키 undefined) 확인 뒤 되돌렸다 | 테스트: `apps/web/server/result-view/__tests__/reaction-keys-locale.test.ts` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`reaction keys are language independent` 는 계획이 정한 이름)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3·결함 종류 대응. 키 꼴 검사를 넓힌 판정은 batch 파일에 단위 시험 자리가 없어 TC-007 (라)가 맡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 integration 충족(화면 키 부분) · `corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts` 4건 모두 통과<br>V3 unit 충족 · `gate_verify.sh --only` 로 `assemble`·`section-groups`·`sentence-group-runs`·`adr-0029-exports`·`adr-0049-exports`·`reaction-keys-locale` 시험 green<br>전체 `gate_verify.sh --base origin/epic/epic-20261116-i3` green: 설치·`vitest run --changed`(acceptance 뺌)·typecheck·lint 4단계(`GATE_VERIFY_RESULT=green checks=4 sha=65e9e5ff`). 빌드는 래퍼가 CI 몫으로 뺐다<br>범위 밖 한 줄: `assemble.ts` 가 `reaction-keys.ts` 를 불러오자 그 파일의 `import "server-only"` 때문에 `section-groups`·`sentence-group-runs` 시험이 모듈 로드에서 깨졌다. `reaction-keys.ts`(batch 2 파일)에서 그 줄을 빼고 이유를 주석으로 남겼다. 그 파일은 순수 모듈만 불러온다 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다. `assembleResultBody` 입력에 선택 칸 `canonicalReading` 을 더했다(필수 칸 변화 없음). Grep 으로 값 호출처는 운영 1곳(결과 페이지)과 `assemble.test.ts`·`test/acceptance/ad-open-global/task2-panel.test.tsx` 다 | 조립이 정본 읽기를 무시하게(`reactionItemsForLocale(reading, reading)`) 바꾸니 새 케이스 2건 red, 정본 글 대체를 빈 글로 바꾸니 대체 케이스 1건 red. 둘 다 되돌렸다 | 테스트: `apps/web/server/result-view/__tests__/assemble.test.ts` ← V3 — 새 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3·결함 종류 대응(정본 키·화면 언어 글 / 화면 언어 글이 없을 때 정본 글)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 unit 충족(함수 부분) · `gate_verify.sh --only` 로 `apps/web/server/type-pages/__tests__/ux-key.test.ts`·`apps/web/test-support/__tests__/adr-0049-exports.test.ts`·`apps/web/components/type-pages/__tests__/type-index-link.test.tsx` green(`GATE_PARTIAL_RESULT=green checks=1 sha=b1dd41bc files=3`)<br>V4 integration·static 은 batch 5·6 몫(컴포넌트·라우트가 아직 리터럴을 쓴다)<br>V2 widget 나머지 충족 · `corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx` 7건 모두 통과. batch 1 때 red 이던 (가) 1건이 `typePageUxKey` 실제 구현으로 green 이 됐다 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다. 서명은 그대로다(인자 이름 `_element` → `element` 만 바뀜). `TYPE_CTA_UX_KEY` 값도 그대로다. Grep 으로 `typePageUxKey` 운영 호출처는 batch 4 시점에 `ux-key.ts` 안뿐이다 | 유형 소개 요소 Key 의 접두를 바꾸는 변이(`.replace("intro", "xx")`)로 새 케이스 2건 red 확인 뒤 되돌렸다 | 테스트: `apps/web/server/type-pages/__tests__/ux-key.test.ts` ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(`type page ux keys match registry` 는 계획이 정한 이름)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V4·결함 종류 대응(레지스트리 집합 일치 / 옛 Key 상수와 함수 출력 일치). 레지스트리 값은 구현 목록이 아니라 context 2.4 목록에서 옮겨 적었다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 static 부분 충족(컴포넌트 다섯) · 다섯 파일에 Key 리터럴과 `K.*` 가 남지 않았다. 라우트(`page.tsx`) 두 곳은 batch 6 몫<br>V4 unit 회귀 · `gate_verify.sh --only` 로 `type-page-ko`·`type-index-link`·`type-cta-link`·`app/__tests__/home-hub-link`·`events-epic-20261104` 시험 green(`GATE_PARTIAL_RESULT=green checks=1 sha=75a3cc8b files=5`). Key 값이 그대로라 기존 단언이 그대로 통과한다. 홈의 `TypeIndexLink`(32.03 Key)도 `home-hub-link` 시험으로 같은 동작을 확인했다 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다. `TypeIndexLink` props `uxKey` 타입을 두 리터럴 합에서 `string` 으로 넓혔다(호출처 전수 수정 불필요). Grep 으로 호출처는 유형 페이지 라우트와 홈 `app/[locale]/page.tsx` 2곳이다. `TypeCtaLink` props 는 그대로다 | 안 돌렸다: 새 시험이 없고 Key 값을 바꾸지 않는 치환이다. 값이 같은지는 기존 `type-page-ko`·`type-cta-link` 시험이 본다 | 테스트: 미작성 — Key 상수 참조를 같은 값을 내는 함수 호출로 바꾼 치환이라 결함 종류 다섯에 새로 드는 판정이 없다. 값 일치는 batch 4 `ux-key.test.ts` 와 기존 컴포넌트 시험이 본다<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 가 더하거나 고친 주석 0건 |
| 6 | V4 integration 충족 · `corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts` 5건 모두 통과(64장 Key 가 출력 집합 안, 성격·재물 Key 페이지마다 1개, ux-key.ts 밖 리터럴 0개)<br>V4 static 충족 · `git grep` 은 이 worktree 의 검색 차단 훅이 막아 같은 패턴을 Grep 도구로 세 경로에 돌렸다. `apps/web/app` 0건, 나머지는 `apps/web/server/type-pages/ux-key.ts` 와 `__tests__`(`type-page-ko`·`type-index-link`·`ux-key` 시험) 안뿐이다<br>V4 unit 충족 · `gate_verify.sh --only` 로 `type-page-ko`·`type-index-link`·`lib/copy/__tests__/brand-link` 시험 green(`GATE_PARTIAL_RESULT=green checks=1 sha=2d03f741 files=3`)<br>V2 widget 충족 유지 · `calc-start.test.tsx` 7건 통과<br>전체 `gate_verify.sh --base origin/epic/epic-20261116-i3` green(`GATE_VERIFY_RESULT=green checks=4 sha=2d03f741`)<br>회귀 `corepack pnpm test test/acceptance/seo-geo-aeo test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32 integration_test/acceptance/epic-20261116-i2 integration_test/acceptance/seo-geo-aeo test/acceptance/epic-20261116-i2` 164건 중 2건 red: TC-epic-20261116-i2-005·TC-epic-20261116-i2-008. 둘 다 base 부터 red 다. i2-005 는 Key·요소·글 묶음이 0건으로 통과하고 겹침(`TYPE_PAGE_FIXES` 몫, TASK-2·3)만 남았다<br>화면 눈 확인은 하지 않았다. 감싸는 요소가 `contents` 라 상자·여백이 없다 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다. 라우트 파일 안의 모듈 상수 `SECTION_UX_ELEMENT` 만 더했고 export 변화는 없다 | A·B 묶음을 맞바꾼 변이로 「절 제목 아래」 케이스 ko·en 2건 red, 재물운 묶음을 뺀 변이로 「하나씩 있다」 케이스 ko·en 2건 red 를 확인하고 되돌렸다 | 테스트: `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx` ← V4 — 새 케이스 4개(제목 2개 × ko·en) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 × 언어 2 = 케이스 4개, 모두 V4·결함 종류 대응(묶음 개수 / 묶음 위치와 절 제목 제외). Key 는 화면 명세 글자로 적고 구현 상수를 읽지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V5 unit 부분 충족(narrate 쪽) · `gate_verify.sh --only packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` green(`GATE_PARTIAL_RESULT=green checks=1 sha=0212ac93 files=1`, 12건 통과). `typePageSentences` 가 새 함수를 거쳐도 기존 케이스 「기록이 비어 있으면 공용 문장 목록과 같다」·「기록에 칸이 있으면 그 자리만 새 문장」 이 그대로 통과한다<br>V5 의 화면 쪽(라우트·개인 결과)은 batch 8·9 몫 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다. 새 export `applyTypePageSentences` 하나를 더했고 기존 export 서명은 그대로다. Grep 으로 호출처는 같은 파일의 `typePageSentences` 1곳이다 | 넘긴 목록 대신 공용 목록을 읽는 변이로 새 케이스 2건 red, 기록을 무시하고 넘긴 목록을 그대로 내는 변이로 새 칸 케이스와 기존 칸 케이스 2건 red 를 확인하고 되돌렸다 | 테스트: `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` ← V5 — 새 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V5·결함 종류 대응(그 유형·절 기록이 없을 때 넘긴 목록 그대로 / 칸 하나만 덮어쓰기). 넘긴 목록은 공용 목록과 다른 손 목록이라 공용 목록을 다시 읽는 변이를 문다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V5 unit 부분 충족(유형 페이지 쪽) · `gate_verify.sh --only` 로 `apps/web/server/type-pages/__tests__/type-page-reads-sentences.test.tsx`·`type-page-ko`·`type-index-link`·`lib/copy/__tests__/brand-link` 시험 green(`GATE_PARTIAL_RESULT=green checks=1 sha=1f089736 files=4`)<br>V4 integration 충족 유지 · `corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts` 5건 통과<br>참고 `type-page-overlap.test.ts -t "Key 요소가 1개씩"` 1건 통과(TC-001 성격·재물 요소 글이 `typePageSentences` 와 같다)<br>V5 integration 부분 · `corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts` TC-002·003 2건 통과(달라진 위치 0곳, 유형 페이지 본문 32장 같음)<br>회귀 `corepack pnpm test test/acceptance/seo-geo-aeo test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32` 28파일 147건 통과 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다. 새 export `typeDomainBody`·`TypeDomainBody` 를 더했고 기존 export 는 그대로다. 호출처는 유형 페이지 라우트 1곳이다 | 라우트를 옛 `domainCopy` 읽기로 되돌린 변이로 새 칸 케이스 1건 red(4번 자리가 옛 글), 재물운 절이 성격 목록을 읽게 한 변이로 기록 없음 케이스 ko·en 2건 red 를 확인하고 되돌렸다 | 테스트: `apps/web/server/type-pages/__tests__/type-page-reads-sentences.test.tsx` ← V5 — 케이스 3개(시나리오 2개, 둘째는 ko·en) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(describe `type page reads typePageSentences` 는 계획이 정한 이름)<br>케이스 판단: 시나리오 2개 = 케이스 3개(언어 둘로 나눔), 모두 V5·결함 종류 대응(기록 칸 하나 → 그 자리만 새 글 / 기록 없음 → 영역 문구 그대로). 기대 글은 구현이 읽는 `typePageSentences` 가 아니라 `domainCopy` 에서 만들었다<br>모킹: `server-only`(빈 모듈, 협력자 아님)와 `type-page-fixes-ko` 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | | | | |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`. 입력 화면과 유형 페이지는 모양을 바꾸지 않는다. 표지(`hidden` `span`)와 감싸는 `div`(`contents`)는 글자·모양이 없다.
- 현재 코드 위치(계획 시점 base `ce5a990a`): 입력 화면 `birth/page.tsx` 31행 `BirthPage`·45행 `<main>`. 반응 API `handle-reaction.ts` 84~86행. 화면 항목 `assemble.ts` 176행. 결과 페이지 `result/[id]/page.tsx` 105행(읽기)·109행(`isCreator`)·312행(조립 호출). 유형 페이지 `type/[slug]/page.tsx` 118~121행(절 목록)·163행(`page_title`)·195~218행(절 렌더)·270행(`hub_link`). `applySubtypeSentences` `subtype-reading.ts` 29~55행. `applyFixes` `type-page-fixes.ts` 70~79행.
- 스텁 현재 모양: `reaction-keys.ts` 의 `reactionKeysOfResult` 는 늘 `Promise.resolve(null)`, `reactionItemsForLocale` 는 `selectReactionItemsFor(localized.personality)`, `REACTION_KEY_LOCALE` 는 실제 값 `"ko"`. `ux-key.ts` 의 `typePageUxKey` 는 늘 빈 문자열, `TYPE_PAGE_UX_ELEMENTS` 21개는 실제다. 시험 `adr-0049-exports.test.ts` 는 export 줄 존재만 보므로 상태 칸 「스텁」 글자는 시험에 영향이 없다.
- 인수 시험이 가정하는 이름·꼴(구현이 맞춘다): 입력 화면은 `birthPageElement("ko")` 가 `BirthPage` 를 await 해 `withI18nProvider` 로 감싼 요소를 렌더한다. 표지는 `[data-ux-key="ux.epic_20261116_i3.03.calc_start_mark"]` 하나, `hidden`, `textContent` 빈 문자열이다. 동의는 `placeProbe(consent)` 가 `window.gtag` 대역과 쿠키로 만들고 `getConsent()` 를 대체하지 않는다(실제 `consent-client` 를 쓴다). 유형 페이지는 `TypePage({ params })` 를 `renderToReadableStream`·jsdom 으로 렌더하고 Key 는 `typePageUxKey` 출력과 문자열로 견준다. 반응 시험은 `source.reading` 의 `locale` 인자를 기록하고 늘 `"ko"` 인지 본다.
- 순서 근거: task Notes 의 (가) → (나) → (다)·(라) 를 따랐다. (다)와 (라)는 같은 라우트 파일을 고치지만 책임이 달라(Key·묶음 / 글 읽기) batch 를 갈랐다. 세션 안에 못 끝내면 끝난 batch 를 PR 에 적고 이어받게 둔다.
- 조사 중 일어난 일: 파일 목록을 찾는 검색 출력에 앞 증분(epic-20261116-i2) task·context 문서 줄이 섞여 나왔다. 그 안에 `applyTypePageSentences` 의 다른 인자 꼴(결과 읽기를 받는 형)이 적혀 있다는 흔적을 봤다. 이 계획은 지정된 입력 문서만 근거로 삼았고 그 줄을 쓰지 않았다. 다만 `packages/narrate` 는 `ResultReading`(apps/web 타입)을 알 수 없어 task 2절 (라)의 형(`packages/narrate` 에서 `applyFixes` 를 감쌈)을 따랐다. 미결 사안 2 가 이 확인이다.
- batch 6 이 닫힌 뒤 TASK-2·3 이 먼저 머지돼 `TYPE_PAGE_FIXES_KO`·`_EN` 이 비어 있지 않으면 `selection-base.json` 을 다시 뽑고 차이가 `TYPE_PAGE_FIXES` 위치 안뿐임을 PR 본문에 적는다(V5).
