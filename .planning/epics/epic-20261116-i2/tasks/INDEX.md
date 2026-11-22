<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: epic-20261116-i2
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
related:
  - .planning/epics/epic-20261116-i2/context/TASK-0a.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
  - .planning/epics/epic-20261116-i2/context/TASK-1.md
  - .planning/epics/epic-20261116-i2/context/TASK-2.md
  - .planning/epics/epic-20261116-i2/context/TASK-3.md
supersedes: null
superseded-by: null
---

# epic-20261116-i2 — Task Index

## 1. 개요

교차운세 세부형 증분 2 다(lite 경로, ADR-0045·UXDR-0037·UXDR-0035). 앞 증분이 만든 세부형 문장이 맞다고 느껴지는지 재기 위해 먼저 필요한 일만 한다. 성격 특징이 모두 소축 문장인 결과(표본 311명 꼴)의 반응 항목 마지막 자리를 성격 설명의 세부형 문장으로 바꾸고(REQ-001), 반응 항목이 그려질 때 `reaction_view` 를 보내며 세부형 문장 반응에 `variant` 를 달고(REQ-002), 운영 반응 집계가 세부형별로 세게 하고(REQ-003), 유형 페이지 32장의 성격·재물운 문장 겹침을 덮어쓰기 표로 정리하며 유형 페이지와 나눌 수 없는 대유형 결과가 같은 문장을 읽게 하고(REQ-004), 공유 그림 기준 해시를 고정 Node 판(22.23.4)에서 다시 뽑고(REQ-006), 기존 인수 시험이 통과하게 한다(REQ-007). 결과 읽기의 문장·출처·궁합·공유 그림·결정성은 바꾸지 않는다(REQ-005). 배포는 운영자가 ADR-0045 2.7 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0045 2.4·2.5·2.6·6절 발췌, 확인 항목, 기준 파일 다시 뽑기), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 공통 규칙과 TC 원문 아홉, 기존 시험 고치기 규칙), [context/TASK-1.md](../context/TASK-1.md)(ADR-0045 2.1~2.3, UXDR-0037), [context/TASK-2.md](../context/TASK-2.md)(ADR-0045 2.4, 화면 명세 02), [context/TASK-3.md](../context/TASK-3.md)(영어 문장, 통합 확인, 배포 요약 값)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261116-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261116-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0045 N절 확인 항목을 답하고, 스텁·시험 도움을 두며, 회귀 기준 파일을 고정 Node 판(22.23.4)에서 B 기준으로 다시 뽑는다 | blocked | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 아홉을 인수 테스트로 쓰고, 기존 인수 시험의 반응 항목·`variant`·유형 페이지 문장 단언을 새 규칙을 받는 꼴로 미리 고친다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 항목 답·스텁·시험 도움·새 기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 반응 항목 마지막 자리를 성격 설명의 세부형 문장으로 바꾸고, `reaction_view` 를 보내며, 세부형별 반응 집계를 만든다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 유형 페이지와 나눌 수 없는 대유형 결과가 같은 `typePageSentences` 를 읽게 하고 Key 를 달며, 한국어 겹침 문장을 새로 쓴다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 영어 유형 페이지 겹침 문장을 쓰고 겹침 0·바뀌지 않음·기존 인수 시험 통과를 마지막으로 확인한다 | todo | TASK-0m, TASK-1, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (확인 항목·스텁·시험 도움·새 기준 파일)
  ↓
TASK-0d (TC 001~009 인수 테스트, 기존 시험 미리 고치기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (반응 자리·reaction_view·집계)  ‖  TASK-2 (유형 페이지 연결·Key·한국어 문장)
  ↓
TASK-3 (영어 문장·통합 확인)
```

- TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-2 → TASK-3). TASK-3 은 통합 흐름 task 라 TASK-1·2 에 기댄다.
- TASK-0m 다음 줄에 TASK-1·TASK-2 가 나란히 선다.
- 영향 경로를 나눴다. TASK-1 은 `apps/web/server/result-view/reaction-items.ts`·`apps/web/lib/analytics/events.ts`·`apps/web/components/reactions/`·`apps/web/server/metrics/subtype-tally.ts`·`apps/web/scripts/ops/reaction-tally.ts`, TASK-2 는 `packages/narrate/src/subtypes/type-page-fixes-ko.ts`·유형 페이지(`apps/web/server/type-pages/`·`apps/web/app/[locale]/type/`·`apps/web/components/type-pages/`)·`apps/web/server/result-view/subtype-reading.ts`·`apps/web/server/results/korean-sentences.ts`, TASK-3 은 `type-page-fixes-en.ts` 만 고친다. 두 task 가 함께 읽는 값(`typePageSentences`·`typePageFixTargets`·`TYPE_PAGE_FIXES` 와 ko·en 빈 자료 파일 둘, `selectReactionItemsFor` 스텁과 호출처 교체, `variant` 허용 셋, 시험 도움)은 TASK-0a 가 미리 둔다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 아홉을 모두 쓴다. 머리 단언과 공통 규칙은 `context/TASK-0d.md` 2절이다.

| task | tested-by TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 001 | integration | `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts`(0d) |
| TASK-1 | 002 | integration | `integration_test/acceptance/epic-20261116-i2/reaction-save.test.ts`(0d) |
| TASK-1 | 003 | widget | `test/acceptance/epic-20261116-i2/reaction-view-events.test.tsx`(0d) |
| TASK-1 | 004 | integration | `integration_test/acceptance/epic-20261116-i2/tally-by-subtype.test.ts`(0d) |
| TASK-3 | 005 | integration | `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts`(0d) |
| TASK-2 | 006(baseline green) | golden | `test/acceptance/epic-20261116-i2/regression.test.ts`(0d) |
| TASK-3 | 007(baseline green) | golden | `test/acceptance/epic-20261116-i2/node-pin-and-share-hash.test.ts`(0d) |
| TASK-3 | 008(baseline green) | integration | `integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts`(0d) |
| TASK-3 | 009(baseline green) | widget | `test/acceptance/epic-20261116-i2/result-checkout-events.test.tsx`(0d) |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261116-i2/env.test.ts`·`test/acceptance/epic-20261116-i2/env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261116-i2-001, UX-epic-20261116-i2-01 | TASK-1 V2·V3(TC-001·002). 호출처 스텁은 TASK-0a V4 |
| REQ-epic-20261116-i2-002 | TASK-1 V2·V3(TC-003) |
| REQ-epic-20261116-i2-003 | TASK-1 V2·V3(TC-004) |
| REQ-epic-20261116-i2-004, UX-epic-20261116-i2-02 | TASK-2 V2·V4(한국어. TC-006 은 V3)와 TASK-3 V2·V3(TC-005) |
| REQ-epic-20261116-i2-005 | TASK-2 V3·TASK-3 V4(TC-006 결정성·화면·궁합·공유 그림. 반응 쪽은 TASK-1 V5) |
| REQ-epic-20261116-i2-006 | TASK-0a V3(기준 파일을 고정 판에서 뽑음)와 TASK-3 V3(TC-007) |
| REQ-epic-20261116-i2-007 | TASK-3 V4(TC-008·009, 인수 시험 전체). 시험 미리 고치기는 TASK-0d V4 |
| AC-epic-20261116-i2-001~008 | TC-001~008 이 `verifies` 로 잇는 위 task V |
| EVT-epic-20261116-i2-01·02(`observes`) | TC-003. 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |
| EVT-epic-20261116-i2-03·04·05(`observes`) | TC-009. 작성은 TASK-0d |

테스트 계획의 TC 아홉(001~009)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 아홉 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-006·007·008·009 다. PRD REQ 일곱은 모두 scope in 이고 각각 TASK-0a·1·2·3 의 `implements` 에 있다. must AC 여섯(001·002·003·006·007·008)과 should AC 둘(004·005)이 모두 task V 에 있다. 화면 명세 둘은 TASK-1·2 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 새로 쓴 계획이다(S4a 반복 1, 2026-11-19). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. 입력 매니페스트의 승인 blob(PRD 2272cae, ADR-0045 561766e, UXDR-0035 8e2f3cf·UXDR-0037 816ff62, 테스트 계획 f66606a, keys.md f2b55bf, 화면 명세 efa2189·ce944f1, analytics-spec 0d7c688, release.json e4ecbc2)에 맞췄다. 이 세션은 Source 를 읽었고 코드는 돌리지 못했다.
- 게이트 밖 task 는 다섯(0a·0d·1·2·3)으로 lite 상한에 찼다. TASK-0b 는 두지 않는다(lite). 인수 테스트 경로가 QA 소유라 TASK-0d(QA)가 `authors` 로 자동 TC 아홉을 가진다(`plan-qa-03`). 테스트 계획이 integration 층을 TC 넷에 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다.
- 테스트 계획과 다르게 정한 것(사람, S4a 승인 때 볼 것):
  1. 변경 목록 파일 경로: 테스트 계획은 `apps/web/test-support/__fixtures__/epic-20261116-i2-changed-expectations.json` 이다. 그 경로는 엔지니어 소유라 QA 작성 task 가 쓰지 못해(`foreign_owned`) `test/acceptance/epic-20261116-i2/support/changed-expectations.json` 으로 옮겼다. 칸 꼴과 TC-008 의 관측 결과는 같다.
  2. 시험 수정 요청 task((바))를 두지 않았다. 게이트 밖 task 상한 때문이다. TASK-0a 가 `selectReactionItemsFor` 를 지금 규칙 그대로인 스텁으로, `typePageFixTargets` 를 실제로 먼저 두고 TASK-0d 가 그것으로 기존 인수 시험(반응 항목·`variant`·허용 셋·고칠 위치의 문장 글)을 미리 고친다. 고친 시험은 스텁일 때와 실제 규칙일 때 모두 통과해야 한다. 이렇게 알 수 없는 시험(문장 글을 글자로 단언한 앞 에픽 시험)이 TASK-1·2·3 에서 새로 깨지면 그 task 가 `needs_test_fix` 로 멈추고 사람이 QA 시험 수정 task 를 더하는 재계획을 정한다.
  3. 기준 파일은 테스트 계획 4절의 「첫 작성 task 가 뽑는다」 대신 TASK-0a 가 뽑는다. 덤프 스크립트와 기준 파일 경로(`apps/web/`)가 엔지니어 소유라서다. 앞 증분과 같은 순서(새 파일·시험 도움만 고친 상태에서 뽑고 그 뒤에 운영 파일 스텁)를 쓴다.
  4. 구현 task 순서는 ADR-0045 N절 (가)~(바) 를 셋으로 묶었다. (가)(나)(다)는 TASK-1(반응 자리·`reaction_view`·집계), (라)(마)는 TASK-2(한국어)·TASK-3(영어)이다. 문장은 로캘별 자료 파일(`type-page-fixes-ko.ts`·`-en.ts`)로 나눠 두 task 의 영향 경로가 겹치지 않게 했다. `TYPE_PAGE_FIXES` 는 두 파일을 모은 값이다(ADR 6절 시그니처 그대로).
  5. ADR 6절이 `apps/web/components/type-pages/ux-key.ts` 로 적은 유형 페이지 Key 도우미는 Source 에서 `apps/web/server/type-pages/ux-key.ts` 로 확인했다. TASK-0a 확인 1 이 다시 적는다.
  6. `ANALYTICS_PARAM_VALUES.variant` 를 `SUBTYPE_CODES` 로 넓히는 일은 ADR 이 TASK-1 몫으로 적었지만 TASK-0d 가 앞 시험을 미리 고치려면 먼저 있어야 해서 TASK-0a 로 옮겼다. 이벤트 `reaction_view` 는 TASK-1 이 더한다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」(`plan-infra-07`): 필수 체크 CIC-0001 은 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다(ADR-0045 7절). 모든 task 의 CIC-0001 확인이 그 다섯 명령이다. vitest 판의 제외 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002(리포트 업로드 단계 포함)가 이미 있고 두 job 이 `actions/setup-node` 의 `node-version-file: .nvmrc`(22.23.4)를 쓴다. ADR-0045 7절이 새 job·새 CIC 를 두지 않고 Node 판 한 줄만 필요할 때 바꾼다고 적었는데 지금 이미 맞아 바꿀 것이 없다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0045 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었다. 이 계획의 task V 명령 접두는 `corepack pnpm test`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`git diff --stat`·`git grep`·`gh pr list`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`node apps/web/scripts/dump-subtype-regression.ts`·`node --version` 이다. 정본 allowlist 가 이 `node …`·`git grep` 접두를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 해당 `Bash(node apps/web/scripts:*)`·`Bash(node --version:*)`·`Bash(git grep:*)` 를 더한다. TASK-0a 는 Node 22.23.4 를 골라 쓰는 명령이 필요할 수 있다(`.tool-versions`·`asdf`).
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새로 붙이는 외부 도구가 없다. 웹은 기존 Cloudflare Workers + OpenNext 와 D1, 지표는 기존 GA4 장치 그대로다. 그래서 `stack_references:` 에 등록부 절차 문서를 넣지 않았다. GA4 속성의 사용자 정의 측정기준 `variant` 추가는 운영자 몫이다(ADR-0045 2.7 의 4).
- 사람 대기:
  - 운영 배포: ADR-0045 2.7 체크리스트(`deploy-checklist.md`)로 운영자가 한다(S6 는 열리지 않는다). 파일을 만드는 task 는 두지 않았다(TC·AC 가 없다). TASK-3 이 요약 값을 `impl/TASK-3.md` 에 남긴다.
  - 상류 확인 요청(ADR-0045 N절 네 개): 「반응 보급률의 분모」(`[S0]`, 항상 열려 있다)는 판정 해석 문제라 계획이 막지 않는다. 「반응 후보가 없을 때」·「나눌 수 없는 대유형 반응 항목의 글」·「유형 페이지 문장이 공용 목록과 다를 때」는 조건부이고 TASK-0a V5 의 (1)·(3)·(2)에서 사실이 드러날 때 연다(워커는 `BLOCK_REASON=spec_gap` 으로 멈춘다).
- 남은 위험:
  - TASK-0a 는 확인 8개·시험 도움 넷·덤프 스크립트·기준 뽑기·스텁을 함께 맡아 한 워커 세션(3600초)에 끝나지 않을 수 있다. 끝나지 않으면 batch 단위로 끊어 `needs_human` 으로 멈춘다.
  - 공유 그림 sha256(TC-006·007)은 기준을 뽑은 환경과 시험 환경의 글꼴·렌더러가 같아야 한다. 같은 Node 판인데 macOS 와 Linux CI 의 해시가 갈리면 해시 칸을 플랫폼별로 두지 않고 task 가 멈춘다(ADR-0045 2.5). CI 에서 기준을 뽑는 별도 job 은 workflow 를 더하는 일이라 이 계획이 정하지 않았다.
  - TASK-2·3 은 겹침 문장을 새로 쓴다. 고칠 위치 수는 TASK-0a 가 센다(ADR-0045 는 64벌 안팎으로 추정). 많으면 유형 단위로 끊는다. 문장의 뜻이 맞는지는 시험이 보지 못하고 PR 검토와 배포 체크리스트가 본다.
  - 마지막 반응 항목을 세부형 문장에 내준 결과에서 그 항목에 이미 저장된 반응은 화면에서 빠지고 epic-20261115 계열 지표의 반응 기회가 그만큼 준다. 시험으로 두지 않았고 판정 기록이 함께 적는다.
