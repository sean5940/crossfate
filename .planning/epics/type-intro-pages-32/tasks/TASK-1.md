<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: type-intro-pages-32
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-type-intro-pages-32-001, REQ-type-intro-pages-32-002, REQ-type-intro-pages-32-003, REQ-type-intro-pages-32-004, REQ-type-intro-pages-32-007, REQ-type-intro-pages-32-008, UX-type-intro-pages-32-01]
tested-by: [TC-type-intro-pages-32-001, TC-type-intro-pages-32-002, TC-type-intro-pages-32-003, TC-type-intro-pages-32-004, TC-type-intro-pages-32-007, TC-type-intro-pages-32-008, TC-type-intro-pages-32-009]
decided-by: [ADR-0032, UXDR-0025]
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-type-intro-pages-32-TASK-1-fbea56595d92
---

# TASK-1: 유형 계산을 날짜 범위에 돌려 네 체계 값과 생년월일 예시를 뽑은 생성 파일과 32 유형 문구를 만들고, 한국어 유형 페이지를 네 체계 절·예시·FAQ·버튼 셋·메타·이벤트로 다시 그린다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-type-intro-pages-32-001(네 체계 절), 002(예시), 003(FAQ·FAQPage), 004(제목·설명 메타), 007(`type_page_view`), 008(버튼 셋과 `type_cta_click`). 화면 UX-type-intro-pages-32-01.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 유형 페이지 32개에서 그 유형으로 이끄는 사주 일간·별자리·생명수·요일과 풀이, 그 유형이 나오는 생년월일 예시, 펼친 FAQ 셋을 읽고, 세 자리의 「내 유형 확인하기」 로 생년월일 입력에 간다. 검색 결과에는 체계 낱말을 담은 제목·설명이 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/type-pages/system-values.ts`(`systemValuesOf`), `type-profiles.ts`(스텁 함수 전부), `type-page-content.ts`(TASK-0a 가 남긴 스텁 함수: `typeSystemRows`·`typeSystemValueLine`·`typeFaqItems`·`typePageTitle`·`typePageDescription`·`validateTypePageCopy`·`typePageCopyViolations`).
  - `apps/web/scripts/content/build-type-profiles.ts`(ADR-0032 2.1 규칙, `--check`)와 그것이 쓴 `apps/web/content/type-pages/type-system-profiles.generated.json`.
  - `apps/web/content/type-pages/type-pages.ko.ts` 의 `TYPE_PAGE_COPY_KO`(32 유형 × 풀이 넷·FAQ 둘). 문장 규칙은 `context/TASK-1.md` 3절(화면 명세 3절 「문장 규칙」).
  - 컴포넌트: `apps/web/components/type-pages/TypeSystemsSection.tsx`·`TypeCtaLink.tsx`·`TypeSystemsCta.tsx`·`TypeExamplesSection.tsx`·`TypeFaqSection.tsx`.
  - `apps/web/app/[locale]/type/[slug]/page.tsx`: 한국어판만 ADR-0032 2.3 순서로 다시 놓는다. 지금 다섯 절 뒤 안내 카드의 「내 유형 확인하기」 버튼(`localePath(locale, "/birth")`)은 그림·소개 바로 아래가 아니므로 ADR-0032 2.3 규칙대로 지우고 `cta_bottom` 자리의 `TypeCtaLink` 가 맡는다. TASK-0a 가 둔 `TypeIndexLink`(`01.hub_link`) 줄은 다른 유형 링크 바로 뒤 그대로 둔다. 영어판 HTML·메타는 그대로다.
  - `apps/web/server/seo/faq-items.ts`(`faqItemsFor(page, 'ko')` 의 `type` 갈래), `apps/web/lib/copy/haeyo.ts`(출처에 `TYPE_PAGE_COPY_KO`·`TYPE_PAGE_UI_COPY_KO`).
  - 비인수 단위 시험 `apps/web/server/type-pages/__tests__/type-pages.test.ts`: ADR-0032 6절의 네 이름(`type profile examples resolve`, `type page copy is valid`, `type page copy <typeKey>`·`type page copy ui`·`type page copy target count`, `type example line round trip`).
- 명시적 제외 (non-goals): 허브 라우트·`TypeIndexList`·`TypeIndexLink`·등록표·홈(TASK-2), `events.ts`·`ux-key.ts`·`TYPE_PAGE_UI_COPY_KO`(TASK-0a 가 채웠다), 영어 유형 페이지, 결과·결제 화면과 그 이벤트, 인수 시험 파일과 seo-geo-aeo 본문 골든(QA 소유, N절 「렌더 스냅숏」).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 유형 slug·경로·`permanentRedirect`, 영어 유형 페이지와 영어 골든, 기존 다섯 절 문장, 재미용 고지 문장, `webPageJsonLd` 의 `description` 이 설명 메타와 같은 것(TC-seo-geo-aeo-014), 대표 주소·대체 주소, `result_view`·`checkout_view`·`purchase_button_click`(TC-009).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: TASK-0a 의 확인 기록(`impl/TASK-0a.md`): 엔진 함수 이름, 네 체계 값이 유형 판정에 드는지, 생명수 값 집합, `computeAxes` 시간. 들지 않는 체계가 있으면 이 task 는 시작하지 않는다(ADR-0032 2.1).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[1234789]"` 에서 TC-type-intro-pages-32-001·002·003·004·007·008·009 가 모두 통과하고 건너뜀이 0 이다(integration: 001~004, widget: 007~009).
- [ ] V2: `corepack pnpm test apps/web/server/type-pages` 에서 ADR-0032 6절의 단위 시험 이름 넷(`type profile examples resolve`, `type page copy is valid`, `type page copy <typeKey>` 32개와 `type page copy ui`·`type page copy target count`, `type example line round trip`)이 모두 통과한다.
- [ ] V3: `node apps/web/scripts/content/build-type-profiles.ts --check` 가 종료 0 이고 표준 오류에 `weak_system` 줄이 없다. `weak_system` 줄이 나오면 문장을 쓰지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0032 2.1 「끌림이 약한 체계」). node 가 워크스페이스 TS import 를 풀지 못하면 같은 `--check` 동작을 하는 꼴을 `impl/TASK-1.md` 에 적고 그 명령의 종료 0 을 대신 확인한다.
- [ ] V4: `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 에서 FAQ 일치(TC-seo-geo-aeo-012)·WebPage 설명(TC-seo-geo-aeo-014)·영어 유형 본문 골든 시험의 실패가 0 이다. 한국어 유형 본문 골든(TC-seo-geo-aeo-015 의 `ko/type-*`) 실패는 이 task 가 의도한 본문 변경이라 PR 본문에 개수만 적는다(N절 「렌더 스냅숏」). 허브 주소 수 단언의 실패는 TASK-2 몫이라 센다(TASK-2 가 먼저 머지됐으면 그 실패도 0 이다). `git diff --stat epic/type-intro-pages-32 -- test integration_test` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 위반이 0 이다. 한국어 유형 페이지 하나를 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0 을 PR 본문에 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 문장 32쪽: 유형마다 생성 파일의 `leading` 값을 보고 다르게 쓴다. 값 이름만 바꿔 끼운 같은 틀 문장은 `validateTypePageCopy` 의 본문 상이 검사와 TC-001 의 496쌍 비교에 걸린다. 해요체·단정 낱말 검사(`conventionsCopyCheck`, `findFormalEndings`)를 통과해야 한다.
- 생성 파일 크기: 체계마다 값 비율 표를 담아 수십 KB 다. 빌드가 이 JSON 을 import 한다.
- ADR-0033(`computePillars`)·ADR-0034(`pathGroupOf`)·ADR-0035(`omikuji`)는 이 epic root base(main `521b13f5`)에 없다. 이 task 가 도는 사이 main 에 들어와 epic root 를 rebase 하면 생성 파일과 바뀐 유형 풀이를 다시 만든다(ADR-0032 2.1 「ADR-0033 과의 순서」).
- 렌더 스냅숏: 이 task 가 한국어 유형 페이지를 다시 그리면 seo-geo-aeo 한국어 유형 본문 골든 32개가 바뀐다. 그 골든은 QA 소유 경로라 이 task 범위에 두지 않았다(S4a 반복 1 findings `task_path_foreign`). Product `pipeline.yaml` `owns.qa.snapshots` 에 그 골든 glob 이 더해져 있으면 이 PR 에서 `-u` 로 한국어 `type-*` 32개만 다시 뽑는다(ADR-0054). 더해져 있지 않으면 골든을 고치지 않고 PR 본문에 실패 개수를 적는다. 그 뒤 처리는 하네스 시험 수정 경로가 맡는다(INDEX N절).
- 남은 위험: 네 체계 값의 표기(특히 `사수자리`·`궁수자리`)가 TC 상수와 다르면 TASK-0a 기록대로 시험 상수가 맞춰져 있어야 한다. 어긋나 있으면 시험을 고치지 않고 `needs_test_fix` 로 멈춘다.

### blocked 사유 (2026-11-15)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 멈춘 이유: 생성 파일(7,889줄) 커밋을 커밋 규모 가드가 막았고 생성물 예외 `SKIP_SIZE_GUARD=1 git commit` 과 `node apps/web/scripts/content/build-type-profiles.ts` 가 무인 권한에서 거부됨 · 세션 97eca6b4-c63f-44b0-8af2-4551b2546fe3 · 기록: ultra_run_one (2026-11-15)
