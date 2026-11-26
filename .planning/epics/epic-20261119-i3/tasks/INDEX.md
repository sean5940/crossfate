<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: active
epic-key: epic-20261119-i3
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261119-i3 — Task Index

## 1. 개요

앞 증분(epic-20261119-i2)이 남긴 발견을 닫는 lite 구현 계획이다. 승인된 PRD(REQ-001~005)와 ADR-0052·UXDR-0045·0047 을 진입 웨이브 셋(TASK-0a·0p·0m)과 나란히 도는 구현 task 둘로 나눈다. TASK-1 은 앞 증분 인수 시험을 고치는 QA task(REQ-001)이고 TASK-2 는 세 화면을 고치는 엔지니어 task(REQ-002~005, UX-01~03)다. 새 기능·새 이벤트·새 외부 도구·새 이관이 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261119-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261119-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 인터페이스 스텁과 시험 진입점 | todo | _N/A_ | 6 |
| [TASK-0p](./TASK-0p.md) | 인수 테스트 (QA) | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 머지 게이트 | todo | TASK-0a, TASK-0p | 1 |
| [TASK-1](./TASK-1.md) | 앞 증분 인수 시험을 지금 동작에 맞춘다 (QA) | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 세 화면 calm 컨트롤·소진 응답 화면·효과 순서·본편 안내 Key·서비스 이름 줄 | todo | TASK-0m | 7 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a
  ↓
TASK-0p
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
```

## N. Notes

- lite 경로다. 게이트 task 를 뺀 묶음은 넷(0a·0p·1·2)이다. `test/acceptance/` 가 QA 소유라 앞 증분과 같은 갈래로 인수 테스트를 TASK-0p(qa)가 쓰고 TASK-0a(engineer)는 스텁과 시험 진입점(`apps/web/test-support/`, QA 소유 밖)을 만든다. TASK-0b 는 없다. 이 갈래가 lite 게이트의 「TASK-0a 가 `authors`」 기대와 어긋나면 사람이 `sdlc model-config-set owns.qa.source` 로 `test/acceptance/epic-20261119-i3/**` 를 뺄지 고른다.
- 인수 테스트 제외(plan-infra-07): 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 ADR-0052 7절의 `corepack pnpm test --exclude '**/acceptance/**'` 가 같은 일을 한다. TASK-0a·0p V 가 이 게이트 명령을 가리킨다. 인수 TC 는 모두 `test/acceptance/epic-20261119-i3/` 에 있어 CIC-0001 에서 빠지고 비필수 CIC-0002 에서 돈다.
- 구현 task 둘은 TASK-0m 뒤에 나란히 돈다. 영향 경로가 겹치지 않는다(TASK-1 은 앞 증분 여덟 시험 디렉터리, TASK-2 는 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·게이트 시험). 두 task 가 함께 쓸 시험 진입점·게이트 시험 파일은 TASK-0a 가 먼저 만든다.
- 앞 증분 시험을 고치는 일을 TASK-0p 와 다른 task 로 둔 까닭: 같은 커밋이면 TC-001·002 가 쓰자마자 green 이 된다(ADR-0052 2.1 「담당」). TASK-1 은 QA 소유 경로만 쓰므로 `owner_function: qa` 인 구현 task 다.
- TASK-2 가 화면을 바꿔 앞 증분 시험을 새로 깨는 경우는 TASK-2 V5 가 막는다(TC-001·002 의 실패 이름이 시작 때보다 늘지 않는다). 엔지니어 task 는 그 시험을 고치지 못한다. 다섯 갈래 밖의 단언(알약 클래스, `main` 첫 요소)이 걸리면 TASK-2 가 멈추고 사람이 고친다. 계획 세션이 본 바로는 `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 가 calm 상수에 `rounded-full` 이 없는지 보는데 이번 변경과 맞는 방향이다.
- TASK-0c 없음: `.github/workflows/ci.yml`(CIC-0001·CIC-0002)이 이미 있고 ADR-0052 7절이 workflow 를 바꾸지 않는다.
- TASK-0d 없음: 테스트 계획의 integration TC(001·002·005)는 Node 환경에서 함수·자식 실행·파일을 보고 환경을 파일 머리 주석으로 정한다(테스트 계획 4절). 따로 만들 시험 실행 환경 파일이 없다. 시험 진입점(`acceptance-run.ts` 등)은 TASK-0a 몫이다.
- 웹 venture 기본 task(SEO·지표·바닥 법적 링크) 없음: `release.json` 의 `target` 이 `none` 이고 색인 대상·이벤트가 바뀌지 않는다(PRD 4·5절, ADR-0052 2.6·2.7).
- `ultra.config.json`: 작업 디렉토리 루트에 Source 루트 정본으로 이어진 심볼릭 링크로 이미 있어 이 세션이 고치지 않았다. 이 세션은 `--restricted` 로 그 정본과 `settings/local-gates.json` 을 읽지 못했다. ADR-0052 7절은 `gates` 다섯 명령(설치·`corepack pnpm test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build`)이 CIC-0001 과 같다고 적었다. task V 의 `corepack pnpm test <경로>`·`-t` 꼴과 `git diff`·`grep`·`ui_lint.py` 를 allowlist 가 받는지는 단계 루프 게이트 `ultra_config_check` 가 경고로 알린다.
- TC 배정: 자동 TC 여덟 전부 TASK-0p 의 `authors` 에 있다. `tested-by` 는 TASK-1(001·002), TASK-2(003~008). 사람 서명 TC 는 없다. `baseline: green` TC(001·004·005)는 TASK-0p V3 가 green 이어도 된다고 적었다.
- 상류 확인 요청: 없다. ADR-0052 N절 「첫 task 확인 항목」 열 가지는 TASK-0a 가 PR 본문에 적고 뒤 task 가 그 값을 쓴다.
