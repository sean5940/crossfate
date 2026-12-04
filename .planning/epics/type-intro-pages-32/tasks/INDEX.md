<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: active
epic-key: type-intro-pages-32
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
related:
  - .planning/epics/type-intro-pages-32/context/TASK-0a.md
  - .planning/epics/type-intro-pages-32/context/TASK-0d.md
  - .planning/epics/type-intro-pages-32/context/TASK-1.md
  - .planning/epics/type-intro-pages-32/context/TASK-2.md
supersedes: null
superseded-by: null
---

# type-intro-pages-32 — Task Index

## 1. 개요

교차운세 한국어 유형 페이지 32개를 검색어가 걸리는 페이지로 보강한다(lite 경로, ADR-0028). 유형 계산을 1950~2009년 날짜 × 성별 셋에 돌려 유형마다 네 체계 값(사주 일간·서양 별자리·생명수·태어난 요일)의 끌림과 생년월일 예시를 뽑은 생성 파일 하나를 커밋하고, 유형별 풀이·FAQ 문구 파일과 함께 페이지를 맨 위 버튼 → 네 체계 절 → 안내와 테두리 버튼 → 예시 → 기존 다섯 절 → 펼친 FAQ → 맨 아래 버튼 → 다른 유형 링크·허브 링크 순서로 다시 그린다. 제목·설명 메타에 체계 낱말을 담고 FAQPage 를 화면과 같은 값으로 낸다. 한국어 유형 목록 허브 `/type` 을 공개 페이지 등록표 항목으로 더하고 한국어 홈의 해설 글 모음 링크 옆에 허브 링크를 둔다. `type_page_view`·`type_cta_click` 을 ADR-0024 `trackEvent` 한 길에 더한다(ADR-0032, UXDR-0025). 배포는 운영자가 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0032 6절 원문, 2.1 표, 고정 문구, TASK-0a 확인 항목과 S4a 가 본 Source 값, 테스트 계획 1·4절), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 5절), [context/TASK-1.md](../context/TASK-1.md)(ADR-0032 2.1~2.3, TC 일곱), [context/TASK-2.md](../context/TASK-2.md)(ADR-0032 2.4·2.5·2.7, TC 둘)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync type-intro-pages-32     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify type-intro-pages-32   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0032 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 상수·경로 함수·허브 링크는 실제로 채우며, ADR-0032 N절 확인 항목을 Source 에서 확인해 적는다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 아홉을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 허브·유형 FAQ 로 바뀔 seo-geo-aeo 인수 시험의 기대값과 한국어 유형 본문 골든을 맞춘다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·시험 환경과 앞 에픽 시험 맞춤)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 유형 계산을 날짜 범위에 돌려 네 체계 값과 생년월일 예시를 뽑은 생성 파일과 32 유형 문구를 만들고, 한국어 유형 페이지를 네 체계 절·예시·FAQ·버튼 셋·메타·이벤트로 다시 그린다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 한국어 유형 목록 허브 `/type` 을 공개 페이지 등록표 항목 `type_index` 로 더해 32 유형으로 잇고, 한국어 홈의 해설 글 모음 링크 바로 다음에 허브 링크를 둔다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | TASK-2 을 막은 시험 고치기(시험 수정) | todo | _N/A_ | 3 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·공용 상수·경로 함수·유형 페이지 허브 링크·확인 기록)
  ↓
TASK-0d (TC 001~009 인수 테스트, env 시험, seo-geo-aeo 기대값·한국어 유형 본문 골든 맞춤)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (생성 파일·문구·유형 페이지·FAQ·메타·이벤트)  ‖  TASK-2 (허브·등록표·홈 링크)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. 구현 task 사이에 deps 가 없다(lite: 구현 task 1~2개, 게이트 밖 task 넷).
- 두 구현 task 가 함께 쓰는 값(Key 상수, 체계 값 이름 목록, 고정 문구, 유형 slug·경로·제목·한 줄 소개 함수, `TypeIndexLink` 와 유형 페이지의 그 자리, 이벤트 두 줄)은 TASK-0a 가 실제로 둔다(`plan-qa-07`). 그래서 TASK-2 는 유형 페이지 파일을, TASK-1 은 허브·등록표·홈을 고치지 않는다.
- 같은 파일을 두 구현 task 가 고치지 않게 나눴다. `components/type-pages/` 는 파일 단위로 나뉜다(TASK-1: Systems·Cta·SystemsCta·Examples·Faq, TASK-2: IndexList). `type-page-content.ts` 는 TASK-1 만 스텁 함수를 채운다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 아홉을 모두 쓴다(N절 「lite 에서 바꾼 것」). 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 001·002·003·004 | integration | `integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts`(0d) | 유형 slug 짝, 체계 값 이름 목록, Key 상수 |
| TASK-1 | 007·008 | widget | `test/acceptance/type-intro-pages-32/task1-events.test.tsx`(0d) | Key 상수, `ANALYTICS_EVENT_PARAMS` 두 줄, 고정 문구 |
| TASK-1 | 009(baseline green) | widget | `test/acceptance/type-intro-pages-32/task1-prior-events.test.tsx`(0d) | 없음 |
| TASK-2 | 005·006 | integration | `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts`(0d) | 유형 slug 짝, Key 상수, 고정 문구 |
| (env) | 없음 | - | `integration_test/acceptance/type-intro-pages-32/env.test.ts`·`test/acceptance/type-intro-pages-32/env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-type-intro-pages-32-001·002·003·004·007·008, UX-type-intro-pages-32-01 | TASK-1(TC-001·002·003·004·007·008, TC-009 회귀) |
| REQ-type-intro-pages-32-005·006, UX-type-intro-pages-32-02·03 | TASK-2(TC-005·006) |
| AC-type-intro-pages-32-001~008 | TC-001~008 이 `verifies` 로 잇는 위 task V. AC-008 은 TC-009 도 잇는다 |
| EVT-type-intro-pages-32-01~05(`observes`) | TC-007(01, TASK-1), TC-008(02, TASK-1), TC-009(03·04·05, TASK-1). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 아홉(001~009)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 아홉 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-009 하나다. PRD REQ 여덟은 모두 scope in 이고 각각 TASK-1·2 의 `implements` 에 있다. must AC 여섯(001·003·004·005·007·008)과 should AC 둘(002·006)이 모두 task V 에 있다. 화면 명세 셋도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 에 열린 질문이 없다.
- S4a 반복 2. 반복 1 findings 셋(게이트 `task_owns_check` 의 `task_path_foreign`)을 고쳤다.
  - TASK-0a 범위의 `integration_test/acceptance/type-intro-pages-32/`·`test/acceptance/type-intro-pages-32/`: 인수 테스트 작성과 `authors` 아홉을 QA task TASK-0d 로 옮겼다. TASK-0a 는 스텁·공용 값·확인 기록만 맡고, 유형 페이지 허브 링크는 인수 시험 대신 `apps/web` 아래 비인수 단위 시험으로 확인한다.
  - TASK-1 범위의 seo-geo-aeo 한국어 유형 본문 골든: 2절 범위에서 뺐다. 다시 뽑는 길은 아래 「렌더 스냅숏」 이다.
- lite 에서 바꾼 것: TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다. 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 아홉을 가진다(`plan-qa-03`: QA 소유, 스텁 task 에 의존). 테스트 계획 TC 원문의 「TASK-0b」 는 TASK-0d 로 읽는다(context 각 사본의 S4a 주). 게이트 밖 task 는 넷(0a·0d·1·2)이다. `owns.qa.source` 에서 인수 시험 glob 을 빼는 길은 쓰지 않았다(QA 소유 경계를 이 에픽 하나 때문에 넓히지 않는다).
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 따로 두지 않은 까닭(`plan-infra-07`): 필수 체크 CIC-0001 은 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다(`.github/workflows/ci.yml` 49행, ADR-0032 7절). TASK-0a V1 이 그 다섯 명령이 green 인지 보므로 인수 테스트가 red 여도 필수 체크는 막히지 않는다. vitest 판의 제외 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`CIC-0001 local gates`, 다섯 명령)과 CIC-0002(`CIC-0002 acceptance`, JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있다. ADR-0032 7절은 새 job·새 CIC 를 두지 않는다. 업로드 단계의 `if-no-files-found` 가 ADR 원문(`warn`)과 달리 `ignore` 이고 `retention-days` 가 더 있으나 ADR 은 「main 에 이미 있으면 workflow 를 바꾸지 않는다」 고 정했다. `on:` 에 `pull_request`·`push` 가 남은 것(하네스 ADR-0049)은 이 에픽 범위 밖이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 여섯(001~006)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인하고, 테스트 계획 5절이 구현 task 에 둔 seo-geo-aeo 시험 맞춤과 이 에픽 인수 테스트 작성은 QA 소유 경로라 이 task 로 모았다(sdlc-plan 처리 절차 4, 시험 고치는 QA task 를 앞에 둔다). TC 가 아홉이라 TASK-0p 로 나누지 않는다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0032 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 이 계획의 task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm install`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build`·`node apps/web/scripts/content/build-type-profiles.ts`·`git diff --stat`·`gh pr list`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`python3 ~/.ai-config/scripts/ultra/web_shot.py` 다. 정본 allowlist 가 `node apps/web/scripts/content/build-type-profiles.ts` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 `Bash(node apps/web/scripts/content/build-type-profiles.ts:*)` 를 더하거나 TASK-1 V3 의 대신 꼴(vitest 경로)을 쓴다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었고 sitemap·robots·llms.txt·JSON-LD 는 seo-geo-aeo(ADR-0009)가 두었다. 이 에픽은 등록표 항목과 이벤트만 더한다.
- 렌더 스냅숏: 한국어 유형 본문 골든 32개(seo-geo-aeo TC-015, vitest `toMatchFileSnapshot`, `-u` 로 다시 뽑는다)는 TASK-0a(허브 링크 줄)와 TASK-1(페이지 재구성)이 차례로 바꾼다. 첫 번째는 TASK-0d(QA)가 진입 웨이브에서 다시 뽑는다. 두 번째는 ADR-0054 대로 TASK-1 이 자기 PR 에서 뽑아야 하지만 반복 1 게이트가 그 경로를 엔지니어 범위로 막아 이 Product 의 `owns.qa.snapshots` 에 그 glob 이 없다고 본다. TASK-1 2절에서 뺐고, 이 task 는 골든 실패를 PR 본문에 적고 끝난다(필수 체크 CIC-0001 은 인수 시험을 돌리지 않아 막히지 않는다). 홈 본문 골든은 없어 TASK-2 는 해당 없다.
- 열린 점(사람): Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 seo-geo-aeo 본문 골든 glob(`test/acceptance/*/__golden__/**` 꼴)을 더한다(`sdlc model-config-set`). 더하면 TASK-1 이 자기 PR 에서 한국어 `type-*` 32개를 다시 뽑는다(TASK-1 N절). 더하지 않으면 TASK-1 머지 뒤 한국어 유형 본문 골든 32개가 CIC-0002 에서 red 로 남고 하네스 시험 수정 task(QA)가 S5 전에 붙어야 한다.
- 사람 대기:
  - 운영 배포: ADR-0032 2.8 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 기준선 기록(배포 전 28일 Search Console `/type/`), GA4 측정기준 `cta_position`·주요 이벤트 둘, 배포 뒤 두 검색 도구 사이트맵 재제출이 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다. ADR-0032 는 그 파일의 경로만 가정했고 TC·AC 가 없다. 필요하면 배포 PR 에서 운영자가 만든다.
- 상류 확인 요청:
  1. (PO) ADR-0032 N절과 테스트 계획은 「TASK-0a 가 ADR N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (QA, 테스트 계획 N절 확인 요청 1·2·4 의 답, 이 세션이 Source 에서 본 것) 1: 유형 페이지 기본 export 는 그 안에 async 서버 컴포넌트를 두지 않는 async 함수 하나라 `await TypePage({ params })` 가 낸 요소를 그대로 렌더할 수 있다(TASK-1 이 async 자식을 두면 시험 진입점을 따로 내야 한다). 2: 기존 `typePagePath(locale, typeSlug)` 는 `apps/web/server/result-view/assemble.ts` 에, 새 `typePagePath(typeKey)` 는 `apps/web/server/type-pages/type-page-content.ts` 에 있어 모듈이 다르다. 4: `conventionsCopyCheck` 진입은 `apps/web/server/guides/guide-copy.ts:97` 이고 규칙 이름과 레이아웃 `title.template` 자리는 TASK-0a 가 적는다. 3(본문 골든)은 위 「렌더 스냅숏」 이다.
  3. (PO, 조건부, ADR-0032 2.1·2.7 그대로) TASK-0a 가 네 체계 값 가운데 유형 판정에 들지 않는 것을 찾거나 홈 시험이 대조하지 않는 링크 자리가 없다고 확인하면 그 task 는 `spec_gap` 으로 멈추고 CR(AC-type-intro-pages-32-001 또는 006)이 필요하다.
- 남은 위험:
  - 인수 테스트를 TASK-0d 로 옮긴 것이 lite 게이트의 「TASK-0a 가 자동 TC 를 모두 `authors` 로 가진다」 류 검사와 어긋나면 다음 반복 findings 로 받는다. 그때 소유 규칙(`owns.qa.source`)과 lite 규칙 가운데 어느 쪽을 바꿀지는 사람 몫이다.
  - TASK-0a 머지와 TASK-0d 머지 사이에 seo-geo-aeo 한국어 유형 본문 골든이 CIC-0002(비필수)에서 red 다.
  - TASK-0a 머지와 TASK-2 머지 사이에 epic root 의 한국어 유형 페이지 허브 링크가 404 를 가리킨다. 운영 배포는 에픽 전체 한 번이라 운영에는 서지 않는다.
  - TASK-0d 머지부터 TASK-2 머지까지 seo-geo-aeo 의 허브 수 단언이 CIC-0002 에서 red 다(비필수).
  - TASK-1 의 문장 32쪽이 한 워커 세션(3600초 상한)에 끝나지 않을 수 있다. 끝나지 않으면 워커가 needs_human 으로 멈추고, 문구 파일만 따로 떼는 재계획을 한다(lite 묶음 상한 다섯 안에서 한 자리가 남는다).
