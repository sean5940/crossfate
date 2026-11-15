<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: type-intro-pages-32
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-type-intro-pages-32-005, REQ-type-intro-pages-32-006, UX-type-intro-pages-32-02, UX-type-intro-pages-32-03]
tested-by: [TC-type-intro-pages-32-005, TC-type-intro-pages-32-006]
decided-by: [ADR-0032, UXDR-0025]
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 한국어 유형 목록 허브 `/type` 을 공개 페이지 등록표 항목 `type_index` 로 더해 32 유형으로 잇고, 한국어 홈의 해설 글 모음 링크 바로 다음에 허브 링크를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-type-intro-pages-32-005(허브, 사이트맵·대표 주소·robots), 006(홈 허브 링크). 화면 UX-type-intro-pages-32-02·03.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 홈이나 유형 페이지 바닥의 「32가지 유형 모두 보기」 로 허브를 열고 32 유형 가운데 하나를 골라 그 유형 페이지로 간다. 검색 엔진은 사이트맵에서 허브 주소를 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 허브 라우트 `apps/web/app/[locale]/type/page.tsx`(TASK-0a 스텁을 채운다): 한국어만 `TypeIndexList` + `webPageJsonLd` 블록, `generateMetadata` 의 `title`·`description`·`alternates`. 그 밖 언어는 `notFound()`.
  - `apps/web/components/type-pages/TypeIndexList.tsx`(ADR-0032 2.4 화면).
  - `apps/web/server/seo/public-pages.ts`: `listPublicPages()` 가 유형 32개 바로 앞에 `type_index` 항목(한국어 경로 `/type`)을 낸다. 한국어가 꺼지면 내지 않는다.
  - `apps/web/server/seo/llms-txt.ts` 는 고치지 않아 허브가 llms.txt 에 들지 않는 것을 확인만 한다.
  - 한국어 홈 `apps/web/app/[locale]/page.tsx`: `GuideIndexLink` 줄(지금 101행) 바로 다음 형제로 `<TypeIndexLink uxKey='ux.type_intro_pages_32.03.hub_link' />` 를 한국어에만 둔다. 클래스는 `GuideIndexLink` 와 같은 꼴이다(TASK-0a 의 `TypeIndexLink` 가 `className` 을 받는다).
- 명시적 제외 (non-goals): 유형 페이지 파일과 그 컴포넌트(TASK-1), `TypeIndexLink`·`type-page-content.ts`·`TYPE_PAGE_UI_COPY_KO`(TASK-0a 가 채웠다), 영어 허브, llms.txt 에 허브 넣기, epic-20261102·epic-20261104 홈 시험 파일(diff 0), seo-geo-aeo 시험 기대값(TASK-0d 가 맞췄다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 등록표의 지금 항목과 순서, 영어 사이트맵·robots, 홈의 다른 요소 순서·Key(`ux.epic_20261102.01.*`), 홈 FAQ·JSON-LD.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: TASK-0a 의 홈 시험 확인 기록(`impl/TASK-0a.md`, ADR-0032 2.7 (ㄱ)(ㄴ)). 그 기록이 「대조 밖 자리가 없다」 면 이 task 는 시작하지 않는다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"` 에서 TC-type-intro-pages-32-005·006 이 통과하고 건너뜀이 0 이다(integration).
- [ ] V2: `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 에서 사이트맵·공개 주소 수·llms.txt·robots 시험의 실패가 0 이다. 한국어 유형 본문 골든 실패는 TASK-1 몫이라 센다(TASK-1 이 먼저 머지됐으면 그 실패도 0 이다).
- [ ] V3: TC-type-intro-pages-32-006 (3)이 쓰는 `HOME_TEST_FILES` 의 `git diff --stat epic/type-intro-pages-32 -- <그 파일들>` 출력이 비어 있다(홈 시험 기대값을 고치지 않았다).
- [ ] V4: CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 위반이 0 이다.
- [ ] V5: 허브 `/type` 과 한국어 홈을 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 허브 줄이 32개임을 PR 본문에 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- ADR-0035 의 한국어 `omikuji` 항목이 이 사이에 main 에 들어오면 등록표 순서는 `type_index` → 유형 32개 → `omikuji` 이고 `PublicPageKind` 는 두 값을 다 남긴다(ADR-0032 2.4). 늦게 들어가는 쪽이 충돌을 푼다.
- seo-geo-aeo 본문 골든에 홈 파일이 없다(한국어 본문 골든은 유형·체계 해설·비교뿐). 그래서 홈 링크로 다시 뽑을 골든이 없다. 이 task 는 인수 시험 경로(QA 소유)를 고치지 않는다.
- 허브가 등록표에 들면 TASK-0d 가 맞춘 seo-geo-aeo 허브 수 단언이 green 으로 돌아온다.
- 남은 위험: 홈 링크를 둔 뒤 앞 에픽 홈 시험이 빨개지면 기대값을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(CR 로 AC-type-intro-pages-32-006 에 올린다, ADR-0032 2.7).
