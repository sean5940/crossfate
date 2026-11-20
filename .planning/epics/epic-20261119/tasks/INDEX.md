<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-20
last-reviewed: 2026-11-20
status: active
epic-key: epic-20261119
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261119 — Task Index

## 1. 개요

오미쿠지 화면·흔들기·흉 확률 개선(lite 경로)의 구현 계획이다. 승인된 PRD(REQ-001~006)와 ADR-0047·UXDR-0039를 기본 task 셋(TASK-0a·0m)과 구현 task 둘로 나눈다. 앞 증분 코드 위에서 화면 겉모습·산통 연출·흔들기 문턱·확률표만 바꾸고 새 기능·새 이벤트·새 외부 도구는 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261119     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261119   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 인터페이스 스텁 | done | _N/A_ | 5 |
| [TASK-0p](./TASK-0p.md) | 인수 테스트 (QA) | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 머지 게이트 | todo | TASK-0a, TASK-0p | 1 |
| [TASK-1](./TASK-1.md) | 확률표·흔들기 문턱·산통 연출과 뽑기 화면 Key | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 세 화면 겉모습·결과/공유 화면 Key·이벤트 규격 통합 | todo | TASK-0m, TASK-1 | 7 |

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

- lite 경로 예외(iteration 2): lite 는 TASK-0a 가 스텁과 인수 테스트를 함께 쓰지만 이 저장소는 `test/acceptance/` 가 qa 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 task 가 쓰면 S4b 검증이 `foreign_owned` 로 막는다(iteration 1 게이트 `task_owns_check` 지적). 그래서 TASK-0a(engineer)는 앱 코드 스텁만, TASK-0p(qa)가 인수 테스트와 시험 도우미를 맡고 `authors` 를 가진다. TASK-0b 는 만들지 않았다. TASK-0p 의 V2·V3 가 인수 테스트를 CI 필수 체크와 로컬 게이트에서 빼는 `--exclude '**/acceptance/**'` 명령을 가리킨다. 게이트 task 를 뺀 묶음은 넷(0a·0p·1·2)이다. 이 갈래가 lite 게이트의 「TASK-0a 가 `authors`」 기대와 어긋나면 `sdlc model-config-set owns.qa.source` 로 `test/acceptance/epic-20261119/**` 를 뺄지 사람이 고른다.
- TASK-0c 없음: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001·CIC-0002)이 이미 있고 ADR-0047 7절이 새 job 을 두지 않는다. `ultra.config.json` 은 Source 루트 정본으로 이어진 링크로 이미 있어 이 세션이 고치지 않았다. 사본 `settings/local-gates.json` 이 입력에 없어 정본의 `gates` 를 직접 대조하지 못했다. ADR 7절 다섯 명령(설치·테스트(인수 제외)·타입 검사·린트·빌드)이 `gates` 와 같은지 TASK-0a·TASK-0p 워커가 첫 게이트 실행에서 확인한다.
- TASK-0d 없음: 이 계획의 integration TC(001·004·007·008)는 Node 환경에서 순수 함수·파일을 읽고, 환경은 파일 머리 주석으로 정한다(테스트 계획 4절 「공유 설정 파일 없이 테스트 파일 안에서 정한다」). 저장소 루트에 vitest 설정이 이미 있고 따로 만들 시험 실행 환경 파일이 없다.
- 구현 task 가 둘로 이어진 사슬이다(TASK-0m → 1 → 2). TASK-2 의 TC-001·002·016 이 뽑기 화면 패널(TASK-1)과 결과·공유 화면(TASK-2)을 함께 읽고, 두 task 가 `OmikujiDrawPanel.tsx` 를 함께 만지므로 병렬로 둘 수 없다. 사슬 둘 이내라 규칙 안이다.
- 웹 venture 기본 task(SEO·지표·바닥 법적 링크) 없음: `release.json` 의 `target` 이 `none` 이고 색인 대상·제목·설명·대표 주소가 바뀌지 않는다(PRD 5절, ADR-0047 2.7). 새 이벤트도 없어 지표 이벤트 task 도 두지 않았다.
- TC 배정: 자동 TC 열여섯 전부 TASK-0p 의 `authors` 에 있다. `tested-by` 는 TASK-1(004~012), TASK-2(001·002·013~017). 실기기 TC-003·018·019 는 S5 서명이 앵커다.
- TC-013 `baseline: green`(2026-11-20 재계획): 앞 실행에서 TASK-0p 가 TC-013 이 쓰는 시점에 green 이라 red-first 검사에서 멈췄다. 테스트 계획 재생산 판(git_blob 1acadae0)이 TC-013 에 `baseline: green` 을 달아(Q-epic-20261119-03 선조치 답 (a)) TASK-0p V3 를 「TC-006·013 은 green, 나머지 열넷은 red」 로 고치고 status 를 todo 로 되돌렸다. 사본 `context/TASK-0a.md`·`context/TASK-0p.md` 의 해시와 TC-013 원문도 새 판으로 맞췄다. TC-015·017 은 새 Key 를 찾아 쓰는 시점에 red 라 따로 달지 않는다.
- 열린 점(상류 확인 요청, 막지 않는다): PRD AC-007 의 `omikuji_draw` 매개변수 「셋」 과 정본의 `visit` 포함 넷의 어긋남은 ADR-0047 2.6 판단 (1) 대로 「셋이 모두 있고 키 집합이 넷 안」 으로 단언한다.
- ADR-0047 N절 「첫 task 확인 항목」 아홉(가중치 단위, `SHAKE_TARGET` 머지본 값, 옛→새 Key 문자열, 바탕 빛 자리, 훅·`matchMedia` 대역 유무, main 의 CIC-0002 리포트 단계 등)은 앱 코드 항목은 TASK-0a 워커가, 시험 쪽 항목(2·7·8·9)은 TASK-0p 워커가 확인해 그 N절에 적는다. 값이 ADR 의 짐작과 다르면 TASK-1·2 가 머지본 값을 따른다.
