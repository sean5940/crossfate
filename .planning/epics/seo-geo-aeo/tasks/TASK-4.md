<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-4
deps: [TASK-0m, TASK-1, TASK-2, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-seo-geo-aeo-010, REQ-seo-geo-aeo-017, REQ-seo-geo-aeo-018, REQ-seo-geo-aeo-019, REQ-seo-geo-aeo-020, REQ-seo-geo-aeo-021, REQ-seo-geo-aeo-022, REQ-seo-geo-aeo-023, REQ-seo-geo-aeo-030, REQ-seo-geo-aeo-033, NFR-seo-geo-aeo-04, UX-seo-geo-aeo-01, UX-seo-geo-aeo-02, UX-seo-geo-aeo-03]
tested-by: [TC-seo-geo-aeo-007, TC-seo-geo-aeo-017, TC-seo-geo-aeo-024, TC-seo-geo-aeo-025, TC-seo-geo-aeo-026, TC-seo-geo-aeo-029, TC-seo-geo-aeo-044]
decided-by: [ADR-0010, UXDR-0010, UXDR-0011]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 해설 글 출처·검사·언어판 이동 판정·영구 이동 규칙·문구 테스트와 글·목록 페이지·홈 링크를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0010 2절 전부(글 데이터 꼴, 글 출처 순서·검사·대체, 경로, 언어판 이동 판정, 이동 규칙 자리, 화면, 체계 비교 컴포넌트, 고정 문구, 메타, 문구 테스트, 표지가 꺼질 때), UXDR-0010·0011, brief.md 5.1~5.3. REQ-seo-geo-aeo-010·017~023·030·033, NFR-seo-geo-aeo-04, UX-seo-geo-aeo-01·02·03.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 글 데이터 배열에 글을 더하면(TASK-5) 한국어 `/guides/<slug>`·영어 `/en/guides/<slug>` 에서 질문 제목·짧은 답·본문(체계 비교 펼침)·결과 만들기 링크 순서로 보이고, 목록과 ko·en 홈 링크가 그 글로 이으며, 글이 없는 켜진 언어 주소는 308 로 있는 언어판으로 간다. 문구 위반이 있는 글은 CIC-0001 에서 병합이 막힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/guides/` 의 `guide-types.ts`·`guide-source.ts`·`guide-validate.ts`·`guide-routing.ts`(`birthInputPath` 는 TASK-0a 대응표의 기존 생년월일 입력 라우트)·`guide-redirects.ts`·`guide-ui-copy.ts`(고정 문구는 `context/TASK-0a.md` 2.3 글자 그대로)·`guide-copy.ts`(`conventionsCopyCheck` 는 `docs/conventions.md` 7번 섹션 기존 검사 함수의 어댑터) 몸체.
  - 비인수 단위 테스트 `apps/web/server/guides/__tests__/guide-copy.test.ts`(`guide copy <lang>/<slug>`·`guide copy target count`·`guide copy ui <lang>`)와 `guide-validate.test.ts`(`guide articles are valid`). 경로에 `acceptance` 가 없어 CIC-0001 에서 돈다.
  - `apps/web/next.config.ts` `redirects()` 끝에 `...guideRedirectsForConfig()` 를 잇는다. `next.config.ts` 가 앱 TS 모듈을 import 하지 못하면 ADR-0010 3절 리스크 행의 빌드 전 JSON 갈래를 쓰고 같은지 보는 단위 테스트를 둔다.
  - 컴포넌트 `apps/web/components/guides/`(`ux-key.ts`·`GuideArticleView`·`GuideCompareBlock`·`GuideIndexList`·`GuideIndexLink`), 라우트 `app/[locale]/guides/page.tsx`·`[slug]/page.tsx`(`dynamicParams = false`, `generateStaticParams`, `generateMetadata` 의 title·description·alternates, 글 페이지의 `articleJsonLd` 블록), 홈 `app/[locale]/page.tsx` 에 ko·en 일 때 `GuideIndexLink`(주 동작 구획 바로 아래). 표지가 꺼지면 두 페이지 `notFound()`, 이동 규칙 빈 배열, 홈 링크 없음.
  - Key 는 `data-ux-key` 하나만 단다. `GuideCompareBlock` 은 `details`·`summary` 를 쓰지 않는다.
- 명시적 제외 (non-goals): 실제 해설 글 20편과 검색어 조사 기록(TASK-5·운영자), 개인 결과 쪽 체계 비교 컴포넌트와 결과 페이지 파일(한 줄도 고치지 않는다), 메시지 사전(`i18n/<locale>/*.json`)에 문구 넣기(ADR-0010 4절 F), 미들웨어 추가, 사이트맵·llms.txt(TASK-7).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 페이지의 체계 비교 접힘과 기존 결과 시험, `next.config.ts` 의 기존 www·workers.dev 이동 규칙과 rewrite, 표지가 꺼진 기본 환경의 홈 렌더 시험.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`enabledLocales`·`publicPath`·`splitPublicPath`, `next.config.ts` 가 읽는 `i18n/config.ts`), TASK-2(`alternatesMetadata`·`findPublicPage`·등록표의 글 항목, 홈 파일), TASK-3(`articleJsonLd`·`JsonLdScript`, 홈 파일)
- 외부 자원·결정: `docs/conventions.md` 7번 섹션에 영어 AI 투 규칙이 없으면 TC-seo-geo-aeo-026 의 영어 글 지목이 설 수 없다(ADR-0010 N절 상류 확인 요청, INDEX N절 4). 그때 이 task 는 blocked 로 두고 답을 기다린다.

## 4. 검증 기준

- [ ] V1 [widget]: TC-seo-geo-aeo-017·024·029 가 CIC-0002 명령에서 통과한다.
- [ ] V2 [integration]: TC-seo-geo-aeo-007·025·026·044 가 CIC-0002 명령에서 통과한다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에 `guide copy target count`·`guide copy ui ko`·`guide copy ui en`·`guide articles are valid` 가 통과로 있고 종료 코드 0 이다. 시험용 금지어 글 하나를 `articles.ko.ts` 에 잠시 더해 같은 명령을 돌리면 `guide copy ko/<그 slug>` 가 실패하고 종료 코드가 0 이 아니다(PR 본문에 출력, 커밋에는 넣지 않는다).
- [ ] V4 [static]: `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 결과 페이지 파일(`app/[locale]/result/**`·`match/**`·`invite/**`)과 그 페이지가 쓰는 체계 비교 컴포넌트(TASK-0a 대응표)가 없고 `apps/web/i18n/*/*.json` 이 없다. `rg -n "<details|<summary" apps/web/components/guides` 결과가 0건이다.
- [ ] V5 [static]: CIC-0001 다섯 명령이 종료 코드 0 이고 골든 TC-seo-geo-aeo-010·015 가 이 PR 에서도 통과한다.

## N. Notes

- TC-seo-geo-aeo-031·040·043 은 이 task 의 판정을 쓰지만 사이트맵·llms.txt 까지 보므로 TASK-7 이 맡는다. TC-seo-geo-aeo-013·020·023·027·028·030 은 실제 글 20편을 보므로 TASK-5 가 맡는다.
- 한국어 rewrite 는 `next.config.ts` 의 `afterFiles` 라 Next 가 `redirects` 를 먼저 본다. 이동 규칙의 `source` 는 공개 경로(한국어는 접두어 없음)다(ADR-0010 2절). `worker.ts` 갈래는 쓰지 않는다(`context/TASK-0a.md` 3절).
