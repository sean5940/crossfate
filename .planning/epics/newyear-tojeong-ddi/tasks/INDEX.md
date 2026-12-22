<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: newyear-tojeong-ddi
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
related: [ADR-0072]
supersedes: null
superseded-by: null
---

# newyear-tojeong-ddi — Task Index

## 1. 개요

토정비결 방식 괘 셈과 띠·삼재 셈을 `packages/engines` 의 순수 함수로 두고 144괘 글과 2027 띠·삼재 글을 `packages/narrate` 에 새로 짓는다. 화면·이벤트는 없다(PRD REQ-001~005, ADR-0072).

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync newyear-tojeong-ddi     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify newyear-tojeong-ddi   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 토정비결·띠 계산과 신년 글의 인터페이스 스텁, 세 수 표, Source 확인 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~016 과 기준 표본 고정값 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 음력 표·간지·토정비결 괘 셈과 띠·삼재 셈 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 신년 글 조회 함수와 띠·삼재·기준 글, 상괘 1~4 의 토정비결 글 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 상괘 5~8 의 토정비결 글과 144괘 전역 확인 | todo | TASK-2 | 6 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
             ↓
           TASK-3
```

TC 배치와 AC 커버리지:

| AC | TC | 쓰는 task(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|---|
| AC-001 | 001 | TASK-0d | TASK-1 |
| AC-002 | 002 | TASK-0d | TASK-1 |
| AC-003 | 003 | TASK-0d | TASK-1 |
| AC-004 | 004·009~016 | TASK-0d | TASK-2(009~012), TASK-3(004·013~016) |
| AC-005 | 005 | TASK-0d | TASK-1 |
| AC-006 | 006 | TASK-0d | TASK-1 |
| AC-007 | 007 | TASK-0d | TASK-2 |
| AC-008 | 008 | TASK-0d | TASK-3 |
| (EVT 01~08) | 017(device_manual, post_deploy) | 서명 몫 | TASK-3 |

## N. Notes

- 입력 blob: ADR-0072 521a8de6, test-plan 7359b363, prd 574bcea4, analytics-spec c691831a, release.json 391066d8. 직전 findings 없음(반복 1). questions.md 에 열린 질문이 없다.
- 구현 task 를 셋으로 나눈 까닭: 한 워커 세션에 넘치는 양이다. 144괘 글은 하한만으로 약 16만 자(1,872 조각)이고 띠·삼재 글과 엔진 셈을 더하면 제품 코드 1,200줄을 크게 넘는다. 셈(TASK-1, `packages/engines`)과 글(TASK-2·3, `packages/narrate`)은 영향 경로가 겹치지 않아 동시에 돈다. 글은 상괘 파일로 나눠 TASK-2 가 1~4, TASK-3 이 5~8 을 맡는다(테스트 계획 1절 「TC 와 구현 task 의 짝」). 테스트 계획은 상괘 파일마다 task 를 권했지만 묶음 상한(게이트 뺀 다섯) 때문에 넷씩 묶었다.
- TASK-3 이 TASK-2 에 기대는 까닭: TC-004·008 은 144괘가 다 있어야 green 이고 TC-013~016 은 TASK-2 가 채우는 `tojeongReading` 을 부른다. 사슬은 TASK-0m → 2 → 3 으로 둘이다. TASK-1 과 TASK-3 사이에는 import 도 TC 의존도 없어 deps 를 걸지 않았다. 그래서 모든 구현 task 에 기대는 통합 흐름 task 는 없다. 에픽 전체 인수 green 은 S5 가 본다.
- TASK-0b 는 없다(ADR-0069 계획 규칙). 인수 시험 경로 `test/acceptance/` 가 QA 소유(`owns.qa.source`)라 TASK-0a 가 쓰면 `task_path_foreign` 이다. 그래서 스텁은 TASK-0a, 인수 시험(authors TC-001~016)은 QA task TASK-0d 가 맡는다(epic-20261220 등 선례). 테스트 계획에 integration 층이 없어 실행 환경 task 는 따로 없고 TASK-0d 는 시험 작성만 한다(plan-qa-05 해당 없음).
- 세 수 표를 TASK-0a 에 둔 까닭: ADR-0072 2절 3 은 「첫 구현 task」 가 두 출처로 맞추라 했다. 인수 시험 고정값(TASK-0d)이 같은 출처·같은 고른 쪽을 써야 TC-001 이 엔진과 어긋나지 않는다. 그래서 진입 웨이브 첫 task 가 표를 정하고 `impl/TASK-0a.md` 에 출처와 값을 남긴다. 셈 함수는 스텁이라 TC-001 은 red-first 로 남는다.
- ADR-0072 과 다른 점: (1) 인수 시험 위치는 테스트 계획 4절의 `test/acceptance/newyear-tojeong-ddi/` 다. (2) 비인수 단위 시험은 저장소 관례 `src/**/__tests__/` 에 둔다. (3) engines index 는 기존 `lunar/` 와 이름이 겹치는 `solarToLunar`·`lunarToSolar`·`LunarDate`·`SolarDate` 를 새 모듈에서 다시 내보내지 않는다(TASK-0a N절). 시그니처는 바꾸지 않는다.
- Source 확인(ADR-0072 N절 (1)~(3)) 계획 시점 답: 음력 변환은 `packages/engines/src/lunar/index.ts` 에 계산식으로 있다. `SOLAR_TERM_TABLE` 은 1920~2027 이고 2028~2030 은 `jieEntry` 계산 대체로 읽는다. `listYearFortuneTexts` 는 `apps/web/server/results/korean-sentences.ts` 에 있다. 워커가 다시 확인한다(context/TASK-0a.md 5절).
- plan-infra-07: TASK-0a·0d 의 V 가 CIC-0001 제외 명령(`corepack pnpm test --exclude '**/acceptance/**'`)을 가리킨다. 이 저장소의 제외 꼴은 vitest `--exclude` 다.
- TASK-0c 는 없다. `.github/workflows/ci.yml` 에 CIC-0001(필수)·CIC-0002(인수, 비필수)가 이미 있다(ADR-0072 7절).
- 드레인 설정: 작업 디렉토리 루트에 `ultra.config.json` 이 심볼릭 링크로 이미 있어 쓰지 않았다. ADR-0072 N절대로 그 gates 테스트 명령이 이미 인수 시험을 뺀다. 이 세션은 그 링크 대상을 읽지 못해 gates 마지막 줄이 `release.json` `build.command`(`release:build`)인지 보지 못했다. 앞 에픽들처럼 CIC-0001 의 `corepack pnpm build` 가 운영 빌드 확인을 맡는다고 보고 열린 점으로 둔다.
- 웹 venture 세 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`)를 따로 두지 않았다. 이 증분은 화면·공개 주소가 없고(PRD 3·5절) 검색 노출 파일과 법적 링크는 ADR-0009 등록표, 동의 배너는 ADR-0024 그대로다. 이벤트 보내기는 PRD 6절 다음 증분이라 task 를 두지 않는다(plan-po-03). 마지막 글 task TASK-3 의 V4 가 `aic-seo-static`·`aic-ui-lint` 0건을 본다.
- plan-qa-06: 이벤트를 `observes` 로 잇는 TC 는 TC-017 하나이고 `device_manual`·`phase: post_deploy` 라 인수 시험에 들지 않는다. 이 증분은 이벤트를 보내지 않아 자동으로 관측할 대상이 없다(테스트 계획 1절). TC-017 은 TASK-3 의 `tested-by` 와 V6 에 둔다.
- 빌드 확인: `release:build` 는 측정 ID 가 없으면 멈추므로 task V 는 `corepack pnpm --filter @crossfate/web cf:build` 로 본다.
- 렌더 골든: 화면을 바꾸지 않아 앞 에픽 스냅숏을 다시 뽑을 task 가 없다.
- 상류 확인(ADR-0072 N절 「상류 확인 요청」 1): 세 수 표 출처가 셋 이상의 간지에서 같은 수로 갈리면 TASK-0a 가 `spec_gap` 으로 멈춘다. 이 경우만 사람 판단이 필요하다.
- 남은 위험: 기존 음력 계산이 한국천문연구원 값과 어느 해에 하루 어긋날 수 있다(TASK-1 N절). 글 질은 기계로 보지 못해 S5 사람 검토가 본다.
