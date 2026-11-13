<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-3
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 그룹·궁합 카드의 시작 표시를 주소 인자 start 로 생년월일 입력의 숨은 칸과 결과 주소까지 넘기고 결과 화면이 기존 자리를 시작 자리로 감싸 제목에 포커스를 둔 뒤 주소에서 지운다

## 판정 요약

- 만드는 것: `start=group|match` 를 읽고 쓰는 순수 함수 다섯(`lib/start-intent.ts`)과 문구 표. 생년월일 입력의 시작 안내와 숨은 칸. 제출 처리기가 결과 주소에 `?start=` 를 붙이는 일. 결과 페이지가 기존 그룹 만들기 자리와 궁합 초대 자리를 `StartSlot` 으로 감싸고 `StartSlotFocus` 가 제목 포커스·스크롤·주소 정리를 하는 일. 스텁 7개에 몸체를 넣고 `BirthForm`·생년월일 입력 페이지·제출 처리기·결과 페이지·`birth-flow.ts` 를 고친다.
- 지금 판정할 것: 아래 세 가지는 task 와 brief 에 정함이 없어 가정으로 정했다. 다르면 알려 달라.
  1. 제출 뒤 결과 주소: `start` 가 있을 때만 `resultPathAfterBirth`(공개 주소 `publicPath`)를 쓰고 없으면 지금처럼 `localePath` 를 그대로 쓴다. 해외 판매 스위치(`GLOBAL_LAUNCH=on`) 아래 한국어는 `localePath` 가 `/ko/result/..` 를 내고 `publicPath` 가 `/result/..` 를 낸다. 인수 테스트(TC-004)는 후자(`/result/<id>?start=group`)를 요구한다. 시작 표시 없는 제출은 이 에픽 전 주소(`/ko/result/..`)를 그대로 지켜 회귀를 막는다. 시작 표시가 있을 때만 접두어 없는 주소가 된다. 첫 진입 이동이 `url.search` 를 이어 붙이므로 `start` 는 살아남는다(`apps/web/i18n/entry-locale.ts:61`).
  2. `intent_form` 컨테이너 범위: 시작 안내 칸이 폼 위 맨 앞에 보이도록 소개 문단(`t.lead`) 바로 뒤부터 `BirthForm` 끝까지(안내 칸·힌트 목록·개인정보 안내·폼)를 한 `div` 로 감싼다. 클래스 없는 `div` 라 마진 겹침 덕에 화면 모양은 이 에픽 전과 같다. 대안은 안내 칸과 폼만 감싸는 것인데 그러면 안내 칸이 힌트와 개인정보 문단 아래로 내려간다. brief 5.2 는 「폼 위」 로만 말하고 위치는 정하지 않았다.
  3. 궁합 초대 자리의 존재 판정: 결과 페이지의 「궁합 초대 만들기」 링크(`/invite/<id>`)는 소유 쿠키와 상관없이 항상 그려지므로 `hasMatchInviteSlot` 은 늘 참이다. 이 링크는 Key 가 없고 task 가 「기존 자리의 Key 는 바꾸지 않는다」 고 했으므로 Key 를 더하지 않는다. 테스트는 `a[href$="/invite/<id>"]` 로 찾는다(`support/keys.ts` 의 `findMatchInvite`).
- 남은 위험:
  - `verify_gate_mapping.py epic-20261102 TASK-3` 이 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」에서 V 항목을 못 읽음)로 끝났다. 판정을 안 한 것이라 통과로 세지 않는다. V1~V5 가 4절에 모두 있고 게이트 칸이 다섯 값뿐임은 손으로 확인했다.
  - V3(device)는 사람이 개발 서버에서 돌려 PR 본문에 적는 일이라 이 구현 세션이 닫지 못한다. 서명은 S5 몫이다.
  - Next 16 `searchParams` 안내(`apps/web/node_modules/next/dist/docs/`)는 이 작업트리에 node_modules 가 없어 읽지 못했다. 결과 페이지가 이미 `searchParams: Promise<...>` 를 쓰고 있어 같은 꼴을 따른다.
  - `FoldedSectionList` 가 Source 에 없어 `initiallyOpenId` 는 더하지 않는다(ADR-0023 2.3). result-expectation-gap 이 나중에 머지되면 그쪽이 더한다.
  - 시작 표시가 있어도 그룹 기능이 닫혀 있거나 소유 쿠키가 없으면 시작 자리가 없고 화면은 지금 그대로다. 이때 방문자는 안내 없이 일반 결과를 본다(ADR-0023 2.3 「자리가 없으면 시작 표시를 무시」).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 문구는 TASK-1 이 메인 문구를 한 것과 같이 코드 안 상수 표(`START_INTENT_MESSAGES`)로 둔다. ADR-0023 은 `apps/web/i18n/<locale>/` 의 `startIntent.*` 를 말한다. 그런데 Source 의 `components/home/messages.ts` 는 JSON 없이 상수를 직접 읽고(`getHomeMessages`) i18n 폴더에 `home` 키가 없다. 같은 방식을 따라 i18n 폴더를 건드리지 않는다. 테스트 `assertCopyEqualsAdrConstants(["start"])` 는 `START_INTENT_MESSAGES[locale][intent]` 표를 직접 읽는다.
- A2: 제출 처리기는 서버 액션 `createReading`(`apps/web/app/actions.ts:41`)이고 실제 로직은 `lib/birth-submit.ts` 의 `submitReading` 이 한다. 오류는 `useActionState` 로 같은 화면에 표시한다(`BirthForm.tsx`). 입력 화면으로 되돌리는 주소가 없다. 그래서 `withStartIntent` 를 오류 경로에 쓸 곳이 없고 `resultPathAfterBirth` 안에서만 쓴다. 숨은 칸은 폼 안에 있어 클라이언트 검증 오류와 서버 오류 뒤에도 남는다.
- A3: `parseStartIntent(raw, locale: AppLocale)` 시그니처는 ADR 그대로 둔다. 그런데 페이지와 처리기가 쥔 `locale` 은 아홉 로캘 전체(`Locale`)다. 호출 지점마다 좁히지 않도록 같은 파일에 `asAppLocale(locale: string): AppLocale | null`(ko 나 en 이면 그 값이고 아니면 null) 하나를 더한다. ADR 시그니처는 건드리지 않는 순수 추가다. 일본어 등에서는 시작 표시가 늘 null 이다.
- A4: 새 문구는 없다. 값은 `context/TASK-1.md` 3·4절을 글자 그대로 쓴다(ko group·match, en match). en 에는 group 항목이 없고 `getStartIntentMessages("en","group")` 은 throw 한다.
- A5: 공유 단추·OG·대표 주소는 지금 주소창 값을 쓰지 않는다. 확인한 곳은 셋이다. `ShareBar` 는 `path` prop 으로 `publicPath(locale, path)` 를 만든다(`ShareBar.tsx:22`). 결과 `generateMetadata` 에는 `alternates` 와 canonical 이 없다. GA4 `sanitizePageUrl` 은 경로만 내고 쿼리를 버린다(`lib/analytics/events.ts:56`). 그래서 `stripStartIntent` 를 거칠 자리는 `StartSlotFocus` 하나뿐이다.
- A6: 고정 머리가 레이아웃에 없다(`app/[locale]/layout.tsx` 에 sticky·fixed·header 가 없고 `globals.css` 에 `scroll-padding` 이 없다). `scroll-margin-top` 은 「머리 높이 + 16px」 중 머리 높이가 0 이라 `scroll-mt-4`(16px)로 둔다. 하단 동의 띠(TASK-6)는 아래쪽이라 위쪽 여백에 관여하지 않는다.
- A7: 새 화면이나 뷰가 아니다. 모두 기존 두 화면 안의 요소(안내 칸, 시작 자리 구획)라 컨테이너 대안 비교는 해당 없다. 라우트·모달·시트를 새로 만들지 않는다.
- A8: 새 단위 테스트 파일 둘(`apps/web/lib/__tests__/start-intent.test.ts` 와 `apps/web/lib/__tests__/birth-submit-start.test.ts`)은 만든다. task 의 「테스트 파일」 제외는 이미 있는 인수 테스트를 고치지 않는다는 뜻으로 읽었다. 인수 테스트가 이미 닿는 표(TC-005 의 `resolveStartSlot` 표와 TC-006 의 `parseStartIntent` 표)는 다시 쓰지 않는다. 인수 테스트에 없는 경계만 둔다. 해시가 있는 주소, 같은 이름이 둘인 쿼리, 쿼리 끝의 `start` 같은 것이다.

## 2. 영향 파일

모두 `Read`/`Grep` 으로 실재를 확인했다. 신규 둘은 아직 없고 이 task 가 만든다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/start-intent.ts` | 수정 | 스텁 다섯 함수에 몸체. `asAppLocale` 추가 | read |
| `apps/web/components/start-intent/messages.ts` | 수정 | `START_INTENT_MESSAGES` 에 ko group·match 와 en match 값. `getStartIntentMessages` 가 표를 읽고 없으면 throw | read |
| `apps/web/components/start-intent/BirthIntentNotice.tsx` | 수정 | `intent_title`(h2)과 `intent_lead`(p)를 그리는 표시 컴포넌트 | read |
| `apps/web/components/start-intent/StartIntentField.tsx` | 수정 | intent 가 있으면 `input type="hidden" name="start"` | read |
| `apps/web/components/start-intent/StartSlot.tsx` | 수정 | `start_slot`(section) 안에 `start_heading`(h2 id tabIndex -1 `scroll-mt-4`)과 children 과 `StartSlotFocus` | read |
| `apps/web/components/start-intent/StartSlotFocus.tsx` | 수정 | 마운트 한 번 스크롤 → 포커스 → 주소 정리 | read |
| `apps/web/components/start-intent/birth-flow.ts` | 수정 | `birthPageElement` 가 받은 `searchParams` 를 페이지에 넘긴다. 스텁은 무시한다(파일 머리 주석이 TASK-3 몫으로 적었다). `submitBirthForm` 은 이미 `start` 를 폼에 담고 `submitReading` 을 부르므로 그대로 | read |
| `apps/web/components/start-intent/result-start-element.ts` | 수정 없음(확인만) | 이미 `searchParams: Promise.resolve({ start })` 를 넘긴다 | read |
| `apps/web/components/BirthForm.tsx` | 수정 | 폼 안에 숨은 칸을 꽂을 선택 prop `extraFields?: ReactNode` 하나. 기존 칸·검증·버튼은 그대로. 폼은 `"use client"` 이고 숨은 칸은 폼의 자손이어야 한다(TC-004 가 `form.querySelectorAll` 로 찾는다) | read |
| `apps/web/app/[locale]/birth/page.tsx` | 수정 | `searchParams` 를 받아 intent 를 읽고 `intent_form` 컨테이너와 `BirthIntentNotice` 와 `StartIntentField` 를 붙인다 | read |
| `apps/web/lib/birth-submit.ts` | 수정 | `submitReading` 이 폼의 `start` 를 다시 읽어 결과 주소를 만든다. `submitMatch` 는 건드리지 않는다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `query.start` 로 `resolveStartSlot` 하고 그룹 자리(`GroupArea`)와 궁합 초대 블록을 `StartSlot` 으로 감싼다 | read |
| `apps/web/lib/__tests__/start-intent.test.ts` | 신규 | 순수 함수 경계 단위 테스트(A8) | read |
| `apps/web/lib/__tests__/birth-submit-start.test.ts` | 신규 | 제출 처리기의 주소 갈래 단위 테스트(`birth-submit.test.ts` 와 같은 mock 방식) | read |

회귀 확인 대상(고치지 않음): `apps/web/components/fortune-calendar/GroupArea.tsx`(Key `ux.fortune_calendar.05.*` 원본), `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx`, `integration_test/acceptance/fortune-calendar/{result-group-links,group-create,non-korean-hidden,group-request-idempotent}.test.ts`, `test/acceptance/fortune-calendar/group-*.test.tsx`, `integration_test/acceptance/global-launch/{report-slot-en,offer-area,unconfirmed-report,start-outcome,eu-uk-block}.test.ts`, `apps/web/lib/__tests__/birth-submit.test.ts`(`/en/result/r1` 기대), `apps/web/components/global-launch/__tests__/locale-screens.tsx`(`submitReading` 호출 도우미), `test/acceptance/epic-20261102/{consent-banner,consent-persist,home-dashboard}.test.tsx`(생년월일 입력 렌더).

**손대지 말 것**: `GroupArea.tsx` 와 그 Key·마크업. 결과 페이지의 소유 쿠키 판정(`isOwner`, `getResultGroupArea`)과 동적 렌더. `submitMatch`. 결과 저장 꼴과 쿠키(`saveReading`, `grantOwnership`). `ShareBar`. 메인 카드(`components/home/*`). 인수 테스트 파일과 `support/` 아래. 생년월일 입력의 `match_link`(`isGlobalLaunchEnabled` 조건) 블록.

## 3. Commit 로드맵

각 batch 의 검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 한 줄이다. 「새 테스트」는 그 batch 가 새로 쓰거나 고치는 판정(결함 종류: 경계값·판정 순서·null 빈값)에 붙인 단위 테스트 파일이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시작 표시 순수 함수와 문구 표를 채운다 | `apps/web/lib/start-intent.ts`, `apps/web/components/start-intent/messages.ts`, `apps/web/lib/__tests__/start-intent.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 새 테스트 `start-intent.test.ts`. 인수 시험이 이미 닿는 TC-005 둘째 `it`(`stripStartIntent`·`resolveStartSlot` 표)과 TC-006 셋째 `it` 앞 절반(`parseStartIntent` 표)이 초록이 된다 |
| 2 | 생년월일 입력에 시작 안내 칸과 숨은 칸을 붙인다 | `apps/web/components/start-intent/BirthIntentNotice.tsx`, `apps/web/components/start-intent/StartIntentField.tsx`, `apps/web/components/BirthForm.tsx`, `apps/web/app/[locale]/birth/page.tsx`, `apps/web/components/start-intent/birth-flow.ts` | 같은 한 줄. TC-003 둘째 `it`(`/birth` 시작 인자 없음: `intent_form` 안 폼, 안내와 숨은 칸 없음)과 TC-004·TC-006 의 입력 화면 단언(제목·안내 순서, 숨은 칸 1개, en+group 은 안내와 숨은 칸 없음)이 초록이 된다 |
| 3 | 제출 처리기가 결과 주소에 시작 표시를 잇는다 | `apps/web/lib/birth-submit.ts`, `apps/web/lib/__tests__/birth-submit-start.test.ts` | 같은 한 줄. 새 테스트 `birth-submit-start.test.ts`. TC-004·006 의 `submit()` 단언(`location` 이 `resultPathAfterBirth` 와 같다. 결과 1건 증가. en+group 은 `start` 없음)이 초록이 된다 |
| 4 | 결과 화면이 기존 자리를 시작 자리로 감싸고 제목에 포커스를 둔다 | `apps/web/components/start-intent/StartSlot.tsx`, `apps/web/components/start-intent/StartSlotFocus.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx` | 같은 한 줄. TC-005 첫 `it` 둘(group·match 의 포커스, `scrollIntoView` 1번, `replaceState` 1번, 리렌더 때 불변)과 TC-004·006 의 결과 화면 단언이 초록이 된다 |

batch 별 몸체 개요(워커가 따른다):

**Batch 1 `lib/start-intent.ts`**
- `parseStartIntent(raw, locale)`: `raw === "match"` 면 `"match"`. `raw === "group" && locale === "ko"` 면 `"group"`. 그 밖은 null 이다(빈 문자열 배열 undefined `admin` 과 en+group). 대소문자와 공백을 다듬지 않는다(`"Match"` 도 null: ADR 「알 수 없는 표시 값」).
- `withStartIntent(path, intent)`: null 이면 path 그대로. 해시가 있으면 해시 앞에 끼운다. 쿼리가 있으면 `&` 로 없으면 `?` 로 `start=<intent>` 를 붙인다.
- `stripStartIntent(url)`: 문자열을 `#` 앞뒤로 나누고 쿼리를 `&` 로 쪼개 이름이 `start` 인 조각만 뺀 뒤 다시 잇는다. `URL` 로 정규화하지 않는다. 상대 주소 `"/result/r-1?a=1&start=group&b=2#h"` 는 `"/result/r-1?a=1&b=2#h"` 가 된다. 절대 주소는 절대 주소로 돌아와야 TC-005 의 `https://crossfate.app/result/r-1?utm_source=x#top` 이 맞는다. 쿼리가 비면 `?` 도 뺀다. `start=` 값이 비었거나 `start` 가 둘이어도 모두 뺀다. `startx`·`restart` 같은 다른 인자는 남긴다.
- `resultPathAfterBirth(locale, id, intent)`: `withStartIntent(publicPath(locale, "/result/" + id), intent)`.
- `resolveStartSlot`: ADR 표 그대로다. `intent === "group" && hasGroupSlot` 이면 group. `intent === "match" && hasMatchInviteSlot` 이면 match. 아니면 null.
- `asAppLocale(locale: string)`: A3.
- `messages.ts`: 표 세 칸을 `context/TASK-1.md` 3·4절 값으로 채운다. `getStartIntentMessages` 는 `START_INTENT_MESSAGES[locale][intent]` 가 없으면 `throw new Error(...)`.
- 단위 테스트 케이스(인수 테스트와 겹치지 않는 것만): 해시 있는 `withStartIntent`. 쿼리 중간·끝·유일 `start`. `start` 둘. `start=` 빈 값. `startx` 보존. 절대 주소 보존. `asAppLocale("ja")` null. `getStartIntentMessages("en","group")` throw.

**Batch 2 생년월일 입력**
- `BirthForm` Props 에 `extraFields?: ReactNode` 를 더하고 `<input type="hidden" name="locale" ...>` 바로 아래에 `{extraFields}` 를 둔다. 초대 페이지(`app/[locale]/invite/[id]/page.tsx:90`)는 넘기지 않아 변화 없다.
- `birth/page.tsx`: `Params` 에 `searchParams?: Promise<Record<string, string | string[] | undefined>>` 를 더한다(`generateMetadata` 는 쓰지 않는다). `const query = await searchParams; const app = asAppLocale(locale); const intent = app === null ? null : parseStartIntent(query?.start, app);`. 소개 문단 뒤부터 `BirthForm` 까지를 `<div data-ux-key="ux.epic_20261102.02.intent_form">` 로 감싼다. 시작 표시가 없어도 항상 감싼다(task 2절). intent 가 있으면 컨테이너 맨 앞에 `<BirthIntentNotice messages={getStartIntentMessages(app, intent)} />` 를 두고 `BirthForm` 에 `extraFields={<StartIntentField intent={intent} />}` 를 넘긴다. Key 접두 `KEY` 는 홈 대시보드(`HomeDashboard.tsx:16`)처럼 파일 안 상수로 둔다.
- `BirthIntentNotice`: 올린 면(`rounded-xl border ... bg-[var(--color-card)]`, 기존 힌트 줄과 같은 토큰)에 `h2 data-ux-key=...02.intent_title` 과 `p data-ux-key=...02.intent_lead`. 새 색과 그림자를 만들지 않는다.
- `birth-flow.ts`: `renderBirthPage(locale, searchParams)` 가 `BirthPage({ params, searchParams: Promise.resolve(searchParams ?? {}) })` 를 부르게 한다. 머리 주석의 「TASK-3 이후라 무시된다」 문장은 몸체가 생기므로 같이 고친다.

**Batch 3 제출 처리기**
- `submitReading` 에서 `locale` 을 읽은 뒤 `const app = asAppLocale(locale); const intent = app === null ? null : parseStartIntent(formData.get("start"), app);`. 저장 뒤 `path` 는 `app !== null && intent !== null ? resultPathAfterBirth(app, reading.id, intent) : localePath(locale, "/result/" + reading.id)` 다. 저장과 소유권 부여 순서와 오류 경로(`readForm`)는 그대로다.
- 새 단위 테스트 갈래: ko+group 은 `/result/r1?start=group`(해외 판매 스위치 on 에서도). en+match 는 `/en/result/r1?start=match`. en+group 과 `admin` 과 start 없음은 이 에픽 전 주소(`/en/result/r1`. ko 는 스위치 on 에서 `/ko/result/r1`). 오류 입력에서는 저장하지 않는다.

**Batch 4 결과 화면**
- `StartSlot`(서버 컴포넌트): `<section data-ux-key="ux.epic_20261102.03.start_slot">` 의 첫 자식이 `<h2 id="start-slot-heading" tabIndex={-1} data-ux-key="...03.start_heading" className="scroll-mt-4 ...">{heading}</h2>` 다(TC-004 가 `firstElementChild` 를 본다). 이어 `{children}` 이고 마지막이 `<StartSlotFocus headingId="start-slot-heading" />` 다. `intent` 는 props 로 받는다(시그니처 그대로).
- `StartSlotFocus`("use client"): `useEffect(..., [])` 안에서 `useRef` 가드로 한 번만 실행한다. React StrictMode 이중 실행에도 1번이어야 한다(TC-005 가 `scrollIntoView` 와 `replaceState` 각각 1번을 단언). 순서는 다음과 같다. (1) `const el = document.getElementById(headingId)` 이고 없으면 아무것도 안 한다. (2) `reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false` 로 읽는다(jsdom 에는 `matchMedia` 가 없다). (3) `el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" })`. (4) `el.focus({ preventScroll: true })`. (5) `window.history.replaceState(window.history.state, "", stripStartIntent(window.location.href))`. 반환은 null 이다.
- `result/[id]/page.tsx`: 변경은 세 곳이다. (a) `const startIntent = (() => { const app = asAppLocale(locale); return app === null ? null : parseStartIntent(query?.start, app); })()`. (b) 그룹 블록의 `getResultGroupArea` 결과를 `groupArea` 변수로 바깥에 올려(`let groupArea` 를 `if (groupOpen)` 위에 선언) 그룹 자리 유무를 안다. JSX 는 `slot` 계산 뒤에 만든다: `const slot = resolveStartSlot({ intent: startIntent, hasGroupSlot: groupArea !== null, hasMatchInviteSlot: true })`. (c) `groupArea !== null` 일 때 `<GroupArea .../>` 를 `slot === "group"` 이면 `<StartSlot intent="group" heading={getStartIntentMessages(app, "group").slotHeading}>…</StartSlot>` 로 감싼다. `keptPanels` 는 감싸지 않는다. 궁합 초대 블록(`<div className="mt-8">` 의 `Link` 와 안내 문단)은 `slot === "match"` 일 때 같은 방식으로 감싼다. `slot` 이 null 이면 JSX 는 지금과 글자 그대로 같다(분기 밖 마크업 불변). `FoldedSectionList` 가 없으므로 `initiallyOpenId` 는 더하지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `apps/web/lib/__tests__/start-intent.test.ts`: `stripStartIntent`·`withStartIntent`·`asAppLocale` 경계(해시, 중복 `start`, 빈 값, 비슷한 이름 보존, 절대 주소) | `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-003(ko·en 개인 운세 카드 → `/birth`·`/en/birth` 쿼리 없음, `02.intent_form` 안 기존 폼, 시작 표시 요소 없음)과 TC-epic-20261102-005(제목 포커스·`scrollIntoView` 1번과 `behavior`·`replaceState` 뒤 주소 `…?utm_source=x#top`·리렌더 때 늘지 않음·`stripStartIntent`·`resolveStartSlot` 표)의 테스트가 모두 통과한다. |
| V1 | 2 | widget | `test/acceptance/epic-20261102/home-dashboard.test.tsx` 둘째 `it`: `birthPageElement(locale)`(시작 인자 없음)을 렌더해 `02.intent_form` 안 `birth_form` 을 찾고 `intent_title`·`intent_lead`·`input[name=start]` 가 없음을 단언 | 위와 같음 |
| V1 | 4 | widget | `test/acceptance/epic-20261102/start-slot.test.tsx`: group·match 각각 동작 줄이기 true/false 로 `StartSlot` 렌더 → `activeElement` 가 제목, `scrollIntoView` 1번(`{block:"start", behavior}`), `replaceState` 1번, `location.href` 가 `https://crossfate.app/result/r-1?utm_source=x#top`, `rerender` 뒤 횟수 불변, 사람이 누르면 눌림 | 위와 같음 |
| V2 | 2 | integration | `integration_test/acceptance/epic-20261102/start-intent.test.ts`: `birthPageElement("ko",{start:"group"})` 와 `("ko"/"en",{start:"match"})` 의 제목·안내·폼 순서와 숨은 칸 1개. `("en",{start:"group"})` 은 안내와 숨은 칸 없음 | `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-004(그룹: 카드 주소, 입력 문구·숨은 칸, 결과 1건, `location`, 소유 쿠키 문맥에서만 `03.start_slot`·`03.start_heading` 과 그 안 `create_button`)와 TC-epic-20261102-006(궁합 ko·en, `parseStartIntent` 표, en+group 은 시작 표시 없음)의 테스트가 모두 통과한다. |
| V2 | 3 | unit | `apps/web/lib/__tests__/birth-submit-start.test.ts`: 위 batch 3 갈래 표(스위치 on 포함) | 위와 같음 |
| V2 | 3 | integration | 같은 인수 파일 TC-004·006 의 `submit()`: `submitBirthForm` 이 만든 `location` 이 `resultPathAfterBirth` 와 같고 결과 수 +1. en+group 은 `location` 에 `start` 없음 | 위와 같음 |
| V2 | 4 | integration | 같은 인수 파일: `resultPageWithStartElement` 를 소유 쿠키(`useOwnerOf`)·남(`useStranger`)·시작 인자 유무로 렌더해 `03.start_slot` 1개, 첫 자식이 `03.start_heading`(H2 `tabindex=-1` `id=start-slot-heading` 문구 일치), 그 안 `FC_CREATE_BUTTON`·궁합 초대 링크, 접힌 영역 밖. 남의 브라우저는 시작 자리 없음 | 위와 같음 |
| V3 | 4 | device | 개발 서버(`corepack pnpm dev`)를 띄워 375×812 와 1280×720 각각에서 그룹(ko) 카드 → 입력 → 결과, 궁합(ko·en) 카드 → 입력 → 결과를 한 번씩 돌린다. 기록은 이 task PR 본문에 적는다. 만들기 버튼 경계 상자가 뷰포트 안인지(`getBoundingClientRect`), `document.activeElement`, 주소창에 `start` 없음, 주소를 복사해 연 새 문맥(시크릿 창)에 `03.start_slot` 없음, 스크린샷 경로. 정성 갈음은 쓰지 않는다 | TC-epic-20261102-007 서명 준비. 이 task PR 본문에 개발 서버로 375×812·1280×720 에서 그룹(ko)·궁합(ko·en) 흐름을 한 번씩 돌린 결과(만들기 버튼 경계 상자가 뷰포트 안, 활성 요소, 주소창에 `start` 없음, 복사 주소로 연 새 문맥에 `03.start_slot` 없음)와 스크린샷 경로를 적는다. 서명(`sdlc sign`)은 S5 시험 대상 커밋에서 한다. |
| V4 | 4 | static | CIC-0001 다섯 명령(`.github/workflows/ci.yml` 의 `cic-0001-local-gates`)과 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 바꾼 `.tsx`(`BirthIntentNotice`·`StartIntentField`·`StartSlot`·`StartSlotFocus`·`BirthForm`·`birth/page`·`result/[id]/page`)의 위반 줄 0. 워커는 이 명령을 직접 부르지 않고 `gate_verify.sh` 가 돈다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다. |
| V5 | 4 | integration | `integration_test/acceptance` 전체를 batch 4 끝 상태에서 돌려 base 에서 통과하던 테스트가 모두 통과한다. fortune-calendar 의 `result-group-links`·`group-create`·`non-korean-hidden`·`group-request-idempotent` 와 global-launch 의 `report-slot-en`·`offer-area`·`unconfirmed-report`·`eu-uk-block`·`start-outcome` 를 포함한다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(fortune-calendar 그룹 자리·global-launch 시험 포함). |
| V5 | 4 | widget | `test/acceptance` 전체(골든 `__golden__/*.json` 대조 포함)와 fortune-calendar `group-create-area`·`group-action-*`, `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx`, `apps/web/lib/__tests__/birth-submit.test.ts` | 위와 같음 |

V1·V2 는 batch 마다 해당 단언이 초록이 되는 시점을 나눠 적었다. batch 1~3 끝에는 아직 닿지 않은 단언이 남아 `gate_verify.sh` 가 인수 테스트 일부에서 빨간 채일 수 있다. TASK-0a 스텁 위에서 이 task 가 풀어야 하는 상태이며 batch 4 끝에서 모두 초록이어야 한다. 각 batch 는 자기 몫 단언과 이미 초록이던 시험(`birth-submit.test.ts`, fortune-calendar 시험)이 깨지지 않는 것을 본다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. `graphify explain "BirthForm"`(그래프는 메인 체크아웃 `/Users/green5940/Source/.sdlc/crossfate/.planning/graphify-out/graph.json`. 이 작업트리에는 그래프 파일이 없어 `--graph` 로 지정했다)이 caller 2(`app/[locale]/birth/page.tsx` 와 `app/[locale]/invite/[id]/page.tsx`)를 냈다. 선택 prop 하나만 더하므로 초대 페이지는 변화 없다. 대조로 같은 질의를 `ResultPage` 에 돌리니 페이지 파일의 `contains` 만 나왔다. 라우트 컴포넌트라 정상이다. `submitReading` 은 그래프에 노드가 없어(심볼 단위 추출 누락) `Grep` 으로 caller 를 셌다: `app/actions.ts`, `components/start-intent/birth-flow.ts`, `components/global-launch/__tests__/locale-screens.tsx`, `lib/__tests__/birth-submit.test.ts` 네 곳(5 이하). 반환 꼴 `SubmitResult` 는 그대로고 `start` 가 없으면 결과 주소도 그대로라 호환된다.
  - 대응: 시작 표시 없는 제출과 렌더 경로는 분기 밖 코드를 그대로 두고 `birth-submit.test.ts` 의 `/en/result/r1`·`/en/match/m1` 기대와 `locale-screens.tsx` 를 쓰는 global-launch 시험을 batch 3·4 에서 다시 돈다.
- 리스크: 해외 판매 스위치 on 에서 한국어 주소가 시작 표시 유무로 `/result/..` 와 `/ko/result/..` 둘로 갈린다. 둘 다 같은 페이지에 닿고 `start` 는 이동에서 보존된다. 대응은 판정 요약 1번이다. 인수 테스트(TC-004)가 접두어 없는 주소를 요구하므로 이쪽에 맞췄다.
- 리스크: `StrictMode` 개발 모드에서 효과가 두 번 돈다. 대응은 `useRef` 가드로 스크롤·포커스·`replaceState` 를 한 번만 하는 것이다. 경로 이동 뒤 같은 컴포넌트가 다시 들어오는 것은 새 마운트라 한 번 더 실행되는 것이 맞다.
- 리스크: `history.replaceState` 를 Next 라우터 밖에서 부른다. 대응은 두 번째 인자로 `history.state` 를 그대로 넘겨 Next 가 넣어 둔 내부 상태를 지키는 것이다(ADR-0023 6절 시그니처). 결과 페이지는 `useSearchParams` 를 쓰지 않아 라우터 구독자가 없다(`components` 아래 `useSearchParams` 는 결제 폼 둘뿐이고 결과 페이지 밖이다).
- 리스크: 시작 자리가 페이지 맨 아래 가까이(궁합 초대 블록은 공유 막대 뒤)에 있어 `scrollIntoView({ block: "start" })` 가 문서 끝에서 제목을 맨 위로 올리지 못할 수 있다. 대응: 화면 안에는 들어오므로 task 문구(「화면 안에 있다」)는 충족한다. 문서 끝 여백은 이 task 가 늘리지 않는다. V3 에서 375×812 로 눈으로 본다.
- 트레이드오프: `parseStartIntent` 를 소문자 한정으로 엄격하게 두었다. 카드가 만드는 값은 항상 소문자라 다듬을 이유가 없다. 엄격할수록 `start=Group` 같은 임의 값이 숨은 칸으로 새지 않는다.
- 트레이드오프: 안내 문구를 JSON 대신 상수로 둔 것은 A1 이다. 번역 도구가 JSON 만 읽는 흐름이 생기면 그때 옮긴다(`home` 문구도 같은 처지다).
- 트레이드오프: UI 명세 대조. brief 5.2·5.3 과 비교한 결과는 다음 표다.

| 화면·요소 | brief 「UX 요지」 | 이 구현 | 다르게 간 곳 |
|---|---|---|---|
| 02 `intent_form` | 시작 표시와 기존 입력 폼을 함께 감싸는 컨테이너 | `div` 하나가 소개 문단 뒤 안내 칸·힌트·개인정보 안내·폼을 감쌈. 시작 표시 없이도 있음 | 감싸는 범위가 힌트와 개인정보 문단까지 넓다(판정 요약 2번). 키 이름과 수는 같다 |
| 02 `intent_title` | 시작 표시 제목. 그룹·궁합 카드로 왔을 때만 | `h2`. intent 가 null 이면 없음 | 없음 |
| 02 `intent_lead` | 안내 한 줄 | `p`. 같은 조건 | 없음 |
| 02 오류 | 시작 표시 칸이 사라지지 않고 남음 | 같은 화면 `useActionState` 라 안내 칸과 숨은 칸 모두 남음 | 없음 |
| 03 `start_slot` | 기존 그룹 만들기·궁합 초대 자리를 감쌈 | `section`. 그룹은 `GroupArea` 만, 궁합은 초대 링크 블록 | 그룹의 `keptPanels`(남은 판)는 감싸지 않음 |
| 03 `start_heading` | `h2` 포커스 `tabindex="-1"` | `h2 id="start-slot-heading" tabIndex=-1` | 없음 |
| 03 궁합 초대 `match_invite_button` Key | 정해지지 않음 | 달지 않음. 링크 주소로 찾음 | Key 미결 그대로. 테스트는 이미 주소 폴백으로 찾는다 |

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
| 1 | V1 충족 · unit apps/web/lib/__tests__/start-intent.test.ts, 인수 TC-005 둘째 it(`stripStartIntent`·`resolveStartSlot` 표)와 TC-006 셋째 it(`parseStartIntent` 표) 초록. 게이트 `gate_verify.sh` green(5 checks) | `asAppLocale` 신규 export 하나와 스텁 시그니처 그대로. 기존 호출자 없는 스텁이라 caller 영향 없음(skip: 시그니처 변경 없음) | 안 돌림: 몸체가 스텁이던 함수라 되돌리면 인수 TC-005 둘째 it 이 이미 빨갛다(기준선이 빨강) | - 테스트: apps/web/lib/__tests__/start-intent.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 9·화면 동작 0 (주소 조각 파싱의 빈 값·중복·해시 경계와 로캘 null)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응. 인수 시험이 닿는 표(TC-005 둘째 it, TC-006 셋째 it)는 다시 쓰지 않음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/acceptance/epic-20261102/home-dashboard.test.tsx 둘째 it(시작 인자 없음: `intent_form` 안 폼, 안내·숨은 칸 없음) 초록. V2 입력 화면 단언 충족 · integration integration_test/acceptance/epic-20261102/start-intent.test.ts TC-004·006 의 제목·안내·폼 순서와 숨은 칸 1개, en+group 은 안내·숨은 칸 없음(TC-006 셋째 it 전체 초록). 게이트 green | graphify explain BirthForm: caller 2(birth/page, invite/[id]/page). 선택 prop `extraFields` 하나만 더해 초대 페이지는 변화 없음 | 안 돌림: 스텁 기준선에서 인수 시험이 이미 빨강 | 테스트: 미작성 — 이 batch 의 판정(조건부 렌더 게이트)은 인수 시험(home-dashboard 둘째 it, start-intent TC-004·006)이 소유한다. 새 판정은 batch 1 의 `parseStartIntent` 위에 얹은 렌더뿐이다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · unit apps/web/lib/__tests__/birth-submit-start.test.ts, integration start-intent.test.ts TC-004·006 의 `submit()` 단언(`location` = `resultPathAfterBirth`, 결과 수 +1, en+group 은 `start` 없음) 초록. 게이트 green | graphify explain 에 `submitReading` 노드가 없어(플랜에서 확인) Grep 으로 센 caller 4곳(actions.ts, birth-flow.ts, locale-screens.tsx, birth-submit.test.ts). 반환 꼴 `SubmitResult` 불변이고 `start` 없으면 주소도 그대로 | 안 돌림: 스텁 기준선에서 `location` 인수 단언이 이미 빨강(`/ko/result/..` 가 나옴) | - 테스트: apps/web/lib/__tests__/birth-submit-start.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 1 (판정 순서: 시작 표시 유무로 공개 주소와 로캘 접두 주소가 갈림, 오류 입력은 저장 전에 끝남)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 모킹: 저장소·소유권 부여 2개(상한 3 미만. 기존 birth-submit.test.ts 와 같은 방식)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · widget test/acceptance/epic-20261102/start-slot.test.tsx(group·match 의 포커스, `scrollIntoView` 1번, `replaceState` 1번, 리렌더 불변) 초록. V2 충족 · integration start-intent.test.ts TC-004·006 결과 화면 단언(`03.start_slot` 1개, 첫 자식 `03.start_heading`, 안의 만들기 버튼·초대 링크, 접힌 영역 밖, 남의 브라우저는 없음) 초록. V4 충족 · static `gate_verify.sh`(CIC-0001 다섯 명령, 이 batch 파일 포함) green. V5 충족 · 인수 전체 `corepack pnpm exec vitest run test/acceptance integration_test/acceptance` 732 통과 27 실패이고 실패 27건은 모두 TC-024~040(결제 화면·동의 배너·GA4·처리방침: 다른 task 몫 스텁). fortune-calendar·global-launch 시험과 `birth-submit.test.ts` 는 전부 통과. V3 대기 — device(개발 서버 375×812·1280×720 확인은 사람 몫, PR 본문에 적음) | StartSlot·StartSlotFocus 는 스텁에서 몸체만 채움(시그니처 불변). 결과 페이지는 default export 하나라 caller 없음(라우트) | 안 돌림: 스텁 기준선에서 `03.start_heading` 이 없어 인수 시험이 이미 빨강 | 테스트: 미작성 — 시작 자리 판정(`resolveStartSlot`)은 batch 1 단위 표와 인수 TC-005 가 소유하고 포커스·스크롤·주소 정리는 start-slot.test.tsx(widget)가 소유한다. 이 batch 가 새로 쓴 분기는 그 두 시험에 닿는다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 입력 사본에 TASK-0a 의 PR 본문 대응표가 없어 경로와 꼴은 코드로 직접 확인했다. 생년월일 입력은 `apps/web/app/[locale]/birth/page.tsx` 다. 제출 처리기는 `apps/web/app/actions.ts` 의 `createReading` 에서 `apps/web/lib/birth-submit.ts` 의 `submitReading` 으로 이어진다(서버 액션이고 오류 때 되돌리는 주소는 없다). 결과 페이지 그룹 자리는 `GroupArea` 다(소유 쿠키와 `ko` 와 `isPhaseReleased("group")` 가 모두 맞아 `getResultGroupArea` 가 null 이 아닐 때). 궁합 초대 자리는 `Link href={localePath(locale, "/invite/"+id)}` 다(Key 없음, 항상 그림).
- Next 16 docs(`apps/web/node_modules/next/dist/docs/`)는 node_modules 미설치로 읽지 못했다. 워커가 설치된 환경이면 `searchParams`(Promise) 안내를 다시 확인한다.
- TASK-6(동의 배너)이 이 task 에 의존한다. 배너가 포커스를 옮기지 않는 규칙이 이 task 의 제목 포커스를 지킨다.
