<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: global-reach-10k
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0076]
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 색인·이어 읽기·공유 표지·유입 비콘 인터페이스 스텁과 확인 기록

## 1. 목적

ADR-0076 6절의 공개 시그니처를 스텁으로 먼저 머지한다. QA 는 이 스텁만 보고 인수 시험을 쓴다(TASK-0d). ADR-0076 이 「이미 있다」 고 본 ADR-0064·0065 심볼은 Source 에 없다. 그래서 그 심볼도 이 task 가 새로 만든다(`context/TASK-0a.md` 3절). ADR N절이 TASK-0a 에 넘긴 확인 항목 열도 Source 에서 확인해 기록한다.

- 연결되는 brief 능력 (Capability): REQ-global-reach-10k-001~007 의 입구. 등록표 언어 표, 색인·hreflang 판정, 본문 겹침 판정, 이어 읽기 표, 언어 고르기 링크 규칙, 공유 표지, 유입 판정과 비콘, 공유 노출 추적기, 이벤트 표.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA 가 ADR-0076 6절 이름으로 인수 시험을 컴파일할 수 있다. 시험은 스텁을 상대로 assertion 으로 실패한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/lib/share/share-marker.ts`(ADR 6절 share-marker 묶음 전부)
  - 새 파일 `apps/web/lib/analytics/entry-source.ts`(entry-source 묶음 전부)
  - 새 파일 `apps/web/components/analytics/EntryViewBeacon.tsx`(`'use client'`, `EntryViewBeacon`·`EntryViewBeaconProps`). 레이아웃에 그리지 않는다(TASK-2).
  - 새 파일 `apps/web/components/share/ShareViewTracker.tsx`(`'use client'`)
  - `apps/web/lib/analytics/events.ts`: 세 이벤트를 `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS` 와 값 표에 더한다.
  - `apps/web/server/seo/public-pages.ts`: `PAGE_KIND_LOCALES` 상수만 더한다. `listPublicPages` 는 아직 이 표를 읽지 않는다.
  - 새 파일 `apps/web/server/seo/indexability.ts`(`context/TASK-0a.md` 1.2절. ADR-0064 판정 심볼을 이 에픽이 처음 만든다)
  - 새 파일 `apps/web/server/seo/metadata-alternates-check.ts`, `apps/web/server/seo/body-overlap.ts`
  - 새 파일 `apps/web/lib/i18n/language-links.ts`
  - 새 파일 `apps/web/content/guides/cluster-related.ts`(표는 빈 객체 `{ ko: {}, en: {} }`), `apps/web/server/guides/cluster-related.ts`
  - 새 파일 `apps/web/components/guides/RelatedReadingBlock.tsx`(상수 둘은 ADR 값, 함수는 `null`)
  - 새 파일 `apps/web/test-support/page-elements.tsx`(`guidePageElement`·`systemGuidePageElement`·`comparePageElement`). ADR 의 `server/type-pages/page-elements.tsx` 는 없다. 시험 도우미 자리가 `apps/web/test-support/` 다.
  - `apps/web/components/ShareBar.tsx`·`apps/web/components/invite/SendLinkBox.tsx`·`apps/web/components/omikuji/OmikujiShareBox.tsx`: props 타입에 선택 칸 `surface?` 만 더한다. 동작은 바꾸지 않는다.
  - 새 시험 `apps/web/test-support/__tests__/adr-0076-exports.test.ts`
  - 구현 문서 `.planning/epics/global-reach-10k/impl/TASK-0a.md`
- 스텁 규칙: 기본값은 `context/TASK-0a.md` 4절 표를 따른다. ADR 이 값을 정한 상수는 처음부터 그 값이다. 함수는 타입 기본값이나 「아무것도 하지 않음」 을 돌려준다. 스텁이 인수 시험을 green 으로 만들면 안 된다. 페이지 요소 진입점 셋은 지금 라우트의 `page.tsx` 기본 내보내기를 그대로 불러 그린다(TC-013 baseline 과 기존 화면을 그대로 둔다).
- 확인 기록: `impl/TASK-0a.md` 에 확인 표를 둔다. ADR-0076 N절 확인 1~10 을 한 줄씩 적고 줄마다 근거 파일·행이나 돌린 명령을 적는다. 출발점은 `context/TASK-0a.md` 3절 표다. QA 가 고정 파일로 옮길 값 넷도 표로 둔다(`context/TASK-0a.md` 3절 끝 「QA 에게 넘길 값」).
- 명시적 제외 (non-goals):
  - 함수 몸통, 등록표 동작 변경, 페이지 표지·이어 읽기 배선, 문단 다시 쓰기(TASK-1).
  - 공유 묶음의 표지·이벤트 동작, 비콘 배선(TASK-2).
  - 인수 시험과 고정 파일(`test/acceptance/`·`integration_test/acceptance/`, TASK-0d. QA 소유다).
  - CI workflow·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - `listPublicPages`·`buildSitemap`·`alternatesMetadata` 의 지금 결과(seo-geo-aeo·type-intro-pages-32·local-expressions 인수 시험).
  - 공유 묶음 셋을 `surface` 없이 그린 결과(앞 에픽 공유 시험 전부).
  - `ANALYTICS_EVENT_PARAMS` 의 기존 이벤트 칸.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: ADR-0076 6절(사본 `context/TASK-0a.md` 1절)과 N절 확인 목록(2절).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 게이트의 테스트 명령은 CIC-0001 과 같은 `corepack pnpm test --exclude '**/acceptance/**'` 라 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07). 층: static·unit.
- [ ] V2: `apps/web/test-support/__tests__/adr-0076-exports.test.ts` 가 `context/TASK-0a.md` 1절 코드 블록과 1.2절의 export 가 모두 정의돼 있는지 본다. 상수 값도 단언한다. 층: unit.
  - `SHARE_SURFACES` 가 `['omikuji','result','match','group']`, `SHARE_MARKER_PARAM === 'share'` 다.
  - `ENTRY_VIEW_SESSION_KEY === 'cf_entry_view'`, `RELATED_READING_MIN === 2` 다.
  - `BODY_DOM_ATTR === 'data-cf-body'`, `TEMPLATE_DOM_ATTR === 'data-cf-template'`, `BODY_PARAGRAPH_TAGS` 가 `['p','li','dd','blockquote','td']` 다.
  - `RELATED_READING_UX_KEYS` 와 `RELATED_READING_TITLE` 이 ADR 6절 값이다.
  - `PAGE_KIND_LOCALES` 가 `PublicPageKind` 의 모든 종류를 키로 가진다. 값은 스텁 기본값(`'enabled'`)이다. ADR 값 `['ko']` 는 TASK-1 이 넣는다(`context/TASK-0a.md` 4절).
  - `ANALYTICS_EVENT_PARAMS` 의 세 이벤트 칸이 ADR 6절과 같다.
- [ ] V3: 스텁이 시험을 거짓 green 으로 만들지 않는다. 같은 시험 파일에 여섯 단언을 둔다. 층: unit.
  - `checkSitemapUrl({ url: 'https://crossfate.app/', status: 200, headers: {}, html: '' })` 의 길이가 1 이다.
  - `PAGE_KIND_LOCALES.omikuji` 가 `'enabled'` 다.
  - `withShareMarker('/a', 'result')` 가 `'/a'` 다.
  - `entryViewParams({ href: 'https://crossfate.app/ko', referrer: '' })` 가 `null` 이다.
  - `validateClusterRelated()` 가 빈 배열이고 `listClusterPages('ko')` 도 빈 배열이다.
  - `languageLinksFor('/ko/omikuji')` 가 빈 배열이다.
  - TASK-1·2 가 몸통을 채우면 이 단언은 그 task 가 지운다(TASK-1·2 2절).
- [ ] V4: 지금 동작을 바꾸지 않는다. `git diff epic/global-reach-10k...HEAD -- 'apps/web/app/'` 가 0줄이다. `apps/web/server/seo/public-pages.ts` 의 diff 는 더한 줄뿐이다(`git diff epic/global-reach-10k...HEAD --numstat -- apps/web/server/seo/public-pages.ts` 의 지운 줄 수가 0). 층: static.
- [ ] V5: `.planning/epics/global-reach-10k/impl/TASK-0a.md` 의 확인 표가 ADR-0076 N절 확인 1~10 을 모두 한 줄씩 담는다. 줄마다 근거 파일 경로나 돌린 명령이 있다. 「QA 에게 넘길 값」 표가 네 칸을 모두 채운다(확인 5·8·9 의 값과 영어 판 없는 한국어 해설 글 slug). 층: static.
- [ ] V6: `git diff --name-only epic/global-reach-10k...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0줄이다. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md
- 기본 갈래: ADR 6절 경로가 Source 와 다르면 `context/TASK-0a.md` 3절 표의 실제 자리를 쓰고 이름은 그대로 둔다. 확인 표에 적는다(ADR-0076 N절 「TASK-0a 가 확인하고 스텁을 만들 항목」).
- 기본 갈래: `indexability.ts` 의 시그니처는 ADR-0064 원문이 Source 에 없어 `context/TASK-0a.md` 1.2절 꼴로 둔다. ADR-0076 2.2 가 부르는 이름(`checkSitemapUrl`·`runIndexCheck`·`hreflangLinksOf`·`checkHreflangSet`·`UrlIndexProblem`·`ResponseView`)은 그대로다.
- 기본 갈래: `share` 이름의 쿼리를 이미 읽는 코드가 있으면(확인 6) 확인 표에 그 자리를 적고 이름을 `cf_share` 로 둔다(ADR-0076 N절 확인 6). 이 계획을 짤 때 `searchParams.get("share")`·`get('share')` 를 찾지 못했다.
- 기본 갈래: 확인 9 의 겹침 수는 이 task 브랜치에서 바꾸기 전 렌더 HTML 로 잰다. 표지가 아직 없으므로 `main` 요소 안의 `p`·`li`·`dd`·`blockquote`·`td` 를 ADR 2.9 정규화로 견준다. 「다른 체계·비교로 가는 목록」 과 CTA 문단은 뺀다. 잰 명령을 확인 표에 적는다. 수가 언어당 120 문단을 넘으면 그 사실도 적는다(INDEX N절 상류 확인 2 의 기본 갈래).
- 기본 갈래: 체계 해설·비교 페이지에는 지금 `start_lead`·`start_link`·`compare_block`·`TypeLinkBlock` 이 없다. 이 계획을 짤 때 `app/[locale]/system/[slug]/page.tsx`·`compare/[slug]/page.tsx` 에서 확인했다. 확인 3 줄에 그대로 적는다(ADR-0076 2.3 「그 링크가 없는 언어 판이 있으면 같은 결과 안내 컴포넌트를 더한다」).
