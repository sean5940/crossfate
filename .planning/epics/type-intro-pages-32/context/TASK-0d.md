# TASK-0d 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 승인본 원문을 옮긴 사본이다. 이 task 가 쓰는 원문은 네 파일에 나뉘어 있다.

| 원문 | 자리 |
|---|---|
| 테스트 계획 1절 공통 규칙·4절 실행 환경 | `context/TASK-0a.md` 6절 |
| ADR-0032 6절 시그니처·2.1 표·고정 문구·S4a 가 본 Source 값 | `context/TASK-0a.md` 1·2·4·5절 |
| TC-001·002·003·004·007·008·009 원문 | `context/TASK-1.md` 4절 |
| TC-005·006 원문 | `context/TASK-2.md` 3절 |
| 테스트 계획 5절(앞 에픽 시험 맞춤) | 이 파일 2절 |

S4a 주: TC 원문과 테스트 계획 1절의 「TASK-0b」 는 이 task(TASK-0d)로 읽는다. lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유라(Product `pipeline.yaml` `owns.qa.source`) 이 task 로 옮겼다. 「TASK-0a 가 ADR N절에 적은 기록」 은 `impl/TASK-0a.md` 다.

| 원본(Product) | git_blob |
|---|---|
| epics/type-intro-pages-32/test-plan.md | 149b143478b8a21cba54b2ba685ff7c82d27c520 |
| decisions/adr/0032-type-pages-systems-hub.md | 13e6939b3aa8d175990f0e6d4f59817ee75fb156 |

## 1. 이 task 가 보는 환경

테스트 계획 4절(원문은 `context/TASK-0a.md` 6절)이 정한 것: 두 테스트 루트, `// @vitest-environment` 머리 줄, jsdom `JSDOM`, 공유 설정 파일 없음, TC-006 의 자식 vitest 실행, `TZ`·`GA4_MEASUREMENT_ID`·`ENABLED_LOCALES` 를 job 환경에 넣지 않음. env 시험은 이 조건이 이 저장소에서 서는지만 본다. env 시험에는 TC 단언을 넣지 않는다(TC 단언은 TC 시험 파일 넷에 둔다).

## 2. 테스트 계획 5절 회귀 보존

원본: test-plan.md 5절 (git_blob `149b143478b8a21cba54b2ba685ff7c82d27c520`)

> - epic-20261102·epic-20261104 홈 시험: 기대값을 하나도 고치지 않는다(ADR-0032 2.7). TC-type-intro-pages-32-006 이 파일이 바뀌지 않았고 통과하는지 본다. 홈 허브 링크를 넣는 task 의 PR 은 그 파일 diff 가 0 이다.
> - seo-geo-aeo TC-seo-geo-aeo-012(AC-seo-geo-aeo-009): 대조 페이지 `F` 를 「`type` 항목 가운데 `faqItemsFor(page, 'en')` 가 `null` 인 첫 항목을 `en` 으로만 렌더」 로 옮긴다(PRD N절). 한국어 유형 페이지 32개는 `listFaqPages('ko', …)` 에 들어 같은 TC 의 FAQ 일치 단언을 받는다. FAQ 를 다는 task 가 같은 커밋에서 그 시험의 `F` 고르기만 고친다.
> - seo-geo-aeo 공개 주소 도우미(TC-seo-geo-aeo-001·003·005 가 쓰는 `expectedPublicUrls`·`expectedCount`·`pageCall`): 허브를 등록표에 넣는 task 가 같은 커밋에서 한국어에만 `pp('ko', '/type')` 하나를 더하고 `pageCall` 표에 `/type` → 허브 라우트를 더한다(AC-seo-geo-aeo-001 목록 문장에 허브가 더해진다, PRD N절). 영어 수와 다른 종류의 기대값은 그대로다. ADR-0035 가 같은 도우미에 한국어 `omikuji` 를 더했거나 더할 예정이면 두 값을 모두 남긴다(늦게 들어가는 쪽이 충돌을 푼다, ADR-0032 2.4). 한쪽 값을 지워 green 을 만들지 않는다.
> - ADR-0034 착지 기록의 경로 묶음(`pathGroupOf`) 시험: 허브 `/type` 은 첫 마디가 `type` 이라 유형 페이지와 같은 `type` 묶음이다(ADR-0032 2.4). 이 에픽은 그 표와 시험 기대값을 고치지 않는다. 그 시험에 「`type` 묶음 경로 목록을 등록표에서 센다」 는 단언이 있어 허브 하나로 빨개지면 기대값을 고치지 않고 그 task 를 멈춰 상류로 올린다.
> - seo-geo-aeo TC-seo-geo-aeo-015(유형·체계 해설·비교 본문 텍스트 골든): 한국어 유형 페이지 본문이 이 에픽의 의도대로 바뀐다. 한국어 유형 페이지를 바꾸는 task 가 같은 커밋에서 한국어 `type-<slug>` 골든 32개만 새로 뽑는다. 영어 유형·체계 해설·비교 골든 파일은 diff 가 0 이어야 한다(영어 유형 페이지는 바꾸지 않는다, PRD 1절). N절 확인 요청 3.
> - seo-geo-aeo TC-seo-geo-aeo-014(WebPage JSON-LD 의 `description` 이 설명 메타와 같다)·006·008(유형 페이지 대체 주소·대표 주소)·llms.txt 목록 TC: 기대값 그대로다. 허브는 llms.txt 에 넣지 않는다(ADR-0032 N절).
> - e2-e3-54-23 GA4 TC(`result_view`)·epic-20261102 GA4 TC(`checkout_view`·`purchase_button_click`·이벤트 매개변수 키 단언): 고치지 않는다. TC-type-intro-pages-32-009 가 같은 진입점을 쓴다. `ANALYTICS_EVENT_PARAMS` 의 키 전체 집합을 고정해 견주는 기존 단언이 있으면 이벤트를 더하는 task 가 같은 커밋에서 그 집합에 두 이벤트 이름만 더한다.

S4a 주(이 task 가 맡는 까닭과 범위):

- 위 원문은 시험 맞춤을 구현 task 의 같은 커밋에 두었다. 이 저장소에서 인수 시험 경로는 QA 소유라 엔지니어 PR 이 고치면 `scope_violation` 이다. 그래서 sdlc-plan 처리 절차 4 대로 QA task 를 구현 task 앞(진입 웨이브)에 두었다.
- 공개 주소 도우미(`expectedPublicUrls`·`expectedCount`·`pageCall`)와 llms.txt 목록 비교, TC-seo-geo-aeo-012 의 `F` 고르기, `ANALYTICS_EVENT_PARAMS` 키 집합 고정 인수 단언을 이 task 가 고친다.
- 본문 골든: TASK-0a 가 한국어 유형 페이지에 허브 링크 줄을 더해 32개가 바뀐다. 이 task 가 그 판으로 `-u` 로 다시 뽑는다. TASK-1 이 유형 페이지를 다시 바꾸면 다시 깨진다. 그때는 Product `owns.qa.snapshots` 에 그 glob 이 있으면 TASK-1 PR 이 뽑고(ADR-0054), 없으면 하네스 시험 수정 경로가 맡는다(INDEX N절 「렌더 스냅숏」).
- `pathGroupOf`(ADR-0034)는 이 base(main `521b13f5`)에 없다. 해당 없다.
- S4a 가 본 seo-geo-aeo 시험 파일: `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts`·`support/page-call.ts`·`env.test.ts`(ko 46·en 46 등 수 단언)·`sitemap.test.ts`·`robots-llms.test.ts`(198행 llms 절 링크 수를 `expectedCount(lang)` 에서 센다)·`locale-paths.test.ts`·`private-release.test.ts`·`english-smoke-targets.test.ts`·`json-ld-quality.test.ts`(263행 `faqItemsFor`), 골든 `test/acceptance/seo-geo-aeo/__golden__/body-text/{ko,en}/type-*.txt`.
