<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: epic-20261115-i2
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
related:
  - .planning/epics/epic-20261115-i2/context/TASK-0a.md
  - .planning/epics/epic-20261115-i2/context/TASK-0d.md
  - .planning/epics/epic-20261115-i2/context/TASK-1.md
  - .planning/epics/epic-20261115-i2/context/TASK-2.md
supersedes: null
superseded-by: null
---

# epic-20261115-i2 — Task Index

## 1. 개요

교차운세 판정 정확도 올리기 2증분(규칙 출처 확정)이다(lite 경로, ADR-0028·ADR-0040·UXDR-0032·UXDR-0026). 범위 안 판정(성격·재물·사업) 15행마다 읽을 수 있는 이름 있는 문헌 하나를 대조표 `source` 칸에 정하고(정하지 못하면 자체 해석) 그 규칙으로 대조하며, 판정 골든과 바꾸기 전 기준 넷을 epic root 판정 코드에서 뽑는다(TASK-0a). QA 가 TC 아홉을 쓰고 1증분 인수 시험을 옮긴다(TASK-0d). 결과 화면의 근거 보기 끝에 판정마다 출처 줄을, 구획 본문에 모양 없는 묶음 셋을 단다(TASK-1). 대조표의 `mismatch` 판정만 출처 규칙으로 고치고 반대 문장을 `after` 로 바꾼다(TASK-2). 이벤트 코드와 화면 꼴은 바꾸지 않는다. 배포는 운영자가 ADR-0040 2.9 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0040 2.1·2.2·2.3·2.5·6절 전문·7절 요지, N절 확인 항목·멈춤 조건, 테스트 계획 1절 L·기준 정의, 출처 줄 고정 문구, S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·1·4·5절·N절 baseline 판단, TC 파일 배치, 1증분 인수 시험 목록), [context/TASK-1.md](../context/TASK-1.md)(ADR-0040 2.7·2.8, UXDR-0032·0026, UX-01 1-1·1-2절, TC-001·007~009, 화면 자리), [context/TASK-2.md](../context/TASK-2.md)(ADR-0040 2.4·2.6·2.8, UXDR-0026, REQ-002~006 요지, TC-002~006, 회귀 보존)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261115-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261115-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0040 6절 새 심볼을 두고, 대조표 `JUDGMENT_AUDIT` 의 출처 칸을 문헌으로 채워 대조하며(대조 task), 판정 골든과 바꾸기 전 기준 넷을 뽑는다(기준 task) | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 TC 아홉을 인수 테스트로 쓰고, env 시험과 `axes-keys.json` 을 두며, 1증분 인수 시험 TC-epic-20261115-002~009 를 이 증분 TC 로 옮긴 뒤 옛 시험을 지운다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·대조표·판정 골든·바꾸기 전 기준·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 근거 보기 끝에 범위 안 판정마다 출처 줄을 붙이고, 구획 본문의 범위 안 판정 문장을 모양 없는 묶음 셋으로 감싼다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 대조표의 `mismatch` 판정만 출처 규칙으로 고치고 뜻이 반대인 문장을 `after` 로 바꿔 쓰며, 고치지 않은 판정과 구조가 그대로인지 확인한다 | todo | TASK-0m, TASK-1 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (6절 심볼·대조표 출처 칸과 대조·끌어낸 목록·판정 골든·바꾸기 전 기준 넷·L·시험 도움·고정 문구)
  ↓
TASK-0d (TC 001~009 인수 테스트, env 시험, axes-keys.json, 1증분 TC 002~009 정리)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (출처 줄·묶음 셋 렌더)
  ↓
TASK-2 (mismatch 판정 고치기·반대 문장 after·selection-base 다시 뽑기)
```

- TASK-0m 다음 줄에 task 가 하나만 선다. 까닭은 N절 「구현 task 를 나란히 두지 못한 까닭」 이다.
- 영향 경로를 나눴다. TASK-1 은 결과 화면(`apps/web/server/result-view/source-notes.ts`·`assemble.ts`, `apps/web/components/result-layout/`, `apps/web/app/[locale]/result/[id]/page.tsx`)만, TASK-2 는 판정·문장(`packages/axes`·`packages/narrate`(대조표 제외)·유형 페이지 문구·`apps/web/server/results/__fixtures__/selection-base.json`)만 고친다. 대조표·바꾸기 전 기준(`apps/web/test-support/__fixtures__/`)은 TASK-0a 뒤에 아무도 고치지 않는다.
- 두 구현 task 가 함께 읽는 값(대조표, `IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES`, Key 함수, 고정 문구, 판정 골든, 바꾸기 전 기준, 시험 도움)은 TASK-0a 가 실제로 둔다(`plan-qa-07`).

### TC 와 파일 배치

TASK-0d(QA)가 TC 아홉을 모두 쓴다(N절 「lite 에서 바꾼 것」). 머리 단언과 공통 규칙은 `context/TASK-0d.md` 2절이다.

| task | tested-by TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 001 | integration | `integration_test/acceptance/epic-20261115-i2/source-notes.test.ts`(0d) |
| TASK-2 | 002 | golden | `test/acceptance/epic-20261115-i2/personality-judgments.test.ts`(0d) |
| TASK-2 | 003 | golden | `test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts`(0d) |
| TASK-2 | 004 | integration | `integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts`(0d) |
| TASK-2 | 005(baseline green) | integration | `integration_test/acceptance/epic-20261115-i2/structure.test.ts`(0d) |
| TASK-2 | 006(baseline green) | golden | `test/acceptance/epic-20261115-i2/regression.test.ts`(0d) |
| TASK-1·2 | 007(baseline green) | widget | `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`(0d) |
| TASK-1·2 | 008(baseline green) | widget | `test/acceptance/epic-20261115-i2/checkout-view.test.tsx`(0d) |
| TASK-1·2 | 009(baseline green) | widget | `test/acceptance/epic-20261115-i2/purchase-click.test.tsx`(0d) |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261115-i2/env.test.ts`·`test/acceptance/epic-20261115-i2/env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261115-i2-001, UX-epic-20261115-i2-01 | TASK-1(TC-001). 대조표 출처 칸 데이터는 TASK-0a V3 |
| REQ-epic-20261115-i2-002·003 | TASK-2(TC-002·003) |
| REQ-epic-20261115-i2-004 | TASK-1(출처 줄)·TASK-2(TC-004) |
| REQ-epic-20261115-i2-005·006 | TASK-2(TC-005·006) |
| REQ-epic-20261115-i2-007·008, UX-epic-20261115-i2-02 | TASK-1(TC-007·008·009), TASK-2 V2 에서 보존 |
| AC-epic-20261115-i2-001~008 | TC-001~009 가 `verifies` 로 잇는 위 task V. AC-008 은 TC-008·009 가 잇는다 |
| EVT-epic-20261115-i2-01~04(`observes`) | TC-007(01)·TC-008(02·03)·TC-009(04). 작성은 진입 웨이브 TASK-0d(`plan-qa-06`) |

테스트 계획의 TC 아홉(001~009)이 모두 어느 task 의 V 에 있고 모두 자동 TC 다. device_manual·`phase: post_deploy` TC 는 없다. 아홉 모두 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-005~009 다. PRD REQ 여덟은 모두 scope in 이고 각각 TASK-1·2 의 `implements` 에 있다. must AC 일곱(001~007)과 should AC 하나(008)가 모두 task V 에 있다. 화면 명세 둘도 TASK-1 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 에 열린 질문이 없다. 이 세션은 Source 저장소를 읽었다(값은 `context/TASK-0a.md` 5절, `context/TASK-1.md` 4절, `context/TASK-0d.md` 8절).
- lite 에서 바꾼 것: TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(1증분 S4a 와 같은 사정). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 아홉을 가진다(`plan-qa-03`: QA 소유, 스텁 task 에 의존). 테스트 계획이 integration 층을 TC 셋(001·004·005)에 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. 게이트 밖 task 는 넷(0a·0d·1·2)이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」(`plan-infra-07`): 필수 체크 CIC-0001 은 이미 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 테스트를 뺀다(ADR-0040 7절). 모든 task 의 CIC-0001 확인이 그 다섯 명령이다. vitest 판의 제외 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0040 7절이 새 job·새 CIC 를 두지 않고 workflow 를 바꾸지 않는다고 정했다.
- 대조 task 와 기준 task 를 TASK-0a 하나에 둔 까닭: 진입 웨이브로 세는 번호는 0a·0b·0c·0d·0p·0q 이고, `baseline: green` 인 TC-005~009 는 작성 시점(TASK-0d)에 대조표 값과 바꾸기 전 기준을 읽어야 선다(테스트 계획 N절). 대조표(`packages/narrate/src/audit/`)는 판정 코드 경로 해시에서 빠져 같은 PR 안에서 기준을 뽑아도 가드가 선다(ADR-0040 2.5).
- 테스트 계획·ADR 와 다르게 정한 것:
  1. 픽스처 L: 테스트 계획은 기준 task 가 뽑는다고 했고 ADR-0040 6절 `dump-judgment-base` 가 `--out-dir apps/web/test-support/__fixtures__` 에 쓴다. 1증분 L 은 QA 경로에 있었지만 이번에는 ADR 대로 엔지니어 경로(`apps/web/test-support/__fixtures__/legacy-judgment-results.json`)에 두고 `LEGACY_JUDGMENT_RESULTS_PATH` 를 그쪽으로 옮긴다(TASK-0a). 옛 경로를 단언하던 1증분 인수 시험은 TASK-0d 가 정리한다.
  2. `golden-write.ts` 가드: ADR-0040 2.5 는 1증분 QA 경로의 가드를 이어 쓰라고 했다. 엔지니어 스크립트 `dump-judgment-base.ts` 는 QA 경로 파일을 고치지 못해 같은 가드를 스크립트 안에 두고(TASK-0a), `axes-keys.json` 을 뽑는 QA 쪽 가드는 TASK-0d 가 새 기준 커밋으로 이어 쓴다.
  3. TC-002·003 의 red-first: 그 영역에 `mismatch` 가 없으면 작성 시점에 green 이다. 테스트 계획 N절은 이를 S4a 와 허브가 정한다고 남겼다. 이 계획은 task 글로 green 을 허용하지 않고 TASK-0d 를 `spec_gap` 으로 멈추게 했다(TASK-0d V2). 검증기는 S3 승인본의 `baseline` 칸만 읽으므로 그 경우 테스트 계획을 고치는 CR 이 필요하다.
- 구현 task 를 나란히 두지 못한 까닭: TC-004 는 고친 판정의 문장(TASK-2)과 근거 보기 출처 줄·묶음 Key(TASK-1)를 한 시험에서 함께 단언한다. 두 일을 나란한 두 task 로 나누면 TC-004 를 어느 task 하나로 green 으로 만들 수 없다(`plan-qa-07`). 셋째 task 에 TC-004 만 두면 1 commit 보다 작은 task 가 생기고 lite 구현 task 1~2개 규칙을 넘는다. 그래서 TASK-2 가 TASK-1 에 기대게 하고(사슬 둘, TASK-0m → 1 → 2) TC-004 를 뒤 task 에 두었다. 판정 고치기가 CR 로 멈출 수 있어 화면 task 를 앞에 두었다. `mismatch` 가 0 이면 TASK-2 는 판정 코드를 바꾸지 않아 짧다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0040 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었다. 이 계획의 task V 명령 접두는 `corepack pnpm test`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`git diff --stat`·`git log --oneline`·`gh pr list`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`node apps/web/scripts/dump-judgment-base.ts`(TASK-0a)·`node apps/web/scripts/ops/dump-selection.ts`(TASK-2)다. 정본 allowlist 가 이 `node …` 접두를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다. 그때 사람이 정본에 해당 `Bash(node <경로>:*)` 를 더한다.
- 열린 점(사람):
  - TASK-0a 는 문헌 공개 원문(ctext.org·위키문헌)과 KoreaScience·RISS 원문 공개 논문을 웹에서 직접 읽어야 한다(ADR-0040 2.1 「직접 읽은 문헌만」). 정본 `ultra.config.json` 의 allowlist 에 웹 읽기 도구(`WebFetch`, 필요하면 `WebSearch`)가 없으면 워커가 대조를 할 수 없어 `needs_human` 으로 멈춘다. TASK-0a 를 띄우기 전에 정본에 더하거나, 사람이 대조표 출처 칸을 대화 세션에서 채운 커밋을 epic root 에 먼저 올리는 길을 정한다.
  - Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 `test/acceptance/*/__golden__/**` 꼴 glob 이 있는지 확인하고 없으면 더한다(`sdlc model-config-set`). 더하지 않으면 TASK-1·2 가 앞 에픽 렌더 스냅숏 때문에 `needs_test_fix` 로 멈출 수 있다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 운영에 두었고 이 에픽은 이벤트를 바꾸지 않는다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새로 붙이는 외부 도구가 없다. 웹은 기존 Cloudflare Workers + OpenNext, 지표는 기존 GA4 장치 그대로다(ADR-0040 2.9). 그래서 `stack_references:` 에 등록부 절차 문서를 넣지 않았다.
- 사람 대기:
  - 대상 판정 0개(성격 행에 문헌을 정하지 못했거나 반응 항목을 내는 대상 판정이 없음)면 TASK-0a 가 대조표를 커밋한 채 `needs_human` 으로 멈추고 허브에 알린다(TASK-0a V5 (3)). 그때 AC-epic-20261115-i2-007 은 설 수 없고 판정 기간을 시작하지 않는다(ADR-0040 N절, hypothesis 3절). 질문은 열지 않는다.
  - 운영 배포: ADR-0040 2.9 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 대조표 요약·`TARGET_TRAIT_AXES` 기록, 운영자 자기 결과 재확인, D1 반응 저장 확인, GA4 측정기준·주요 이벤트 `trait_feedback`, 1증분 기둥 수정 전후 차이, 지인 발송 기록이 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없다). 필요하면 배포 PR 에서 운영자가 만든다.
- 상류 확인 요청: ADR-0040 N절의 요청(`match` 행의 반대 문장, `[S2]`)과 PRD N절의 CR 신호(범위 밖 판정이 고친 값을 읽음, 유형이 표본에서 빠짐)는 조건부이고 S4b 에서 사실이 드러날 때 연다. 그 자리: TASK-0a V5 (1)·(2), TASK-2 V3. 워커는 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 그 항목을 적는다.
- 남은 위험:
  - TASK-0a 는 문헌 15행 대조·골든 손셈·기준 덤프·시험 도움 모듈을 함께 맡아 한 워커 세션(3600초)에 끝나지 않을 수 있다. 끝나지 않으면 `needs_human` 으로 멈추고 사람이 대조표만 떼는 재계획을 정한다(lite 묶음 상한 다섯이 이미 찼다).
  - 대조표의 해석 정확성(문헌을 읽고 규칙을 옮기는 일)은 시험이 보지 못한다. TASK-0a PR 의 S4b 검토와 배포 체크리스트 3(운영자 재확인)이 본다(ADR-0040 3절 Negative).
  - 1증분 `judgmentValueOf` 는 문장 출처를 읽어 그 판정의 문장이 안 나오는 입력에서 null 이다. 골든 입력을 그 판정 문장이 나오는 입력에서 고르게 TASK-0a N절에 적었다.
