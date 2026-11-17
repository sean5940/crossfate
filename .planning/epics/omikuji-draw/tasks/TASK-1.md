<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: omikuji-draw
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-001, REQ-omikuji-draw-002, REQ-omikuji-draw-003, UX-omikuji-draw-01]
tested-by: [TC-omikuji-draw-001, TC-omikuji-draw-002, TC-omikuji-draw-003, TC-omikuji-draw-004, TC-omikuji-draw-006, TC-omikuji-draw-007, TC-omikuji-draw-013, TC-omikuji-draw-016]
decided-by: [ADR-0035, UXDR-0028]
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/context/TASK-1.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-TASK-1-eb9ff01b07b6
---

# TASK-1: 서버 발급(이관·D1·파일 저장소·확률표 난수·방문 구분·발급 API·토큰 쿠키·보관 지우기)과 뽑기 화면 `/omikuji`(흔들기·누르고 있기 게이지, 권한·거부·기다림·실패·소진 상태)을 만들고 등록표 항목과 처리방침 항목을 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-001(흔들기 게이지와 권한), 002(누르고 있기), 003(서버 발급·하루 3회·같은 요청 키는 같은 결과). 화면 UX-omikuji-draw-01. PRD 5절(뽑기 화면을 사이트맵·색인 대상에 더함). ADR-0035 2.1(뽑기 화면 부분)·2.2·2.3·2.4·2.5(확률표·`drawOutcome`)·2.6·2.8(`drawVisit`)·2.9.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 `/omikuji` 를 열어 남은 횟수를 보고, 「흔들기 시작」 으로 흔들거나 「꾹 눌러서 뽑기」 를 누르고 있어 게이지를 채우면 서버가 발급하고 결과 주소로 바뀐다(결과 화면 본문은 TASK-2·3). 하루 3회를 쓰면 소진 안내와 마지막 결과 링크가 보인다. 검색 엔진은 사이트맵에서 `/omikuji` 를 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 이관 `apps/web/migrations/0010_omikuji_draws.sql`(번호는 TASK-0a 기록, ADR 2.3 표와 색인).
  - `apps/web/server/omikuji/`: `d1-draw-store.ts`·`file-draw-store.ts`(2.3 두 문장, 판정이 메모리 저장소와 같다), `draw-store.ts` 의 `getDrawStore`(D1 바인딩이 있으면 D1, 없으면 파일. `apps/web/lib/db/index.ts` 의 `d1Binding()` 꼴), `random.ts` 의 `drawOutcome`, `visit.ts`(`kstDayDiff`·`drawVisit`), `handle-draw.ts`(`parseDrawRequest`·`handleDrawRequest`·`drawResponse`, 2.4 순서, 보관 지우기).
  - `apps/web/app/api/omikuji/draws/route.ts`(TASK-0a 스텁을 채운다).
  - `apps/web/components/omikuji/`: `gauge.ts` 함수(`shakeStep`·`holdGauge`·`motionSupport`·`requestMotionPermission`), `draw-state.ts`, `draw-client.ts`(`postDraw`·`rememberFreshDraw`·`takeFreshDraw`), `OmikujiDrawPanel.tsx`(Key 01 전부, 발급이면 `replay` 가 아닐 때 `rememberFreshDraw` 뒤 `router.replace(resultPath)`).
  - 뽑기 라우트 `apps/web/app/[locale]/omikuji/page.tsx`(2.1: ko 만, 메타·대체 주소·`WebPage` JSON-LD, 쿠키로 `remainingFor`, 소진이면 마지막 결과 경로).
  - 등록표 `apps/web/server/seo/public-pages.ts` 의 `listPublicPages()` 가 유형 항목 바로 뒤(약관 앞)에 `omikuji` 항목(ko `/omikuji`)을 낸다. 한국어가 꺼지면 내지 않는다. llms.txt·robots 는 고치지 않는다.
  - 처리방침 KR 판 항목(ADR 2.9 글, 자리는 TASK-0a 기록 V5 (다)). 그 판을 글자로 견주는 비인수 단위 시험(`apps/web/**/__tests__/`)이 있으면 같은 PR 에서 새 항목만 더한다. 인수 시험은 TASK-0d 가 맞췄다.
  - `Permissions-Policy` 가 센서를 막으면(TASK-0a 기록 V5 (나)) `/omikuji` 에서 `self` 를 허용한다. 막지 않으면 고치지 않는다.
  - 시험이 기대는 꼴(테스트 계획 N절 확인 요청 1·2, `context/TASK-0d.md` 4절): 뽑기 페이지 기본 export 는 쿠키를 `next/headers` 의 `cookies()` 로, 저장소를 `draw-store` 모듈의 `getDrawStore()` 로, 시각을 `Date`(시스템 시각)로 읽는다. `postDraw` 는 부를 때마다 `fetchImpl ?? globalThis.fetch` 를 고른다.
- 명시적 제외 (non-goals): 결과 화면·결과 라우트·이미지·공유·이벤트(TASK-2·3), `events.ts`, 문구 풀·고정 문구·공용 상수(TASK-0a 가 채웠다, 이 task 는 고치지 않는다), 인수 시험 경로(QA 소유), 운영 D1 이관 적용과 배포(운영자, ADR 2.11), `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `listPublicPages()` 의 지금 항목과 순서, 영어 사이트맵, 기존 `Store`·`ReactionStore` 인터페이스와 기존 이관 0001~0009, 처리방침 옛 판, 기존 응답 헤더.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: TASK-0a 확인 기록(`impl/TASK-0a.md`): 이관 번호, `Permissions-Policy`, 처리방침 자리, 파일 저장소 디렉터리. 실기기 조정(TC-016)으로 2.6 상수를 바꾸면 PR 본문에 값과 기기를 적는다(ADR N절 기록은 사람 몫).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` 에서 TC-omikuji-draw-001·002·004·006 이 통과하고 건너뜀이 0 이다.
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` 에서 TC-omikuji-draw-003·007·013 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패가 0 이다(TASK-0d 가 더한 `/omikuji` 기대값이 등록표·사이트맵·대표 주소와 맞는다).
- [ ] V4: CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 와 `app/[locale]/omikuji/` 아래 줄이 0개다.
- [ ] V5 [device]: `/omikuji` 를 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0 이고 센서 없는 데스크톱에서 「흔들기 시작」 이 없고 「꾹 눌러서 뽑기」 가 보이는지 PR 본문에 적는다. TC-omikuji-draw-016(device_manual)은 S5 사람 서명 대상이다. 이 task 는 2.6 상수 값과 실기기 확인 순서(TC 원문)를 PR 본문에 적는 것까지 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- D1 이관은 `sqliteD1()` 이 모든 이관을 적용하므로 TC-007 (4) 가 바로 본다. 운영 적용(`d1:remote`)은 이 task 가 하지 않는다.
- 게이지 상수는 인수 시험이 import 해 쓰므로 바꿔도 시험 기대를 고치지 않는다(ADR 2.6). 바꾸면 `gauge.ts` 만 고친다.
- `omikuji_draw` 를 보내는 일은 TASK-3(`OmikujiDrawTracker`)이다. 이 task 는 `rememberFreshDraw` 로 `sessionStorage` 에 새 발급 표시만 남긴다.
- 남은 위험: 이관 번호가 다른 에픽과 겹치면 머지 때 다시 매긴다(ADR Risks). 처리방침 KR 판의 꼴이 ADR 2.9 가정(새 판 파일·개정일)과 다르면 지금 꼴의 쿠키 문단에 같은 꼴로 넣고 PR 본문에 적는다.
