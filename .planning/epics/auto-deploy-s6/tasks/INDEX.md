<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: auto-deploy-s6
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
related:
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6/context/TASK-0d.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
  - .planning/epics/auto-deploy-s6/context/TASK-2.md
  - .planning/epics/auto-deploy-s6/context/TASK-3.md
supersedes: null
superseded-by: null
---

# auto-deploy-s6 — Task Index

## 1. 개요

main 병합 뒤 S6 가 사람 승인 없이 미리보기 배포·스모크·운영 D1 이관(되감기 지점 기록 뒤, 코드보다 먼저)·운영 반영·감시를 잇게 하는 배포 실행기(`apps/web/scripts/release/`)를 만든다(lite 경로, ADR-0028·ADR-0043). 화면이 없다. 실행기는 wrangler·브라우저·시계를 포트 뒤에 두어 인수 시험이 메모리 대역 위에서 차례 전체를 돌린다. 저장소 규칙(AGENTS.md)도 2026-11-18 결정으로 바꾼다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0043 결정 문장·6절 시그니처 전문·심볼별 task 배정·S4a 가 본 Source 값과 확인 항목·CI 체크), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 공통 규칙·실행 환경·파일 배치), [context/TASK-1.md](../context/TASK-1.md)(2.3·2.4·2.6·2.7·2.8, TC-008~012), [context/TASK-2.md](../context/TASK-2.md)(2.2·2.4~2.7, TC-001~007), [context/TASK-3.md](../context/TASK-3.md)(2.4·2.9·2.11, TC-013·014)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync auto-deploy-s6     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify auto-deploy-s6   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0043 6절의 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 값(라벨·상수·감시 경로·구매 버튼 키·옛 규칙 문장)과 시험 세계(`createReleaseTestWorld`)는 실제로 채우며 ADR N절 확인 항목을 Source·하네스에서 확인해 적는다 | done | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열셋을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 둔다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·시험 세계·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 스모크 판정·감시 루프·사전 점검·기록과 리포트 줄·비밀 가리기·AGENTS 규칙 검사를 채우고 AGENTS.md 에 2026-11-18 결정을 적으며 브라우저 스모크 드라이버를 둔다 | done | TASK-0m | 4 |
| [TASK-2](./TASK-2.md) | 배포 차례 `runRelease` 와 이관 단계 `runMigrateStep` 을 채워 사전 점검 → 빌드 → 미리보기 → 스모크 → 되감기 지점 → 이관 → 운영 반영 → 감시 → 스스로 되돌림 순서와 멈춤 규칙을 세운다 | todo | TASK-0m, TASK-1 | 4 |
| [TASK-3](./TASK-3.md) | wrangler 위의 실제 배포 대상 `createCloudflareReleaseTarget` 과 명령줄 진입(`release:run`·`release:doctor`·`release:migrate`)·`release:build`·미리보기 Worker 환경 `env.preview` 와 배포 체크리스트를 둔다 | done | TASK-0m | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·상수·시험 세계·확인 기록)
  ↓
TASK-0d (TC 001~013 인수 테스트, env 시험)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (순수 함수·AGENTS.md)  ‖  TASK-3 (wrangler 어댑터·CLI·env.preview·체크리스트)
  ↓
TASK-2 (runRelease 차례)
```

- TASK-1·TASK-3 은 이미 done 이다. 남은 구현 task 는 TASK-2 하나다.

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1 → TASK-2). TASK-2 는 TASK-1 의 함수가 동작해야 TC-001~007 이 green 이 되므로 기댄다. TASK-3 은 TASK-0a 스텁 타입만 쓰고 TASK-1·2 에 기대지 않는다.
- 같은 파일을 둘이 함께 고치지 않게 나눴다. `apps/web/scripts/release/`: TASK-1 은 `preview-smoke.ts`·`watch.ts`·`doctor.ts`·`records.ts`·`redact.ts`·`agents-rules.ts`, TASK-2 는 `run.ts`, TASK-3 은 `cloudflare-target.ts`·`cli.ts`(그리고 `build.mjs`). 루트 `AGENTS.md` 는 TASK-1 만, `apps/web/package.json`·`wrangler.jsonc`·`release.config.json` 은 TASK-3 만 고친다. 비인수 시험은 ADR 가 한 파일(`release.test.ts`)로 적은 것을 task 별 파일 넷으로 나눴다(`it` 이름은 ADR 그대로): `release-world.test.ts`(TASK-0a), `release-records.test.ts`·`release-agents.test.ts`(TASK-1), `release-run.test.ts`(TASK-2), `release-target.test.ts`(TASK-3).

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열셋을 모두 쓴다(N절 「lite 에서 바꾼 것」). 모든 파일은 `test/acceptance/auto-deploy-s6/` 아래다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 009·010·011·012 | integration | `task1-pure.test.ts`(0d) | 라벨 표·`WATCH_*`·`ON_TIME_LIMIT_SECONDS`(TASK-0a) |
| TASK-1 | 008 | integration | `task1-agents.test.ts`(0d) | `AGENTS_RULES_DECIDED_ON`·`AGENTS_RELEASE_RULES`·`AGENTS_RETIRED_RULE`(TASK-0a) |
| TASK-2 | 001~007 | integration | `task2-run.test.ts`(0d) | `createReleaseTestWorld`·`runRelease` 반환 칸(TASK-0a 시험 세계) |
| TASK-3 | 013(baseline green) | widget | `task3-checkout.test.tsx`(0d) | `CHECKOUT_PURCHASE_BUTTON_KEY`(TASK-0a) |
| TASK-3 | 014 | device_manual | 없음(S5 서명, post_deploy) | - |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-auto-deploy-s6-001(병합 뒤 사람 대기 없이 운영 반영까지) | TASK-2(TC-001), TASK-3(`release:run` 이음매, TC-014 서명) |
| REQ-auto-deploy-s6-002(되감기 지점 뒤·코드 앞 이관 전부 적용) | TASK-2(TC-002), TASK-3(wrangler 어댑터), TASK-1(TC-012 sequence) |
| REQ-auto-deploy-s6-003(기록·적용 실패 시 멈춤, 되감기 없음) | TASK-2(TC-003·004) |
| REQ-auto-deploy-s6-004(미리보기 스모크가 결제 화면까지) | TASK-1(TC-009), TASK-2(TC-005), 회귀 TASK-3(TC-013) |
| REQ-auto-deploy-s6-005(감시 상한 뒤 코드만 되돌림) | TASK-1(TC-010), TASK-2(TC-006) |
| REQ-auto-deploy-s6-006(사전 점검) | TASK-1(TC-011), TASK-2(TC-007) |
| REQ-auto-deploy-s6-007(AGENTS.md 규칙) | TASK-1(TC-008) |
| AC-auto-deploy-s6-001~008 | 위 TC 가 `verifies` 로 잇는 task V. must AC 여덟이 모두 task V 에 있다 |
| EVT-auto-deploy-s6-01~04(`observes`) | TC-001·006·007·012(01), 002·003·004·012(02), 013(03·04). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열넷(001~014)이 모두 어느 task 의 V 에 있다. 자동 TC 열셋은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 하나(014)는 `authors` 없이 TASK-3 의 `tested-by` 에서 서명을 기다린다(`phase: post_deploy` 라 S5 를 막지 않고 배포 뒤로 넘긴다). `baseline: green` 은 TC-013 하나다. PRD REQ 일곱은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(진행 중 에픽 옮기기, 이관 종류 표시, 권한 범위 점검)을 구현하는 task 는 없다.

## N. Notes

- 재계획(2026-11-19, 반복 2): TASK-2 가 `dropped` 인데 `run.ts` 의 `runRelease`·`runMigrateStep` 이 아직 TASK-0a 스텁이라 TC-001~007 의 구현 task 가 없었다. 반복 1 은 대체 task TASK-4 를 새로 뒀지만 lite 게이트가 dropped 도 세어 게이트를 뺀 task 가 여섯이 됐다(상한 다섯). 커밋된 TASK-2 파일은 지울 수 없어 TASK-4 를 지우고 TASK-2 를 `todo` 로 다시 열었다. 본문은 그대로이고 워커 확인 셋(빌드 값 검사 위치, 오래된 버전 꼬리표, 스텁 상태)은 `context/TASK-2.md` 7절에 있다. 게이트를 뺀 묶음은 TASK-0a·0d·1·2·3 다섯이다. TASK-2 를 왜 dropped 로 했는지 입력 사본에 기록이 없어 사람이 확인할 일이다(되살린 것이 그 결정과 어긋나면 사람이 다시 정한다). 이 세션은 git·Bash 를 쓸 수 없어 커밋 이력을 보지 못했다. 이 세션 시작 때 `brief.md` 에 미커밋 변경이 있었고 읽기만 했다.
- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 Q-auto-deploy-s6-01·02 는 `[S0]` 이고 답 (나)·(나)가 PRD·ADR 에 반영돼 있다. `[S3]` 질문은 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(omikuji-draw-i3 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열셋을 가진다(`plan-qa-03`). 스물을 넘지 않아 TASK-0p 로 나누지 않는다.
  - 구현 task 가 셋이다(lite 기준은 1~2). 게이트를 뺀 묶음은 다섯(0a·0d·1·2·3)이라 lite 게이트 상한 안이다. 순수 함수 묶음(TASK-1)과 실제 wrangler 위의 어댑터·CLI(TASK-3)는 서로 기대지 않아 나란히 돌고, 차례(TASK-2)만 TASK-1 에 기댄다.
- TASK-0a 의 V1 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0043 7절). 인수 경로 TC 를 green 으로 보는 V(TASK-1·2·3)는 그 경로를 직접 지정해 따로 돌린다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0043 7절은 새 job·새 CIC 를 두지 않는다(workflow 를 바꾸지 않는다).
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 열둘에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인한다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(`--restricted` 라 링크 대상을 열 수 없다. 처리 절차 3). ADR-0043 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고(입력 사본에는 그 파일이 없었다) 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm typecheck`·`git diff --stat`·`gh pr list`·`rg`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 앞 에픽과 같다. 정본 allowlist 가 이 접두나 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 본다. `tc_runners` 의 `wrap`·`prepare` 는 새로 둘 일이 없다(시험이 에뮬레이터·로컬 서버·브라우저를 쓰지 않는다). 새 외부 도구가 없다(Cloudflare Workers·D1 은 등록부의 기존 줄이고 미리보기 Worker·D1 하나가 는다). TASK-3 이 Cloudflare 절차를 `stack_references:` 로 워커에 넘긴다.
- 웹 venture 기본 task 셋(SEO 파일·지표 동의 배너·바닥 법적 링크)을 두지 않았다(`plan-infra-08` 은 release.json target 이 none 이 아닌 에픽에 요구한다). 이 에픽은 공개 페이지·메타·동의 배너·법적 링크를 바꾸지 않는다(PRD 5절, ADR-0043 2.9). 그 파일·배너·링크는 seo-geo-aeo(ADR-0009)·epic-20261102(ADR-0024)·처리방침 에픽이 이미 main 에 두었다. 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`). 또 `ultra.config.json` 의 `gates` 마지막 줄 운영 빌드(`release.json` `build.command`)와 `seo_static.py`·`ui_lint.py` 확인은 두지 않았다. 앱이 Workers SSR 이라 `seo_static.py` 가 요구하는 정적 `index.html` 이 `.open-next` 에 없고 화면 코드를 바꾸지 않는다. 이 한계는 ADR-0043 N절 「하네스 쪽 일」 2(S6 가 `legal_pages`·SEO 정적 검사로 멈추지 않는다)가 푼다.
- 렌더 스냅숏: 화면과 골든이 없다.
- S4a 가 Source 에서 본 것(자세한 값은 `context/TASK-0a.md` 5절): Worker 이름 `crossfate`(release.json `project` 와 같다), `cf:deploy` 가 다시 빌드한다(`opennextjs-cloudflare build && deploy`)는 점, `env.dev` 가 이미 있어 `env.preview` 를 같은 꼴로 더한다는 점, AGENTS.md 옛 규칙이 117행과 되풀이한 112행 두 곳이라는 점.
- 사람 대기:
  - 하네스 S6: ADR-0043 N절 「하네스 쪽 일」 일곱(S6 가 `release:run` 을 부름, legal_pages 멈춤 없음, 세션 환경의 Cloudflare 자격, `deploy_doctor`, S3 인프라 지침, S7 측정이 배포 기록을 읽는 길, 서버 기록이 GA4 에 걸리지 않게). TASK-0a 확인 (가)에서 S6 가 Source 진입점을 부를 자리가 없다고 나오면 TASK-0a 가 `needs_human` 으로 멈춘다. 그때는 맞춰지기 전에 epic root 를 main 에 병합하지 않는다.
  - 첫 자동 배포 전 준비(ADR-0043 2.11 준비 1~4): Cloudflare API 토큰 권한(Workers 쓰기·D1 쓰기)과 계정 id 자리, 미리보기 D1 만들기, `wrangler.jsonc` `env.preview` D1 id·`release.config.json` 의 미리보기 주소·D1 이름 채우기, 미리보기 Worker 시크릿 시험 값, 운영 D1 Time Travel 창 확인. 이 값이 비어 있으면 첫 실행은 미리보기 단계에서 멈춘다(안전한 쪽).
  - device_manual TC-014 의 S5 서명(운영 배포 뒤, `phase: post_deploy`).
  - 판정 기간 중 주 1회 운영자 기록(ADR-0043 2.11).
- 상류 확인 요청:
  1. (PO·S3) release.json 의 `adr` 칸이 `ADR-9001` 이다. ADR 번호가 `0043` 으로 붙었으니 S3 산출물에서 맞출 일이다(ADR-0043 N절). 배포 설계 판정에는 영향이 없다.
  2. (엔지니어·S3) ADR-0043 2.5 의 「`release_migration_applied` 는 이관 단계가 끝날 때」 는 미리보기 스모크에서 멈춘 차례에는 기록이 없다고 읽었다(테스트 계획 TC-005 와 같다).
- 남은 위험:
  - 하네스가 `release:run` 을 부르지 않고 자기 어댑터 차례를 돌면 이 ADR 의 순서 보장이 운영에 서지 않는다(TASK-0a 확인 (가)).
  - TASK-3 의 wrangler 파서가 실제 판 출력과 다르면 첫 자동 배포가 멈춘다. 멈추는 쪽이 안전한 쪽이다.
  - 대역 시험은 실제 Cloudflare 의 이관 순서·버전 꼬리표·Time Travel 북마크를 보지 못한다. TC-014 서명과 2.11 판정 기간 기록이 본다.
  - AGENTS.md 를 엔지니어 task 가 고칠 수 있는지는 `task_owns_check` 가 본다(TASK-1 N절).
