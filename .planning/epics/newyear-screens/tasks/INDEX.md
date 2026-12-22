<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: newyear-screens
input-docs:
  - .planning/epics/newyear-screens/brief.md
related: [ADR-0077, UXDR-0068, UXDR-0069, UXDR-0070, UXDR-0071]
supersedes: null
superseded-by: null
---

# newyear-screens — Task Index

## 1. 개요

형제 에픽 newyear-tojeong-ddi 의 토정비결·띠·삼재 계산과 글을 불러 화면 셋을 한국어·영어로 연다. 화면 셋은 입구·입력, 결과와 공유, 띠별 2027 공개 쪽이다. 결과는 생년월일 없는 주소와 미리보기 그림으로 보낸다. 그림은 korean-3d-kit 정지 그림이고 기다리는 동안 로띠 하나를 둔다(PRD REQ-001~007, ADR-0077, UXDR-0068~0071).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync newyear-screens     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify newyear-screens   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0077 6절 스텁·시험 진입점·카카오 도우미·의존성과 코드 확인 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 이 에픽 인수 시험(TC-001~026, 017 제외)과 integration 실행 환경 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 화면 값·영어 글·공유 토큰, 키트·로띠 반입, 한국 판 토큰·서체·공용 그림 부품 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 입력·내 결과·공유로 연 결과, 공유·카카오, 미리보기 그림, 기다림 로띠, 이벤트 | todo | TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | 띠별 공개 쪽 24개·색인 등록·첫 화면 입구·통합 흐름 확인 | todo | TASK-1, TASK-2 | 6 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
  ↓
TASK-3
```

TC 배치와 AC 커버리지:

| AC | TC | 쓰는 task(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|---|
| AC-001 | 001·009·020 | TASK-0d | TASK-3(001), TASK-2(009·020) |
| AC-002 | 002 | TASK-0d | TASK-2 |
| AC-003 | 003·010·022·023 | TASK-0d | TASK-1(003), TASK-2(010·022), TASK-3(023) |
| AC-004 | 004·011·012·017 | TASK-0d(017 은 배포 뒤 서명) | TASK-2(004·011·012), TASK-3(017) |
| AC-005 | 005 | TASK-0d | TASK-2 |
| AC-006 | 006·018·023·024·025·026 | TASK-0d | TASK-3(006·018·023·024·026), TASK-2(025) |
| AC-007 | 007·019·021 | TASK-0d | TASK-3(007), TASK-2(019), TASK-1(021) |
| AC-008 | 008 | TASK-0d | TASK-2 |
| EVT-01~10 | 013·014·015·016 | TASK-0d | TASK-2(013·014·016), TASK-3(015) |

## N. Notes

- 입력 blob(전체 해시는 `context/` 사본 머리):
  - ADR-0077 7dded920, test-plan 93a333e6, prd 22836ec8, analytics-spec 12af0d80, release.json 1f2d289d, keys.md 22ce6fa8
  - UX-01 7b4d2e09, UX-02 ef604087, UX-03 4dfa43b4
  - UXDR-0068 38a2b80c, UXDR-0069 90e7b184, UXDR-0070 d7e9ffe4, UXDR-0071 447d3311
  - 직전 findings 없음(반복 1).
- 구현 task 를 셋으로 나눈 까닭: 한 워커 세션 분량(제품 코드 1,200줄)을 넘는다.
  - TASK-1 만 해도 영어 글 묶음(144괘 × 총평·열두 달, 띠 글 12, 단계 4)과 반입 스크립트 둘·사본 37장, 토큰·서체·자개 부품이 있다.
  - TASK-2 는 입력·결과 부품 일곱과 카카오 도우미·OG·로띠다.
  - TASK-3 는 공개 쪽·등록표 분기·첫 화면이다.
  - 영향 경로는 겹치지 않는다. 함께 고칠 파일(이벤트 표, 등록표 종류, 문구 파일 자리, `package.json`·lockfile)은 TASK-0a 가 먼저 만든다. 문구 파일은 task 마다 따로 둔다(`newyear-kit.json`·`newyear.json`·`newyear-ddi.json`·`home-newyear-entry.json`).
- 사슬: TASK-0m → 1 → 2 → 3 이다. TASK-3 는 통합 흐름 task 라 앞 둘에 모두 기댄다. 다음 TC 들이 공개 쪽(TASK-3)과 입력·결과·공유 쪽(TASK-2)을 한 시험에서 함께 받기 때문이다.
  - TC-001: 첫 화면 → 입력
  - TC-007: 영어 공유 결과 + 영어 공개 쪽
  - TC-018: 사이트맵 + noindex 쪽
  - TC-023·026: 서른·서른두 쪽
  - TC-024: 내 결과 + 공개 쪽
  - TASK-2 는 TASK-1 의 화면 값·글·그림 부품을 import 하고 TC 가 그 실제 값을 본다.
- TASK-0b 는 없다(ADR-0069 계획 규칙). 인수 시험 경로 `test/acceptance/**`·`integration_test/acceptance/**` 가 QA 소유라, 스텁은 TASK-0a, 인수 시험(authors 스물다섯)은 QA task TASK-0d 가 맡는다(앞 에픽 선례). TASK-0d 는 테스트 계획이 integration 층을 배정해 그 실행 환경 확인도 맡는다(plan-qa-05).
- TC-017 은 device_manual·`phase: post_deploy` 라 자동 시험 authors 에 없다. TASK-3 의 `tested-by` 에 두고 배포 뒤 서명한다.
- plan-infra-07: TASK-0a·0d 와 구현 task 의 V 가 CIC-0001 제외 명령 `corepack pnpm test --exclude '**/acceptance/**'` 를 가리킨다.
- TASK-0c 는 없다. `.github/workflows/ci.yml` 에 CIC-0001(필수)·CIC-0002(인수, 비필수)가 이미 있다(ADR-0077 7절).
- 드레인 설정:
  - 작업 디렉토리 루트에 `ultra.config.json` 이 심볼릭 링크로 이미 있어 쓰지 않았다.
  - ADR-0077 N절대로 그 gates 테스트 명령이 이미 인수 시험을 뺀다.
  - 이 세션은 링크 대상을 읽지 못했다. 그래서 다음 둘은 확인하지 못했다. 단계 루프 `ultra_config_check` 가 본다.
    - gates 마지막 줄이 release.json `build.command` 인지
    - allowlist 가 task V 명령(`node scripts/import-newyear-*.mjs`, `aic-seo-static`, `aic-ui-lint`, `cf:build`)을 받는지
- 웹 venture 세 task(SEO·지표 동의·법적 링크)를 따로 두지 않았다.
  - 법적 링크(`/privacy`·`/operator`)와 동의 배너(ADR-0024), robots·사이트맵·llms.txt 장치(ADR-0009)는 운영 중인 사이트에 이미 있다.
  - 이 에픽의 SEO 몫(공개 쪽 24개 등록·메타·hreflang·JSON-LD)은 TASK-3, 이벤트 열넷 배선은 TASK-2·3 이 맡는다. 이벤트 TC 013~016 은 TASK-0d 인수 시험에 있다(plan-qa-06).
  - 통합 흐름 task TASK-3 의 V 가 운영 빌드 뒤 `aic-seo-static`·`aic-ui-lint` 0건을 본다.
- ADR-0077 과 Source 가 다른 곳(TASK-0a 가 확인표에 적고 구현 task 가 따른다):
  1. ADR-0060 의 카카오 도우미(`useKakaoShare`·`kakaoShareArgs`·`kakaoJsKey`·`KAKAO_JS_KEY`·`KAKAO_TEST_JS_KEY`·`withKakaoKeyForTest`)가 Source 에 없다. 지금 카카오 공유는 `components/ShareBar.tsx` 가 `window.Kakao` 가 있을 때만 그리는 것뿐이다. 그래서 TASK-0a 가 스텁, TASK-2 가 구현을 맡는다. 키가 없으면 웹 공유·복사로 간다(AC-005 그대로).
  2. 문구 파일은 `apps/web/messages/{ko,en}.json` 이 아니라 `apps/web/i18n/<locale>/*.json` 이다.
  3. 인수 시험 위치는 `apps/web/test/acceptance` 가 아니라 루트 `test/acceptance/newyear-screens/`·`integration_test/acceptance/newyear-screens/` 다(test-plan N절 맞출 곳 3).
  4. `typeArtDataUri` 는 `async` 다. `kitOgDataUri` 를 동기로 둘 수 있는지 TASK-0a 가 정한다.
  5. `captureOutgoingShares` 는 한 인자뿐이다. TASK-0a 가 선택 인자 `{ kakao }` 를 더한다.
  6. `apps/web/assets/fonts/` 가 없어 TASK-1 이 만든다.
- 열린 점(사람·상류):
  1. 키트 원본과 로띠 원본은 Product 에만 있다(`~/Product/crossfate/references/korean-3d-kit/render/`, `~/Product/crossfate/epics/newyear-screens/ux/assets/gfx-06.lottie`). S4b 워커가 그 경로에 닿지 못하면 TASK-1 이 draft 로 멈춘다. S4b 전에 사람이 두 원본을 Source 에 옮겨 두면 막히지 않는다.
  2. 운영 카카오 공유(TC-017)에는 카카오 JavaScript 키 등록과 Worker 시크릿 `KAKAO_JS_KEY` 가 있어야 한다. ADR-0077 2.6 은 ADR-0060 때 등록했다고 적었지만 Source 에 흔적이 없다. 키는 무료다. S6 배포 체크리스트 몫이다.
  3. ADR-0077 N절 상류 확인 요청 1(영어 결과 본문 범위)은 (가)로 계획했다. 요청 2(1940년대 입춘 표)는 TASK-0a 가 표 범위를 확인한다.
  4. UX-01 3절 지원 밖 문구가 아직 「1900」 이다. 구현과 시험은 1940 을 따른다. 디자이너 트랙 몫이다.
- 빌드 확인: `release:build` 는 측정 ID 가 없으면 멈추므로 task V 는 `corepack pnpm --filter @crossfate/web cf:build` 로 본다.
- KR_COLORS 값의 정본은 DESIGN.md 「한국 판」 이다. Source 에서는 brief 4.8 사본이 그 값을 갖는다. TBD 가 없다.
