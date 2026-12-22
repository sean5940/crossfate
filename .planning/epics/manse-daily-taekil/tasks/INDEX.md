<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: manse-daily-taekil
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
related: []
supersedes: null
superseded-by: null
---

# manse-daily-taekil — Task Index

## 1. 개요

ADR-0071 대로 `packages/engines/src/` 에 공용 음력 변환 감싸기·만세력·오늘의 일진·택일·글 표를 새 파일로 더한다. 기존 사주 계산은 고치지 않고 불러 쓴다. 화면·이벤트·배포 대상은 없다(release.json `target: none`). 진입 웨이브는 둘이다. 스텁과 확인 기록(TASK-0a), 인수 시험과 고정 파일(TASK-0d)이다. 머지 게이트(TASK-0m) 뒤 구현 task 하나(TASK-1)가 REQ 넷을 모두 맡는다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync manse-daily-taekil     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify manse-daily-taekil   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 만세력·일진·택일 인터페이스 스텁과 KASI 음력 수집 스크립트 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 만세력·일진·택일 인수 시험과 기준 표본 고정 파일 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 만세력·오늘의 일진·택일 계산과 글 표 구현 | todo | TASK-0m | 5 |

## 3. 실행 순서

```
TASK-0a
  ↓
(사람 대기: KASI 고정 파일 두 개를 에픽 브랜치에 올린다)
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
```

### 덮기 표

| AC | TC | 쓰는 task(authors) | 맞추는 task(tested-by) |
|---|---|---|---|
| AC-manse-daily-taekil-001 | TC-001 | TASK-0d | TASK-1 |
| AC-manse-daily-taekil-002 | TC-002 | TASK-0d | TASK-1 |
| AC-manse-daily-taekil-003 | TC-003 | TASK-0d | TASK-1 |
| AC-manse-daily-taekil-004 | TC-004 | TASK-0d | TASK-1 |
| AC-manse-daily-taekil-005 | TC-005 | TASK-0d | TASK-1 |
| AC-manse-daily-taekil-006 | TC-006, TC-007 | TASK-0d | TASK-1 |
| AC-manse-daily-taekil-007 | TC-008, TC-012(device_manual, post_deploy) | TASK-0d(TC-008) | TASK-1(TC-008) |
| AC-manse-daily-taekil-008 | TC-009, TC-010, TC-011 | TASK-0d | TASK-1 |

TC 번호는 `TC-manse-daily-taekil-NNN` 의 줄임이다.

## N. Notes

- 2026-12-22 S4a 엔지니어 반복 1. 직전 findings 없음(입력 사본에 findings 디렉터리가 없다).
- 인수 시험을 TASK-0a 가 아니라 QA task TASK-0d 가 쓴다. 이 저장소는 `test/acceptance/` 가 QA 소유(`owns.qa.source`)라 엔지니어 task 가 쓰면 `scope_violation foreign_owned` 다. 앞 에픽(epic-20261220, scripts-smoke-mjs-db-i2)과 같은 구성이다. TASK-0d 는 테스트 계획이 배정한 integration 층의 실행 환경(공용 도우미·고정 파일)도 맡는다(plan-qa-05). TASK-0b 는 만들지 않는다(ADR-0069).
- TASK-0c 를 만들지 않는다. `.github/workflows/ci.yml` 에 CIC-0001(필수, `--exclude '**/acceptance/**'`)과 CIC-0002(비필수 acceptance)가 이미 있고 ADR-0071 7절이 workflow 를 바꾸지 않는다.
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0071 N절이 그 `gates` 가 CIC-0001 다섯 줄과 같다고 적었다.
- 웹 venture 기본 task(SEO·지표·바닥 법적 링크)를 두지 않는다. release.json 이 `target: none` 이다(plan-infra-08·plan-qa-06 해당 없음). 지표 이벤트 셋은 취합 디자인 에픽이 보내고 TC-012 는 `phase: post_deploy` 사람 서명이라 어느 task 의 `authors`·`tested-by` 에도 넣지 않는다.
- 구현 task 는 하나다(ADR-0067). 다섯 모듈이 한 패키지의 새 파일이고 맡는 역할이 같다.
- 기존 음력 변환(`packages/engines/src/lunar/index.ts`)이 있어 ADR-0071 2절 1 의 갈래대로 `lunar/` 는 감싸기 층이고 음력 표 생성 파일·스크립트는 만들지 않는다. newyear-tojeong-ddi 도 같은 함수를 쓴다.
- 사람 대기(TASK-0a 머지 뒤, TASK-0d 앞): Keychain `ai-config/KASI_SERVICE_KEY` 로 TASK-0a 의 스크립트를 두 번 돌려 결과를 `epic/manse-daily-taekil` 에 커밋한다. 키 값은 저장소에 넣지 않는다.
  - 2027년: `node apps/web/scripts/fetch-kasi-lunar-days.ts --months 2027-01..2027-12 --out test/acceptance/manse-daily-taekil/fixtures/kasi-2027.json`(앞에 `KASI_SERVICE_KEY=<키>` 를 붙여 사람이 돌린다)
  - 기준 표본: 같은 명령에 `--months 1950-06,1957-06,1957-08,1965-03,1965-06,1969-06,1970-01,1970-06,1972-06,1972-11,1977-06,1977-10,1979-06,1980-01,1980-06,1983-06,1984-02,1984-06,1985-05,1985-06,1987-06,1987-07,1988-06,1988-08,1992-04,1992-06,1995-06,1995-12,1998-06,1999-01,1999-06,1999-09,2000-02,2000-06,2001-03,2001-06,2003-03,2003-06,2005-06,2005-09,2005-10,2010-06,2010-07,2017-06,2017-07,2020-05,2020-06,2023-04,2023-06,2026-06,2026-12 --out test/acceptance/manse-daily-taekil/fixtures/kasi-samples.json`. 표본 날이 든 달과, 연주 세차를 읽을 그 해·앞 해의 6월이다(입춘 앞 표본 S04·S11·S15·S16·S31·S32 는 앞 해).
  - 응답 칸 이름이 스크립트 파서와 다르면 사람이 스크립트를 고쳐 다시 돌린다. 워커는 키가 없어 이 단계를 하지 못한다(앞 에픽에서 KASI 수집을 워커에게 맡겨 `needs_human` 으로 멈춘 일이 있다).
- 열린 점: criteria.json 의 MET-manse-daily-taekil-02 분모가 `tool` 로 거르지 않은 `date_tool_result` 다(테스트 계획 N절). 이 증분의 task 와 무관해 단계 루프·엔지니어 트랙 몫으로 남긴다.
