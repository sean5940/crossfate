<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: active
epic-key: epic-20261119-i2
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261119-i2 — Task Index

## 1. 개요

앞 증분(epic-20261119)이 미룬 출시 차단을 닫는 lite 구현 계획이다. 승인된 PRD(REQ-001~005)와 ADR-0050·UXDR-0039·UXDR-0042 를 기본 task 셋(TASK-0a·0p·0m)과 구현 task 둘로 나눈다. 새 기능·새 이벤트·새 외부 도구·새 이관이 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261119-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261119-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 인터페이스 스텁 | todo | _N/A_ | 5 |
| [TASK-0p](./TASK-0p.md) | 인수 테스트 (QA) | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 머지 게이트 | todo | TASK-0a, TASK-0p | 1 |
| [TASK-1](./TASK-1.md) | 뽑기 화면 Key 이동·효과 시점·넘침 방지 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 결과·공유 화면 Key·흉 결과 본편 길·넘침 방지·Key 정리 | todo | TASK-0m, TASK-1 | 8 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a
  ↓
TASK-0p
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

- 이 에픽은 lite 경로다. 앞 에픽(epic-20261119)과 같은 갈래로 인수 테스트를 qa 소유 경로 때문에 TASK-0p(qa)가 쓰고 TASK-0a(engineer)는 앱 코드 스텁만 만든다. TASK-0b 는 없다. TASK-0p V2 가 인수 테스트를 CI 필수 체크와 로컬 게이트에서 빼는 `--exclude '**/acceptance/**'` 명령을 가리킨다. 게이트 task 를 뺀 묶음은 넷(0a·0p·1·2)이다. `test/acceptance/` 를 qa 가 소유하는 한 이 갈래가 lite 게이트의 「TASK-0a 가 `authors`」 기대와 어긋날 수 있다. 어긋나면 사람이 `sdlc model-config-set owns.qa.source` 로 `test/acceptance/epic-20261119-i2/**` 를 뺄지 고른다.
- 구현 task 가 둘로 이어진 사슬이다(TASK-0m → 1 → 2). TASK-2 가 `ux-key.ts` 의 옛 함수·상수를 지우려면 뽑기 화면(TASK-1)이 먼저 새 Key 로 옮겨 있어야 하고 두 task 가 `OmikujiDrawPanel.tsx` 와 게이트 시험 파일을 함께 만진다. 사슬 둘 이내라 규칙 안이다. 병렬로 가르려면 옛 함수를 지우는 셋째 task 가 필요해 lite 의 구현 task 1~2개를 넘는다.
- TASK-0c 없음: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001·CIC-0002)이 이미 있고 ADR-0050 7절이 새 job 을 두지 않는다. `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크로 이미 있어 이 세션이 고치지 않았다. 이 세션은 `--restricted` 로 그 링크의 정본과 입력 사본 `settings/local-gates.json` 을 읽지 못했다. ADR 7절 다섯 명령(설치·테스트(인수 제외)·타입 검사·린트·빌드)이 `gates` 와 같은지는 TASK-0a·TASK-0p 워커가 첫 게이트 실행에서 확인한다.
- TASK-0d 없음: 테스트 계획의 integration TC(001·008·011·012·013)는 Node 환경에서 순수 함수·파일을 읽고, 환경은 파일 머리 주석으로 정한다(테스트 계획 4절). 따로 만들 시험 실행 환경 파일이 없다.
- 웹 venture 기본 task(SEO·지표·바닥 법적 링크) 없음: `release.json` 의 `target` 이 `none` 이고 색인 대상·제목·설명·대표 주소·이벤트가 바뀌지 않는다(PRD 5절, ADR-0050 2.8).
- TC 배정: 자동 TC 열일곱 전부 TASK-0p 의 `authors` 에 있다. `tested-by` 는 TASK-1(004·013~017), TASK-2(001·002·003·005~012). 사람 서명 TC 는 없다.
- `baseline: green` TC(004·007·010·013·014): TASK-0p V3 가 green 이어도 된다고 적었다. TC-014 는 새 Key 를 찾아 쓰는 시점에 red 일 수도 있어 red·green 둘 다 받는다.
- 열린 점(상류 확인 요청, 막지 않는다): PRD AC-002 의 `omikuji_draw` 매개변수 「셋」 과 정본의 `visit` 포함 넷의 어긋남은 ADR-0050 2.5 대로 「셋이 모두 있고 키 집합이 넷 안」 으로 단언한다.
- ADR-0050 N절 「첫 task 확인 항목」 아홉은 앱 코드 쪽(1·3·4·5·6·7·8·9)을 TASK-0a 워커가, 시험 쪽 항목은 TASK-0p 워커가 확인해 각자 N절에 적는다. 값이 ADR 의 짐작과 다르면 TASK-1·2 가 머지본 값을 따른다. 이 세션이 미리 본 것: `SHAKE_TARGET_FACTOR` 는 이미 2, `gradeForRoll`·`validateGradeWeights`·`HYUNG_GRADES`·`drawStageReducer`·`stubAudio` 는 이미 있고 `showsMainPath`·`resultEffectsDue`·`stubVibrate`·`CALM_WRAP` 류·`uxKeyE20261119I2` 는 없다.
