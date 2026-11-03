<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-6
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-6.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 스위치 GLOBAL_LAUNCH 로 로케일 en 을 켜고 로케일 없는 경로의 첫 진입을 브라우저 언어로 en·ko 경로에 보내며 영어 문구 파일에 한국어 키를 모두 채운다

## 판정 요약

- 만드는 것
  - `GLOBAL_LAUNCH=on` 이면 `enabledLocales()` 와 `isLocaleEnabled('en')` 이 en 을 켜는 한 판정.
  - `pickEntryLocale`·`entryRedirectLocation`·`message-keys` 세 스텁의 몸체.
  - `worker.ts` 가 막는 나라 → 나라 헤더 → 첫 진입 이동 순으로 도는 `entry-gate.ts`. 새 파일이고 시험과 Worker 가 같은 함수를 부른다.
  - 스위치가 켜지면 `localePath('ko')` 가 `/ko` 접두어를 붙이고 접두어 없는 주소로 보내던 안쪽 이동 호출을 `localePath` 로 바꾼다.
  - 첫 화면·생년월일 입력·유형·체계 해설·체계 비교에 `data-ux-key` 를 달고 시험 진입점 몸체를 채운다.
- 지금 판정할 것 (task V·brief·명세와 다르게 가는 곳)
  1. 영어 문구는 `apps/web/i18n/en/ui.json` 값을 정본으로 쓴다. 화면 명세 3절 표(`context/TASK-0b.md` 448~463줄)의 제출 버튼 "See my free reading"·궁합 링크 "Check compatibility with someone"·폼 제목 "Your date of birth"·진행 문구 "Preparing your reading…"·도시 0건 안내는 `ui.json` 값("Read me four ways"·"Check your compatibility"·"Enter your date of birth"·`loading.*`·`cityEmpty`)과 다르다. 인수 테스트 TC-001 이 `ui.json` 값을 단언하고 명세도 "다르면 모델 검수에서 한쪽으로 맞춘다"(450줄)고 적었다. 이 task 는 문구를 바꾸지 않는다. 어느 쪽으로 맞출지는 미결 사안 1.
  2. `01.birth_date_input`·`01.birth_place_input` 은 `<input>` 자체가 아니라 라벨과 입력란을 감싼 칸(`div`)에 단다. TC-001 이 `textContent` 로 "Date of birth"·"Place of birth" 를 보는데 `<input>` 에는 글이 없다. brief 5.1 표의 "입력란" 설명과 어긋나는 해석이다.
  3. 첫 진입 이동 자리는 INDEX 상류 확인 요청 2 의 권고 (가)·(나)를 따른다. `worker.ts` 에서 문서 요청에만 307 을 내고 ko 대상은 `/ko<경로>` 다. 스위치가 켜진 상태에서는 ko 브라우저 손님도 접두어 없는 문서 주소를 `/ko<경로>` 로 한 번 이동한다(TC-035 의 ko 기대값이 `/ko`).
  4. Worker 는 `process.env` 가 아니라 Worker 환경 값 `env.GLOBAL_LAUNCH` 를 읽는다. `wrangler.jsonc` 의 `compatibility_date` 가 2025-03-01 이라 `process.env` 에 환경 값이 채워지지 않는다. `worker.ts` 는 Next 번들이 아니라서 빌드 때 값이 박히지도 않는다. 그래서 빌드 환경 값과 Worker 환경 값 두 곳이 같아야 한다(미결 사안 4).
  5. 생년월일 입력 화면의 궁합 링크(`01.match_link`)는 지금 이 화면에 없다. 궁합 초대는 결과 id 가 있어야 열리는 `/invite/<id>` 뿐이라 입력 전에는 갈 곳이 없다. TC-001 은 입력 화면 HTML 에 이 Key 와 `result.matchCta` 글을 요구한다. 목적지는 미결 사안 2 이고 그 전에 쓸 임시 방침은 batch 4 에 적었다.
- 남은 위험
  - `worker.ts` 는 tsconfig 밖이라 typecheck 와 단위 테스트가 닿지 않는다. 판정 로직을 `entry-gate.ts` 로 빼서 시험이 같은 함수를 부르게 했다. `worker.ts` 호출 자리는 diff 로만 본다.
  - V2 의 `wrangler dev`·OpenNext 미리보기 확인은 무인 워커가 못 할 수 있다. 못 하면 PR 확인 표에 `미확인` 으로 적는다. 빌드 산출물 경로 비교와 `routes-manifest` rewrite 비교는 한다.
  - 스위치 켬 상태에서 사이트맵·canonical·hreflang 이 쓰는 `publicPath('ko')` 는 접두어가 없는 채라 검색 쪽 주소가 307 을 거친다(미결 사안 3).
  - `verify_gate_mapping.py` 가 task V 줄 꼴을 못 읽어 `skipped` 로 끝날 수 있다(TASK-1 사례). 그때는 배정을 손으로 대조한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 첫 화면 폼 문구가 화면 명세 3절 표와 `ui.json` 에서 다르다(제출 버튼·궁합 링크·폼 제목·진행·도시 0건) | PO·모델 검수(TASK-11 체크리스트) | 어느 쪽이 정본인지 정한다. 명세 쪽이면 `ui.json` 과 TC-001 의 `FORM_TEXT_PATHS` 를 함께 고쳐야 해서 QA 소유 테스트 수정이 따른다 |
| 생년월일 입력 화면 궁합 링크(`01.match_link`)의 목적지 | PO·UX | 결과 id 없이 갈 수 있는 궁합 시작 화면이 있는지 정한다. 없으면 링크를 결과 페이지의 궁합 CTA 로 옮기거나 입력 화면 링크를 뺀다 |
| 스위치 켬 상태에서 ko 공개 주소(사이트맵·canonical·hreflang 의 `publicPath('ko')`)에 `/ko` 접두어가 없어 307 을 거친다 | seo-geo-aeo 소유자·ADR-0014 작성자 | 공개 주소도 `/ko` 로 옮길지 접두어 없는 ko 를 정본으로 두고 이동에 예외를 둘지 정한다. 이 task 는 `publicPath` 를 바꾸지 않는다 |
| `GLOBAL_LAUNCH` 를 빌드 값과 Worker 값 두 곳에 같게 넣는 절차 | TASK-11(배포 체크리스트)·ADR-0015 | 배포 절차에 두 곳 동시 설정과 불일치 점검을 넣는다 |

## 1. 가정·전제

- A1: `isGlobalLaunchEnabled`·`isLocaleEnabled` 는 커밋 48ea724 가 이미 몸체를 넣었다. en 은 스위치나 `ENABLED_LOCALES` 둘 중 하나로 켜진다. 중복 구현하지 않는다. 남은 일은 `enabledLocales()` 가 같은 스위치를 읽게 묶는 것이다. 지금은 `pageLocale`(`i18n/server.ts`)·`generateStaticParams`(`[locale]/layout.tsx`)·`defaultLocaleRewrites` 가 `enabledLocales()` 만 본다. 스위치만 켜면 `/en/*` 이 404 인 이유다.
- A2: task 2절이 말한 `LOCALE_SETTINGS.en.enabled` 와 `NEXT_PUBLIC_PREVIEW_LOCALES` 는 이 worktree 의 `config.ts` 에 없다. `enabledLocales()` 와 `ENABLED_LOCALES` 로 이미 대체되어 있다. "기존 판정과 묶는다"는 `ENABLED_LOCALES` 만 상대한다. `ENABLED_LOCALES=ko,ja` 는 그대로 동작해야 한다(`enabledLocales.test.ts` 가 지킨다).
- A3: 스위치는 리터럴 `process.env.GLOBAL_LAUNCH` 로 읽는다. Next `env` 설정이 빌드 때 이 글자를 치환한다(`enabledLocales` 기존 주석과 같은 규칙). `enabledLocalesBuildEnv()` 가 `GLOBAL_LAUNCH` 도 돌려주면 `next.config.ts` 는 고치지 않는다.
- A4: TC-035·036·041·026·001 의 본문은 `GLOBAL_LAUNCH` 환경 값이 켜지기 전에 돈다. `stubGlobalLaunchEnv` 는 `afterEach` 머리 단언 안에서만 불리고 곧 되돌려진다. 그래서 `entryResponseForTest` 와 `localePageElement` 는 `globalLaunch` 기본값을 true 로 보고 true 인 동안 스스로 환경 값을 켠다(`vi.stubEnv`. `afterEach(restoreEnv)` 가 되돌린다). `entryRedirectLocation` 은 환경 값이 아니라 인자 `globalLaunch` 로 켜진 로케일 집합을 정한다. 아니면 환경 값이 꺼진 시험 본문에서 `/en` 이 로케일 없는 경로로 읽혀 `/en/en` 으로 이동한다.
- A5: 도시 데이터에는 영어 이름이 있다(`apps/web/lib/geo/search.ts` 의 `citiesOf` 가 `names[i] ?? english` 로 영어를 기본값으로 쓴다). 한글뿐이 아니므로 task 3절의 "그 칸을 빼고 PO 질문으로 돌린다" 조건은 해당하지 않는다. 한글 로컬 이름이 en 화면에 섞이는지는 결과 쪽 시험(TASK-7 몫)에서 드러난다. 이 task 는 입력 화면 한글 0 만 본다.
- A6: `apps/web/i18n/en/*.json` 은 `ko/*.json` 과 줄 수가 같고(ui 420·compares 227·systems 142·faq 30) en 쪽에 한글 글자가 없다. 줄 수가 같다고 키가 같은 것은 아니다. batch 3 의 `missingMessageKeys('ko','en')` 결과가 빈 배열이 아닐 때만 en JSON 을 고친다. 빈 배열이면 JSON 은 손대지 않는다.
- A7: `uxKeyGL`(`components/global-launch/ux-key.ts`)은 빈 문자열을 내는 TASK-0a 스텁이다. TC-001 의 `afterEach` 머리 단언(`keys: true`)이 이 결과를 레지스트리와 대조하므로 이 task 가 몸체를 채운다. 시작 전에 파일을 다시 읽어 다른 task 가 이미 채웠으면 건너뛴다. `offerScreenOf` 는 건드리지 않는다.
- A8: 새 화면이나 뷰를 띄우는 task 가 아니다. 기존 화면에 Key 와 문구가 붙는다. 컨테이너 대안 비교는 해당 없음.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/config.ts` | 수정 | `enabledLocales()` 가 스위치도 읽게 묶고 `localePath('ko')` 의 스위치 켬 접두어와 진입 이동·rewrite 가 같이 쓰는 비로케일 첫 조각 상수를 둔다 | read |
| `apps/web/i18n/entry-locale.ts` | 수정 | `pickEntryLocale`·`entryRedirectLocation` 몸체 | read |
| `apps/web/lib/geo/entry-gate.ts` | 신규 | Worker 와 시험이 같이 부르는 "막는 나라 → 나라 헤더 → 첫 진입 이동" 순서 함수. `@/` 별칭 없이 상대 경로만 쓴다 | read |
| `apps/web/worker.ts` | 수정 | `entry-gate.ts` 호출로 바꾸고 `env.GLOBAL_LAUNCH` 를 넘긴다 | read |
| `apps/web/i18n/message-keys.ts` | 수정 | 평탄화·빠진 키·빈 값 몸체(Node 전용 `node:fs`) | read |
| `apps/web/components/global-launch/ux-key.ts` | 수정 | `uxKeyGL` 몸체(A7) | read |
| `apps/web/components/BirthForm.tsx` | 수정 | 폼·날짜 칸·제출 버튼이 선택 prop 으로 `data-ux-key` 를 받는다. 초대 화면 호출은 그대로 | read |
| `apps/web/components/place/BirthPlaceField.tsx` | 수정 | 출생지 칸 바깥 `div` 가 `data-ux-key` 를 받는다 | read |
| `apps/web/app/[locale]/birth/page.tsx` | 수정 | `uxKeyGL('01')` 값을 `BirthForm` 에 넘기고 궁합 링크(`match_link`)를 폼 아래에 둔다 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | 본문 컨테이너에 `06.content` | read |
| `apps/web/app/[locale]/system/[slug]/page.tsx` | 수정 | 본문 컨테이너에 `06.content` | read |
| `apps/web/app/[locale]/compare/[slug]/page.tsx` | 수정 | 본문 컨테이너에 `06.content` | read |
| `apps/web/app/[locale]/not-found.tsx` | 수정 | 없는 slug 문구에 `06.not_found` | read |
| `apps/web/app/actions.ts` | 수정 | 안쪽 이동 `redirect(publicPath(locale …))` 네 곳을 `localePath` 로 바꾼다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 궁합 CTA 링크 한 곳(362줄)을 `localePath` 로 바꾼다. `publicPath` 는 공유 주소용으로 남긴다 | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 결과 보기 링크 두 곳(197·203줄)을 `localePath` 로 바꾼다 | read |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 수정 | `entryResponseForTest`·`localePageElement`·`EN_PAGES_FOR_HANGUL_CHECK`·`hangulCount`·`visibleText` 몸체와 `renderLocale` 제거 | read |
| `apps/web/.env.example` | 수정 | `GLOBAL_LAUNCH` 설명 한 줄(비밀 아님). 빌드와 Worker 두 곳에 같게 넣는다는 메모 | read |
| `apps/web/i18n/en/ui.json` 외 `compares`·`systems`·`faq` | 조건부 수정 | batch 3 점검에서 빠진 키나 빈 값이 나온 파일만. 명세 3절 값이 있는 자리는 그 값 | read |
| `apps/web/lib/__tests__/enabledLocales.test.ts` | 수정 | 스위치 켬이면 `enabledLocales` 가 en 을 더하고 `ENABLED_LOCALES` 와 합치는 경우 | read |
| `apps/web/lib/__tests__/i18n.test.ts` | 수정 | 스위치 켬 `localePath('ko')` 접두어와 꺼짐 불변 그리고 `defaultLocaleRewrites` 꺼짐 불변 | read |
| `apps/web/lib/__tests__/entryLocale.test.ts` | 신규 | `pickEntryLocale`·`entryRedirectLocation` 경계 | read |
| `apps/web/lib/__tests__/entryGate.test.ts` | 신규 | V3: 문서 요청에만 이동 순서 헤더 스위치 끔 | read |
| `apps/web/lib/__tests__/messageKeys.test.ts` | 신규 | 실제 저장소 `ko`→`en` 짝 점검과 배열·중첩 키 경계. 인수 테스트와 별개로 CI 일반 `test` 에서도 돈다 | read |

**손대지 말 것**
- 인수 테스트 파일(`integration_test/acceptance/global-launch/**` 와 `support/`)은 QA 소유다.
- `apps/web/lib/geo/blocked.ts`·`access-country.ts`·`sale-region.ts`(TASK-1)와 `worker.ts` 의 `noindexOffProduction`·`scheduled`.
- `apps/web/i18n/public-path.ts` 의 `publicPath`(미결 사안 3).
- `apps/web/next.config.ts`. `enabledLocalesBuildEnv` 가 이미 `env` 로 넘긴다. 바꾸면 OpenNext rewrite 회귀를 새로 검증해야 한다.
- `apps/web/i18n/messages.ts`·`server.ts`. 키 단위 ko 대체가 없고 `getMessages` 는 객체 단위 폴백뿐이다. en 객체가 있으므로 건드릴 이유가 없다.
- 약관·결과·초대·결제 화면과 `sale-screens.tsx`(TASK-7~10).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 스위치 하나로 `enabledLocales` 와 `localePath('ko')` 를 바꾼다 | `apps/web/i18n/config.ts` `apps/web/lib/__tests__/enabledLocales.test.ts` `apps/web/lib/__tests__/i18n.test.ts` | 두 단위 테스트(스위치 켬과 꺼짐 두 경우) 게이트 래퍼 |
| 2 | 첫 진입 언어 판정과 문서 요청 한정 이동을 Worker 에 건다 | `apps/web/i18n/entry-locale.ts` `apps/web/lib/geo/entry-gate.ts` `apps/web/worker.ts` `apps/web/lib/__tests__/entryLocale.test.ts` `apps/web/lib/__tests__/entryGate.test.ts` | 두 단위 테스트. 인수 `entry-routing.test.ts` 는 batch 7 뒤 확인 |
| 3 | 문구 파일 키 짝 도우미와 영어 문구 빠진 키 채움 | `apps/web/i18n/message-keys.ts` `apps/web/lib/__tests__/messageKeys.test.ts` 조건부 `apps/web/i18n/en/*.json` | `messageKeys.test.ts` 와 인수 `message-keys.test.ts`(TC-004·005). JSON 을 고쳤으면 `missingMessageKeys('ko','en')` 과 `emptyMessageKeys('en')` 가 모두 빈 배열 |
| 4 | 첫 화면 폼에 Key 를 달고 `uxKeyGL` 을 채운다 | `apps/web/components/global-launch/ux-key.ts` `apps/web/components/BirthForm.tsx` `apps/web/components/place/BirthPlaceField.tsx` `apps/web/app/[locale]/birth/page.tsx` | typecheck·lint. 인수 TC-001 은 batch 7 뒤 |
| 5 | 유형·체계 해설·체계 비교 본문과 없는 slug 문구에 Key 를 단다 | `apps/web/app/[locale]/type/[slug]/page.tsx` `apps/web/app/[locale]/system/[slug]/page.tsx` `apps/web/app/[locale]/compare/[slug]/page.tsx` `apps/web/app/[locale]/not-found.tsx` | typecheck·lint. 기존 단위 테스트 무회귀 |
| 6 | 스위치 켬일 때 안쪽 이동이 ko 접두어를 갖게 호출을 바꾼다 | `apps/web/app/actions.ts` `apps/web/app/[locale]/result/[id]/page.tsx` `apps/web/app/[locale]/match/[id]/page.tsx` | 스위치 꺼짐 결과 동일(기존 단위 테스트). batch 1 의 `localePath` 시험이 접두어를 지킨다 |
| 7 | 시험 진입점 몸체를 채워 인수 V1 을 맞춘다 | `apps/web/components/global-launch/__tests__/locale-screens.tsx` | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(001|004|005|026|035|036|041)"` |
| 8 | 환경 예시와 빌드 경로 비교 | `apps/web/.env.example` | 두 빌드 경로 목록 비교(V2) 게이트 래퍼 |

batch 1 상세
- `enabledLocales(env?)` 는 `env` 를 넘기면 그 객체의 `GLOBAL_LAUNCH` 를 읽고 아니면 리터럴 `process.env.GLOBAL_LAUNCH` 를 읽는다. 켜지면 `parseEnabledLocales` 결과에 `en` 을 `SUPPORTED_LOCALES` 순서로 더한다.
- `isLocaleEnabled` 는 이 결과가 `ko`·`en` 을 포함하는지로 줄인다(48ea724 의 식과 결과가 같다).
- `localePath('ko' p)` 는 스위치가 켜졌을 때만 `/ko` + 경로를 낸다(`/` 는 `/ko`).
- 진입 이동과 `defaultLocaleRewrites` 의 `keep` 이 같이 쓰는 제외 첫 조각 상수(`_next`·`api`·`favicon.ico` 등)를 `config.ts` 에서 내보낸다.

batch 2 `entry-gate.ts` 형태

```ts
export interface EntryGateEnv extends AccessCountryEnv { GLOBAL_LAUNCH?: string }
export type EntryDecision = { kind: "respond"; response: Response } | { kind: "forward"; request: Request };
export function decideEntry(request: Request, cfCountry: string | undefined, env: EntryGateEnv): EntryDecision
```

- 순서: `isBlockedCountry(cfCountry)` 면 `blockedResponse()`. 아니면 `withAccessCountryHeader` 로 새 요청을 만든다. `env.GLOBAL_LAUNCH === "on"` 이고 문서 요청이며 `entryRedirectLocation` 이 값을 내면 307 과 `ENTRY_REDIRECT_HEADERS` 로 응답한다. 아니면 새 요청을 넘긴다.
- 문서 요청 조건: 메서드 GET 또는 HEAD 이고 요청 머리에 `rsc`·`next-action`·`next-router-prefetch`·`next-router-state-tree` 가 없다.
- `entryRedirectLocation` 이 null 인 주소: 첫 조각이 켜진 로케일 `_next` `api` 중 하나이거나 마지막 조각에 점이 있는 주소(정적 자산·`robots.txt` 등).
- `Location` 은 `new URL(위치 request.url)` 의 절대 주소다. 질의 문자열은 그대로 붙인다.
- `worker.ts` 는 `decideEntry` 결과가 respond 면 그 응답을 `noindexOffProduction` 에 넘기고 forward 면 새 요청을 `handler.fetch` 에 넘긴다.

batch 4 임시 방침 (미결 사안 2 가 풀릴 때까지)
- `match_link` 는 `birth/page.tsx` 에서 폼 아래 `Link` 로 두고 글은 `ui.result.matchCta` 다. 목적지는 `localePath(locale "/birth")` 로 둔다. 결과 없이 갈 곳이 없어서다. PR 본문에 이 사실을 적고 PR 은 draft 로 올린다.
- `BirthForm` 은 선택 prop `uxKeys?: { form?: string; date?: string; submit?: string }` 을 받고 `BirthPlaceField` 는 `uxKey?: string` 을 받는다. 초대 화면(`invite/[id]/page.tsx`)의 호출에는 Key 가 붙지 않는다.

batch 7 `locale-screens.tsx` 갈래
- `entryResponseForTest` 는 `new Request("https://example.test" + url)` 에 `Accept-Language` 머리를 넣는다. `acceptLanguage` 가 undefined 면 머리 없음이고 빈 문자열이면 빈 머리다. `cfCountry` 는 인자로 넘기고 `decideEntry` 를 `globalLaunch ?? true` 로 부른다. respond 면 그 Response 를 forward 면 `"pass"` 를 돌려준다.
- `localePageElement` 는 `globalLaunch !== false` 일 때 `vi.stubEnv("GLOBAL_LAUNCH" "on")` 을 걸고 `renderLocale` 을 지워 `input.locale` 을 그대로 쓴다. `checkoutScreenElement` 가 `AppLocale` 을 받는지는 typecheck 로 본다.
- `EN_PAGES_FOR_HANGUL_CHECK` 는 명세 열세 이름 전부를 담는다.
- `hangulCount` 는 `exclude` 의 각 문자열을 먼저 모두 떼고 U+1100–11FF·U+3130–318F·U+AC00–D7A3 수를 센다.
- `visibleText` 는 `textContent` 에 `title`·`aria-label`·`placeholder`·`alt` 속성 값을 줄바꿈으로 잇고 `script`·`style` 안은 뺀다.
- `createFreeResultForTest`·`createMatchForTest` 는 TASK-7·9 몫이라 스텁 그대로 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(001\|004\|005\|026\|035\|036\|041)"` 통과. 시험이 단언하는 것: `/en`·`/en/birth` 진입 `pass`·두 화면 `lang="en"`·입력 화면 Key 네 개와 글이 `en/ui.json` 값·한글 0·`missingMessageKeys('ko','en')` 와 `emptyMessageKeys('en')` 빈 배열·도우미 결함 검출·SA·QA·CN 의 en·ko·스위치 끔 응답 일치·네 Accept-Language 의 en·en·ko·ko 와 `Vary`·`Cache-Control`·질의 문자열·로케일 있는 경로 `pass`·헤더 없음·빈 값·`en;q=0` 의 `ko` | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(001|004|005|026|035|036|041)"` 이 통과한다(en 첫 화면·생년월일 `pass`·`lang="en"`·폼 Key 글이 영어 사전 값, 빠진 키·빈 키 0, 도우미 판정, SA·QA·CN 의 en·ko·스위치 끔 응답 같음, 네 Accept-Language 의 en·en·ko·ko 와 두 헤더·질의 문자열, 로케일 있는 경로 `pass`, 헤더 없음·빈 값·`en;q=0` 의 ko). <!-- style-exempt: task V 원문 인용 --> |
| V1 | 1~3 | unit | `enabledLocales.test.ts`·`i18n.test.ts`: 스위치 켬이면 `['ko','en']` 꺼짐이면 `['ko']`·`ENABLED_LOCALES=ko,ja` 와 합치기·꺼짐 `localePath('ko')` 접두어 없음 켬 `/ko`. `entryLocale.test.ts`: `q=0`·`q=1.5`·`q=abc` 항목 버림·동점은 먼저 나온 항목·`*` 는 en·대소문자·`en-US;q=0.5,ko;q=0.9` 는 ko. `messageKeys.test.ts` | (위 V1 과 같음) |
| V2 | 8 | static | `GLOBAL_LAUNCH` 없이 `corepack pnpm build` 뒤 `.next/prerender-manifest.json` 과 `.next/server/app` 경로 목록을 저장한다. `GLOBAL_LAUNCH=on corepack pnpm build` 뒤 같은 목록을 저장해 대조한다. 끔 쪽에 `/en` 정적 경로 0건 켬 쪽에 `/en/type/*`·`/en/system/*`·`/en/compare/*` 있음 | `GLOBAL_LAUNCH` 없이 `corepack pnpm build` 한 결과물에 `/en` 정적 경로가 없고, `GLOBAL_LAUNCH=on corepack pnpm build` 결과물에 유형·체계 해설·체계 비교의 `/en/...` 정적 경로가 있다(두 빌드의 경로 목록 차이를 PR 본문에 적는다). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1 | unit | `i18n.test.ts`: 스위치 끔일 때 `defaultLocaleRewrites()` 가 이 에픽 전과 같은 두 규칙(`/` 와 `/:first(...)/:rest*`)이고 `keep` 에 `en` 이 없다. 켬일 때만 `en` 이 든다. 끔 빌드의 `.next/routes-manifest.json` rewrites 도 base 빌드와 같은지 batch 8 에서 대조한다 | 스위치 끔 빌드에서 `/`·`/result/<id>`·`/system/saju` 가 이 에픽 전처럼 rewrite 로 200 인 것을 로컬 `wrangler dev` 나 OpenNext 미리보기로 확인한 기록이 PR 본문에 있다. |
| V3 | 2 | unit | `entryGate.test.ts`: `/_next/static/x.js`·`/api/open-step/open`·`/robots.txt`·`/types/a.webp` 는 이동 없이 forward. `rsc: 1`·`next-action`·`next-router-prefetch` 머리가 있는 `/` 도 forward. POST `/` 도 forward. GET `/` 는 307. 스위치 끔(`env.GLOBAL_LAUNCH` 없음) `/` 는 forward. 막는 나라는 이동보다 먼저 차단 응답 | 이동 응답이 문서 요청에만 나는지 보는 단위 테스트(`/_next/static/x.js`·`/api/open-step/open`·RSC 헤더 요청은 이동 없음)가 CIC-0001 테스트 명령에서 통과한다. |
| V3 | 2 | static | 게이트 래퍼가 돌리는 `corepack pnpm test --exclude '**/acceptance/**'` 안에 위 단위 테스트가 들어 있어 통과 | (위 V3 과 같음) |
| V4 | 1~8 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 가 `GATE_VERIFY_RESULT=green` | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다(ko 경로 기대값, 테스트 계획 5절). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 7 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 base 와 이 브랜치에서 돌려 base 통과 테스트가 실패로 바뀌지 않는지 대조한다. TC 별 결과 표를 PR 본문에 적는다(TASK-1 과 같은 방식) | (위 V4 와 같음) |

V2 미리보기 확인 범위
- 무인 워커가 `cd apps/web && corepack pnpm cf:preview` 를 띄울 수 있으면 `/`·`/result/<id>`·`/system/saju` 응답 코드를 적는다. `.dev.vars` 와 로컬 D1 이 갖춰져 있어야 한다.
- 못 띄우면 PR 확인 표에 `미확인` 과 이유를 쓴다. 이 경우 V2 의 둘째 문장은 단위 테스트(rewrite 불변)와 `routes-manifest` 비교가 받쳐 줄 뿐 같은 확인이 아니다.
- 두 번째 빌드는 첫 빌드 산출물을 덮어쓰므로 첫 빌드의 경로 목록을 `/tmp` 에 먼저 저장한다.

## 5. 리스크·트레이드오프

- 리스크: 빌드 `GLOBAL_LAUNCH` 와 Worker `env.GLOBAL_LAUNCH` 가 어긋난다. 빌드 꺼짐 Worker 켬이면 `/en` 으로 이동하지만 페이지는 404 다. 빌드 켬 Worker 꺼짐이면 `/en/*` 은 열리는데 첫 진입 이동이 없고 접두어 없는 주소는 rewrite 로 ko 가 된다.
  - 대응: 미결 사안 4 로 배포 절차에 넣고 `.env.example` 에 두 곳 동시 설정을 적는다. 코드로 한 값을 공유하는 길(빌드 때 `.open-next` 에 박기)은 OpenNext 산출물을 건드려 이 task 범위를 넘으므로 택하지 않았다.
- 리스크: 공용 심볼 `localePath` 의 fan-in 이 크다. `apps/web` 18개 파일 35곳에서 호출한다(단일 파일 Grep 으로 센 값). caller 가 5를 넘으므로 호환 전략을 둔다.
  - 대응: 스위치가 꺼지면 동작이 한 글자도 바뀌지 않게 한다. `i18n.test.ts` 의 기존 접두어 없음 단언이 그대로 통과해야 한다. 켜지면 모든 ko 내부 링크가 `/ko` 접두어를 갖는다. 링크가 가리키는 `/ko/...` 는 이미 라우트가 있어 404 가 생기지 않는다.
  - graphify skip 사유: 이 worktree 에서 graphify MCP 호출이 hook 으로 막혀 있다.
- 리스크: `publicPath('ko')` 가 접두어 없는 주소를 남긴다. 사이트맵·canonical 이 그 주소를 낸다. 공유 링크(`ShareBar`·`InviteLink`)는 받는 사람의 브라우저 언어로 이동되는 쪽이 의도에 맞아 그대로 둔다.
  - 대응: 사이트맵·canonical 은 미결 사안 3 이다. 크롤러는 Accept-Language 가 없어 `/ko` 로 307 을 받는다. 색인이 이미 접두어 없는 ko 주소를 가진 상태에서 스위치를 켜면 검색 노출에 영향이 있을 수 있다.
- 리스크: 스위치 켬 상태에서 ko 브라우저 손님의 접두어 없는 문서 주소(결과 공유 링크 `/result/<id>` 포함)가 한 번 307 이동한다.
  - 대응: ADR-0014 가 정한 동작이라 그대로 둔다. `Cache-Control: private, no-store` 라 CDN 에 굳지 않는다. 이동 한 번만큼 느려진다는 점을 PR 본문에 적는다.
- 리스크: `actions.ts` 는 TASK-7·9 가 로케일 전달을 위해 같은 파일을 고칠 수 있다.
  - 대응: batch 6 은 `redirect(publicPath(...))` 네 줄만 바꾸어 충돌 범위를 좁힌다.
- 리스크: `localePageElement` 가 `vi.stubEnv` 로 켠 환경 값이 같은 시험 파일의 다음 시험에 남을 수 있다.
  - 대응: 각 TC 파일이 `afterEach(restoreEnv)`(`vi.unstubAllEnvs`)를 이미 둔다.
- 리스크: `message-keys.ts` 는 `node:fs` 를 쓰는 Node 전용 모듈이다. 클라이언트 번들이나 Worker 에서 import 하면 안 된다.
  - 대응: batch 3 에서 이 모듈을 import 하는 곳이 시험뿐임을 Grep 으로 확인하고 운영 코드 import 를 만들지 않는다.
- 리스크: TC-006(열세 화면 한글 0)은 이 task 의 V1 이 아니다.
  - 대응: batch 7 뒤 `-t "TC-global-launch-006"` 을 참고용으로 한 번 돌린다. `home`·`birth`·`type`·`system`·`compare` 에서 한글이 나오면 이 task 안에서 고친다. 나머지 화면의 실패는 다른 task 몫이라 고치지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(1~3) 충족 · unit enabledLocales.test.ts·i18n.test.ts (스위치 켬 ko,en · 끔 ko · ENABLED_LOCALES=ko,ja 와 합침 · 끔 localePath 접두어 없음 · 켬 /ko)<br>V2(1) 충족 · unit i18n.test.ts (끔 rewrite 두 규칙이 이전 문자열과 같고 keep 에 en 없음, 켬 rewrite 가 /en 을 돌리지 않음). 끔 빌드 routes-manifest 대조는 batch 8 | skip: 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있다. localePath 는 시그니처 불변(꺼짐 동작 동일), 계획서가 센 caller 는 18개 파일 35곳 | 미실행 — batch 1 은 신규 판정 추가라 되돌려 실패를 보는 항목이 task 지정 아님(지정은 batch 2 V3) | 테스트: enabledLocales.test.ts, i18n.test.ts ← V1·V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 6<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3(2) 충족 · unit entryGate.test.ts (`/_next/static/x.js`·`/api/open-step/open`·`/robots.txt`·`/types/a.webp` forward, rsc·next-action·next-router-prefetch·next-router-state-tree 머리 forward, POST forward, 스위치 끔 forward, GET `/` 307, 막는 나라 451 먼저)<br>V1(2) 충족 · unit entryLocale.test.ts (q=0·1.5·abc 버림, 동점은 앞 항목, `*`는 en, 대소문자, `en-US;q=0.5,ko;q=0.9` 는 ko). 인수 entry-routing 은 batch 7 뒤 확인 | skip: 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있다. 공용 심볼 변경은 스텁 몸체 채움뿐(시그니처 불변), worker.ts 는 호출 교체 | 문서 요청 가드(`isDocumentRequest`)를 `return true` 로 되돌림 → entryGate.test.ts 2건 실패(`rsc: expected 'respond' to be 'forward'`, POST `expected 'respond' to be 'forward'`) 후 복구, 복구 뒤 7건 통과 | 테스트: entryLocale.test.ts, entryGate.test.ts ← V1·V3 — 케이스 17개 / 경계값 4·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 8<br>테스트 이름: 제목 17개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(3) 충족 · unit messageKeys.test.ts + 인수 message-keys.test.ts(TC-004·005) 통과. 저장소 ko→en 짝은 빠진 키 0·빈 값 0이라 en JSON 은 고치지 않음 | skip: 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있다. message-keys.ts 는 스텁 몸체 채움이고 시그니처 불변, import 하는 곳은 시험뿐 | `missingMessageKeys` 필터를 `!target.has` → `target.has` 로, `emptyMessageKeys` 를 `trim()===""` → `===""` 로 되돌림 → messageKeys.test.ts 3건 모두 실패(저장소 짝: 빠진 키 570여 개 반환, 배열 케이스: `['a.list[0]','a.y.z']`, 공백 케이스: `[]`) 후 복구, 복구 뒤 3건 통과 | 테스트: messageKeys.test.ts ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(1) 일부 충족 · 폼·날짜 칸·출생지 칸·제출 버튼·궁합 링크에 Key 를 달고 `uxKeyGL` 몸체를 채움. 인수 TC-001 은 batch 7 진입점 전이라 실패(en 첫 화면 lang 이 ko, 시험 진입점 스텁) · static 게이트 래퍼(typecheck·lint·build) green. 입력 화면 Key 글 단언은 batch 7 뒤 확인(not-yet) | graphify: skip — worktree 에서 graphify MCP 가 hook 으로 막혀 있다. 변경은 `BirthForm`·`BirthPlaceField` 에 선택 prop 추가뿐(필수 prop·시그니처 불변, 초대 화면 호출 무변경)이라 호환 | 미실행 — 단위 판정 로직 없는 속성 달기 | 테스트: 미작성 — 결함 종류 다섯 중 새 판정이 없는 속성 부착이고 검증은 인수 TC-001(batch 7 뒤)이 맡음<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(1) 일부 충족 · type·system·compare 본문 `main` 에 `06.content`, not-found 의 `main` 에 `06.not_found` 부착. static 게이트 래퍼 green. 화면 단위 단언은 인수 TC 몫이라 batch 7 뒤 확인(not-yet) | skip: graphify MCP hook 차단. 변경은 JSX 속성 추가뿐이고 export 시그니처 불변 | 미실행 — 단위 판정 로직 없는 속성 달기 | 테스트: 미작성 — 결함 종류 다섯 중 새 판정이 없는 속성 부착이고 기존 단위 테스트 무회귀(게이트 래퍼 green)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V4(6) 충족 · static 게이트 래퍼 green(스위치 꺼짐 기존 단위 테스트 무회귀, typecheck·lint·build). `redirect` 네 곳과 링크 세 곳이 `localePath` 로 바뀌고 `publicPath` 는 match 페이지 125줄 공유 주소용만 남음. 스위치 켬 ko 접두어는 batch 1 `i18n.test.ts` 가 지킴 | skip: 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있다. export 시그니처 변경 없음(호출만 교체) | 미실행 — 이동 호출 교체는 기존 `localePath` 판정(batch 1 시험)에 기대고 actions.ts 를 직접 부르는 단위 테스트가 없어 되돌려 빨개질 시험이 없다 | 테스트: 미작성 — 새 판정이 없고 호출 교체뿐이며 접두어 판정은 batch 1 시험이 지킴<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1(7) 충족 · integration `corepack pnpm exec vitest run integration_test/acceptance/global-launch -t "TC-global-launch-(001\|004\|005\|026\|035\|036\|041)"` 7건 통과(TC-001 english-pages, TC-004·005 message-keys, TC-026·035·036·041 entry-routing)<br>V4(7) 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green` | skip: graphify MCP hook 차단. 시험 도움 모듈이라 운영 공용 심볼 변경 없음. layout.tsx 는 JSX 조건만 추가 | 미실행 — 시험 진입점 몸체는 인수 시험이 호출하는 쪽이라 되돌릴 대상이 아님 | 테스트: 새로 쓴 단위 테스트 없음 — 인수 TC-001·026·035·036·041·004·005 가 진입점을 직접 부름<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2(8) 충족 · static `corepack pnpm build` 두 번. 끔: prerender-manifest 의 `/en` 경로 0건(ko 쪽 type 32·system 4·compare 6). 켬(`apps/web/.env.local` 에 `GLOBAL_LAUNCH=on`, 맨 명령 환경 변수 접두어는 권한 거부): `/en` 경로 44건 중 `/en/type/*` 32·`/en/system/*` 4·`/en/compare/*` 6(`/en/compare/saju-vs-thai`·`/en/system/saju`·`/en/system/thai` 등) 나머지 2는 `/en/deleted`·`/en/guides`, 정적 페이지 58 → 104. 임시 파일은 `git add -f` 뒤 `git rm -f` 로 지움, 마지막 끔 빌드로 산출물 복원<br>V2(미리보기) 미확인 — 백그라운드 실행 금지 규칙으로 `cf:preview` 를 띄울 수 없음. 끔 쪽 rewrite 불변은 batch 1 단위 테스트가 받침<br>V4(8) 충족 · 게이트 래퍼 green | skip: graphify 대상 아님(`.env.example` 주석만) | 미실행 — 판정 코드 변경 없음 | 테스트: 미작성 — 환경 예시 주석과 빌드 비교뿐이고 비교는 위 static 게이트가 맡음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 무인 워커 경로다. 승인 게이트 없이 진행하되 판정 요약의 "지금 판정할 것"에 task V·brief 와 다르게 가는 결정이 있으므로 PR 은 draft 로 올린다.
- `pickEntryLocale` 의 `*` 은 `ko` 가 아니므로 en 이다. `q = 0` 과 꼴이 틀린 항목은 버리고 남는 것이 없으면 브라우저 언어 없음으로 ko 다(ADR-0014 2절·N절).
- 이동 응답은 `Vary: Accept-Language` 와 `Cache-Control: private, no-store` 를 단다. 같은 주소를 두 Accept-Language 로 연속 요청하는 연기 확인은 TASK-11 의 `smoke.mjs` 몫이다.
- 상류 확인 요청 2(INDEX N절)의 권고 (가)·(나)를 따랐다. 답이 달라지면 이동 자리·상태 코드·ko 경로 꼴은 `entry-gate.ts` 한 곳에서 바뀐다.
- PR 본문에 적을 것: 두 빌드의 경로 목록 차이(V2)·미리보기 확인 결과 또는 `미확인`·상류 확인 요청 2 권고대로 간 사실·임시 `match_link` 목적지·CIC-0002 TC 별 결과 표.

## 오케스트레이터 기록 (2026-10-29)

- 위 batch 8 의 "V2(미리보기) 미확인"을 오케스트레이터가 채웠다. 이 가지 head `4994524` 를 스위치 끔(`GLOBAL_LAUNCH` 없음, `.dev.vars` 는 `OWNER_SECRET`·`PAYMENT_MODE=dev` 뿐)으로 `corepack pnpm cf:preview`(workerd, OpenNext 빌드) 에 띄웠다.
- 결과: `GET /` 200, `GET /result/Y4IsAh6h`(연기 테스트가 만든 결과) 200, `GET /system/saju` 200, `GET /ko` 200, `GET /en` 404(스위치 끔이라 영어 닫힘). 두 칸 이상 경로 rewrite 회귀(task 2절의 `/system/saju` 500)는 나지 않았다.
- 같은 프리뷰에서 `node scripts/smoke.mjs http://localhost:8787` 97/97 통과. 그래서 V2 둘째 문장은 충족이다.
