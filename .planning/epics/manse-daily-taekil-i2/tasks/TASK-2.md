<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: manse-daily-taekil-i2
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-manse-daily-taekil-i2-001, REQ-manse-daily-taekil-i2-007, REQ-manse-daily-taekil-i2-008, REQ-manse-daily-taekil-i2-009]
tested-by: [TC-manse-daily-taekil-i2-001, TC-manse-daily-taekil-i2-006, TC-manse-daily-taekil-i2-007, TC-manse-daily-taekil-i2-008, TC-manse-daily-taekil-i2-009, TC-manse-daily-taekil-i2-014, TC-manse-daily-taekil-i2-015]
authors: []
decided-by: [ADR-0081, UXDR-0074]
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 첫 화면·개인 결과의 입구, 검색 노출, 세 화면을 잇는 통합 흐름

## 1. 목적

세 화면을 입구와 검색에 열고 여러 화면을 지나는 흐름을 닫는다.

- 연결되는 brief 능력: REQ-manse-daily-taekil-i2-001·007·008·009, AC-manse-daily-taekil-i2-001·006·007·008.
- 끝나면: 방문자가 한국어 첫 화면이나 개인 결과, 검색에서 세 화면으로 들어와 셋을 이어 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/date-tools/entries.ts`: `DATE_TOOL_ENTRIES` 의 이름과 설명.
  - `apps/web/components/date-tools/{DateToolEntryList,DateToolEntryTracker}.tsx`: 입구 목록과 이벤트 둘.
  - 첫 화면: `apps/web/lib/home/feature-entries.ts` 의 빈 세 줄에 주소와 Key, `components/home/{HomeFeatureList.tsx,jogakbo-copy.ts}` 에 문구와 `data-date-tool-entry`.
  - 개인 결과: `apps/web/app/[locale]/result/[id]/page.tsx` 의 `pageEnd`. 공유 줄(`nextActions`) 아래, `DeleteReading` 위에 「이어서 보기」 를 둔다.
  - 검색: `apps/web/server/seo/public-pages.ts` 의 항목 셋, `llms-txt.ts`·`sitemap-entries.ts`·`page-seo.ts` 의 분기, 세 `page.tsx` 의 `generateMetadata` 와 `webPageJsonLd`.
  - 개수나 목록이 바뀌는 엔지니어 단위 시험: `lib/home/__tests__/feature-entries.test.ts`, `components/home/__tests__/`, `server/seo/__tests__/`, `test-support/__tests__/adr-0076-exports.test.ts`·`adr-0078-exports.test.ts`.
- 명시적 제외: 화면 안의 계산과 상태(TASK-1), 신년 입구의 이벤트, 영어판 입구, `robots.txt`, 새 OG 그림. `test/acceptance/` 와 `integration_test/acceptance/` 는 QA 소유라 고치지 않는다.
- 건드리면 회귀 나는 것: 첫 화면의 신년 입구와 `home_card_click`, 기존 공개 주소와 그 순서, 다른 쪽의 hreflang, 개인 결과의 공유 줄.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(입구가 여는 화면과 이어 쓰기).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/manse-daily-taekil-i2/entries.test.ts` 에서 TC-001·009·014 가 green 이다(두 화면의 입구, EVT-05·06). 층: integration.
- [ ] V2: `corepack pnpm test test/acceptance/manse-daily-taekil-i2/flow.test.ts` 에서 TC-006·007 이 green 이다(이어 쓰기, 새지 않음, 만세력·일진의 EVT-01·02). 층: integration.
- [ ] V3: `corepack pnpm test test/acceptance/manse-daily-taekil-i2/search.test.ts` 에서 TC-008·015 가 green 이다(제목·안내·canonical·사이트맵, 영어 신호). 층: integration.
- [ ] V4: 통합 확인. `corepack pnpm test test/acceptance/manse-daily-taekil-i2` 에서 TC-001~015 열다섯이 모두 green 이다. 층: integration.
- [ ] V5: 단위 시험이 셋을 본다. 층: unit.
  - 한국어 첫 화면의 열린 입구가 신년·만세력·오늘의 일진·택일 순이고 영어에는 세 기능이 없다.
  - `listPublicPages` 에 `date_tool:manse`·`date_tool:iljin`·`date_tool:taekil` 이 한국어 주소로 하나씩 있고 기존 항목이 그대로 남는다.
  - 새 탭으로 여는 누름(Ctrl·Meta·가운데 버튼)에서 기본 동작을 막지 않는다.
- [ ] V6: 앞 에픽 인수 시험의 새 실패가 0건이다. 에픽 루트에서 먼저 잰 실패 이름과 견준다. 명령은 `corepack pnpm test test/acceptance/crossfate-s3-design-md test/acceptance/global-reach-10k test/acceptance/manse-daily-taekil integration_test/acceptance/seo-geo-aeo integration_test/acceptance/newyear-screens` 다. TASK-0d 가 고친 단언(첫 화면 입구 목록, 주소 개수)은 모두 green 이다. 층: integration.
- [ ] V7: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 층: static·unit.
- [ ] V8: `corepack pnpm --filter @crossfate/web cf:build` 가 성공한다. 그 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 의 새 위반이 0건이다. `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 는 세 주소에서 0건이다(plan-infra-08). 에픽 루트에서 먼저 잰 수를 함께 적는다. 층: static.
- [ ] V9: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 의 새 위반이 에픽 루트 대비 0건이다. 층: static.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/pitfalls.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md, ~/.ai-config/references/infra/firebase-gcp.md

- 첫 화면 입구 Key 는 ADR-0081 6절의 `ux.crossfate_s3_design_md.01.feature_*` 셋이다. 개인 결과 입구 Key 는 UXDR-0074 의 `next_manseryeok`·`next_iljin`·`next_taekil` 에 그 화면이 지금 쓰는 Key 앞부분을 붙인다.
- 첫 화면은 기존 목록에 세 줄을 채운다. `DateToolEntryList` 를 첫 화면에 따로 놓지 않는다. 등록표가 시작 커밋에 있어 기능마다 입구가 하나여야 한다(ADR-0081 2.6).
- 입구를 누르면 `trackEventThen` 으로 `date_tool_entry_click` 만 보낸다. `home_card_click` 은 보내지 않는다. 신년 입구는 지금처럼 아무 이벤트도 보내지 않는다(ADR-0081 2.7).
- 기본 갈래: `TrackOnFirstView` 는 서버 컴포넌트가 만든 요소를 보지 못할 수 있다. 그러면 `DateToolEntryTracker` 가 `[data-date-tool-entry]` 를 직접 관찰한다(ADR-0081 6절).
- `release:build` 는 측정 ID 가 없으면 멈춘다. 그래서 V8 은 `cf:build` 로 본다. 운영 값이 든 빌드는 S6 이 돌린다.
- 남은 위험: `aic-seo-static` 은 지어진 정적 HTML 을 본다. 세 쪽은 요청 때 그려지므로 이 검사에 잡히지 않을 수 있다. 실제 HTML 은 V3 의 TC-008 이 본다.
