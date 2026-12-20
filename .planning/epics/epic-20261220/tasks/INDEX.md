<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-20
last-reviewed: 2026-12-20
status: active
epic-key: epic-20261220
input-docs:
  - .planning/epics/epic-20261220/brief.md
related: [ADR-0069, UXDR-0064]
supersedes: null
superseded-by: null
---

# epic-20261220 — Task Index

## 1. 개요

뽑기 화면의 원통 산통을 시제품 육각 상자와 강체 막대로 바꾼다. 결과를 열 등급·여덟 항목·등급 그림 쪽지로 넓힌다. 유료 자리를 무료 열기 판정 하나로 모두 연다(PRD REQ-001~007, ADR-0069, UXDR-0064).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync epic-20261220     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify epic-20261220   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 인터페이스 스텁·이관·의존성과 코드 확인 | todo | _N/A_ | 7 |
| [TASK-0d](./TASK-0d.md) | 이 에픽 인수 시험(TC-001~020) | todo | TASK-0a | 6 |
| [TASK-0e](./TASK-0e.md) | 기대값이 바뀌는 앞 증분 시험 고침 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d, TASK-0e | 2 |
| [TASK-1](./TASK-1.md) | 쪽지 발급·문구 풀·결과 화면·무료 열기 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 상자 장면·판·소리·지표 이벤트 | todo | TASK-1 | 8 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d  ‖  TASK-0e
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

TC 배치와 AC 커버리지:

| AC | TC | 쓰는 task(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|---|
| AC-001 | 001·002·003·021 | TASK-0d(021 은 서명) | TASK-2 |
| AC-002 | 004·005·006·007 | TASK-0d | TASK-2 |
| AC-003 | 008·009·021 | TASK-0d | TASK-2 |
| AC-004 | 010·011 | TASK-0d | TASK-1 |
| AC-005 | 012·013·014 | TASK-0d | TASK-1 |
| AC-006 | 015·016 | TASK-0d | TASK-1 |
| AC-007 | 017·018 | TASK-0d | TASK-1 |
| AC-008 | 019·020 | TASK-0d | TASK-1 |

## N. Notes

- 입력 blob: ADR-0069 edb1ef8f, test-plan e1d2c54c, prd c1fe658d, analytics-spec c91c2293, keys.md d06db9f1, UXDR-0064 bcc4e5a3, release.json 45b5248e. 직전 findings 없음(반복 1).
- 구현 task 를 둘로 나눈 까닭: 맡는 영역이 다르다(클라이언트 3D 장면·판·소리와 서버 발급·콘텐츠·결과 화면·무료 열기). 문구 풀 80칸×3줄과 SVG 20장 이상, 장면 모듈까지 합치면 한 세션 분량(제품 코드 1,200줄)을 넘는다. 영향 경로는 겹치지 않는다. TASK-2 가 TASK-1 에 기대는 것은 TC-001 이 서버 `stickNo` 와 `omikuji_slips` 발급 행을 읽기 때문이다. 사슬은 TASK-0m → 1 → 2 로 둘이다.
- TASK-0b 는 없다(ADR-0069 계획 규칙). 다만 인수 시험 경로 `test/acceptance/` 가 QA 소유(`owns.qa.source`)라 TASK-0a 가 시험을 쓰면 `task_path_foreign` 이다. 그래서 스텁은 TASK-0a, 인수 시험(authors TC-001~020)은 QA task TASK-0d 가 맡는다(three-js-bucket 등 선례). TASK-0a 에 함께 두려면 사람이 `sdlc model-config-set owns.qa.source` 로 그 glob 을 뺀다.
- plan-infra-07: 인수 시험을 쓰는 TASK-0d 와 TASK-0a 의 V 가 CIC-0001 제외 명령(`corepack pnpm test --exclude '**/acceptance/**'`)을 가리킨다. 이 저장소의 제외 꼴은 vitest `--exclude` 다.
- TASK-0c 는 없다. `.github/workflows/ci.yml` 에 CIC-0001(필수)·CIC-0002(인수, 비필수)가 이미 있다(ADR-0069 7절).
- 드레인 설정: 작업 디렉토리 루트에 `ultra.config.json` 이 심볼릭 링크로 이미 있어 쓰지 않았다. ADR-0069 N절대로 그 gates 테스트 명령이 이미 인수 시험을 뺀다.
- 웹 venture 세 task(SEO·지표 동의·법적 링크)를 따로 두지 않았다. SEO 파일과 법적 링크는 ADR-0009 등록표가 이미 만들고 이 증분은 바꾸지 않는다(ADR-0069 2.9). 동의 배너는 ADR-0024 그대로다. 이 에픽의 이벤트 변경은 TASK-1·2 가 맡고 이벤트 TC 는 TASK-0d 인수 시험에 있다. 통합 흐름 task TASK-2 의 V 가 `aic-seo-static`·`aic-ui-lint` 0건을 본다.
- 빌드 확인: `release:build` 는 측정 ID 가 없으면 멈추므로 task V 는 `corepack pnpm --filter @crossfate/web cf:build` 로 본다.
- 상류 확인(ADR-0069 N절, 배포 체크리스트 몫): 배포 전 7일 안 확정 구매가 1건 이상이면 (가) 그대로 두고 문의 때 ADR-0002 대로, (나) 먼저 환불 제안 가운데 고른다. task 범위는 바뀌지 않는다.
- 렌더 골든: 결과 화면을 바꾸는 TASK-1 이 앞 에픽 결과 화면 골든을 자기 PR 에서 다시 뽑는다(`owns.qa.snapshots`). TASK-0e 는 골든을 건드리지 않는다.
- 남은 위험: SwiftShader 위 프레임 하한 때문에 TC-001·008 이 물러설 수 있다. 시간 한도 6,000ms 는 추론값이다(ADR-0069 N절 판단 4).
