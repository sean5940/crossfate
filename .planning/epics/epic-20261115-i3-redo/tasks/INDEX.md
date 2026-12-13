<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: active
epic-key: epic-20261115-i3-redo
input-docs:
  - .planning/epics/epic-20261115-i3-redo/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261115-i3-redo — Task Index

## 1. 개요

대조표의 「판정 값」 을 소축마다 사주 규칙의 점수를 화면과 같은 점수→판정 값 함수에 넣은 값(사주 판정 값)으로 바꾼다(ADR-0063). 골든·규칙 원문 기준·`codeRule` 을 `packages/axes/src/rules/saju.ts` 에 묶는다. 기준 덤프 가드가 `packages/match` 와 궁합 6축까지 본다. 대조 결과 어긋난 사주 규칙과 반대 문장만 고친다. 화면 꼴·Key·이벤트 코드는 그대로다(UXDR-0058).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync epic-20261115-i3-redo     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify epic-20261115-i3-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0063 6절 심볼, 사주 판정 값 기준 대조(대조 task), 사주 골든과 바꾸기 전 기준 넷(기준 task) | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~009 작성과 2증분 인수 시험 TC-i2-002~009 옮김 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 어긋난 사주 규칙과 대상 판정 반대 문장 고치기, 배포 확인 문서 | todo | TASK-0m | 6 |

### TC 배정

| TC | oracle | 작성(authors) | 검증(tested-by) |
|---|---|---|---|
| TC-epic-20261115-i3-redo-001 | golden | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-002 | golden | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-003 | integration | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-004 | integration, baseline: green | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-005 | golden, baseline: green | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-006 | integration, baseline: green | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-007 | widget(EVT-01), baseline: green | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-008 | widget(EVT-02·03), baseline: green | TASK-0d | TASK-1 |
| TC-epic-20261115-i3-redo-009 | widget(EVT-04), baseline: green | TASK-0d | TASK-1 |

### AC 덮기

| AC | TC | task V |
|---|---|---|
| AC-epic-20261115-i3-redo-001 | TC-001 | TASK-1 V2 |
| AC-epic-20261115-i3-redo-002 | TC-002 | TASK-1 V2 |
| AC-epic-20261115-i3-redo-003 | TC-003 | TASK-1 V2 |
| AC-epic-20261115-i3-redo-004 | TC-004 | TASK-1 V2, TASK-0d V3 |
| AC-epic-20261115-i3-redo-005 | TC-005 | TASK-1 V2, TASK-0d V3, TASK-0a V4 |
| AC-epic-20261115-i3-redo-006 | TC-006 | TASK-1 V2, TASK-0d V3, TASK-0a V3 |
| AC-epic-20261115-i3-redo-007 | TC-007 | TASK-1 V2, TASK-0d V3 |
| AC-epic-20261115-i3-redo-008 | TC-008·009 | TASK-1 V2, TASK-0d V3 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
```

## N. Notes

- 2026-12-13 S4a 엔지니어 반복 1. 직전 findings 없음(입력 사본에 findings 디렉터리가 없다). questions.md·elicitation-log.md 에 `[S4]` 질문이 없다.
- 2026-12-13 S4a 재실행(입력 사본 sid `…-s4a-2026121315144882583c0a221-001-engineer-i01-produce`). findings 없음. 앞 승인(INDEX@cc1ede8) 뒤 상류 셋이 바뀌어 다시 냈다.
  - ADR-0063(blob 12f8899 → 0b4bbd4): 7절 CIC-0001 이 여섯 명령(여섯째 `release:build`)이 됐고 N절에 `ci.yml` 확인 항목이 생겼다. task V 세 곳(TASK-0a·0d·1 V1)의 게이트 설명을 여섯 명령으로 고쳤다. 확인 항목은 TASK-0a V5 와 N절 기본 갈래로 옮겼다.
  - 테스트 계획(blob 86fe02d → 668902c): TC-006 이 바꾸기 전 `ruleSourceDiff` 의 `FIXED_SYSTEMS` 밖 행 0개를 본다. `context/TASK-0d.md` 사본을 고쳤다. TASK-0a V3 (바)는 이미 같은 범위라 그대로다.
  - release.json(blob 8ea4799 → db471f5): `adr` 가 `ADR-0063` 이다. `context/TASK-1.md` 사본을 고쳤다.
  - task 구성·deps·TC 배정·V 개수는 바뀌지 않았다.
- 구현 task 는 TASK-1 하나다(ADR-0067). 사주 규칙과 그 규칙에 매인 문장, 다시 뽑을 골든이 한 흐름이라 나누면 영향 경로가 겹친다. 고칠 양은 대조 결과에 달려 있고 ADR-0063 3절이 고친 판정 0개도 받아들인다.
- 대조 task 와 기준 task(ADR-0063 N절)는 TASK-0a 하나에 차례로 둔다. 진입 웨이브로 세는 번호 밖 task 는 진입 웨이브가 아니고, `baseline: green` TC-004~009 가 작성 시점에 둘의 결과를 읽기 때문이다(2증분 TASK-0a 선례, 테스트 계획 N절).
- TASK-0b 를 두지 않는다. 이 저장소에서 `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 TASK-0a 가 쓰면 `foreign_owned` 로 막힌다. 앞 에픽(epic-20261115-i2, ad-mode-global-redo)처럼 QA task TASK-0d 가 TASK-0a 뒤에서 인수 시험을 쓰고 `authors` 를 모두 가진다. 테스트 계획이 「TASK-0b」·「시험 작성 task」 라 부르는 자리가 TASK-0d 다. TASK-0a 의 「인수 시험을 CI 필수 체크에서 빼는 명령」 은 TASK-0a V1 의 `corepack pnpm test --exclude '**/acceptance/**'` 다(`plan-infra-07`).
- TASK-0c 를 두지 않는다. `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 job 이 이미 있다(ADR-0003 7절, ADR-0063 7절). CIC-0001 테스트 명령이 인수 시험을 뺀다(`plan-infra-05`).
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크다. 이 세션은 고치지 않았다(sdlc-plan 처리 절차 3). 이 세션은 `--restricted` 라 링크 너머를 읽지 못했다.
  - ADR-0063 7절·N절에 따르면 정본 `gates` 는 CIC-0001 여섯 명령과 같고 마지막 줄이 release.json `build.command` 다. 테스트 명령은 인수 시험을 뺀다(`plan-infra-05`).
  - 앞 시도가 이 자리에 썼던 판(문헌 읽기용 `WebFetch`·`WebSearch`, 기준 덤프 스크립트, `git grep`·`corepack pnpm test <경로>` 꼴 허용)이 정본에 들었는지는 보지 못했다. 단계 루프 게이트 `ultra_config_check` 가 task V 명령을 받지 않으면 WARNING 으로 알린다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 이 앱에는 앞 에픽(ADR-0009·ADR-0024·ADR-0032)이 두었고 이 증분은 바꾸지 않는다(PRD 5절, ADR-0063 2.8). 구현 task 하나 원칙에 따라 따로 task 를 두지 않는다. 검색 정적 검사·법적 링크·`ui_lint` 는 TASK-1 V5, 이벤트와 동의는 TC-007~009(`observes` EVT-01~04, `plan-qa-06`)가 본다. 앞 에픽 i4·ko-omikuji-2026-11 과 같은 처리다.
- 외부 도구: 새 도구 없음. 등록부 「Cloudflare(Workers·Pages·도메인)」·「Cloudflare D1」·「GA4」 줄과 3절 「Cloudflare Workers + OpenNext」 그대로다. TASK-1 `stack_references` 에 `~/.ai-config/references/infra/cloudflare-workers.md` 를 적었다.
- 경로 차이: 테스트 계획 4절은 인수 시험을 「`apps/web` 기준 `test/acceptance/…`」 에 둔다고 적었다. 이 저장소 인수 시험 루트는 저장소 루트이고 CIC-0002 명령도 그 경로를 돈다. TASK-0d 가 저장소 루트로 진행한다.
- 시그니처와 지금 코드의 차이(TASK-0a 가 기본 갈래로 진행):
  - `SAJU_RULES` 는 최상위 상수 하나이고 소축 규칙은 속성이다. `codeRule.symbols` 는 `SAJU_RULES.<id>` 꼴로 적고 `ruleSourceText` 를 그 꼴로 넓힌다. `saju.ts` 를 쪼개지 않는다(기준 덤프 전 판정 코드 변경 금지).
  - 기준 파일은 로캘 층(`snapshots[id][locale]`·`compat[pair][locale]`)을 둔다. 6절 `RegressionBase` 는 이 층을 적지 않았다.
  - 골든 칸은 지금 이름(`id`·`expectedValue`)을 두고 `basis` 를 더한다.
  - ADR-0063 6절 시험 이름 가운데 `judgment golden cases are saju based`·`rule source of unverifiable rows equals base`(TASK-0a)와 `sentence data equals audit after`(TASK-1)는 지금 저장소에 없어 새로 둔다.
- 열린 점(막지 않는다):
  1. 대조 task 가 공개 웹 판본을 읽지 못하면 TASK-0a 가 `needs_human` 으로 멈춘다. Source 루트 정본 `allowlist` 에 `WebFetch`·`WebSearch` 가 있어야 한다(이 세션은 확인하지 못했다).
  2. `owns.qa.snapshots` 가 Product `pipeline.yaml` 에 있는지 이 세션은 보지 못했다. TASK-1 이 앞 에픽 렌더 골든을 다시 뽑아야 하는데 그 경로가 QA 소유면 `needs_test_fix` 로 시험 수정 task 가 붙는다. 없으면 「`owns.qa.snapshots` 에 렌더 스냅숏 glob 을 더한다」.
  3. TC-001~003 은 대조 결과가 모두 `match` 이거나 고친 판정 0개면 작성 시점에 green 이다. 그때 red-first 판정은 하네스와 사람이 정한다(테스트 계획 N절).
  4. 대상 판정 0개면 AC-001·002·007 이 설 수 없다(PRD N절, ADR-0063 N절). TC 가 메시지를 싣고 실패하고 S5 에서 WVR 여부를 사람이 정한다.
  5. `ci.yml` CIC-0001 에 `release:build` 단계가 없다(45~55행 다섯 단계). ADR-0063 7절은 여섯 명령이라 적었다. 로컬에서 `release:build` 는 `GA4_MEASUREMENT_ID` 가 없으면 멈춘다(three-js-bucket `impl/TASK-0a.md` 6번). 운영 값을 workflow 에 적을 수 없어 TASK-0c 를 두지 않았다. TASK-0a 가 확인해 기록하고(V5) 더할지는 허브가 ADR-0066 확인 결과로 정한다. 그때까지 운영 빌드는 게이트(`aic-gate-verify run`)와 S6 가 본다.
