<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i3
task-id: TASK-3
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 결과 화면의 이미지 저장과 링크 상자를 채우고 처리방침 문장을 확인한다

## 판정 요약

- 만드는 것: 스텁이던 `share-image.ts`·`share-actions.ts`·`share-image-context.tsx`·`OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx` 를 채웁니다. 결과 화면 본문(`OmikujiResult.tsx`)과 Key 차례는 고치지 않습니다.
- 지금 판정할 것:
  - 이 세션이 impl-plan·impl-worker subagent 없이 직접 구현했습니다. 바꾼 파일이 다섯 개를 넘지만 batch 하나로 끝나는 변경이라 위임 비용이 더 크다고 판단했습니다.
  - 수묵화 일곱 장은 이 브랜치에서 확인하지 않았습니다. 그림을 못 읽으면 그림 자리만 비우고 글은 찍힙니다(`loadArt` 가 실패를 삼킵니다).
  - 붓글씨 family 는 `brush-font.ts` 를 import 하지 않고 시조 줄의 계산된 글꼴에서 읽습니다. import 하면 next/font 를 못 읽는 기존 서버 시험 넷이 깨집니다.
- 남은 위험: iOS 의 파일 저장·공유가 사용자 동작 밖에서 막히는지는 대역 시험으로 못 봅니다. 저장 버튼이 처음 보일 때 미리 그려 줄이며 TC-018 서명이 실기기에서 봅니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 결과 라우트의 `shareUrl` 은 이미 `omikujiShareUrl(origin, view.shareId)` 라 고치지 않았습니다(`result/[day]/[n]/page.tsx` 46행).
- A2: `KR.ko.json` 에 「만 14세」 문장이 없어 처리방침은 고치지 않았습니다. TC-015·016 은 코드 변경 없이 통과합니다.
- A3: 저장은 iOS 계열이면 공유 시트로 파일을 보내고 그 밖은 a 요소 내려받기입니다. 시트가 파일을 못 받으면 내려받기로 돌아갑니다.
- A4: 시스템 공유가 있는데 실패(취소 아님)하면 「링크 복사」 와 같은 처리로 넘어갑니다.
- A5: 이미지에 「오늘 해 볼 일」 한 줄을 담습니다. 브리프 관측 항목(1)과 `ShareImageSpec.todoLine` 이 그렇게 정했습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/share-image.ts` | 수정 | 명세 만들기·캔버스 그리기·저장 | read |
| `apps/web/components/omikuji/share-actions.ts` | 수정 | 복사·시스템 공유 | read |
| `apps/web/components/omikuji/share-image-context.tsx` | 수정 | 한 번만 그리는 문맥 | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | 저장 버튼 | read |
| `apps/web/components/omikuji/OmikujiShareBox.tsx` | 수정 | 링크 상자 | read |
| `apps/web/components/omikuji/__tests__/share-actions.test.ts` | 신규 | 복사·공유 단위 시험 | read |
| `apps/web/components/omikuji/__tests__/share-image-spec.test.ts` | 신규 | 이미지 명세 칸 집합 시험 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 저장·링크 상자 채우기 | 위 7개 | V1~V4 명령과 게이트 래퍼 |

## 4. 검증 매핑

- V1 [widget]: `task3-share.test.tsx` TC-006·007
- V2 [widget]: `task3-events.test.tsx` TC-010
- V3 [integration]: `task3-legal.test.ts` TC-015·016
- V4 [integration·widget]: task2 시험 셋과 게이트 래퍼와 ui_lint
- V5 [device]: 화면 캡처와 TC-018 확인 순서를 PR 본문에 적는다

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3 충족(인수 시험 26건 통과). V4 는 래퍼와 task2 시험으로 본다 | skip: worktree 에 graph.json 이 없다. 바뀐 심볼의 시그니처는 스텁 그대로다 | 미실행: 스텁이 중립값을 돌려주던 기존 인수 시험이 red 였고 채운 뒤 green 이 됐다 | 테스트: `apps/web/components/omikuji/__tests__/share-actions.test.ts` ← V1·V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>테스트: `apps/web/components/omikuji/__tests__/share-image-spec.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개<br>주석 문체: 직역·의인화·자리 0건 |
