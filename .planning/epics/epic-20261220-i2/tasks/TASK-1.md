<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: epic-20261220-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261220-i2-001, REQ-epic-20261220-i2-002, REQ-epic-20261220-i2-003, REQ-epic-20261220-i2-004, UX-epic-20261220-i2-01, UX-epic-20261220-i2-02, UX-epic-20261220-i2-03]
tested-by: [TC-epic-20261220-i2-001, TC-epic-20261220-i2-002, TC-epic-20261220-i2-003, TC-epic-20261220-i2-004, TC-epic-20261220-i2-005, TC-epic-20261220-i2-006, TC-epic-20261220-i2-007, TC-epic-20261220-i2-008, TC-epic-20261220-i2-009, TC-epic-20261220-i2-010, TC-epic-20261220-i2-011, TC-epic-20261220-i2-012, TC-epic-20261220-i2-013, TC-epic-20261220-i2-014, TC-epic-20261220-i2-015, TC-epic-20261220-i2-016, TC-epic-20261220-i2-017, TC-epic-20261220-i2-018, TC-epic-20261220-i2-019, TC-epic-20261220-i2-022, TC-epic-20261220-i2-023]
authors: []
decided-by: [ADR-0075, UXDR-0066]
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/context/TASK-1.md
  - .planning/epics/epic-20261220-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 2판 문구 판 발급·결과 화면 두 판 갈래, 보이는 글 교체, 궁합 공유 무료 안내

## 1. 목적

이 증분의 앱 동작을 모두 맡는다. 새 뽑기는 2판(열 항목·새 등급 이름·새 시조)으로 발급해 `copy_edition = 2` 로 저장한다. 결과 화면은 판 번호로 글을 골라 1판 기록을 처음 글 그대로 그린다. 뽑기·결과·첫 화면 입구의 보이는 글과 제목·설명에서 숨길 낱말을 걷는다. 궁합 공유 상자의 결제 안내를 무료 안내로 바꾼다. 통합 흐름 task 로서 SEO·UI 검사 0건도 본다.

- 연결되는 brief 능력: REQ-epic-20261220-i2-001~004, 화면 UX-epic-20261220-i2-01·02·03.
- 끝나면: 사용자가 새로 뽑은 결과에서 「산가지 N번」, 새 등급 이름, 열 항목(이사·구설 포함)을 본다. 배포 전 결과 주소는 처음 글로 열린다. 궁합 공유 상자에 결제 문구가 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 실제 경로는 `impl/TASK-0a.md` 확인 기록을 따른다.
  - `apps/web/content/omikuji/slips-v2.ko.ts`: 2판 등급 이름·항목 이름·금지 낱말 상수를 채운다. 문구 판 100칸(칸마다 3줄 이상)과 등급마다 시조 3편 이상을 새로 짓는다. `validateOmikujiSlipsV2` 를 채운다(ADR-0075 2.1).
  - `apps/web/server/omikuji/draw.ts`·`handle-draw.ts`: `drawSlipOutcomeV2` 의 난수 차례와 줄 번호 범위를 채우고 발급 경로를 V2 로 바꾼다(2.2).
  - 저장소 셋(`d1-draw-store.ts`·`file-draw-store.ts`·`memory-draw-store.ts`): 2판이면 `copy_edition = 2`·`extra_item_lines` 를 쓰고 읽는다. 1판 행은 선택 칸 키 없이 읽는다(2.2).
  - `apps/web/server/omikuji/slip-content.ts`: `slipContent` 두 판 갈래·차례 맞춤·`SlipContentError`, `slipItemUxKey`(2.3).
  - 결과 화면(`OmikujiSlipResult.tsx`·결과 페이지·`result-view.ts`): `slipContent` 값만 그리고 `items` 길이만큼 항목 줄을 되풀이한다. 오류 상태(`open_fail`·`open_retry`·`back_to_draw`)를 UX-epic-20261220-i2-02 대로 둔다(2.3).
  - 공유 페이지와 결과 저장 이미지가 등급 이름·항목 글을 읽는 곳은 `slipContent` 를 쓴다. 그림 생김새는 바꾸지 않는다(2.3).
  - 보이는 글: `apps/web/components/omikuji/copy.ts`·`apps/web/i18n/ko/home-omikuji-entry.json`·첫 화면 입구·대체 텍스트·`/omikuji` 와 결과 화면 메타데이터·공개 페이지 등록표의 뽑기 줄. 값은 UX-epic-20261220-i2-01·02 3절 표다. `stickNumberLabel`·`stickFaceLabel`·`OMIKUJI_KO_VISIBLE_STRING_KEYS` 를 채운다. 상자 막대 끝면 캔버스 글자(`box-3d/scene.ts`)를 `stickFaceLabel` 로 바꾼다(2.4).
  - 1판 그림 대체 텍스트 `OMIKUJI_GRADE_ART[grade][n].alt` 에 숨길 낱말이 있으면 고친다(2.1, 1판의 다른 글자는 고치지 않는다).
  - 궁합 공유 상자 `apps/web/components/ShareBar.tsx`(`MatchShareBox`)와 `apps/web/i18n/ko/ui.json` 새 키(2.5).
  - 연기 시험 `scripts/smoke.mjs` 의 궁합 결제 문구 확인 줄을 새 문구에 맞춘다.
  - 이 task 가 바꾼 문구·발급 경로를 단언하는 단위 시험(`apps/web/**/__tests__/`)을 고친다.
- 명시적 제외: 1판 문구 판 본문, `OmikujiFortuneItem`·`drawSlipOutcome`(ADR-0074 가 기댄다), 등급 그림 파일·저장 이미지 생김새·공유 미리보기 그림, 주소·이벤트 이름·`grade` 값·확률, 운영 약관·환불 화면, 첫 화면 1,000원 안내(PRD 6절), 이 증분과 앞 증분의 인수 시험 본문과 `test/acceptance/**/__golden__/` 골든 파일(QA 소유. 궁합 골든 셋은 TASK-0d·0e 가 진입 웨이브에서 미리 고친다).
- 건드리면 회귀 나는 것: 하루 3번·같은 요청 키 replay·동의 전 gtag 0·센서 비전송·물러서기·소리(앞 증분 보존 TC), ADR-0074 영어·일본어 자료와 `expressionPackViolations`, 옛 표 `omikuji_draws` 읽기.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 에서 이 task 의 tested-by 가운데 자동 TC(TC-epic-20261220-i2-001~019)가 모두 green 이다. 앞 증분 epic-20261220 인수 시험도 모두 green 이다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 단위 시험에 `validateOmikujiSlipsV2(OMIKUJI_SLIP_POOL_KO_V2)` 가 빈 배열이라는 시험과 규칙마다 위반 풀을 만든 양성 대조가 있다(ADR-0075 2.1·7절).
- [ ] V3: 1판 문구 판 불변. TC-epic-20261220-i2-013 이 green 이고 `git diff epic/epic-20261220-i2...HEAD -- apps/web/content/omikuji/slips.ko.ts` 의 바뀐 줄이 모두 `alt` 줄이다.
- [ ] V4: `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 찾는 것이 0건이다.
- [ ] V5: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 위반 0건으로 끝난다.
- [ ] V6: QA 소유 경로를 건드리지 않는다. `git diff --stat epic/epic-20261220-i2...HEAD -- test/acceptance` 가 빈 출력이다. 궁합 골든 셋(TC-019 새 골든, `seo-geo-aeo/__golden__/private-match.ko.html`, `fortune-calendar/__golden__/match-m-fc-x.closed.html`)을 보는 인수 시험이 V1 명령에서 green 이다. 무료 안내 줄을 `context/TASK-1.md` 2.5 S4a 주의 렌더 꼴로 그렸기 때문이다.
- [ ] V7: 2판 문구 판이 서버 번들에만 든다. `cf:build` 출력의 클라이언트 정적 자산(`apps/web/.open-next/assets/`)에서 `grep -rl "길흉상반" apps/web/.open-next/assets` 가 빈 출력이다(ADR-0075 2.8 실행 환경). 결과 화면 서버 렌더 HTML 에 든 글은 이 검사 밖이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 결정 원문(ADR-0075 2.1~2.5·2.7·2.8·6·7절)과 화면 문구는 `context/TASK-1.md` 다. TC 원문은 `context/TASK-0d.md` 2절이다.
- 기본 갈래(건강 칸): 2판 건강 칸은 「진료」·「치료」 를 쓰지 않는다. UX-epic-20261220-i2-02 3절 「건강(흉)」 시안 문구 「몸이 계속 불편하면 진료를 받아 보세요」 는 문구 판에 옮기지 않고 「오늘은 일찍 쉬고 물을 자주 마셔 보세요」 꼴로 쓴다(ADR-0075 N절 판단 3, 테스트 계획 N절 판단 2). 판정 요약에 적는다.
- 기본 갈래(공유 상자): `isFreeOpen()` 이 참이면 옛 결제 안내 문자열을 그리지 않고 `free_notice` 한 줄만 그린다. 옛 안내 문자열의 다른 두 문장(링크 저장·받은 사람 열람)도 그 자리에서 빠진다. UX-epic-20261220-i2-03 3절 표에 그 두 문장이 없기 때문이다. 옛 ui.json 키는 지우지 않는다(ADR-0075 2.5). 판정 요약에 적는다.
- 기본 갈래(무료 안내 렌더 꼴): 무료 안내 줄은 `context/TASK-1.md` 2.5 S4a 주의 꼴 그대로 그린다. `<p>` 의 첫 prop 이 `data-ux-key`, 다음이 지금 `className` 이다. 세 골든이 이 꼴에 맞춰 진입 웨이브에서 고쳐져 있다. 골든과 렌더가 어긋나면 골든을 고치지 않고(QA 소유) 렌더를 그 꼴에 맞춘다. 맞출 수 없으면 PR 본문에 어긋난 줄을 적는다(ADR-0075 2.5).
- 기본 갈래(무료 열기 전제): `impl/TASK-0a.md` 확인 1 이 거짓이거나 환경 값에 달렸다고 적었으면 공유 상자 갈래는 짓되 판정 요약 첫 줄에 적고 TC-018 결과를 PR 본문에 그대로 싣는다(ADR-0075 N절 확인 1). S4a 가 미리 본 값은 `FREE_OPEN: boolean = true` 다.
- 기본 갈래(막대 끝면): 캔버스 글자는 `stickFaceLabel(n)` 숫자만 그린다. 글자 배치 크기는 지금 「第」·「番」 을 뺀 자리에 맞춘다(ADR-0075 2.4).
- 기본 갈래(문구 짓기): 문구와 시조는 새로 짓고 전해 오는 책을 옮기지 않는다. 시조는 초장·중장·종장 세 줄이다. 흉 문구는 겁주지 않고 할 일로 끝낸다(PRD N절 「문구」).
- 남은 위험: 낱말 목록으로 못 잡는 단정(구설의 이긴다·진다, 이사의 「이사하면 안 된다」 변형)은 TC-022 사람 서명이 본다(ADR-0075 N절 판단 4).
- 남은 위험: TC-023 은 운영 배포 뒤 사람 서명이다(`phase: post_deploy`).
