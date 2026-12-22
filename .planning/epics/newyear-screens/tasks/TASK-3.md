<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-screens
task-id: TASK-3
deps: [TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-newyear-screens-001, REQ-newyear-screens-004, REQ-newyear-screens-005, REQ-newyear-screens-007, UX-newyear-screens-03]
tested-by: [TC-newyear-screens-001, TC-newyear-screens-006, TC-newyear-screens-007, TC-newyear-screens-015, TC-newyear-screens-017, TC-newyear-screens-018, TC-newyear-screens-023, TC-newyear-screens-024, TC-newyear-screens-026]
authors: []
decided-by: [ADR-0077, UXDR-0070]
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 띠별 2027 공개 쪽 24개와 색인 등록, 첫 화면 입구 띠, 통합 흐름 확인

## 1. 목적

띠별 2027 공개 쪽(UX-03) 열둘을 두 언어로 서버 렌더한다. 이것을 ADR-0009 등록표 `newyear_ddi` 로 사이트맵·hreflang·대표 주소·llms.txt 에 올린다. 첫 화면에 신년 운세 입구 한 줄을 더한다. 이 에픽의 마지막 task 로서 세 화면을 잇는 흐름 TC 와 배포 전 검사(SEO·`ui_lint`·운영 빌드)를 닫는다.

- 연결되는 brief 능력: REQ-newyear-screens-001(첫 화면 입구), 004(공개 쪽 24개 색인), 005(영어 공개 쪽 설명), 007(공개 쪽 그림 자리).
- 끝나면: `/newyear/ddi/<slug>`·`/en/newyear/ddi/<slug>` 24개가 자바스크립트 없이 200 으로 열린다. 사이트맵에 24개가 있다. `/`·`/en` 에서 「2027 신년 운세 보기」 로 입력 화면에 간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - 공개 쪽 `apps/web/app/[locale]/newyear/ddi/[slug]/page.tsx`:
    - `generateStaticParams` 12개
    - `generateMetadata`(`alternatesMetadata`, `newyearDdiPageTitle`·`Description`)
    - 본문: 현판 `KitFigure`, 삼재 칩, 출생 해 목록과 안내 문장, 「내 신년 운세 보기」, 「다른 띠 보기」 열둘, 영어판 세 설명
    - 클라이언트 부품은 `TrackOnMount`(`ddi_page_view`·`newyear_content_view`)와 입구 클릭 `trackEventThen`(`ddi_page_cta_click`)뿐이다.
    - 모르는 slug·꺼진 언어는 `notFound()` 다(ADR-0077 2.1·2.7).
  - 등록표와 SEO(`apps/web/server/seo/` 아래):
    - `public-pages.ts`: 등록표 `newyear_ddi:<slug>` 열둘을 유형 32개 뒤·약관 앞, `DDI_SLUGS` 순으로 넣는다.
    - `page-seo.ts`: `newyearDdiPageTitle`·`newyearDdiPageDescription`·`newyearDdiPageHeading`, `publicPageTitle`·`publicPageHeading` 분기
    - `llms-txt.ts`·`json-ld.ts` 의 종류 분기: `webPageJsonLd` 만 쓰고 `FAQPage` 는 없다.
    - robots.txt 규칙은 바꾸지 않는다(2.7).
  - 첫 화면 입구:
    - 부품 `apps/web/components/newyear/NewyearEntryBand.tsx`(`data-newyear-entry=""`)
    - `apps/web/app/[locale]/page.tsx`: 서비스 이름 아래에 한 줄만 더한다. 기존 요소·문구·순서는 그대로다(2.8).
  - 문구: `apps/web/i18n/{ko,en}/newyear-ddi.json`·`home-newyear-entry.json`(UX-03 3절, UX-01 첫 화면 입구 줄)
  - 단위 시험: 등록표 24개 주소와 순서, 공개 쪽 제목 24개가 서로 다름(ADR-0077 7절)
- 명시적 제외:
  - 입력·결과·공유·OG·로띠(TASK-2)
  - 순수 모듈·영어 글·그림 반입·토큰(TASK-1)
  - 이 task 에서 앞 task 결함을 고쳐야 하면 고친 파일과 까닭을 PR 본문에 적는다. 앞 task 파일을 크게 다시 쓰지 않는다.
  - 2028 이후 화면, 다른 화면 입구(PRD 6절)
- 건드리면 회귀 나는 것: 첫 화면 기존 문구·순서와 그 시험, 등록표 기존 항목 순서·사이트맵·llms.txt·hreflang 시험(ADR-0009), 흔들어 뽑기 3D 장면(ADR-0057) 시험.

## 3. 의존성

- 선행 task: TASK-1, TASK-2. 통합 흐름 task 다.
  - TASK-1 에서 `DDI_SLUGS`·`ddiBirthYears`·`targetYearStage`·`newyearTexts`·`KitFigure`·레이아웃을 import 한다.
  - TC-001·007·018·023·024·026 은 TASK-2 의 입력·내 결과·공유 쪽 응답을 함께 본다.
- 외부 자원·결정: 없음. TC-017 은 운영 배포와 카카오 앱 키가 있어야 한다(S6 뒤).

## 4. 검증 기준

- [ ] V1: CIC-0002 인수 명령 `corepack pnpm test test/acceptance/newyear-screens integration_test/acceptance/newyear-screens` 가 green 이다. 이 에픽 자동 TC 스물다섯이 모두 green 이고, 이 task 몫 TC-newyear-screens-001·006·007·015·018·023·024·026 도 포함된다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다.
- [ ] V3: `corepack pnpm --filter @crossfate/web cf:build` 가 성공한다. 뒤이은 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 의 결과가 0건이다(`page_title_duplicate`·`page_description_duplicate`·`legal_link_missing` 포함).
- [ ] V4: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 의 위반이 0건이다.
- [ ] V5: 빌드한 첫 화면 HTML(`/`)에 release.json 스모크 글 「2027 신년 운세 보기」 가 있다. `/newyear/ddi/rabbit` 에는 「토끼」 가, `/en/newyear/ddi/rabbit` 에는 「Rabbit」 이 있다. 확인 방법(TC-001·006 결과나 빌드 산출물 grep)을 PR 본문에 적는다.
- [ ] V6: TC-newyear-screens-017(device_manual, post_deploy)의 절차와 관측 결과 칸을 PR 본문에 그대로 옮겨 배포 뒤 서명할 자리를 남긴다. 이 PR 에서 판정하지 않는다.

층: unit·widget·integration·device_manual(배포 뒤).

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/stacks/nextjs/pitfalls.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 빌드 확인은 `cf:build` 로 한다. `release:build` 는 측정 ID(`GA4_MEASUREMENT_ID`)가 없으면 멈추기 때문이다(앞 에픽 선례). release.json `build.command` 는 S6 가 돌린다.
- 기본 갈래: en 공개 쪽 제목 꼴은 UX-03 에 없다. 그래서 ADR-0077 2.7 의 「2027 <Rat (Jwi)> New Year Fortune and Samjae | Crossfate」 를 쓴다.
- 기본 갈래: 출생 해 목록은 1950~2027 이다(PRD N절). 목록 아래에 「1~2월 초 출생은 입춘·설에 따라 앞 해 띠일 수 있어요」 를 붙인다(ADR-0077 2.7).
- 기본 갈래: `aic-seo-static` 이 신년 공개 쪽 밖(앞 에픽 쪽)에서 걸리는 건을 낸다. 그러면 그 건과 처음 생긴 커밋을 PR 본문에 적는다. 이 PR 이 만든 건은 0 이어야 한다.
- 앞 에픽 첫 화면 렌더 스냅숏이 입구 한 줄로 깨지면 이 PR 에서 다시 뽑는다(`owns.qa.snapshots`).
