<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-17
status: active
epic-key: omikuji-draw
input-docs:
  - .planning/epics/omikuji-draw/brief.md
related:
  - .planning/epics/omikuji-draw/context/TASK-0a.md
  - .planning/epics/omikuji-draw/context/TASK-0d.md
  - .planning/epics/omikuji-draw/context/TASK-1.md
  - .planning/epics/omikuji-draw/context/TASK-2.md
  - .planning/epics/omikuji-draw/context/TASK-3.md
supersedes: null
superseded-by: null
---

# omikuji-draw — Task Index

## 1. 개요

교차운세에 생년월일 없이 폰을 흔들거나 버튼을 누르고 있어 하루 3번 뽑는 7단계 운세를 연다(lite 경로, ADR-0028). 서버가 난수와 확률표로 단계와 문구 번호를 정해 D1 표 `omikuji_draws` 에 insert 한 문장으로 발급하고(같은 브라우저 토큰·KST 날짜 3회, 같은 요청 키는 같은 결과), 한국어 뽑기 화면 `/omikuji` 는 공개 페이지 등록표 항목이며, 결과는 색인하지 않는 `/omikuji/result/<KST 날짜>/<회차>` 에서 수묵화·붓글씨 시조·풀이·오늘 해 볼 일로 보인다. 결과는 브라우저 캔버스 이미지로 저장하고 utm 을 단 뽑기 주소로 공유한다. 다섯 이벤트를 ADR-0024 `trackEvent` 한 길에 더한다(ADR-0035, UXDR-0028). 배포는 운영자가 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0035 2.2·2.3·2.5 원문, 6절 시그니처 전문, 흉 문구 기준, N절 확인 항목과 S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4·5절, N절 확인 요청의 답), [context/TASK-1.md](../context/TASK-1.md)(ADR-0035 2.1·2.4·2.6·2.8 방문 구분·2.9, TC 여덟), [context/TASK-2.md](../context/TASK-2.md)(ADR-0035 2.7·2.8, EVT 02~05, 수묵화 목록, TC 일곱), [context/TASK-3.md](../context/TASK-3.md)(ADR-0035 2.8 `omikuji_draw`, EVT 01, TC 둘)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync omikuji-draw     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify omikuji-draw   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0035 6절 새 심볼을 스텁으로 두고 세 구현 task 가 함께 쓰는 단계·경로·토큰·문구 상수와 문구 풀·메모리 저장소는 실제로 채우며, ADR-0035 N절 확인 항목을 Source 에서 확인해 적는다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열다섯을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 뽑기 화면 등록표 항목으로 바뀔 seo-geo-aeo 공개 주소 기대값을 맞춘다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트·seo-geo-aeo 기대값 맞춤)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 서버 발급(이관·D1·파일 저장소·확률표 난수·방문 구분·발급 API·토큰 쿠키·보관 지우기)과 뽑기 화면 `/omikuji`(흔들기·누르고 있기 게이지, 권한·거부·기다림·실패·소진 상태)을 만들고 등록표 항목과 처리방침 항목을 더한다 | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 결과 화면 컴포넌트(화선지 판·시조·수묵화 일곱 장·붓글씨 글꼴·풀이·오늘 해 볼 일·다시 뽑기·본편 길)와 결과 이미지 저장·링크 상자·시스템 공유를 만들고 다섯 이벤트를 `trackEvent` 한 길에 더한다 | dropped | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 색인하지 않는 결과 라우트 `/omikuji/result/<KST 날짜>/<회차>` 를 토큰 쿠키로만 열리게 잇고, 새로 발급된 뽑기의 결과가 처음 그려질 때만 `omikuji_draw` 를 한 번 보내 뽑기에서 결과까지의 흐름을 닫는다 | dropped | TASK-1, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·공용 상수·고정 문구·문구 풀·메모리 저장소·확인 기록)
  ↓
TASK-0d (TC 001~015 인수 테스트, env 시험, seo-geo-aeo 공개 주소 기대값)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (서버 발급·뽑기 화면·등록표·처리방침)  ‖  TASK-2 (결과 화면·이미지·공유·이벤트 표)
  ↓
TASK-3 (결과 라우트·omikuji_draw, 통합 흐름)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1·2 → TASK-3). TASK-3 은 나머지 구현 task 전부에 기대는 통합 흐름 task 하나다.
- 세 구현 task 가 함께 쓰는 값(단계 목록·이름·확률표, 경로·공유 주소 함수, 토큰 상수, 흔들기 상수, 두 화면 고정 문구, 문구 풀과 그 검증, `createMemoryDrawStore`·`remainingFor`, 해요체 출처)은 TASK-0a 가 실제로 둔다(`plan-qa-07`). 그 값만으로 green 이 되는 인수 TC 는 없다.
- 같은 파일을 두 구현 task 가 고치지 않게 나눴다. `apps/web/server/omikuji/` 는 파일 단위로 나뉜다(TASK-1: `d1-draw-store`·`file-draw-store`·`draw-store` 의 `getDrawStore`·`random` 의 `drawOutcome`·`visit`·`handle-draw`, TASK-2: `result-view`·`__tests__/omikuji.test.ts`). `apps/web/components/omikuji/` 도 파일 단위다(TASK-1: `gauge`·`draw-state`·`draw-client`·`OmikujiDrawPanel`, TASK-2: `OmikujiResult`·`OmikujiSaveButton`·`OmikujiShareBox`·`OmikujiSajuCta`·`share-image`, TASK-3: `OmikujiDrawTracker`). 라우트는 TASK-1(뽑기·API)과 TASK-3(결과)이 나눈다. `events.ts` 는 TASK-2 만 고친다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열다섯을 모두 쓴다(N절 「lite 에서 바꾼 것」). 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 003·007·013 | integration | `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`(0d) | 토큰 상수, 요청 키 꼴, 단계 상수 |
| TASK-1 | 001·002·004·006 | widget | `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`(0d) | 뽑기 화면 고정 문구, 흔들기 상수 |
| TASK-1 | 016 | device_manual | 없음(S5 서명) | - |
| TASK-2 | 008·009 | widget | `test/acceptance/omikuji-draw/task2-result.test.tsx`(0d) | 결과 화면 고정 문구, 문구 풀 성질, 흉 금지 낱말 |
| TASK-2 | 011·012·014 | widget | `test/acceptance/omikuji-draw/task2-events.test.tsx`(0d) | 결과 화면 고정 문구, `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`(TASK-2 가 채운다) |
| TASK-2 | 015(baseline green) | widget | `test/acceptance/omikuji-draw/task2-prior-events.test.tsx`(0d) | 없음 |
| TASK-2 | 017 | device_manual | 없음(S5 서명) | - |
| TASK-3 | 005 | integration | `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts`(0d) | 결과 화면 고정 문구 |
| TASK-3 | 010 | widget | `test/acceptance/omikuji-draw/task3-draw-event.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS.omikuji_draw`(TASK-2, TASK-3 의 deps), `FRESH_DRAW_KEY` |
| (env) | 없음 | - | `integration_test/acceptance/omikuji-draw/env.test.ts`·`test/acceptance/omikuji-draw/env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-omikuji-draw-001·002·003, UX-omikuji-draw-01 | TASK-1(TC-001·002·003·004·006·007·013, TC-016) |
| REQ-omikuji-draw-004·005·006, UX-omikuji-draw-02 | TASK-2(TC-008·009·011·012·014, TC-015 회귀, TC-017) |
| REQ-omikuji-draw-003·006, UX-omikuji-draw-02(결과 주소·`omikuji_draw`) | TASK-3(TC-005·010) |
| AC-omikuji-draw-001~008 | TC-001~015 가 `verifies` 로 잇는 위 task V. AC-001·002 는 TC-016, AC-007 은 TC-017 도 잇는다 |
| EVT-omikuji-draw-01~07(`observes`) | TC-010(01, TASK-3), TC-013(01, TASK-1), TC-014(01·03, TASK-2), TC-011(02·03, TASK-2), TC-012(04·05, TASK-2), TC-015(06·07, TASK-2). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열일곱(001~017)이 모두 어느 task 의 V 에 있다. 자동 TC 열다섯은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 둘(016·017)은 `authors` 없이 TASK-1·TASK-2 의 `tested-by` 에서 S5 서명을 기다린다. `phase: post_deploy` TC 는 없다. `baseline: green` 은 TC-015 하나다. PRD REQ 여섯은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. must AC 여덟이 모두 task V 에 있다. 화면 명세 둘도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(다음 증분: 불태우기·소리와 진동·결과별 공유 페이지·문구 풀 늘리기·영어판)을 구현하는 task 는 없다.

## N. Notes

- 2026-11-17 S3 를 다시 연 뒤의 S4a 반복 1(재계획). 입력 사본에 `findings/` 가 없다. questions.md 는 Q-omikuji-draw-01(`[S0]`, 답 있음) 하나이고 `[S3]` 질문이 없다.
  - 지금 상태: TASK-0a(PR #624)·TASK-0d(PR #633)·TASK-0m·TASK-1(PR #635)은 done 이다. TASK-2·TASK-3 은 증분 기한(2026-11-15T22:57:56+09:00)에 끝나지 않아 하네스가 시간 상자로 뺐다(dropped). AC-omikuji-draw-004·006·007·008 은 WVR-omikuji-draw-01~04 로 다음 증분에 미뤘다. 이 재계획은 증분 범위를 넓히지 않는다. 두 task 를 다시 todo 로 올리거나 같은 일을 새 task 로 더하면 기한이 지난 증분에 미룬 AC 를 다시 들이는 일이라 하지 않았다. 다음 증분이 같은 TC(005·008~012·014·017)로 그 AC 를 다시 덮는다(테스트 계획 N절).
  - task 본문은 시점 박제라 고치지 않았다(`_conventions.md` 6절). 이 INDEX 2절 상태 칸만 task 파일 frontmatter(done 넷·dropped 둘)에 맞췄다.
  - 다시 연 S3 의 ADR-0035(git_blob `56227a2d`) 차이와 이 계획에 미치는 것:
    - 2.1 `Permissions-Policy` 가 운영 응답에 없다(TASK-0a 기록과 같다). llms.txt 생성기가 `omikuji` 를 명시해 뺀다: TASK-1 이 머지했다.
    - 2.3 파일 저장소가 `omikuji-draws.json` 따로 된 파일에 쓴다: TASK-1 이 머지했다.
    - 2.5 `omikujiCopyViolations` 를 `verses-copy.ts` 로 뗀다: Source `apps/web/server/omikuji/verses.ts` 는 아직 그 함수를 품고 `CopyCheck` 를 type import 로만 받아 `node:fs` 를 끌어오지 않는다. ADR N절이 「`share-image.ts` 를 쓰기 전에 그 task 가 분리한다」 고 했으므로 dropped TASK-2 몫으로 남겼다(`context/TASK-2.md` 재계획 주).
    - 2.9 처리방침 문단을 시행 중인 2026-11-06 판에서 새 판으로 옮김: PR #641(`fix/omikuji-draw-privacy-edition`)이 epic root 에 머지했다(HEAD 9029046e). 남은 일은 배포 전 6 의 운영자 확인이다.
    - 2.11 배포 전 7: 미룬 AC 의 코드와 TC 가 green 이 될 때까지 운영에 내지 않는다. 이 증분은 epic root 에 머지만 하고 운영 배포는 다음 증분 뒤 운영자가 체크리스트로 한다.
  - 6절 시그니처·2.6 상수·7절 CI 명령·로컬 게이트 다섯 명령은 그대로라 남은 task V 를 바꿀 것이 없다. 드레인 설정 `ultra.config.json` 은 이번에도 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다.
  - 다시 연 테스트 계획(git_blob `86e503e4`)은 TC 목록·oracle·링크 줄이 같다. 바뀐 것(누르고 있기 `HOLD_FULL_MS`, `fireEvent`, 기존 D1 대역)은 TASK-0d PR #633 이 이미 그 꼴로 썼다.
  - dropped 두 task 의 설계 사본에 새 blob 과 차이를 「S4a 재계획 주」 로 덧붙였다(`context/TASK-2.md`·`context/TASK-3.md`). 다음 증분 계획이 읽는다.
  - 상류 확인 요청: (PO) 다음 증분을 열 때 TASK-2·3 의 일을 새 task 로 다시 세운다. 첫 시도 TASK-2 는 수묵화 webp 일곱 장을 무인 권한으로 만들지 못해 멈췄다(PR #637 draft). 사람이 일곱 파일을 먼저 넣거나 만드는 길을 정해야 같은 자리에서 멈추지 않는다.
- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 질문은 Q-omikuji-draw-01(`[S0]`, 답 있음) 하나이고 그 답(흉 결과에 가격·결제 길 없음)은 TASK-2 범위와 제외에 옮겼다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(type-intro-pages-32 S4a 반복 1 findings `task_path_foreign` 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열다섯을 가진다(`plan-qa-03`: QA 소유, 스텁 task 에 의존). 자동 TC 가 스물 이하라 TASK-0p 로 나누지 않는다.
  - 구현 task 가 셋이다(lite 기준은 1~2). 화면은 둘이지만 TC-005(발급 API + 결과 라우트)와 TC-010(뽑기 화면 + 결과 화면 + 이벤트 표)이 두 화면에 걸친다. 둘 가운데 한 task 에 두면 그 task 가 다른 task 에 기대어 TASK-0m 다음 줄에 하나만 선다(sdlc-plan 처리 절차 4 「TASK-0m 다음 줄에 둘 이상」). 그래서 두 TC 와 결과 라우트·`OmikujiDrawTracker` 를 통합 흐름 task TASK-3 으로 뗐다. 게이트를 뺀 묶음은 다섯(0a·0d·1·2·3)이라 lite 게이트 상한 안이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0035 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0035 7절은 새 job·새 CIC 를 두지 않는다(main 에 리포트 단계가 있으면 workflow 를 바꾸지 않는다).
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 넷(003·005·007·013)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인하고, 테스트 계획 5절이 구현 task 에 둔 seo-geo-aeo 공개 주소 기대값 갱신은 QA 소유 경로라 이 task 로 모았다(sdlc-plan 처리 절차 4, 시험 고치는 QA task 를 앞에 둔다).
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, 세션이 `--restricted` 라 링크 대상도 열 수 없다). ADR-0035 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 이 계획의 task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm install`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build`·`git diff --stat`·`gh pr list`·`rg`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 앞 lite 에픽(type-intro-pages-32)과 같다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(D1 은 `sqliteD1()` 메모리 SQLite) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다. 정본 allowlist 가 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 TASK-0d 워커는 V4 를 Grep 도구로 대신 본다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, sitemap·robots·llms.txt·JSON-LD 는 seo-geo-aeo(ADR-0009)가 운영에 두었다. 이 에픽은 등록표 항목과 이벤트만 더한다. 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
- 렌더 스냅숏: seo-geo-aeo 본문 골든(`test/acceptance/seo-geo-aeo/golden-body-text.test.ts`)은 유형·체계 해설·비교 페이지만 렌더하고 비공개 골든(`golden-private.test.ts`)은 결과·궁합·초대 류만 렌더한다. 이 에픽은 그 페이지를 바꾸지 않아 다시 뽑을 스냅숏이 없다. 이 에픽 테스트 계획에도 골든이 없다(4절).
- 사람 대기:
  - 운영 배포: ADR-0035 2.11 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 배포 전 기준선(28일 GA4 `result_view` 재방문), 실기기 확인, GA4 사용자 정의 측정기준 `grade`·`draw_index`·`input`·`visit`·`method` 와 주요 이벤트 `omikuji_draw`, 운영 D1 이관 적용(`d1:remote`), 처리방침 새 판 시행일, 배포 뒤 두 검색 도구 사이트맵 재제출, 판정 기간 중 D1 질의가 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다. TC·AC 가 없고 앞 lite 에픽 선례와 같다.
  - device_manual TC 둘(016·017)의 S5 서명. HTTPS 미리보기 배포나 로컬 운영 빌드에서 iPhone·Android 각 한 대로 본다.
- 상류 확인 요청:
  1. (PO) ADR-0035 N절과 테스트 계획은 「TASK-0a 가 ADR N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일과 실기기 조정으로 바뀐 2.6 상수 기록은 PO·사람 몫이다.
  2. (QA, 테스트 계획 N절 확인 요청 다섯의 답) `context/TASK-0d.md` 4절에 적었다. 1·2·3 은 구현 task 2절이 그 꼴을 지키게 했고 4·5 는 Source 에서 이름과 자리를 확인했다(생년월일 입력은 `/birth`).
- 남은 위험:
  - 문구 풀 21편과 고정 문구를 쓰는 TASK-0a 가 한 워커 세션(3600초 상한)에 끝나지 않을 수 있다. 끝나지 않으면 needs_human 으로 멈추고 문구만 따로 떼는 재계획을 한다(lite 묶음 상한이 다섯이라 자리가 없어 TASK-0a 안에서 PR 을 나눈다).
  - 수묵화 일곱 장(webp)을 워커가 허용된 명령으로 만들 길이 없을 수 있다. 그때 TASK-2 가 `BLOCK_REASON=needs_human` 으로 멈추고 사람이 파일을 넣는다(TASK-2 3절).
  - `next/font/google` 은 빌드 때 글꼴을 내려받는다. CIC-0001 다섯째 명령(`corepack pnpm build`)이 도는 머신에 네트워크가 없으면 TASK-2 부터 빌드가 red 다(TASK-2 N절).
  - 흉 금지 낱말 「병」·「죽」·「사고」 는 부분 문자열로 걸린다. 흉 결과 화면 전체 글(고정 문구 포함)에 그 글자가 들면 TC-008 이 red 다. TASK-0a 가 문구를 쓸 때 V2 로 걸러 낸다(`context/TASK-0a.md` 4절 S4a 주).
  - 처리방침 KR 판의 실제 꼴이 ADR 2.9 가정(새 판 파일·개정일·이전 판 접힘)과 다를 수 있다. TASK-0a 가 자리를 적고 TASK-1 이 그 꼴로 넣는다. 처리방침 글을 견주는 인수 시험(`integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` 등)이 깨지면 TASK-0d 가 진입 웨이브에서 기대값을 먼저 맞춘다. TASK-0a 기록 전에 TASK-0d 가 돌면 그 맞춤이 빠질 수 있어 TASK-0d 는 TASK-0a 머지 뒤에 돈다(deps).
  - TASK-0d 머지부터 TASK-1 머지까지 seo-geo-aeo 의 `/omikuji` 기대값 단언이 CIC-0002 에서 red 다(비필수).
  - 이관 번호 `0010` 이 다른 에픽과 겹치면 머지 때 다시 매긴다(ADR-0035 Risks).
