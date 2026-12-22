<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: global-reach-10k
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-reach-10k-001, REQ-global-reach-10k-002, REQ-global-reach-10k-003, UX-global-reach-10k-02]
tested-by: [TC-global-reach-10k-001, TC-global-reach-10k-002, TC-global-reach-10k-003, TC-global-reach-10k-004, TC-global-reach-10k-005, TC-global-reach-10k-006, TC-global-reach-10k-008, TC-global-reach-10k-009, TC-global-reach-10k-010, TC-global-reach-10k-021]
decided-by: [ADR-0076, UXDR-0067, UXDR-0072]
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/context/TASK-1.md
  - .planning/epics/global-reach-10k/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 사이트맵·hreflang 언어 집합, 색인 판정, 체계·비교 본문 겹침 고침, 해설 묶음 이어 읽기

## 1. 목적

ADR-0076 2.1~2.3·2.9·2.10 을 구현한다. 등록표 `paths` 가 그 언어 라우트가 200·색인 허용·자기 canonical 인 언어만 담는다. 색인·hreflang 판정과 운영 CLI 를 둔다. 체계 해설·체계 비교 본문에 표지를 달고 겹친 문단을 다시 쓴다. 해설 묶음 페이지마다 이어 읽기 목록과 개인 결과 입구를 둔다. 언어 고르기 링크 규칙 함수를 채운다.

- 연결되는 brief 능력 (Capability): REQ-global-reach-10k-001(사이트맵·hreflang), 002(본문 겹침), 003(해설 묶음 잇기), 화면 UX-global-reach-10k-02.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 검색 엔진이 사이트맵과 hreflang 에서 색인할 수 있는 두 언어 주소만 본다. 독자가 해설·체계·비교 글 끝에서 같은 언어의 다른 글로 이어 읽거나 내 결과로 들어간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo/public-pages.ts`: `listPublicPages(env)` 가 `PAGE_KIND_LOCALES` 와 교집합으로 `paths` 를 만든다. 표 값은 `impl/TASK-0a.md` 확인 1 감사 결과대로다.
  - `apps/web/server/seo/indexability.ts`·`metadata-alternates-check.ts`·`body-overlap.ts`: 몸통.
  - 새 파일 `apps/web/scripts/ops/seo-index-check.ts`: 운영 주소의 사이트맵을 받아 `runIndexCheck` 를 도는 운영 CLI. TC-007(배포 뒤 사람 서명)이 쓴다. 실행 길은 앞 운영 스크립트(`seo-english-smoke.ts`)와 같다.
  - `apps/web/lib/i18n/language-links.ts`: `languageLinksFor` 몸통. 언어 고르기 줄 컴포넌트는 Source 에 아직 없어 이 함수만 채운다(ADR-0076 2.10 끝 불릿).
  - `apps/web/content/guides/cluster-related.ts`: 두 언어 해설 묶음 페이지마다 대상 셋을 손으로 쓴 표. `apps/web/server/guides/cluster-related.ts`: 몸통.
  - `apps/web/components/guides/RelatedReadingBlock.tsx`: 몸통.
  - `apps/web/app/[locale]/system/[slug]/page.tsx`·`apps/web/app/[locale]/compare/[slug]/page.tsx`·`apps/web/app/[locale]/guides/[slug]/page.tsx`·`apps/web/components/guides/GuideArticleView.tsx`: `data-cf-body`·`data-cf-template` 표지, `RelatedReadingBlock` 자리(비교 블록 뒤, 결과 안내 앞), 체계·비교 페이지의 결과 안내(`ux.seo_geo_aeo.01.start_lead`·`start_link`).
  - 체계 해설·비교 본문 글 출처 파일(확인 9 가 적은 자리. 예: `apps/web/lib/systemGuide*`·`apps/web/lib/compareGuide*`·`apps/web/i18n/{ko,en}/`): 겹친 문단만 다시 쓴다.
  - `apps/web/test-support/page-elements.tsx`: 진입점 셋이 새 배선을 그린 트리를 돌려주는지 맞춘다.
  - 엔지니어 소유 단위 시험: ADR 6절 단위 시험 가운데 여섯(`cluster related table validates for both locales`, `registry paths drop english for korean-only kinds`, `public page metadata alternates come from the registry`, `system and compare body paragraphs do not overlap`, `body paragraphs skip template text`, `language links carry hreflang only for registry pairs`)을 `apps/web/**/__tests__/` 아래에 둔다. `apps/web/test-support/__tests__/adr-0076-exports.test.ts` 의 스텁 확인 단언 가운데 `checkSitemapUrl`·`PAGE_KIND_LOCALES.omikuji`·`validateClusterRelated`·`listClusterPages`·`languageLinksFor` 줄을 지우고, `PAGE_KIND_LOCALES` 값 단언을 ADR 값(`omikuji`·`type_index` 가 `['ko']`)으로 바꾼다. 사이트맵 주소 목록을 글자로 견주는 엔지니어 단위 시험이 있으면 빠진 영어 주소만 지운다(ADR-0076 2.7).
  - 구현 문서 `.planning/epics/global-reach-10k/impl/TASK-1.md`.
- 명시적 제외 (non-goals):
  - 공유 표지·유입 비콘·공유 이벤트(TASK-2). `apps/web/lib/share/`·`apps/web/lib/analytics/`·`apps/web/components/analytics/`·`apps/web/components/share/`·공유 묶음 셋.
  - 새 페이지·새 주소, 영어 뽑기(`/en/omikuji`) 열기(PRD 6절). robots.txt·JSON-LD·메타 문구 변경(ADR-0076 2.8).
  - 겹치지 않던 문단의 고침. 해설 글(`guide`)의 겹침 판정(ADR-0076 N절).
  - 인수 시험 파일(QA 소유). CI workflow·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - x-default 규칙(ADR-0074 2.6), `alternatesMetadata` 의 지금 꼴.
  - `isIndexingReleased()` 꺼짐일 때의 등록표·사이트맵.
  - 해설 글 화면의 기존 Key 와 문구(`page_title`·`short_answer`·`body`·`compare_block`·`start_lead`·`start_link`, 「무료 결과 만들기」).
  - 체계·비교 화면의 기존 다른 체계 목록과 CTA 버튼.
  - 한국어 문장의 ADR-0019 문체 검사.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: ADR-0076 2.1~2.3·2.7·2.9·2.10·6절(사본 `context/TASK-1.md`). TASK-0a 확인 표의 1(감사)·2·3·4·9·10.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 2절의 단위 시험 여섯이 그 안에서 통과한다. 층: static·unit·widget.
- [ ] V2: SEO 쪽 인수 시험이 green 이다. `corepack pnpm test test/acceptance/global-reach-10k/sitemap.test.ts test/acceptance/global-reach-10k/hreflang.test.ts test/acceptance/global-reach-10k/language-links.test.ts` 에서 TC-global-reach-10k-001·002·003·004·021 이 모두 통과한다. 층: integration.
- [ ] V3: 본문 겹침과 이어 읽기 인수 시험이 green 이다. `corepack pnpm test test/acceptance/global-reach-10k/body-overlap.test.ts test/acceptance/global-reach-10k/related.test.ts` 에서 TC-global-reach-10k-005·006·008·009·010 이 모두 통과한다. 층: integration.
- [ ] V4: 앞 에픽 회귀. `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo integration_test/acceptance/type-intro-pages-32 test/acceptance/local-expressions` 가 모두 green 이다. TASK-0d 가 고친 사이트맵 기대값 시험이 있으면 그것도 이 안에서 통과한다. 층: integration·widget.
- [ ] V5: 운영 CLI. 단위 시험 `apps/web/scripts/ops/__tests__/seo-index-check.test.ts` 가 V1 게이트 안에서 통과한다. 시험은 CLI 의 실행 함수에 가짜 fetcher 를 넣어 두 가지를 단언한다. 하나는 문제 없는 사이트맵이면 종료 코드 0 과 문제 줄 0 이다. 다른 하나는 404 주소 하나와 되가리키지 않는 hreflang 하나를 넣으면 종료 코드 1 과 `status`·`hreflang_return` 줄이다. 파일 머리 주석에 TC-global-reach-10k-007 과 사용 줄(`--origin <운영 주소>`)을 적는다. 운영 주소 실행과 서명은 배포 뒤 사람 몫이다(TC-007 `phase: post_deploy`). 층: unit.
- [ ] V6: 운영 빌드와 S6 사전 검사. `corepack pnpm --filter @crossfate/web release:build` 가 성공한다. 그 뒤 두 검사가 각각 0건이다(웹 venture 통합 흐름 확인). 층: static.
  - `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app`
  - `~/.ai-config/rust-bin/aic-ui-lint apps/web`
- [ ] V7: 변경 범위. `git diff --name-only epic/global-reach-10k...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `apps/web/lib/share/`·`apps/web/lib/analytics/`·`apps/web/components/analytics/`·`apps/web/components/share/`·`test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0줄이다. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md
- 기본 갈래: TASK-0a 감사가 영어 판이 404·noindex·다른 canonical 인 종류를 찾으면 그 종류를 `PAGE_KIND_LOCALES` 에서 `['ko']` 로 둔다. 영어 판을 새로 열지 않는다(ADR-0076 2.1 셋째 불릿). 감사 문제 줄마다 ADR-0076 2.2 표의 고침에 짝지어 판정 요약에 적는다.
- 기본 갈래: 겹친 문단은 묶음마다 등록표 순서에서 첫 페이지의 문단을 두고 나머지를 그 페이지 체계·짝에 맞는 새 문장으로 다시 쓴다(ADR-0076 2.9 「고침」). 수가 많아도 이 task 에서 모두 다시 쓴다. 상류 확인 2 의 제안 (가)이고 답이 오기 전 기본이다(INDEX N절). 다시 쓴 문단 수를 언어별로 판정 요약에 적는다.
- 기본 갈래: 체계·비교 페이지의 결과 안내는 해설 글의 결과 안내와 같은 Key(`ux.seo_geo_aeo.01.start_lead`·`start_link`)와 그 언어의 기존 결과 안내 문구를 쓴다. 새 문구를 짓지 않는다(ADR-0076 2.3 「개인 결과 입구」). 기존 CTA 버튼은 그대로 둔다. 화면에 주 행동이 둘로 보이면 결과 안내 링크를 주 행동으로 두고 CTA 를 보조 단계로 낮춘다(ui-quality 1절 덧붙임, UX-global-reach-10k-02 1절 「화면에 하나뿐인 홍화 채운 버튼」). 판정 요약에 적는다.
- 기본 갈래: 이어 읽기 설명은 해설 글이면 글 데이터의 요약 칸, 체계 해설·비교면 그 페이지의 설명 메타 문장이다(ADR-0076 2.3 「그리기」, 확인 4).
- 기본 갈래: 폭 1100 이상의 오른쪽 단 배치와 v5 조각 겉모습은 CSS 그리드와 DESIGN.md 토큰으로만 바꾼다. DOM 순서와 Key 는 그대로다(ADR-0076 2.3 「자리」, UXDR-0072). 토큰 밖 색을 짓지 않는다(`ui_lint` `design_color_drift`).
- 기본 갈래: 언어 고르기 줄 컴포넌트가 이 task 동안 다른 에픽 머지로 Source 에 생기면 그 컴포넌트가 `languageLinksFor` 를 읽도록 바꾸는 일까지 이 task 범위에 넣는다(ADR-0076 2.10 끝 불릿, 확인 10). 판정 요약에 적는다.
- 남은 위험: 겹침 판정은 렌더 HTML 의 표지에 기댄다. 틀 문구 요소에 표지를 빠뜨리면 거짓 양성이 난다. 실패 줄의 `text` 를 보고 그 요소에 `data-cf-template` 를 단다(ADR-0076 3절 리스크 마지막 줄). 테스트 계획 1.3 목록 밖 요소에 달 때는 QA 의 계획 고침이 필요하므로 판정 요약에 적는다.
- 남은 위험: 미색인 9 주소의 원인은 「품질·시간」 이라 이 task 로 색인이 늘지 않을 수 있다(ADR-0076 3절 리스크). 판정 기록 몫이다.
