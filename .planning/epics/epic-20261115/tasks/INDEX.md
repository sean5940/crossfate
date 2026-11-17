<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-17
status: active
epic-key: epic-20261115
input-docs:
  - .planning/epics/epic-20261115/brief.md
related:
  - .planning/epics/epic-20261115/context/TASK-0a.md
  - .planning/epics/epic-20261115/context/TASK-0d.md
  - .planning/epics/epic-20261115/context/TASK-1.md
  - .planning/epics/epic-20261115/context/TASK-2.md
supersedes: null
superseded-by: null
---

# epic-20261115 — Task Index

## 1. 개요

교차운세 판정 정확도 올리기 첫 증분이다(lite 경로, ADR-0028·ADR-0033·UXDR-0026). 성격·재물·사업 판정을 근거 보기 출처 규칙과 대조한 표 `JUDGMENT_AUDIT` 를 Source 에 커밋하고(TASK-0a), 그 표의 `mismatch` 판정만 출처 규칙으로 고쳐 뜻이 반대인 문장을 `after` 로 바꿔 쓰며 결과 화면에 모양 없는 묶음 셋을 단다(TASK-2). 따로 KASI 공개 절입 시각 표를 받아 모든 기둥 계산을 `computePillars` 하나로 모으고 연주·월주를 분 단위 절입 시각에서 바꾼다(TASK-1). 이벤트 코드와 화면 꼴은 바꾸지 않는다. 배포는 운영자가 ADR-0033 2.10 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0033 2.2·2.4·2.7·2.8, 6절 전문, N절 확인 항목·상류 확인 요청, 테스트 계획 1절 공통 규칙, S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·4절, TC 파일 배치), [context/TASK-1.md](../context/TASK-1.md)(REQ·AC-001, ADR-0033 2.1·2.3, TC-001), [context/TASK-2.md](../context/TASK-2.md)(ADR-0033 2.5·2.6·2.8·2.9, UXDR-0026, 화면 Key, TC-002~009, 테스트 계획 5절)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261115     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261115   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0033 6절 새 심볼을 스텁으로 두고, 대조표 `JUDGMENT_AUDIT` 와 그 표에서 끌어내는 목록·판정 골든·회귀 기준·시험 도움 모듈을 실제로 채운다(대조 task) | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 아홉을 인수 테스트로 쓰고, 시험 환경을 확인하는 env 시험과 base 커밋에서 뽑는 시험 골든 둘(`axes-keys.json`·바꾸기 전 결과 덤프)을 둔다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·대조표·회귀 기준·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | KASI 절입 시각 표를 받아 커밋하고, 모든 기둥 계산을 `computePillars` 하나로 모아 연주·월주를 그 표의 분 단위 절입 시각에서 바꾼다 | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 대조표의 `mismatch` 판정만 출처 규칙으로 고치고 뜻이 반대인 문장을 `after` 로 바꿔 쓰며, 결과 화면 구획 본문에 모양 없는 묶음 셋을 단다 | dropped | TASK-0m | 6 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·대조표·고친 판정 목록·judgment-golden·회귀 기준·시험 도움 모듈·확인 기록)
  ↓
TASK-0d (TC 001~009 인수 테스트, env 시험, axes-keys.json·바꾸기 전 결과 덤프)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (절기 표·computePillars·기둥 골든)  ‖  TASK-2 (판정 고치기·문장·결과 화면 묶음)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. 구현 task 사이에 deps 가 없다(lite: 구현 task 1~2개, 게이트 밖 task 넷).
- 두 구현 task 가 함께 읽는 값(대조표, `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES`, `ZI_HOUR_RULE`, `fixedJudgmentUxKey`, 회귀 기준, judgment-golden)은 TASK-0a 가 실제로 둔다(`plan-qa-07`).
- 영향 경로를 나눴다. TASK-1 은 `packages/engines/`(절기 표·`solarTerms.ts`·`pillars.ts`·`saju/`)와 기둥 시험 도움(`apps/web/test-support/pillar-golden.ts`·`__fixtures__/pillar-golden.json`)만, TASK-2 는 판정·문장(`packages/axes`·`packages/narrate`, 대조표 제외. 엔진은 기둥 계산 파일 밖의 판정 자리만)·결과 화면(`apps/web/server/result-view/`·`apps/web/components/result-layout/`)·유형 페이지 문구만 고친다. 둘 다 고칠 수 있는 것은 ADR-0019 `selection-base.json` 하나이고 늦게 머지되는 쪽이 다시 뽑는다.
- judgment-golden 입력은 절입일 앞뒤 하루를 피한다(TASK-0a V4). 그래서 TASK-1 의 기둥 수리가 TASK-2 의 TC-002~004 기대를 흔들지 않는다.

### TC 와 파일 배치

TASK-0d(QA)가 TC 아홉을 모두 쓴다(N절 「lite 에서 바꾼 것」). 파일 배치와 머리 단언은 `context/TASK-0d.md` 3절 표다.

| task | tested-by TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 001 | golden | `test/acceptance/epic-20261115/pillars.test.ts`(0d) |
| TASK-2 | 002·003 | golden | `test/acceptance/epic-20261115/judgments.test.ts`(0d) |
| TASK-2 | 004 | integration | `integration_test/acceptance/epic-20261115/result-screen.test.ts`(0d) |
| TASK-1·2 | 005(baseline green) | integration | `integration_test/acceptance/epic-20261115/structure.test.ts`(0d) |
| TASK-1·2 | 006(baseline green) | golden | `test/acceptance/epic-20261115/regression.test.ts`(0d) |
| TASK-2 | 007·008·009(baseline green) | widget | `test/acceptance/epic-20261115/events.test.tsx`(0d) |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261115/env.test.ts`·`test/acceptance/epic-20261115/env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261115-001 | TASK-1(TC-001, 회귀 TC-005·006) |
| REQ-epic-20261115-002·003·004·005·006·007·008, UX-epic-20261115-01·02 | TASK-2(TC-002~009) |
| AC-epic-20261115-001~008 | TC-001~009 가 `verifies` 로 잇는 위 task V. AC-008 은 TC-008·009 가 잇는다 |
| EVT-epic-20261115-01~04(`observes`) | TC-007(01)·TC-008(02·03)·TC-009(04), TASK-2 V2. 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |

테스트 계획의 TC 아홉(001~009)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 아홉 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-005~009 다. PRD REQ 여덟은 모두 scope in 이고 각각 TASK-1·2 의 `implements` 에 있다. must AC 일곱(001~007)과 should AC 하나(008)가 모두 task V 에 있다. 화면 명세 둘도 TASK-2 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-11-17 S3 를 세 번째로 다시 승인(DESIGN-epic-20261115@d8d91e2)한 뒤의 S4a 재계획 반복 1. 입력 사본에 `findings/` 가 없어 직전 findings 는 없고 questions.md 에 열린 질문이 없다.
  - 상류 대조: 입력 PRD(blob e46d16f)·UXDR-0026(blob 7b238bc)·keys.md(blob d00dc78)는 지난 계획 입력과 같다. ADR-0033(blob f87bf9a)·테스트 계획(blob 298671a)·화면 명세 UX-epic-20261115-01(blob d55f61b)·02(blob c7aef0c)는 N절에 재실행 줄만 늘었고 이 계획이 기대는 ADR 2절·6절·7절, TC 001~009 의 범위·오라클·링크·`baseline: green` 표지, 화면 Key 셋이 그대로다. 그래서 task 분해·deps·V·TC 배정을 바꾸지 않았다. task 파일은 시점 박제라 본문을 고치지 않았고 이 INDEX 의 2절 상태 칸만 task 파일에 맞췄다.
  - 실행 상태: TASK-0a·0d·0m·1 은 검증된 done 이다. TASK-0a 대조표 16행(기둥 1·성격 5·재물 5·사업 5)이 모두 `unverifiable`(근거 보기가 규칙 출처를 적지 않음)이라 `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES` 가 빈 목록이다(`impl/TASK-0a.md`). TASK-2 는 고칠 `mismatch` 판정이 0 이라 `spec_gap` 으로 멈췄고 시간 상자(기한 2026-11-15T22:47:56+09:00)가 dropped 로 뺐다. 미룬 AC 는 AC-epic-20261115-002~008 이고 미룸 기록(WVR `defer: timebox`)이 S5 AC 표에서 제외로 적는다. 이 증분에 남는 must AC 는 AC-epic-20261115-001(TASK-1, TC-001)이다.
  - TASK-2 를 todo 로 되살리지 않은 까닭: 상류(대조표의 출처 부재)가 바뀌지 않아 되살리면 같은 머리 단언에서 다시 `spec_gap` 으로 멈춘다. 근거 보기 출처를 정하고 성격·재물·사업 판정을 다시 대조하는 일은 다음 증분(epic-20261115-i2, ADR-0033 N절 「01 N절이 적은 근거 보기 출처 줄(UXDR-0032)」)이 맡는다. 상류 확인 요청 넷째(`mismatch` 0)는 TASK-0a 결정 기록대로 열지 않았다.
  - 새로 claim 할 task 가 없어 `context/TASK-<n>.md` 사본의 ADR 해시(옛 blob)를 고치지 않았다. 바뀐 ADR 부분이 N절 기록 줄뿐이라 사본 내용과 어긋나지 않는다.
  - 드레인 설정 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크로 있어 읽지도 고치지도 않았다.
- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 에 열린 질문이 없다. 이 세션은 Source 저장소를 읽었다(5절 값은 `context/TASK-0a.md` 5절).
- lite 에서 바꾼 것: TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(type-intro-pages-32 S4a 반복 1 findings `task_path_foreign` 과 같다). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 아홉을 가진다(`plan-qa-03`: QA 소유, 스텁 task 에 의존). 게이트 밖 task 는 넷(0a·0d·1·2)이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」(`plan-infra-07`): 필수 체크 CIC-0001 은 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다(`.github/workflows/ci.yml` 49행, ADR-0033 7절). TASK-0a V1 이 그 다섯 명령이 green 인지 본다. vitest 판의 제외 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`CIC-0001 local gates`, 다섯 명령)과 CIC-0002(`CIC-0002 acceptance`, JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있다. ADR-0033 7절은 새 job·새 CIC 를 두지 않고 「main 에 이미 있으면 workflow 를 바꾸지 않는다」 고 정했다. 업로드 단계의 `if-no-files-found: ignore`·`retention-days`(ADR 원문 `warn`)와 `on:` 의 `push`·`pull_request`(하네스 ADR-0049)는 이 에픽 범위 밖이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 둘(004·005)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인한다. TC 가 아홉이라 TASK-0p 로 나누지 않는다.
- 대조 task 를 TASK-0a 에 합친 까닭: ADR-0033 N절은 대조 task 를 TASK-0a 와 함께나 바로 뒤에 두라고 했다. 진입 웨이브로 세는 번호는 0a·0b·0c·0d·0p·0q 뿐이고 0c 는 CI 골격 자리다. 시험 작성 task(TASK-0d)보다 앞서야 하므로 TASK-0a 에 합쳤다.
- 테스트 계획·ADR 와 다르게 배정한 것 셋:
  1. 회귀 기준 `judgment-regression-base.json`: 테스트 계획은 시험 작성 task 가 뽑는다고 했지만 ADR-0033 6절 경로(`apps/web/test-support/__fixtures__/`)가 엔지니어 소유라 TASK-0a 가 뽑는다. TASK-0a 는 판정 코드를 바꾸지 않아 그 판이 base 커밋 `bf5ee444` 와 같다.
  2. 바꾸기 전 결과 덤프(L): ADR 이 경로를 정하지 않아 선례(`LEGACY_RESULT_FIXTURES_PATH`)대로 QA 경로 `test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json` 에 두고 테스트 계획대로 TASK-0d 가 뽑는다.
  3. 절기 표 `SOLAR_TERM_TABLE` 과 기둥 골든 `pillar-golden.json`: ADR-0033 N절은 대조 task 몫이라 했지만 표를 받으려면 KASI 키(Keychain `KASI_SERVICE_KEY`)가 필요하고 무인 워커가 그 키를 가진다는 보장이 없다. 진입 웨이브를 막지 않게 그 값을 쓰는 TASK-1 로 옮겼다. TC-001 머리 단언은 TASK-1 값만 견주므로 `plan-qa-07` 에 맞다. 기둥 골든은 엔진을 바꾸는 커밋보다 앞 커밋에 두게 했다(TASK-1 V2).
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0033 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 이 계획의 task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm install`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build`·`git diff --stat`·`git log --oneline`·`gh pr list`·`rg -n`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 이고, 범위의 스크립트 실행은 `node apps/web/scripts/dump-judgment-regression.ts`(TASK-0a)·`node apps/web/scripts/ops/dump-selection.ts`(TASK-1·2)·`node apps/web/scripts/fetch-kasi-solar-terms.ts`(TASK-1)·`node test/acceptance/epic-20261115/__golden__/*.qextract.ts`(TASK-0d)다. 정본 allowlist 가 이 `node …` 접두나 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 해당 `Bash(node <경로>:*)` 를 더한다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었고 이 에픽은 이벤트를 바꾸지 않는다.
- 렌더 스냅숏과 앞 에픽 시험: TASK-2 의 묶음 `div` 와 바뀐 문장 때문에 앞 에픽 결과 화면 렌더 골든(`test/acceptance/fortune-calendar/__golden__/*.result.html`·`*.closed.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, 유형 본문 골든)과 결과 문장을 박은 인수 시험(`integration_test/acceptance/result-expectation-gap/page-order.test.ts` 등)이 깨질 수 있다. 스냅숏은 Product `owns.qa.snapshots` glob 에 들면 TASK-2 가 자기 PR 에서 다시 뽑고(ADR-0054), 들지 않거나 스냅숏이 아니면 TASK-2 가 목록을 적어 `needs_test_fix` 로 멈추고 하네스 시험 수정 task(QA)가 붙는다. 무엇이 바뀔지는 대조표가 정해지기 전에 알 수 없어 진입 웨이브에서 미리 고치지 않았다. 묶음 `div` 로만 깨지는 골든(`contents` 라 보이는 변화 없음)은 TASK-0d 가 미리 고칠 수도 있지만 판정 변경과 같은 파일을 두 번 다시 뽑게 되어 TASK-2 한 번으로 모았다(sdlc-plan 처리 절차 4 「같은 스냅숏을 여러 task 가 차례로 깨지 않게」).
- 열린 점(사람): Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 `test/acceptance/*/__golden__/**` 꼴 glob 이 있는지 확인하고 없으면 더한다(`sdlc model-config-set`). 더하지 않으면 TASK-2 가 `needs_test_fix` 로 멈춘다.
- 사람 대기:
  - KASI 절기 표: TASK-0a 머지 직후 사람이 epic root 에서 `node apps/web/scripts/fetch-kasi-solar-terms.ts --from <폼 최소 해> --to <폼 최대 해> --out packages/engines/src/solar-term-table.generated.ts` 를 Keychain `KASI_SERVICE_KEY` 를 환경에 넣고 돌려 커밋하기를 권한다(폼 해 범위는 `impl/TASK-0a.md` 기록). 돌리지 않았고 워커 환경에 키가 없으면 TASK-1 이 `needs_human` 으로 멈춘다(TASK-1 N절).
  - 운영 배포: ADR-0033 2.10 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 대조표 요약·`FIXED_TRAIT_AXES` 기록, 운영자 자기 결과 재확인, D1 반응 저장 확인, 배포 전 28일 `reaction-tally` 기준선, GA4 측정기준·주요 이벤트 `trait_feedback`, 지인 발송 기록이 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없다). 필요하면 배포 PR 에서 운영자가 만든다.
- 상류 확인 요청: ADR-0033 N절의 네 요청(반응 항목 성격 판정 미수정, KASI 범위, 고친 판정을 읽는 다른 판정, `mismatch` 0)은 모두 조건부이고 S4b 에서 사실이 드러날 때 연다. 그 자리: TASK-0a V5(셋째·넷째·첫째), TASK-1 V1(둘째), TASK-0d N절(첫째의 TC-007 쪽). 워커는 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 요청 번호를 적는다.
- 남은 위험:
  - TASK-0a 는 대조표(출처 글을 사람처럼 읽고 옮겨 적는 일)와 시험 도움 모듈 여섯을 함께 맡아 한 워커 세션(3600초)에 끝나지 않을 수 있다. 끝나지 않으면 needs_human 으로 멈추고 사람이 대조표만 떼는 재계획을 정한다(lite 묶음 상한 다섯 안에서 한 자리가 남는다).
  - TASK-2 도 `mismatch` 행 수에 따라 길어질 수 있다. 같은 길로 판정 고치기와 화면 묶음을 나눈다(그때 TC-004 는 뒤 task 에 두고 앞 task 를 deps 로 건다).
  - 대조표의 정확성(출처 해석)은 시험이 보지 못한다. TASK-0a PR 의 S4b 검토와 배포 체크리스트 3(운영자 재확인)이 본다(ADR-0033 3절 Negative).
