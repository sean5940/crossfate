<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i3
task-id: TASK-3
deps: [TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-i3-003, REQ-omikuji-draw-i3-004, REQ-omikuji-draw-i3-006, UX-omikuji-draw-i3-02]
tested-by: [TC-omikuji-draw-i3-006, TC-omikuji-draw-i3-007, TC-omikuji-draw-i3-010, TC-omikuji-draw-i3-015, TC-omikuji-draw-i3-016, TC-omikuji-draw-i3-018]
decided-by: [ADR-0042, UXDR-0034]
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/context/TASK-3.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 결과 화면의 이미지 저장(캔버스 1080×1350)과 링크 상자(공유 주소 복사·시스템 공유·클립보드가 막혔을 때의 직접 복사 칸)를 채우고 저장·공유 이벤트를 보내며, 처리방침 지금 판과 이전 판에 지운 문장이 없는지 마지막 epic root 에서 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i3-003(이미지 저장, utm 을 단 결과별 공유 페이지 주소, 시스템 공유, 직접 복사), REQ-omikuji-draw-i3-004 가운데 `omikuji_share_view`·`omikuji_share`, REQ-omikuji-draw-i3-006(처리방침 새 판과 수정된 이전 판). 화면 UX-omikuji-draw-i3-02(bottom·loading·error·copy_manual). ADR-0042 2.5·2.6·2.8. 원문 사본은 `context/TASK-3.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면에서 「이미지로 저장」 으로 단계·시조·풀이 요약·수묵화가 담긴 PNG 를 받고, 「링크 복사」 로 그 뽑기의 공유 페이지 주소를 복사하며, 「공유」 로 시스템 공유를 연다. 클립보드가 막힌 앱 내 브라우저에서는 링크 상자 안에 주소 전체가 선택된 칸이 열린다. 동의한 브라우저에서만 저장·공유 이벤트가 나간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 결과 이미지: `apps/web/components/omikuji/share-image.ts`(`buildShareImageSpec`·`renderShareImage`·`saveShareImage`. 1080×1350 PNG, 입력에 토큰·뽑기 ID·공유 ID·날짜·회차·남은 횟수 칸이 없다. 글꼴은 `brush-font.ts` 의 family 를 `document.fonts.load` 로, 수묵화는 `decode()` 로 기다린다. 파일 이름 `crossfate-omikuji.png`), `share-image-context.tsx`(`OmikujiShareImageProvider` 가 처음 `ensure` 때 `renderShareImage` 를 한 번 돌려 Promise 를 붙잡는다. `ready` 는 다 그렸으면 Blob).
  - 저장 버튼 `OmikujiSaveButton.tsx`(Key `save_image`·`save_status`. 처음 보일 때 `ensure`. `TrackOnFirstView('omikuji_share_view')` 로 감싼다. `saved` 면 「이미지를 저장했어요」(`aria-live="polite"`)와 `omikuji_share`(`image`), `cancelled` 면 아무것도 없고, 실패면 `role="alert"` 안내 띠이고 이벤트 없음. 만드는 동안 글자 「이미지를 만드는 중이에요」·`aria-disabled="true"`·묶음 `aria-busy`).
  - 링크 상자 `share-actions.ts`(`copyShareUrl`·`canNativeShare`·`nativeShare`)와 `OmikujiShareBox.tsx`(Key `share_box`·`share_url`·`native_share`·`copy_link`·`copy_manual_note`·`copy_manual_field`. 한 줄 글은 `displayShareUrl(url)`, 복사·공유·직접 복사 칸은 전체 주소. 복사 성공이면 2초 동안 「링크를 복사했어요」 와 `omikuji_share`(`link`). 거부나 클립보드 없음이면 이벤트 없이 버튼 줄 아래에 `role="status"` 안내와 읽기 전용 `textarea`(`aria-label="공유 주소"`)를 그리고 그린 직후 `focus()` 와 전체 선택. 「공유」 는 `navigator.share` 가 있으면 한 번 부르고 끝나면 `native`, `AbortError` 면 이벤트 없음, 없으면 「링크 복사」 와 같은 처리).
  - 결과 라우트가 `OmikujiResult` 에 넘기는 `shareUrl` 이 `omikujiShareUrl(siteOrigin, view.shareId)` 인지 확인하고 TASK-2 가 다르게 두었으면 그 줄만 맞춘다. `OmikujiResult.tsx` 의 차례와 Key 는 고치지 않는다.
  - 처리방침(ADR 2.8): `apps/web/i18n/legal/KR.ko.json` 의 지금 판(2026-11-25)과 지난 판(2026-11-06)에 TASK-0a 기록 (나)의 문장이 0개인지 본다. S4a 가 본 Source 에는 「만 14세」 가 든 글이 `apps/web/i18n/legal/` 에 없었다. 남아 있으면 그 문장만 지우고 시행일·판 목록은 바꾸지 않는다.
  - 위 컴포넌트의 비인수 시험을 `components/omikuji/__tests__/` 에 둔다(`buildShareImageSpec` 의 칸 집합, `copyShareUrl` 이 던지지 않는 것, `nativeShare` 의 세 결과).
- 명시적 제외 (non-goals): `OmikujiResult.tsx` 의 본문·`OmikujiSajuCta.tsx`·`OmikujiDrawTracker.tsx`·`OmikujiDrawPanel.tsx`·결과 라우트의 판정(TASK-2). `result-view.ts`·`paths.ts`·`events.ts`·`copy.ts`(TASK-0a·TASK-1). 공유 페이지와 미리보기 그림. 처리방침 새 판의 글·시행일. 배포 체크리스트 파일과 운영 배포(운영자 몫, INDEX N절). 인수 시험 경로(QA 소유). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-2 가 green 으로 만든 TC-omikuji-draw-i3-001·002·003·005·009, 공유 페이지(TC-omikuji-draw-i2-007·020), 처리방침 판 목록·개정일 시험(TC-omikuji-draw-i2-013), ADR-0034 `tagShareUrl`·`SendLinkBox`(쓰지 않는다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-2(결과 화면 본문과 라우트가 있어야 저장 버튼·링크 상자가 그려지고 TC-006·007·010 이 `resolveOmikujiResultPage` 로 렌더한다. TC-010 의 본편 길 이벤트도 TASK-2 가 채운다).
- 외부 자원·결정: 수묵화 일곱 장이 없으면 캔버스의 그림 자리를 비워 그리고 `decode()` 실패를 저장 실패로 만들지 않는다(그림이 없어도 글은 찍힌다). PR 본문에 「수묵화 파일 없음」 이라고 적는다. 지운 문장 글자는 TASK-0a 기록 (나)다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task3-share.test.tsx` 에서 TC-omikuji-draw-i3-006·007 이 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task3-events.test.tsx` 에서 TC-omikuji-draw-i3-010 이 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task3-legal.test.ts` 에서 TC-omikuji-draw-i3-015·016 이 통과하고 건너뜀이 0 이다.
- [ ] V4 [integration·widget]: 통합 확인이다. `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result-server.test.ts test/acceptance/omikuji-draw-i3/task2-result.test.tsx test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` 가 그대로 통과한다(TC-001·002·003·005·009). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx` 줄이 0개다.
- [ ] V5 [device]: TC-omikuji-draw-i3-018(device_manual)은 S5 사람 서명 대상이다. 이 task 는 로컬 개발 서버에서 결과 화면 아래쪽(저장 버튼·링크 상자)을 375·1280 폭으로 찍어(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0·콘솔 오류 0 인지, 링크 상자에 보이는 주소가 `/omikuji/s/` 와 12자 ID·`utm_source=omikuji_share` 를 담는지, TC-018 원문의 확인 순서를 PR 본문에 적는 것까지 한다. 개발 서버를 띄울 수 없으면 막힌 명령과 까닭을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- TASK-1 에 기대지 않는 까닭: 이 task 의 TC 는 불태우기 걷기·소리와 겹치는 값이 없다. `OmikujiResultView` 에 `burned` 칸이 남아 있어도 `buildShareImageSpec` 은 그 칸을 읽지 않는다. TASK-1 이 늦어도 이 task 는 선다.
- 처리방침 TC 둘(`baseline: green`)을 이 task 에 둔 까닭: REQ-006 은 「배포하는 빌드」 의 판을 본다. 구현 사슬의 마지막 task 가 마지막 epic root 에서 다시 돌려 확인한다. 지금 판에 문장이 남은 경우에만 고칠 것이 생긴다.
- 통합 흐름(뽑기 → 결과 → 저장·공유)은 V4 가 TASK-2 의 TC 와 함께 돌려 본다. TASK-1 의 TC 는 이 task 가 다시 돌리지 않는다(기대지 않는다).
- 남은 위험: iOS 의 파일 공유·저장이 사용자 동작 밖이라 막히는지는 대역 시험으로 볼 수 없다. 미리 그리기(`ensure`)로 줄이고 TC-018 서명이 실기기에서 본다. 직접 복사는 이벤트가 없어 지표에서 빠진다(ADR 3절 Negative).
