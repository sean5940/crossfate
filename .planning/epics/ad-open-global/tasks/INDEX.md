<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: ad-open-global
input-docs:
  - .planning/epics/ad-open-global/brief.md
related:
  - .planning/epics/ad-open-global/context/TASK-0a.md
  - .planning/epics/ad-open-global/context/TASK-0d.md
  - .planning/epics/ad-open-global/context/TASK-1.md
  - .planning/epics/ad-open-global/context/TASK-2.md
  - .planning/epics/ad-open-global/context/TASK-3.md
supersedes: null
superseded-by: null
---

# ad-open-global — Task Index

## 1. 개요

교차운세 상세 풀이(luck-deep·match-deep)를 결제 대신 보상형 광고로 열 수 있게 한다(lite 경로, ADR-0028). 서버 환경값 `MONETIZATION_MODE=ad` 와 형식이 맞는 `AD_REWARDED_UNIT_PATH` 가 함께 있을 때만 광고 모드이고 첫 배포는 결제 모드다. 결과·궁합·결제 화면은 순수 판정 하나로 「확정 구매 → 유효한 광고 열기 → 광고 모드 제안 → 지금 그대로」 를 판매 판정보다 먼저 고른다. 「광고 보고 열기」 를 누를 때만 GPT 를 불러오고, 요청 ID 를 SSV `custom_data` 로 실어 Google 서버의 서명된 콜백을 서버가 확인했을 때만 D1 에 (브라우저 토큰, 상품, 결과) 30일 열기와 (KST 날짜, 상품, 언어) 건수를 한 batch 로 쓴다. 영어 해외 방문자도 같은 길로 연다. 네 이벤트를 ADR-0024 `trackEvent` 한 길에 더한다(ADR-0037, UXDR-0030). 배포·이관 적용·스위치 켜기는 운영자가 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0037 2.1·2.2·2.3·2.5·2.8·2.10 원문, 6절 시그니처 전문, 심볼별 task 배정, S4a 가 본 Source 값과 확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·1·4·5절, N절 확인 요청의 답), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.3 표·batch, 2.5 SSV, TC-010), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.2 조립·컴포넌트, 2.4·2.6·2.8·2.9, EVT 01~04, TC-004·007·009), [context/TASK-3.md](../context/TASK-3.md)(ADR 2.1·2.2 페이지·2.3·2.7, 시험 진입점, TC-001·002·003·005·006·008)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync ad-open-global     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify ad-open-global   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0037 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 모드·갈래 판정·토큰·문구·Key·메모리 저장소·요청 처리기 둘·시험 대역은 실제로 채우며, ADR-0037 N절 확인 항목을 Source 에서 확인해 적는다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 이벤트 키 집합·해요체 출처·유료 안내 자리 값을 글자로 견주는 앞 에픽 인수 시험 기대값에 이 에픽 항목만 더한다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트·앞 에픽 인수 시험 기대값 맞춤)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 광고 열기 서버(이관 세 표·D1/파일 저장소의 확정 batch·SSV 서명 확인과 키 출처·SSV 처리기와 라우트·보관 지우기)를 만들어 서명이 맞는 콜백만 열기 기록과 날짜·상품·언어별 건수를 늘리게 한다 | todo | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 브라우저 광고 열기 흐름(GPT 보상형 드라이버·요청과 확인 대기·상태 리듀서·패널)과 광고 열기 컴포넌트 넷(결과 카드·상세 열기 화면·광고로 연 상세·새 열기 이벤트)을 만들고, 결과 화면 조립에 광고 카드 갈래와 네 지표 이벤트를 더한다 | todo | TASK-0m | 4 |
| [TASK-3](./TASK-3.md) | 결과·궁합·두 결제 화면이 판매 판정보다 먼저 브라우저 토큰·구매·광고 열기 기록·모드로 갈래를 골라 광고 열기 카드·상세 열기 화면·광고로 연 상세를 그리게 잇고, 시험 진입점으로 광고 요청에서 서명 확인·상세 본문까지의 흐름을 닫는다 | todo | TASK-1, TASK-2 | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·모드·갈래 판정·토큰·문구·Key·메모리 저장소·요청 처리기 둘·시험 대역·확인 기록)
  ↓
TASK-0d (TC 001~010 인수 테스트, env 시험, 앞 에픽 인수 시험 기대값 맞춤)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (이관·D1/파일 저장소·SSV 서명 확인·SSV 처리기)  ‖  TASK-2 (드라이버·확인 대기·패널·컴포넌트·조립 갈래·이벤트)
  ↓
TASK-3 (결과·궁합·결제 화면 배선·시험 진입점, 통합 흐름)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1·2 → TASK-3). TASK-3 은 나머지 구현 task 전부에 기대는 통합 흐름 task 하나다.
- 세 구현 task 가 함께 쓰는 값(모드 설정, 갈래 판정 순수 함수, 토큰·쿠키, 두 언어 고정 문구, Key 함수, 저장소 타입·상수, 메모리 저장소, 요청 발급·상태 처리기, 확인 대기 상수, 새 열기 표시, 시험 대역의 서명기·광고 드라이버 대역·`adModeEnv`)은 TASK-0a 가 실제로 둔다(`plan-qa-07`). 그 값만으로 green 이 되는 인수 TC 는 없다.
- 같은 파일을 두 구현 task 가 고치지 않게 나눴다. `apps/web/server/ad-unlock/` 는 파일 단위로 나뉜다(TASK-1: `d1-store`·`file-store`·`ssv`·`store` 의 `getAdUnlockStore`·`handlers` 의 `handleSsvCallback`, TASK-3: `page-state`). `apps/web/components/ad-unlock/` 는 TASK-2 만 고친다. 결과 조립(`server/result-view/assemble.ts`·`ResultBody.tsx`)과 `events.ts` 는 TASK-2, 페이지·`checkout-page.tsx` 는 TASK-3 이다. `test-support/ad-unlock.ts` 는 TASK-0a 뒤 TASK-3 만 고친다(`adUnlockScreenElement`). TASK-1 이 서명 대역 꼴을 실제 Google 꼴에 맞춰야 하면 그 파일의 `createTestSsvSigner` 만 고친다(TASK-3 은 TASK-1 뒤에 돈다).

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열을 모두 쓴다(N절 「lite 에서 바꾼 것」). 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 010 | integration | `integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts`(0d) | `AD_REWARD_COUNT_COLUMNS` |
| TASK-2 | 004·007 | widget | `test/acceptance/ad-open-global/task2-panel.test.tsx`(0d) | 확인 대기 상수, ko 고정 문구 |
| TASK-2 | 009 | widget | `test/acceptance/ad-open-global/task2-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS`(TASK-2 가 채운다) |
| TASK-3 | 001(baseline green) | integration | `integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts`(0d) | 없음(이 에픽 새 모듈을 import 하지 않는다) |
| TASK-3 | 003·005·006·008 | integration | `integration_test/acceptance/ad-open-global/task3-screens.test.ts`(0d) | `AD_REQUEST_GRANT_WINDOW_MINUTES`, 고정 문구, `hasSettledPurchase` |
| TASK-3 | 002 | widget | `test/acceptance/ad-open-global/task3-offer.test.tsx`(0d) | `adModeEnv`·`AD_UNIT_PATH_PATTERN`, ko 고정 문구 |
| (env) | 없음 | - | `integration_test/acceptance/ad-open-global/env.test.ts`·`test/acceptance/ad-open-global/env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-ad-open-global-002·007(서버 확인·서버 건수) | TASK-1(TC-010, V2 서버 판정) |
| REQ-ad-open-global-005·007(광고 없음·네 이벤트), UX-ad-open-global-01·02(상태·Key) | TASK-2(TC-004·007·009) |
| REQ-ad-open-global-001·002·003·004·006, UX-ad-open-global-01·02(페이지) | TASK-3(TC-001·002·003·005·006·008) |
| AC-ad-open-global-001~008 | TC-001~010 이 `verifies` 로 잇는 위 task V. AC-003 은 TC-003(TASK-3)·004(TASK-2), AC-008 은 TC-009(TASK-2)·010(TASK-1) |
| EVT-ad-open-global-01~04(`observes`) | TC-009(TASK-2). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열(001~010)이 모두 어느 task 의 V 에 있다. 자동 TC 열은 모두 TASK-0d 의 `authors` 에만 든다. device_manual TC 와 `phase: post_deploy` TC 는 없다. `baseline: green` 은 TC-001 하나다. PRD REQ 일곱은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. must AC 여덟이 모두 task V 에 있다. 화면 명세 둘도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(광고 동의 배너·지역 동의, 처리방침 개정, 아동 처리 신호, Ad Manager 연결 운영 점검과 스위치 켜기, omikuji-draw 에 광고 열기 내주기, 한·영 밖 언어)을 구현하는 task 는 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 질문은 Q-ad-open-global-01~03(`[S0]`, 사람 답 있음)이고 모두 PRD 6절 다음 증분 범위다. 이 증분에 든 답의 몫(비맞춤형 광고만 요청, ADR 2.4)은 TASK-2 범위에 있다. `[S3]` 질문은 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(type-intro-pages-32·omikuji-draw 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열을 가진다(`plan-qa-03`: QA 소유, 스텁 task 에 의존). 자동 TC 가 스물 이하라 TASK-0p 로 나누지 않는다.
  - 구현 task 가 셋이다(lite 기준은 1~2). 화면은 둘이지만 서버(SSV·D1), 브라우저 흐름(드라이버·확인 대기·컴포넌트), 페이지 배선이 서로 다른 파일 묶음이고 TC 여섯(001·002·003·005·006·008)이 페이지 렌더를 단언한다. 페이지 배선을 서버나 브라우저 task 에 붙이면 그 task 가 다른 task 에 기대어 TASK-0m 다음 줄에 하나만 선다(sdlc-plan 처리 절차 4). 그래서 omikuji-draw 처럼 통합 흐름 task TASK-3 을 뗐다. 게이트를 뺀 묶음은 다섯(0a·0d·1·2·3)이라 lite 게이트 상한 안이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0037 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0037 7절은 새 job·새 CIC 를 두지 않는다(main 에 리포트 단계가 있으면 workflow 를 바꾸지 않는다).
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 여섯(001·003·005·006·008·010)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인하고, 테스트 계획 5절이 「값을 더하는 task 가 같은 커밋에서」 고치라고 한 앞 에픽 인수 시험 기대값(이벤트 키 집합·해요체 출처·`PaidSlotContent`)은 QA 소유 경로라 이 task 로 모았다(sdlc-plan 처리 절차 4, 시험 고치는 QA task 를 앞에 둔다).
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 라 링크 대상도 열 수 없다). ADR-0037 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 이 계획의 task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm install`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build`·`git diff --stat`·`gh pr list`·`rg`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 로 앞 lite 에픽(omikuji-draw)과 같다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(D1 은 `sqliteD1()` 메모리 SQLite, 광고·SSV·GA4 는 대역) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다. 정본 allowlist 가 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 본다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, 검색 노출 파일은 seo-geo-aeo(ADR-0009)가 운영에 두었고 바꾸는 화면은 지금처럼 `noindex` 다(PRD 5절). 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
- 렌더 스냅숏: 이 에픽 테스트 계획에 골든이 없고(4절) 결제 모드 화면은 바뀌지 않아(TC-001 이 본다) 다시 뽑을 앞 에픽 스냅숏이 없다.
- S4a 가 Source 에서 본 것 가운데 ADR 가정과 다른 것: `assembleResultBody` 는 `apps/web/components/result-layout/assemble.ts` 가 아니라 `apps/web/server/result-view/assemble.ts` 에 있다. 결제 화면 판매 판정은 두 라우트가 부르는 `apps/web/components/checkout/checkout-page.tsx` `checkoutPageContent` 안에 있다. 다음 이관 번호는 `0011` 이다. 나머지는 `context/TASK-0a.md` 5절.
- 사람 대기:
  - 운영 배포와 스위치: ADR-0037 2.11 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 운영 D1 이관 적용(`d1:remote`)과 세 표 `count(*)` 확인, 배포 뒤 결제 화면이 그대로이고 `gpt.js` 요청이 0건인지, 스위치를 켜기 전 PRD 6절 세 항목(동의 배너 광고 항목·처리방침 개정·아동 신호)과 Ad Manager 광고 단위·SSV 주소 등록·광고 한 편으로 건수 1 증가 확인, 판정 전 기준선(GA4 지난 4주), GA4 사용자 정의 측정기준 `surface`·`locale`·`reason` 과 주요 이벤트 `reward_ad_start`, 판정 기간 중 날마다 (가)(나)(다)가 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다. TC·AC 가 없고 앞 lite 에픽 선례(omikuji-draw 는 머지 뒤 PR #642 로 옮겼다)와 같다.
  - 이 도구(Google Ad Manager)를 하네스 등록부(`integrations.md`)에 올리는 일은 에픽을 닫기 전에 대화 세션이 `/capture-knowledge` 로 한다(ADR 2.11).
- 상류 확인 요청:
  1. (PO) ADR-0037 N절과 테스트 계획은 「TASK-0a 가 ADR N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (QA, 테스트 계획 N절 확인 요청 아홉의 답) `context/TASK-0d.md` 4절에 적었다. 1·6·7·8 은 Source 에서 자리를 확인했거나 구현 task 2절이 그 꼴을 지키게 했고, 2·3·4·5·9 는 TASK-0a 기록을 따른다.
- 남은 위험:
  - GPT 웹 보상형에 `custom_data` 를 싣는 API 와 웹 보상형 SSV 서명 꼴은 무인 권한으로 확인하지 못할 수 있다. 그때 구현은 ADR 가정대로 서고 시험(대역)은 green 이지만 운영에서 열리지 않을 수 있다. 스위치를 켜기 전 운영 점검(ADR 2.11)이 건수 1 증가로 확인하고, 그 전까지 결제 모드라 사용자 영향은 없다.
  - 운영 CSP 가 GPT·광고 도메인을 막으면 광고 모드에서 늘 `unsupported` 다. TASK-0a 가 코드 자리를 적고 운영 응답은 스위치를 켜기 전 운영 점검이 본다.
  - TASK-0d 머지부터 TASK-2 머지까지 앞 에픽 인수 시험의 이벤트 키 집합·`'reward_card'` 기대값 단언이 CIC-0002 에서 red 다(비필수).
  - TASK-3 은 페이지 셋과 결제 화면 공통 함수를 고치고 TC 여섯을 가진다. 한 워커 세션(3600초 상한)에 끝나지 않으면 needs_human 으로 멈추고, 결과·궁합 화면과 결제 화면을 두 PR 로 나누는 재계획을 한다(lite 묶음 상한이 다섯이라 새 task 자리가 없다).
  - 이관 번호 `0011` 이 다른 에픽과 겹치면 머지 때 다시 매긴다(ADR-0037 Risks).
