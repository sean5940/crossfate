<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-01
last-reviewed: 2026-12-13
status: active
epic-key: auto-deploy-s6-i2-redo
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
related:
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0d.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-1.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-2.md
supersedes: null
superseded-by: null
---

# auto-deploy-s6-i2-redo — Task Index

## 1. 개요

앞 증분이 만든 배포 실행기(`apps/web/scripts/release/`, ADR-0043)의 차례는 그대로 두고 ADR-0058 의 넷을 더한다. 첫째, 운영 반영 한 번에 실린 에픽 병합마다 기록과 리포트 줄을 낸다(`finishRelease`). 둘째, 기록을 GA4 Measurement Protocol 로 보내 측정 스냅샷에 잇는다. 셋째, 사전 점검이 Workers·D1 쓰기 권한과 미리보기 설정을 본다. 넷째, 앞 증분 발견 열셋을 정해진 꼴로 닫는다. 화면이 없다. 인수 시험은 메모리 대역 위에서 차례 전체를 돌린다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용):
  - [context/TASK-0a.md](../context/TASK-0a.md): 결정 문장, 6절 시그니처 전문, 심볼별 task 배정, 시험 세계 동작, CI 체크, S4a 가 본 Source 값, 확인 항목.
  - [context/TASK-0d.md](../context/TASK-0d.md): 테스트 계획 공통 규칙, 실행 환경, 회귀 보존, 앞 증분 TC 고침, 파일 배치.
  - [context/TASK-1.md](../context/TASK-1.md): ADR-0058 2.2~2.8·관문 길, 자동 TC 열넷 원문.
  - [context/TASK-2.md](../context/TASK-2.md): 2.1·2.6·2.7·2.9·N절 하네스 쪽 일, TC-008·016 원문.
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync auto-deploy-s6-i2-redo     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify auto-deploy-s6-i2-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0058 6절의 새 심볼과 바뀐 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 상수와 시험 세계는 실제로 채우며 ADR N절 확인 항목을 적는다 | done | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열넷을 인수 테스트로 쓰고 env 시험을 두며 앞 증분 인수 TC 둘의 깨질 단언을 미리 푼다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·시험 세계·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 실행기 부품(측정 보내기·병합 찾기·지우는 이관 판별·사전 점검 다섯 항목·감시 시간 제한)을 채우고 배포 차례 끝에 finishRelease 를 이어 실린 병합마다 기록과 리포트 줄을 낸다 | dropped | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | Cloudflare 어댑터에 권한 확인과 배포 목록을 채우고 CLI 가 --epic·--env 를 받아 실제 git·GA4 의존과 --record 새 칸을 잇는다 | done | TASK-0m | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·상수·시험 세계·확인 기록)
  ↓
TASK-0d (TC 001~007·009~015 인수 테스트, env 시험, 앞 증분 TC 둘 고침)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (실행기 부품과 차례 끝맺음)  ‖  TASK-2 (Cloudflare 어댑터·CLI)
```

- TASK-0m 뒤 사슬은 하나다. TASK-1·2 는 서로 기대지 않는다. TASK-2 는 TASK-0a 가 export 한 심볼만 쓴다.
- 같은 파일을 둘이 함께 고치지 않게 나눴다. `apps/web/scripts/release/` 에서 파일을 이렇게 나눴다.
  - TASK-1: `measurement.ts`·`git-log.ts`·`migration-kind.ts`·`doctor.ts`·`watch.ts`·`finish.ts`·`run.ts`·`promote-stage.ts`(필요하면 `stages.ts`)·`__tests__/release-i2.test.ts`·`__tests__/finish-promote.test.ts`.
  - TASK-2: `cloudflare-target.ts`·`cli.ts`·`__tests__/cloudflare-i2.test.ts`·`__tests__/cli-i2.test.ts`.
  - 여러 task 가 함께 쓰는 타입·상수·시험 세계는 TASK-0a 가 먼저 둔다(`context/TASK-0a.md` 3절).

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열넷을 모두 쓴다. 모든 파일은 `test/acceptance/auto-deploy-s6-i2-redo/` 아래다. 파일 머리 공통 단언은 TASK-0a 가 채운 값만 견준다(`plan-qa-07`).

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 009·011·012·013·014 | integration | `modules.test.ts`(0d) | `MEASUREMENT_*`·`HYPOTHESIS_PARAMS`·`SECRET_ENV_NAMES`·`RELEASE_CONDITION_PATH`(TASK-0a) |
| TASK-1 | 015(baseline green) | widget | `checkout.test.tsx`(0d) | `CHECKOUT_PURCHASE_BUTTON_KEY`(앞 증분) |
| TASK-1 | 001~007 | integration | `run.test.ts`(0d) | 시험 세계·`HYPOTHESIS_PARAMS`(TASK-0a) |
| TASK-1 | 010 | integration | `finish.test.ts`(0d) | 시험 세계(TASK-0a) |
| TASK-2 | 008·016 | device_manual | 없음(배포 뒤 서명, post_deploy) | - |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-auto-deploy-s6-i2-redo-001(병합마다 사람 대기 없이 운영 반영, 에픽마다 기록) | TASK-1(TC-001·010·011), TASK-2(`--epic`·실제 git, TC-016 서명) |
| REQ-002(되감기 지점 뒤·코드 앞 이관 전부, 지우는 이관 표시) | TASK-1(TC-002·012) |
| REQ-003(기록·적용 실패 시 운영 코드 그대로) | TASK-1(TC-003) |
| REQ-004(스모크가 결제 화면까지, 실패 시 운영 그대로) | TASK-1(TC-004, 회귀 TC-015) |
| REQ-005(감시 상한 뒤 코드만 되돌림) | TASK-1(TC-005·014, V4 되돌릴 판 찾기) |
| REQ-006(사전 점검 권한 범위) | TASK-1(TC-006·013), TASK-2(`checkPermissions` V1) |
| REQ-007(배포 기록이 측정 스냅샷에) | TASK-1(TC-007·009·010), TASK-2(`--env`·`--record`, TC-016 서명) |
| REQ-008(target none 진행 중 에픽 옮기기) | TASK-2(TC-008 서명. Product 쪽 쓰기는 사람 대기) |
| AC-auto-deploy-s6-i2-redo-001~008 | 위 TC 가 `verifies` 로 잇는 task V. must AC 여덟이 모두 task V 에 있다 |
| EVT-auto-deploy-s6-i2-redo-01·02(`observes`) | TC-001·004·005·006·007·009·010(01), 002·003·007·009·010(02). 작성은 진입 웨이브 TASK-0d |
| EVT-auto-deploy-s6-i2-redo-03·04(`observes`) | TC-015. 작성은 TASK-0d |

- 테스트 계획의 TC 열여섯(001~016)이 모두 어느 task 의 V 에 있다.
- 자동 TC 열넷은 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-015 하나다.
- device_manual 둘(008·016)은 `authors` 없이 TASK-2 의 `tested-by` 에서 배포 뒤 서명을 기다린다(`phase: post_deploy` 라 S5 를 막지 않는다).
- PRD REQ 여덟은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(다음 증분)은 비었다.

## N. Notes

- 2026-12-13 다시 계획(S4a 다시 열림, 반복 1). 입력 사본에 `findings/` 가 없다.
  - 상류가 12-02 계획 때와 같다. 매니페스트의 `git_blob` 다섯(PRD `4380a3a`·ADR-0058 `caddc5e`·analytics-spec `79ee0a5`·release.json `fda076e`·test-plan `6cf577a`)이 brief.md 승인 표와 context 사본 머리 해시와 같다. questions.md 는 여전히 비었다.
  - 다시 열린 까닭: 새로 만든 brief.md 의 S3 대상 `DESIGN.md` blob 이 `afdcae0…` 다. 12-02 계획 때는 `7d659bb…` 였다. 다른 에픽이 공용 `DESIGN.md` 를 또 고쳤다.
  - 이 에픽의 상류 문서는 바뀌지 않았다. 화면이 없어(PRD 3절, brief 4절 「화면 명세가 없다」) `DESIGN.md` 변경이 task 에 닿지 않는다.
  - 그래서 task 파일과 context 사본을 고치지 않았다. task 본문은 박제다. 이 INDEX 의 `last-reviewed` 와 이 줄만 고쳤다.
  - 상태는 그대로다. TASK-0a·0d·0m·2 는 done 이고 TASK-1 은 시간 상자로 뺐다(dropped). S4b 에 남은 task 가 없다.
  - 뺀 TASK-1 몫(AC-001~007)을 이 에픽에 다시 두지 않았다. 까닭은 12-02 줄과 같다. 미룸 기록(WVR `defer: timebox`)이 S5 에서 제외로 세고 다음 증분 에픽이 맡는다(ADR-0053). 다시 두려면 사람이 정한다.
  - 드레인 설정 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 열지도 고치지도 않았다.
- 2026-12-02 다시 계획(S4a 다시 열림, 반복 1). 입력 사본에 `findings/` 가 없다.
  - 다시 열린 까닭: brief.md 의 S3 대상에 프로젝트 `DESIGN.md`(blob `7d659bb…`)가 들었다. 그 파일은 다른 에픽(epic-20261119-i4-redo S3)이 2026-12-02 에 고쳤다.
  - 이 에픽의 상류는 그대로다. PRD·ADR-0058·analytics-spec·release.json·test-plan 의 blob 이 첫 계획의 context 사본 머리 해시와 같다. questions.md 는 여전히 비었다. 화면이 없어 DESIGN.md 변경이 task 에 닿지 않는다.
  - 그래서 task 파일·context 사본을 고치지 않았다. task 본문은 박제다. 이 INDEX 의 상태 칸과 sync 명령 줄만 지금 파일에 맞췄다.
  - 지금 상태: TASK-0a·0d·0m·2 는 done 이다. TASK-1 은 시간 상자가 2026-12-02 에 뺐다(dropped, N절 「시간 상자로 뺌」).
  - TASK-1 몫을 새 task 로 다시 두지 않았다. 미룬 AC 001~007 은 미룸 기록(WVR `defer: timebox`)으로 S5 에서 제외로 세고 다음 증분 에픽이 맡는다(ADR-0053 시간 상자·다음 증분). 같은 에픽에 다시 두면 그 자름을 되돌린다.
  - 커버리지 표는 첫 계획 그대로다. REQ-002~005 와 AC-001~007 의 V 는 dropped 인 TASK-1 에 남아 있다. S5 는 이 AC 를 미룸 기록으로 제외한다. S4b 에 남은 task 가 없다.
- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 는 비어 `[S3]` 질문이 없다. 앞 증분 Q-auto-deploy-s6-01·02 의 답 (나)·(나)를 PRD·ADR 이 그대로 잇는다.
- TASK-0b 를 두지 않았다(ADR-0069). 인수 테스트는 TASK-0a(엔지니어)가 아니라 QA task TASK-0d 가 쓴다.
  - 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다. 앞 증분 auto-deploy-s6 와 같은 구성이다.
  - TASK-0d 는 TASK-0a 에 기대고 `authors` 로 자동 TC 열넷을 가진다(`plan-qa-03`). 스물을 넘지 않아 TASK-0p 로 나누지 않는다.
- TASK-0d 를 만든 까닭은 둘이다. 테스트 계획이 integration 층을 TC 열셋에 배정했다(`plan-qa-05`). 그리고 인수 테스트를 QA 가 쓴다.
- TASK-0c 를 만들지 않았다. Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0058 7절은 새 job·새 CIC 를 두지 않는다.
- 구현 task 를 둘로 나눈 까닭(increment_check 경고 대상): 맡는 층이 다르고 영향 경로가 겹치지 않는다.
  - TASK-1 은 메모리 대역 위에서 도는 실행기 안쪽(부품 모듈과 차례 끝맺음)이다. 자동 인수 TC 열넷이 모두 여기서 green 이 된다.
  - TASK-2 는 실제 Cloudflare API·CLI 바깥 층이다. 고정 출력 대역의 비인수 시험으로만 확인하고 TASK-1 에 기대지 않아 나란히 돈다.
  - 부품과 끝맺음은 한 task 로 묶었다. 끝맺음 TC 가 부품 심볼에 기대 나누면 한 줄로 이어질 뿐이다. 어림잡은 제품 코드는 900줄 안팎이라 한 세션 상한(1,200줄) 안이다.
  - 게이트를 뺀 묶음은 넷(0a·0d·1·2)이라 상한 안이다.
- TASK-0a 의 V1 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0058 7절). 인수 경로 TC 를 green 으로 보는 V(TASK-1)는 그 경로를 직접 지정해 돌린다.
- 앞 증분 인수 시험 TC-auto-deploy-s6-011·001: 테스트 계획 5절은 「동작을 바꾸는 task 가 같은 PR 에서 기대값을 고친다」 고 적었다.
  - 그 경로는 QA 소유라 엔지니어 task 가 고치면 `scope_violation` 이다. 그래서 TASK-0d 가 바뀐 동작 전후 모두에서 서는 꼴로 미리 고친다(`context/TASK-0d.md` 4절).
  - TASK-0a 머지와 TASK-0d 머지 사이에는 TC-auto-deploy-s6-011 이 red 다(`warnings` 칸). CIC-0002(비필수)에서만 돌아 머지를 막지 않는다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크다. 이 세션은 읽지도 고치지도 않았다(`--restricted` 라 링크 대상을 열 수 없다. 처리 절차 3 「있으면 읽기만 하고 고치지 않는다」).
  - ADR-0058 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었다. 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다.
  - task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm typecheck`·`git diff --stat`·`gh pr list`·`rg`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 앞 증분과 같다. 정본 allowlist 가 이 가운데 하나를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다.
  - `tc_runners` 의 `wrap`·`prepare` 는 새로 둘 일이 없다. 시험이 에뮬레이터·로컬 서버·브라우저·네트워크를 쓰지 않는다.
  - 새 외부 도구가 없다. Cloudflare(Workers·D1)·GA4 는 등록부의 기존 줄이다. Measurement Protocol 은 GA4 줄의 서버 쪽 수집 길이고 비밀 하나(`GA4_MP_API_SECRET`)가 는다. 등록부 절차 문서는 각 task N절 `stack_references:` 로 워커에 넘긴다(cloudflare-workers.md·firebase-gcp.md·integrations.md).
- 웹 venture 기본 task 셋(SEO 파일·지표 동의 배너·바닥 법적 링크)을 두지 않았다. `plan-infra-08` 은 release.json target 이 none 이 아닌 에픽에 이 셋을 요구한다.
  - 이 에픽은 공개 페이지·메타·동의 배너·법적 링크를 바꾸지 않는다(PRD 3·5절, analytics-spec 2절). 그 파일·배너·링크는 seo-geo-aeo·epic-20261102 와 처리방침 에픽이 이미 main 에 두었다.
  - 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
  - 정본 `gates` 마지막 줄 운영 빌드(`build.command`)와 `seo_static.py`·`ui_lint.py` V 도 두지 않았다. 앱이 Workers SSR 이라 `seo_static.py` 가 요구하는 정적 `index.html` 이 `.open-next` 에 없고 화면 코드를 바꾸지 않는다. 앞 증분과 같은 판단이다. `ultra.config.json` 은 이 세션이 고칠 수 없다.
- 렌더 스냅숏: 화면과 골든이 없다.
- 사람 대기:
  - 상류 확인 요청 1(ADR-0058 N절): 운영 반영 관문(`release.promote_gate`·`critical_paths`)과 REQ-001 「사람 승인 없이」 가 부딪친다. 실행기 코드는 답과 상관없이 같다. 그래서 S4b 를 막지 않는다. 답에 따라 관문이 잡은 병합은 `on_time=no` 다.
  - 상류 확인 요청 2(ADR-0058 N절): AC-008 의 Product release.json 27개는 Source 워커가 바꿀 수 없다. 답과 하네스 쪽 일 5 가 끝나야 TC-008 을 서명할 수 있다.
  - 하네스 쪽 일 1~5(ADR-0058 N절):
    1. `--record` 의 `epics[].report` 를 에픽별 리포트로 옮기기.
    2. `--epic`·`--approvals` 넘기기와 `GA4_MP_API_SECRET` 허용.
    3. S7 이 Measurement Protocol 이벤트를 세는지 확인.
    4. `deploy_doctor` 다섯 항목.
    5. release.json 27개 쓰기와 S6 재실행 막기.
    - TC-016 은 1·2·3 이 끝나야 선다.
  - 첫 실행 전 준비(ADR-0058 2.9 준비 1~4): 토큰 권한, 미리보기 D1 과 `env.preview`·`release.config.json` 채우기, GA4 API secret, GA4 맞춤 측정기준 다섯. 준비 2 전에는 사전 점검 5번(미리보기 설정)이 멈춘다(안전한 쪽).
  - device_manual TC-008·016 의 배포 뒤 서명(`phase: post_deploy`).
  - 판정 기간 중 주 1회 운영자 기록(ADR-0058 2.9).
- 상류 확인 요청(S3 산출물):
  1. release.json 의 `adr` 칸이 `ADR-9001` 이다. ADR 은 `0058` 로 번호가 붙었다(ADR-0058 N절 「번호를 붙일 때 함께 바뀌어야 한다」). 배포 설계 판정에는 영향이 없다.
  2. 테스트 계획 N절이 ADR-0058 에 알린 다섯은 각 task 사본에 기본 갈래로 옮겼다(`context/TASK-0a.md` 3절, `context/TASK-1.md` 3·4·6절). 다섯은 대역 시계 시작 시각, 운영 반영 실패 시 `halted`, `FinishInput.result` 의 `migrationEvent`, `WATCH_REQUEST_TIMEOUT_MS` 의 쓰는 자리, SQL 대소문자다.
- 남은 위험:
  - 대역 시험은 실제 Cloudflare 권한 API·배포 목록·버전 꼬리표·Measurement Protocol 수신을 보지 못한다. 첫 실제 실행의 `deploy_doctor` 줄과 TC-016 서명이 본다.
  - 병합 커밋 제목 꼴이 바뀌면(머지 방식 변경) 함께 실린 에픽이 기록되지 않는다(ADR-0058 3절 Risks). TASK-0a 확인 (라)와 TASK-1 V3 가 지금 꼴 둘을 잠근다.
  - TASK-1 의 변경이 TASK-0d 가 고치지 않은 앞 증분 TC 를 깨면 QA 후속 task 가 필요하다(`context/TASK-1.md` 9절).
  - TASK-1 은 한 세션 몫으로 큰 편이다(부품 다섯과 끝맺음). 넘치면 워커가 멈추고 재계획에서 부품을 떼어 낸다.
