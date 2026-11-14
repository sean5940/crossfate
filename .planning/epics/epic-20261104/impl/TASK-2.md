<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-14
last-reviewed: 2026-11-14
status: draft
epic-key: epic-20261104
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-2.md
  - .planning/epics/epic-20261104/context/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 S5 되돌림 1회차 — 초대 화면 첫 화면 측정(TC-epic-20261104-003)이 load 직후 한 번만 재서 거짓 실패하던 것을 고친다

앞 판(PR #473, 머지됨)은 생년월일·초대 폼 배치와 역할 분기를 구현했다. 그 판의 구현 기록은 커밋 `54e2d5e5` 의 이 파일에 있다. 이 판은 S5 기기 서명이 되돌린 결함만 다룬다.

## 판정 요약

- 만드는 것: `apps/web/scripts/qa/first-view-check.ts` 가 Key 요소가 그려질 때까지(최대 10초) 기다린 뒤 `scrollY` 와 테두리 상자를 재게 한다. 단위 시험에 「load 뒤에 그려지는 화면」 한 건을 더한다.
- 원인: S5 서명 기록(`TC-epic-20261104-003-log.txt`)에서 load 직후 Key 상자가 48건 중 20건 없었고 1초 뒤에는 48건 모두 화면 안·`scrollY` 0 이었다. 초대 화면은 load 직후 로딩 표시(「초대를 불러오고 있어요」)가 찍혔다. React 19.2.8 서버 렌더(`react-dom-server.edge.production.js`)는 Suspense 경계 공개를 `$RT=performance.now()` 와 `requestAnimationFrame` 으로 늦춘다. 그래서 `loading.tsx` 가 있는 화면은 load 이벤트 뒤에도 잠깐 본문 Key 가 없다. 화면 배치는 첫 화면 조건을 지킨다(서명자가 눈으로 확인, 스크린샷 여섯 장).
- 지금 판정할 것:
  - 화면 쪽(초대 페이지·`loading.tsx`)은 고치지 않았다. 로딩 표시를 빼면 TC-epic-20261104-046(2초 늦은 데이터에도 1초 안 로딩 표시)이 깨진다. 측정 도구가 사람이 보는 순간(본문이 그려진 뒤)을 재게 하는 쪽이 맞다고 판단했다.
  - TC 원문은 「여덟 측정」이라 적었지만 `FIRST_VIEW_TARGETS` 셋 × `FIRST_VIEW_SIZES` 둘은 여섯 측정이다. TC 가 나열한 대상(P1·P2 결과, 초대 × 두 크기)도 여섯이다. 테스트 계획 숫자 오기로 보고 스크립트는 그대로 둔다. 서명자가 숫자 차이로 다시 fail 을 내지 않도록 PR 본문에 적는다.
  - 같은 되돌림의 TC-epic-20261104-034(앞 에픽 단언을 CR 승인 전에 고친 커밋 `54a4cd5e`)와 038(공유 이미지 바탕이 탁한 회색)은 이 task 범위가 아니다. 034 는 코드가 아니라 CR 승인 기록 문제이고 038 은 공유 이미지(TASK-3) 몫이다.
- 남은 위험: 실제 브라우저로 개발 서버에 대고 스크립트를 다시 돌리지 못했다(무인 경로에서 개발 서버를 띄워 둔 채 다른 명령을 돌릴 수 없다). S5 재서명에서 처음 실측한다. 같은 결함 목록으로 다시 열린 TASK-1 이 같은 파일을 고치면 머지 충돌이 날 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-epic-20261104-003 원문의 「여덟 측정」과 스크립트의 여섯 측정 | QA(테스트 계획 소유) | 테스트 계획 숫자를 여섯으로 고칠지 정한다 |
| TC-epic-20261104-034 의 CR 승인 기록 | PO | AC-result-expectation-gap-001·003·007 CR 승인 여부를 정한다 |

## 1. 가정·전제

- A1: 기존 PR #473 이 머지돼 같은 브랜치에 새 PR 을 열지 않고 `-r2` 브랜치를 에픽 root 에서 새로 잘랐다(재계획 판 규칙을 따름).
- A2: 측정 스크립트는 TASK-6(엔지니어, done)이 만든 `apps/web/**` 파일이라 엔지니어 task 가 고칠 수 있다. 인수 시험·테스트 실행 환경은 건드리지 않는다.
- A3: 기다림 한도 10초. 한도 안에 안 그려진 Key 는 지금처럼 첫 화면 밖으로 적힌다(실패 판정은 그대로).

## 2. 영향 파일

- `apps/web/scripts/qa/first-view-check.ts` — `KEY_WAIT_MS` 상수, `PwPage` 타입에 `waitFor`, `checkFirstView` 가 Key 를 기다린 뒤 `scrollY`·상자를 잰다.
- `apps/web/scripts/qa/__tests__/first-view-check.test.ts` — 가짜 playwright 에 `waitFor` 와 「load 뒤 그려짐」 선택지, 시험 한 건.

## 3. Commit 로드맵

1. fix(web): 첫 화면 점검이 Key 가 그려질 때까지 기다린 뒤 잰다 — 위 두 파일과 이 문서.

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | 게이트 래퍼 전체 |
| V2·V3·V4 | 이 판은 폼·초대 코드를 바꾸지 않는다. 인수 `task2-forms`·`task2-forms-golden`·`task2-invite-events` 를 다시 돌려 green 유지를 본다 |
| V5 | `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**` 와 이 문서뿐 |
| S5 TC-003 | 단위 시험 「Key 가 load 뒤에 그려지는 화면도…」. 실측은 S5 재서명 |

## 5. 리스크·트레이드오프

- Key 가 끝내 안 그려지는 화면은 측정마다 10초씩 더 걸린다(최대 여섯 측정 × Key 둘). 실패 화면에서만 생기는 비용이라 받아들였다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 아래 「게이트」 줄 참고 | skip: 이름·시그니처가 바뀐 공용 export 없음(`checkFirstView` 입력·반환 그대로, `KEY_WAIT_MS` 는 새 상수). 호출처는 같은 파일 `main` 과 단위 시험뿐 | 시험을 먼저 넣고 스크립트를 고치기 전에 돌려 새 시험 1건 red(`expected 1 to be +0`, `GATE_PARTIAL_RESULT=red checks=1 sha=8fce5d86`). 고친 뒤 16건 green(`GATE_PARTIAL_RESULT=green checks=1 sha=8fce5d86`) | - 테스트: apps/web/scripts/qa/__tests__/first-view-check.test.ts ← S5 TC-epic-20261104-003 — 케이스 1개 더함 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>- 테스트 이름: 「Key 가 load 뒤에 그려지는 화면도 그려질 때까지 기다려 재고 종료 코드 0이다」 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개(load 직후 상자 없음 → 기다린 뒤 상자 있음). 기존 「Key 요소가 없으면 실패」 시험이 한도 안에 안 그려지는 반대 경우를 본다. 모킹은 playwright 모듈 하나(기존과 같음)<br>- 주석 문체: 직역·의인화·자리 0건 |

- 결정 기록 (2026-11-14, 하네스): `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-7(PR #475)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-7 -->

- 결정 기록 (2026-11-14, 하네스): `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-11(PR #489)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-11 -->

## N. Notes

- S5 되돌림 근거: 상태 디렉토리 `stages/epic-20261104/S5.back-edge.json`, 서명 판정 `verdict.json`(커밋 8fce5d86).
