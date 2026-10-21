<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
status: active
epic-key: open-to-unlock
task-id: TASK-3
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-3.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 리포트 자리 컴포넌트에 누구나 열기 고지와 새 안내 문구를 넣고 방금 연 match-deep 은 궁합 유료 항목을 본문과 같은 갱신에 그린다 (재계획 판)

## 판정 요약

- 만드는 것: UI task 다(화면 명세 대조 표는 1절 「화면 명세 대조」). 첫 판(PR #64)이 만든 열어보기 상태 전환·요청 한 번·초점·오류·오프라인은 코드에 이미 있어 건드리지 않는다. 이번 판은 셋만 더한다. (1) 열기 전 안내 문구를 UXDR-0002 새 문구("단순 변심으로는")로 바꾼다. (2) 안내 문구 뒤 열어보기 버튼 바로 앞에 누구나 열기 고지를 안내 문구와 같은 색 띠 칸의 따로 된 요소(`anyone_opens_notice`)로 넣는다. (3) 방금 연 match-deep 은 `MatchPaidItemsView`(점수·강점/부딪힘 카드·조언)를 `report_area` 바로 앞에 본문과 같은 상태 갱신 한 번으로 그린다. 연 뒤 다시 방문한 화면(`ReportArea` opened)도 같은 모양으로 그린다. 여기에 고지 칸 글자색·배경색 대비를 코드로 지키는 검사 하나를 더한다(V4).
- 지금 판정할 것: (1) `--font-size-body` 토큰은 이 저장소에 없다(`apps/web` 의 css·ts·tsx·json 검색 0건이고 `globals.css` `@theme` 에도 정의가 없다). brief 5.1·5.7 과 task V4 가 이름으로 가리키는 토큰이라 새 토큰을 만들지 않고 첫 판과 같이 `text-base`(16px)와 `font-bold`(700)로 둔다. 기존 유료 리포트 본문 문단이 15px 이라 그보다 크다. brief 와 다르게 가는 결정이다(brief.md 5.1 default 여섯째 항목과 5.7 UXDR-0002 「안내 문구 표시」). (2) 근거 없이 정한 기본값 셋. 응답에 `paidItems` 키가 없으면 null 로 보고 연다(TC-015 가 그 응답을 쓴다). `paidItems` 가 있는데 점수·카드·조언 꼴이 아니면 error 문구를 보인다. `ReportArea` 는 `paidItems` 가 있어도 `paidItemsLabels` 가 안 오면 궁합 유료 항목을 그리지 않는다. 지금 두 페이지는 이름표를 안 넘기며 넘기는 일은 페이지를 잇는 TASK-4 몫이다. (3) `MatchPaidItemsView` 의 간격·색·글자 크기. brief 5.2 opened 는 "기존 구현이 두던 자리와 모양"이라고만 적고 값이 없다. 기존 궁합 화면 클래스(`MatchPanels.tsx`·`MatchCard.tsx`)를 빌려 쓴다.
- 남은 위험: (a) 지금 궁합 페이지는 `ReportArea` 를 `paidItemsLabels` 없이 부르고 기존 점수·카드·조언 렌더도 남아 있다. 이 task 만 머지하면 match-deep 연 뒤 화면에 새 `MatchPaidItemsView` 가 안 나온다. TASK-4 가 이름표를 넘기고 기존 렌더를 걷어야 완성된다. (b) V4 의 "글자 크기가 `--font-size-body` 이상"은 토큰이 없어 값(16px 이 본문 15px 이상)으로 증명한다. (c) 방금 연 뒤 초점이 첫 섹션 제목으로 가므로(brief 5.2 opened) 점수와 카드는 초점 위쪽에 남는다. (d) 시안 CSS 를 읽지 못해 간격·색이 시안과 다를 수 있다. (e) 게이트 배정 점검 결과는 4절 끝에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `MatchPaidItemsView` 의 간격·색·글자 크기를 brief 가 "기존 구현의 자리와 모양"으로만 적었다. 데이터가 점수 하나와 카드 문장과 조언 한 덩이라 기존 `MatchHero`·`MatchCard`·`AdvicePanel` 을 그대로 쓸 수 없어 클래스만 빌렸다 | Product 디자인 소유자(사람) | TASK-4 로 두 페이지에 이름표가 붙은 뒤 화면 02 연 뒤를 폭 360·1280 으로 찍어 시안과 대조한다. 다르면 `MatchPaidItemsView.tsx` 의 클래스 줄만 고친다 |
| `--font-size-body` 토큰이 Source 에 없다. 안내 문구와 고지를 `text-base`(16px) 굵게로 둔다 | Product 디자인 소유자(사람) | 시안 `tokens.css` 의 본문 크기가 16px 보다 크면 `notice-style.ts` 의 `text-base` 한 곳만 올린다. 토큰을 새로 도입할지는 디자인 소유자가 정한다 |
| `ReportArea` 가 `paidItems` 는 있는데 `paidItemsLabels` 가 없을 때 항목을 그리지 않고 넘어가는 기본값 | 승인자(사람)와 TASK-4 계획 | 두 페이지가 `paidItemsLabels={getMatchPaidItemsLabels(locale)}` 를 넘기는지 TASK-4 가 확인한다. 이름표가 없을 때 조용히 건너뛰지 말고 실패하게 하려면 승인 때 알려 준다 |

## 1. 가정·전제

- A1. 첫 판 범위는 이미 코드에 있다. 확인: `OpenStepReport.tsx`(요청 한 번·`useRef` 잠금·loading 비활성·오류와 오프라인 문구·`OpenedReport` 로 교체와 초점), `OpenedReport.tsx`(`tabIndex={-1}`과 `focusFirstSection`), `open-step-state.ts`(`paidItems` 를 실은 `succeeded` 사건과 `opened` 상태가 이미 있다. TASK-2 가 채웠다), `ux-key.ts`(`screenOf`와 `match_*` 요소 이름), `messages.ts` 의 `getMatchPaidItemsLabels`(기존 `ui.match` 사전을 읽는다). 이 파일들의 해당 동작은 바꾸지 않는다.
- A2. 컨테이너는 "화면 안 요소"(리포트 자리 안 상태 전환)다. UXDR-0001 이 정했으며 대안을 다시 보아도 배제 근거가 선다.
  - 확인 대화 상자(모달): PRD 5절이 확인 창과 동의 칸을 두지 않기로 했다. 고지는 버튼 바로 앞에 늘 보이므로 대화 상자는 같은 고지를 한 번 더 하는 셈이다.
  - 새 라우트(페이지 이동): 열었다는 사실은 서버 열람 시각 하나로 정해진다(ADR-0001). 궁합 유료 항목도 같은 응답에 실려 오므로 주소를 바꾸거나 페이지 데이터를 다시 받을 까닭이 없다. 다시 받으면 본문과 항목이 따로 나타나는 중간 화면이 생길 수 있다(brief 5.2 opened).
  - 바텀시트: 긴 본문이 시트 안으로 들어가면 스크롤과 초점 복귀가 복잡해지고 본문이 페이지 흐름 밖에 놓인다.
  - 시안 헤더 모양(X 닫기)은 근거로 쓰지 않았다.
- A3. 고지는 안내 문구와 따로 된 요소다. 한 단락에 합치지 않는다(UXDR-0003 「리포트 자리의 읽기 순서」. AC 004·032 가 각 요소를 따로 찾는다). 둘 다 같은 클래스 상수(`NOTICE_BOX_CLASS`)를 쓰고 위쪽 여백만 다르다(안내 `mt-6`, 고지 `mt-3`). 상수를 `notice-style.ts` 에 따로 두는 까닭은 두 가지다. V4 검사가 컴포넌트를 렌더하지 않고 클래스 문자열을 읽게 하려는 것과 TASK-9 결제 화면이 같은 "안내 띠 칸"(ADR-0004 2절, UXDR-0003)을 쓰게 하려는 것이다.
- A4. 문구 사전은 첫 판의 `apps/web/i18n/open-step.json`(로캘 키 객체)에 둔다. `ko/ui.json` 에 키를 더하면 `UiMessages` 타입이 8개 로캘 파일을 함께 요구하고 `scripts/i18n/check-locale.mjs` 가 모든 로캘에서 빨개진다. `ko` 외 로캘은 항목을 두지 않는다. `LOCALE_SETTINGS`(`apps/web/i18n/config.ts` 25-33줄)에서 `ko` 만 `enabled: true` 라 다른 로캘 유료 리포트가 나가지 않는다. task 2절의 "아니면 ko 로 물러선다"를 따른다. `getOpenStepMessages('xx')` 는 이미 ko 로 돌아선다.
- A5. 궁합 유료 항목 이름표는 `getMatchPaidItemsLabels(locale)`(이미 있음)가 기존 `ui.match` 사전에서 읽어 prop `paidItemsLabels` 로 넘긴다. 점수 문구는 `labels.score`(`궁합 점수 {score}점` 꼴)의 `{score}` 를 점수로 바꾼 한 문자열이며 `match_score` 요소 하나에 담는다. 카드 이름은 `labels[card.kind]`, 조언 머리말은 `labels.adviceHeading` 이다. 조언은 `\n` 으로 이은 한 문자열이라 `<p>` 하나에 `whitespace-pre-line` 으로 줄바꿈을 보인다(섹션 본문과 같은 방식이다. `<p>` 를 줄마다 쪼개면 `match_advice` 하나라는 Key 규칙이 깨진다).
- A6. 응답 읽기: `response.ok` 이면 본문을 한 번 읽어 `status === "opened"` 이고 `sections` 가 배열인지 본다. `paidItems` 는 키가 없거나 null 이면 null 로 받는다. 객체이면 `score` 가 숫자이고 `cards` 가 배열(각 원소의 `kind` 가 `strength` 또는 `friction` 이고 `text` 가 문자열)이며 `advice` 가 문자열일 때만 받는다. 어긋나면 `server_failed`(error 문구)다. 이 분기는 가리키는 V 가 없어(TC-015 가 보는 것은 키가 없는 응답이 열린다는 쪽뿐이다) 새 테스트를 쓰지 않는다. 이유는 6절 테스트 칸에 적는다.
- A7. 요청 한 번과 `fetch` reject → offline, 2xx 밖 → error 분류는 첫 판 그대로다. 환불 처리 중 409 에도 같은 error 문구가 나간다(UXDR-0002 문구가 고정이다). 자동 재전송과 `online` 이벤트 구독은 하지 않는다.
- A8. 인수 TC(`test/acceptance/open-to-unlock/*`)와 지원 모듈(`integration_test/acceptance/open-to-unlock/support/*`)은 고치지 않는다. 구현이 TC 에 맞춘다.
- A9. graphify 는 worktree 에서 hook 이 막아 쓰지 않았다. 호출자는 좁힌 좌표의 Grep 으로 셌다(5절).

### 화면 명세 대조 (brief 5.1·5.2 ↔ 이 계획)

두 화면(01 luck-deep, 02 match-deep)은 문구·배치·Key 가 같고 `screen` 값만 다르다. 02 에만 궁합 유료 항목이 더해진다.

| 상태 | brief 5.1·5.2 명세 | 이 계획 | 다른 점 |
|---|---|---|---|
| default | 리포트 제목 → `목차` 머리말 → 목차 목록 → 열기 전 안내 문구 → 누구나 열기 고지 → 열어보기 버튼 순서. 고지는 버튼 바로 앞 형제 요소. 두 문구는 본문 크기 굵은 글씨의 색 띠 칸. 02 는 궁합 유료 항목이 화면에도 응답에도 없고 자리표시도 없다 | `section`(report_area) 안 직계 형제가 `h2`·`h3`·`ol`·`p`(안내)·`p`(고지)·`button` 이다. 고지 `p` 의 `nextElementSibling` 이 `button` 이다. 두 `p` 가 같은 `NOTICE_BOX_CLASS` 를 쓴다. 02 열기 전에는 `MatchPaidItemsView` 를 그리지 않는다(`paidItems` 가 상태에 없다) | 글자 크기를 토큰 이름이 아니라 `text-base`(16px)로 둔다(판정 요약 (1)) |
| loading | 같은 버튼이 `disabled`·`aria-busy` 이고 안에 `여는 중…`(`role="status"`). 목차·안내·고지 그대로. 궁합 유료 항목은 계속 없다 | 첫 판 그대로. 고지 `p` 도 loading 중 그대로 렌더 | 없음 |
| error | 본문 없이 default 의 목차·안내·고지·버튼이 그대로. 버튼 바로 아래 `role="alert"` 오류 문구. 두 문구와 버튼 사이에 끼우지 않는다. 궁합 유료 항목은 계속 없다 | 오류 `p` 가 `button` 바로 다음 형제다(첫 판 그대로). 고지와 안내는 그대로이며 사이에 끼는 것이 없다 | 없음 |
| offline | error 와 같고 문구만 오프라인 문구 | 첫 판 그대로 | 없음 |
| opened | 리포트 제목과 섹션 제목·본문. 목차·안내·고지·버튼은 없다. 02 는 기존 궁합 영역 아래 리포트 자리 위에 궁합 점수·강점 카드·부딪힘 카드·조언. 방금 연 경우 본문과 항목이 함께 나타나고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 간다. 다시 방문해도 같은 표시 | 02 는 `MatchPaidItemsView` 가 `report_area` 바로 앞 형제다. 방금 연 경우는 `succeeded` 사건 한 번으로 `opened` 상태가 `sections` 와 `paidItems` 를 함께 받아 한 번의 렌더로 둘을 그린다. 다시 방문(`ReportArea`)은 `view.paidItems` 로 같은 모양을 그리며 초점은 옮기지 않는다. 01 은 `paidItems` 가 null 이라 항목이 없다 | 다시 방문한 02 에 이름표가 없으면 항목을 건너뛴다(판정 요약 (2)). 항목의 간격·색은 값이 없어 기존 궁합 화면 클래스를 빌렸다(미결 1행) |

UX Key 와 요소(속성은 `data-ux-key`). 01 은 `ux.open_to_unlock.01.*`, 02 는 `ux.open_to_unlock.02.*` 이다.

| Key | 요소 | 있는 상태 | 이번 판 변화 |
|---|---|---|---|
| report_area ~ open_error, section_title, section_body | 첫 판과 같다 | 첫 판과 같다 | 없음 |
| pre_open_notice | `p` | default·loading·error·offline | 문구 교체와 클래스를 공유 상수로 |
| anyone_opens_notice | `p` | default·loading·error·offline | 새 요소. 안내 `p` 바로 뒤이고 `button` 바로 앞 |
| match_paid_items | `section` | 02 opened | 스텁을 채움. `report_area` 바로 앞 형제 |
| match_score | `p` | 02 opened | 스텁을 채움 |
| match_card | `article` (카드마다) | 02 opened | 스텁을 채움 |
| match_card_label | `p` (카드 안) | 02 opened | 스텁을 채움 |
| match_card_text | `p` (카드 안) | 02 opened | 스텁을 채움 |
| match_advice_heading | `h2` | 02 opened | 스텁을 채움 |
| match_advice | `p` | 02 opened | 스텁을 채움 |

### 화면 목록 (AS-IS/TO-BE 캡처)

두 페이지가 이미 `ReportArea` 를 부르므로 열기 전 표시의 변화(새 안내 문구와 누구나 열기 고지)는 이 PR 에서 화면으로 볼 수 있다. 02 연 뒤의 새 궁합 유료 항목은 TASK-4 가 이름표를 넘긴 뒤에 나온다.

- 화면과 상태: 01 열기 전, 01 오류, 02 열기 전, 02 오류. 02 연 뒤(궁합 유료 항목)는 TASK-4 PR 에서 찍는다.
- 폭: 360 과 1280 (고지와 안내 두 칸이 360 에서 줄바꿈하며 읽히는지 본다)
- 합계: 4 × 2 = 8장. 오류 상태는 Playwright `route` 로 요청을 500 으로 만든다. 브라우저를 못 띄우면 6절에 "확인하지 못한 항목"으로 적고 막지 않는다.

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 아래 기존 파일은 모두 읽어서 실재와 현재 내용을 확인했다. 신규 파일의 부모 디렉터리(`apps/web/components/open-step/`과 그 아래 `__tests__/`)는 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/open-step.json` | 수정 | `ko.notice` 를 UXDR-0002 새 문구로 바꾸고 `ko.anyoneOpensNotice`(UXDR-0003 리포트 자리 고지)를 더한다. 값은 brief 5.7·5.8 표와 글자 그대로 같다 | read |
| `apps/web/components/open-step/messages.ts` | 수정 | 사전에 아직 없던 칸을 빈 문자열로 채우던 임시 코드(`StoredOpenStepMessages`와 `withStubSlots`)를 걷고 사전의 ko 값을 그대로 쓴다 | read |
| `apps/web/components/open-step/notice-style.ts` | 신규 | 안내 문구와 누구나 열기 고지가 함께 쓰는 색 띠 칸 클래스 상수 `NOTICE_BOX_CLASS` | read |
| `apps/web/components/open-step/OpenStepReport.tsx` | 수정 | 안내와 고지 `p` 두 개에 공유 클래스 적용(batch 1). 응답의 `paidItems` 를 읽어 `succeeded` 한 번에 싣고 `MatchPaidItemsView` 와 `OpenedReport` 를 한 번의 렌더로 그린다(batch 3) | read |
| `apps/web/components/open-step/__tests__/notice-contrast.test.ts` | 신규 | V4 의 "대비 4.5 이상"을 `globals.css` 토큰과 `NOTICE_BOX_CLASS` 에서 계산해 지키는 검사 | read |
| `apps/web/components/open-step/MatchPaidItemsView.tsx` | 수정 | 빈 Fragment 스텁을 궁합 점수·카드·조언 표시로 채운다. 스텁용 eslint-disable 줄과 "스텁" 주석을 지운다 | read |
| `apps/web/components/open-step/ReportArea.tsx` | 수정 | opened 에서 `view.paidItems` 와 `paidItemsLabels` 가 있으면 `MatchPaidItemsView` 를 `OpenedReport` 앞에 그린다. pre_open 의 `OpenStepReport` 에 `paidItemsLabels` 를 넘긴다 | read |

**손대지 말 것**:

- `apps/web/components/open-step/open-step-state.ts`: `paidItems` 를 싣는 상태와 사건이 이미 있다. 이 task 는 바꾸지 않는다.
- `apps/web/components/open-step/OpenedReport.tsx`: 연 뒤 본문과 초점 이동은 첫 판 그대로다. 궁합 유료 항목은 형제로 앞에 붙이므로 고칠 곳이 없다.
- `apps/web/components/open-step/ux-key.ts`: `match_*` 요소 이름과 `screenOf` 가 이미 있다.
- `apps/web/components/open-step/checkout-messages.ts`·`CheckoutOpenStepBlock.tsx`·`ContractDeliveryMethod.tsx`·`OpenStepTermsSection.tsx`·`terms-messages.ts`·`legal-clause-messages.ts`·`refund-policy-page.tsx`: 결제·계약·약관 화면 task 몫이다.
- `apps/web/app/[locale]/result/[id]/page.tsx`·`apps/web/app/[locale]/match/[id]/page.tsx`·opengraph 라우트·`PremiumReports.tsx`·`MatchPanels.tsx`·`MatchCard.tsx`: 페이지 연결과 기존 궁합 유료 항목 렌더 빼기는 TASK-4 몫이다. `MatchPanels.tsx`와 `MatchCard.tsx` 는 클래스를 보고 빌리기만 한다.
- `apps/web/i18n/<locale>/ui.json` 아홉 개와 `scripts/i18n/check-locale.mjs`: 키를 더하면 8개 로캘 동시 수정을 요구한다(A4).
- `apps/web/app/globals.css`: 새 토큰을 만들지 않는다. V4 검사가 읽기만 한다.
- `test/acceptance/**`와 `integration_test/acceptance/**`: 인수 TC 와 지원 모듈.
- `apps/web/server/**`: 서버 타입은 `import type` 으로만 가져온다. 클라이언트 번들에 `server-only` 모듈을 끌어오지 않는다.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰와 롤백이 가능해야 한다. 아래 두 명령을 batch 마다 돌린다. 게이트는 래퍼로만 돌린다. 테스트 러너·tsc·eslint 를 직접 부르거나 서브셸·파이프·리다이렉트로 감싸지 않는다.

- 게이트(G): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 의 마지막 줄이 `GATE_VERIFY_RESULT=green`
- 인수 TC(T): `corepack pnpm test test/acceptance/open-to-unlock/report-area.test.tsx test/acceptance/open-to-unlock/anyone-notice.test.tsx test/acceptance/open-to-unlock/open-flow.test.tsx test/acceptance/open-to-unlock/open-states.test.tsx test/acceptance/open-to-unlock/open-match-paid.test.tsx` — task 가 적은 CIC-0002 명령은 다른 task 몫 TC 까지 돌려 이 task 와 상관없이 red 일 수 있다. 그래서 이 task 의 여덟 TC(005·006 = report-area, 047 = anyone-notice, 008·013 = open-flow, 014·015 = open-states, 049 = open-match-paid)가 든 다섯 파일만 돌린다. 같은 TC 를 같은 코드로 돌리므로 판정은 같다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 새 안내 문구와 누구나 열기 고지를 열기 전 리포트 자리에 넣음 | `apps/web/i18n/open-step.json`, `apps/web/components/open-step/messages.ts`, `apps/web/components/open-step/notice-style.ts`, `apps/web/components/open-step/OpenStepReport.tsx` | G green. T 에서 TC-open-to-unlock-006·047 통과. TC-008·013 의 고지 단언(열기 전 `anyone_opens_notice` 있음, 오류 뒤 그대로, 연 뒤 없음)이 통과하므로 TC-008·013·014·015 도 통과. TC-049 는 batch 3 몫이고 TC-005 는 이미 통과일 수 있다. 새 테스트 파일 없음(batch 2 가 V4 검사를 쓴다). V4 의 스타일 선언 줄과 손계산 대비를 6절에 기록 |
| 2 | 고지 칸 글자색과 배경색의 대비 4.5:1 이상을 코드로 지킴 | `apps/web/components/open-step/__tests__/notice-contrast.test.ts` | G green(이 파일이 `corepack pnpm test --exclude '**/acceptance/**'` 에 들어 돈다). 새 테스트 파일이 결함 종류 「경계값 판정」(대비 임계 `>= 4.5`)을 지킨다 |
| 3 | 방금 연 match-deep 과 다시 방문한 연 뒤 화면이 궁합 유료 항목을 본문과 함께 그림 | `apps/web/components/open-step/MatchPaidItemsView.tsx`, `apps/web/components/open-step/OpenStepReport.tsx`, `apps/web/components/open-step/ReportArea.tsx` | G green. T 여덟 TC 모두 통과(TC-049 포함). 새 테스트 파일 없음(6절 테스트 칸에 이유) |

### 커밋 초안

제목은 `docs/conventions.md` 6절 패턴(`<type>: <한국어 요약>`, scope 없음, 명사형 끝)을 따른다. 본문은 `- ` 목록으로 증상 → 바꾼 것(파일 이름을 앞세움) → 확인 결과 숫자 순서다. 마지막에 `Refs: TASK-open-to-unlock-3` 줄을 두고 그 아래에 `Co-Authored-By:` 트레일러가 온다. 커밋은 메인이 한다.

1. `feat: 열기 전 리포트 자리에 단순 변심 한정 안내 문구와 누구나 열기 고지를 넣음`: V1(TC-006)·V2·V3(TC-047)·V4(스타일 줄)
2. `test: 안내 문구와 고지 칸의 글자색과 배경색 대비가 4.5:1 아래로 내려가지 않게 지킴`: V4
3. `feat: 방금 연 궁합 리포트가 점수·카드·조언을 본문과 같은 갱신에 그리게 함`: V1(TC-005)·V3(TC-049)·V5

### batch 구현 메모

공통: 파일 첫머리 `/** */` 는 스텁의 "지금은 스텁이다"와 "구현 task 가" 설명을 지우고 이 파일이 무엇이며 왜 이렇게 했는지로 다시 쓴다. 주석은 "~다" 체로 쓰고 무엇을 하는지보다 왜 그렇게 했는지를 적는다(`docs/conventions.md` 「코드 주석」). 클라이언트 번들에 실리는 파일이라 서버 전용 모듈 타입은 `import type` 으로만 가져온다. 요소의 Key 는 `OpenStepReport.tsx` 의 `keyAttr`(`{ [UX_KEY_ATTR]: uxKey(screen, element) }`)와 같은 모양으로 단다.

batch 1:

- `open-step.json` 의 `ko` 두 칸은 `notice` 와 `anyoneOpensNotice` 다. 값은 `integration_test/acceptance/open-to-unlock/support/ux-registry.ts` 의 `UXDR_0002.notice` 와 `ux-copy.ts` 의 `UXDR_0003.anyoneOpensNotice` 에서 복사한다(다시 타이핑하지 않는다). 글자는 brief 5.7 표 "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요."와 5.8 표 「이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.」 그대로다. <!-- style-exempt: UXDR-0003 고지 문구 원문 인용 -->
- `messages.ts`: `StoredOpenStepMessages` 타입과 `withStubSlots` 함수를 지운다. `OPEN_STEP_MESSAGES_KO: OpenStepMessages = openStepDictionary.ko` 와 `DICTIONARY: Readonly<Record<string, OpenStepMessages>> = openStepDictionary` 로 둔다. `getOpenStepMessages` 의 `Object.hasOwn` 폴백과 `OpenStepMessages` 인터페이스(일곱 칸)는 그대로다. 머리 주석의 스텁 설명을 지운다. `getMatchPaidItemsLabels` 와 `MatchPaidItemsLabels` 는 건드리지 않는다.
- `notice-style.ts`: `export const NOTICE_BOX_CLASS = "rounded-r-xl border-l-4 border-[var(--color-gold)] bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))] px-4 py-3.5 text-base font-bold leading-relaxed break-keep text-[var(--color-text)]"`. 첫 판 `NOTICE_CLASS` 에서 위쪽 여백 `mt-6` 만 뺀 문자열이다. 배경을 반투명(`/10`)이 아니라 금색 10%와 카드색 90%의 불투명 합성으로 두는 까닭(대비값이 색 한 쌍으로 정해진다)을 주석에 적는다. `text-base` 는 1rem(16px)이고 `font-bold` 는 700 이다.
- `OpenStepReport.tsx`: 모듈 안 `NOTICE_CLASS` 를 지우고 `NOTICE_BOX_CLASS` 를 import 한다. 안내 `p` 는 `className={`mt-6 ${NOTICE_BOX_CLASS}`}` 로 둔다. 그 바로 뒤이고 `button` 바로 앞에 고지 `p` 를 둔다. `className={`mt-3 ${NOTICE_BOX_CLASS}`}` 와 `{...keyAttr("anyone_opens_notice")}` 를 달고 본문은 `{props.messages.anyoneOpensNotice}` 다. 안내 `p` 와 고지 `p` 를 한 요소에 합치지 않는다. `open_error` 는 `button` 뒤 그대로다. 둘 사이에 다른 요소를 끼우지 않는다(TC-047 의 `nextElementSibling`).
- V4 기록(6절 batch 1 칸과 PR 본문에 옮길 값): ① 스타일 선언 줄 `파일:줄` 인용(`notice-style.ts` 의 `NOTICE_BOX_CLASS` 와 안내·고지 `p` 가 쓰는 `OpenStepReport.tsx` 두 줄). ② 글자색 `--color-text` = `#e8e6e1` = rgb(232, 230, 225)(`globals.css` 14줄). 배경은 `--color-gold` `#d8b26a`(12줄) 10%와 `--color-card` `#1a1e2c`(10줄) 90%를 섞은 rgb(45, 44.8, 50.2)이며 반올림하면 rgb(45, 45, 50)이다. ③ WCAG 상대 휘도: 채널을 255 로 나눠 `c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4` 로 선형화한 뒤 `L = 0.2126R + 0.7152G + 0.0722B` 를 쓴다. ④ 대비 = `(L밝은 + 0.05) / (L어두운 + 0.05)`. 계획 단계 손계산은 글자 L ≈ 0.792 와 배경 L ≈ 0.0267 이고 대비는 ≈ 10.98:1(4.5 이상)이다. 워커는 batch 2 검사가 같은 값을 내는지 대조해 6절에 적는다. ⑤ 글자 크기: 기존 유료 리포트 본문 문단 `text-[15px]`(`PremiumReports.tsx`와 `LuckChapterCard.tsx`)와 `text-base` 16px 을 나란히 적고 굵기 `font-bold` 700 도 적는다.

batch 2 (`notice-contrast.test.ts`. 판정은 "배경과 글자의 대비 비율이 임계 4.5 이상인가" 하나다):

- 읽는 것: `globals.css` 의 `@theme` 블록에서 `--color-<이름>: #rrggbb` 줄들(`fs.readFileSync` 와 `new URL("../../../app/globals.css", import.meta.url)`)과 `NOTICE_BOX_CLASS` 의 `bg-[color-mix(in_srgb,var(--color-A)_P%,var(--color-B))]` 및 `text-[var(--color-C)]`.
- 계산: 배경은 A 색 P%와 B 색 (100-P)%를 채널별로 선형 보간한 값이다(`color-mix(in srgb)` 가 하는 일). 대비는 WCAG 공식이다.
- 테스트 둘: (1) 공식이 맞는지 보는 기준값으로 검정 대 흰색(`#000000`과 `#ffffff`)의 대비가 21 이다. (2) 안내와 고지 칸의 대비가 4.5 이상이다. 제목은 "안내 문구 칸의 글자와 배경 대비는 4.5:1 이상이다" 같은 동작 문장으로 쓴다. 테스트 위에 왜 이 검사가 있는지 주석을 단다(팔레트 토큰이 바뀌어도 조용히 깨지지 않게 하려는 것이다).
- 토큰이나 클래스에서 값을 못 찾으면 던진다(빈 값으로 거짓 통과하지 않게 한다).
- 글자 크기와 굵기는 이 검사에서 단언하지 않는다. 상수를 되읽는 단언이라 변이를 못 물기 때문이다(`test-conventions.md` 「쓰지 않는 것」). V4 는 그 부분을 스타일 선언 줄 인용으로 보인다.

batch 3 (`MatchPaidItemsView.tsx`, `OpenStepReport.tsx`, `ReportArea.tsx`):

- `MatchPaidItemsView`: 훅 없는 표시 컴포넌트다. 화면은 항상 `"02"` 다. 구조는 아래와 같다. 클래스는 `MatchPanels.tsx`(`MatchHero`와 `AdvicePanel`)와 `MatchCard.tsx` 에서 빌렸고 새 색과 토큰은 없다. 파일 맨 위 `eslint-disable` 줄을 지운다.
  - `section.mt-12` `match_paid_items` 안에 위에서 아래로 놓는다.
  - `p` `match_score`: `labels.score.replace("{score}", String(items.score))` 한 문자열. `font-display text-3xl font-bold text-[var(--color-gold)]`.
  - `div.mt-5.space-y-3` 안에 카드마다 `article` `match_card`(`rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5`). 그 안에 `p` `match_card_label`(`labels[card.kind]`, `text-[11px] text-[var(--color-gold)]/70`)과 `p` `match_card_text`(`card.text`, `mt-2 text-[16px] font-semibold leading-relaxed break-keep text-[var(--color-gold-soft)]`).
  - `h2` `match_advice_heading`(`labels.adviceHeading`, `mt-8 font-display text-2xl font-bold`).
  - `p` `match_advice`(`items.advice`, `mt-3 text-[14px] leading-relaxed whitespace-pre-line break-keep`).
- `OpenStepReport`: `readOpenedSections` 를 `readOpenedBody`(반환 `{ sections: ReportSection[]; paidItems: MatchPaidItems | null } | null`)로 바꾼다. 위 A6 의 검사를 한 함수 안에 둔다(`isMatchPaidItems` 보조 함수 포함). 클릭 핸들러는 `readOpenedBody` 결과가 null 이면 `server_failed` 를 보내고 아니면 `{ type: "succeeded", sections, paidItems }` 를 한 번 보낸다. `fetch` reject 와 본문 파싱 실패를 한 try 에 섞지 않는다(첫 판 그대로). `phase === "opened"` 이면 Fragment 로 돌려준다. `state.paidItems !== null` 이고 `props.paidItemsLabels !== undefined` 일 때 `<MatchPaidItemsView items={state.paidItems} labels={props.paidItemsLabels} />` 를 먼저 두고 `<OpenedReport ... focusFirstSection />` 를 그 다음 형제로 둔다. 한 번의 렌더에 둘이 함께 들어 있으므로 따로 나타나는 중간 문서가 없다(TC-049).
- `ReportArea`: pre_open 의 `OpenStepReport` 에 `paidItemsLabels={props.paidItemsLabels}` 를 넘긴다. opened 는 같은 조건으로 `<MatchPaidItemsView items={view.paidItems} labels={props.paidItemsLabels} />` 를 먼저 그리고 `<OpenedReport ...>`(초점 없음)를 뒤에 그린다. `"use client"` 는 달지 않는다.
- 안 하는 것: 확인 창과 동의 칸, 낙관적 표시, 자동 재전송, `router.refresh()`, 페이지 데이터 다시 받기, 결제한 사람만 열 수 있다는 문구.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지 적는다. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮긴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `report-area.test.tsx` TC-open-to-unlock-006: 화면 01·02 의 `OpenStepReport` 를 렌더해 `pre_open_notice` 텍스트가 `UXDR_0002.notice`(새 문구)와 같고 "단순 변심"을 담으며 `report_area` 안에서 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` 순서(문서 위치 FOLLOWING)다. 먼저 `expectNoticeMessagesMatchUxdr` 가 메시지 모듈 값을 대조한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-005·006 이 통과한다. 안내 문구가 UXDR-0002 새 문구와 글자 그대로 같고 "단순 변심" 을 담으며 리포트 자리 안 순서가 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` 이다. |
| V1 | 3 | widget | `report-area.test.tsx` TC-open-to-unlock-005: `ReportArea` 에 `pre_open` 과 `opened` 뷰(02 는 `paidItems` 와 이름표 포함)를 렌더해 `toc_item` 텍스트 목록과 `section_title` 텍스트 목록이 같다. `toc` 는 `OL` 이고 `toc_item` 은 `LI`(안에 `a, button` 0개)이며 열기 전 `section_body` 가 0개다. 연 뒤 첫 제목에 초점이 없다. 궁합 유료 항목을 더한 뒤에도 그대로 통과하는 회귀 방어다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-005·006 이 통과한다. 안내 문구가 UXDR-0002 새 문구와 글자 그대로 같고 "단순 변심" 을 담으며 리포트 자리 안 순서가 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` 이다. |
| V2 | 1 | widget | `open-flow.test.tsx` TC-open-to-unlock-008: 열기 전 `anyone_opens_notice` 가 있다. 버튼을 누른 뒤 같은 `report_area` 안에 `section_title` 과 `section_body` 가 섹션 수만큼 있다. `toc`·`pre_open_notice`·`anyone_opens_notice`·`open_button` 이 없고 `match_paid_items` 도 없다. 초점이 첫 `section_title`(`tabindex="-1"`)이다. TC-013: 500 응답 뒤 `open_error` 가 버튼 뒤이고 `role="alert"` 이다. `pre_open_notice` 와 `anyone_opens_notice` 가 그대로이고 본문과 `match_paid_items` 가 없으며 다시 누르면 열린다. `open-states.test.tsx` TC-014·015 는 고지가 더해진 뒤에도 통과한다(회귀 방어) | 같은 명령에서 TC-open-to-unlock-008·013·014·015 가 통과한다. 성공 뒤 `anyone_opens_notice` 가 없고 화면 01 에 `match_paid_items` 가 없으며, error 뒤 `pre_open_notice`·`anyone_opens_notice` 가 그대로이고 `open_error` 가 버튼 뒤다. <!-- style-exempt: task V 원문 그대로 옮김 --> |
| V2 | 3 | widget | batch 3 뒤 같은 다섯 파일을 다시 돌린다. 응답 읽기가 `paidItems` 를 싣게 바뀐 뒤에도 TC-015(응답에 `paidItems` 키가 없는 `{status:"opened", sections}`)가 열리고 `open_progress` 가 사라진다. TC-008(01 은 `match_paid_items` 없음)·013·014 도 그대로 통과한다 | 같은 명령에서 TC-open-to-unlock-008·013·014·015 가 통과한다. 성공 뒤 `anyone_opens_notice` 가 없고 화면 01 에 `match_paid_items` 가 없으며, error 뒤 `pre_open_notice`·`anyone_opens_notice` 가 그대로이고 `open_error` 가 버튼 뒤다. <!-- style-exempt: task V 원문 그대로 옮김 --> |
| V3 | 1 | widget | `anyone-notice.test.tsx` TC-open-to-unlock-047: 01·02 의 `OpenStepReport` 를 렌더해 `anyone_opens_notice` 가 하나이고 `report_area` 자손이며 텍스트가 `OPEN_STEP_MESSAGES_KO.anyoneOpensNotice`(UXDR-0003 값)이다. "누구나"와 "단순 변심으로는"을 담는다. 안내 문구 요소와 다른 요소이며 서로를 품지 않는다. 안내 → 고지 → 버튼 순서이고 고지의 `nextElementSibling` 이 `open_button` 이다. `phrasesIn(container, PAYER_ONLY_PATTERNS)` 가 빈 배열이다. 500 응답으로 오류가 보인 뒤에도 같은 모양이다 | 같은 명령에서 TC-open-to-unlock-047·049 가 통과한다. 고지가 안내 문구와 따로 된 요소이고 `nextElementSibling` 이 `open_button` 이며 `PAYER_ONLY_PATTERNS` 가 맞지 않고, 방금 연 match-deep 의 문서 변화 기록에 `section_body` 만 있고 `match_paid_items` 가 없는 중간 문서가 없다. <!-- style-exempt: task V 원문 그대로 옮김 --> |
| V3 | 3 | widget | `open-match-paid.test.tsx` TC-open-to-unlock-049: match-deep 열기 전 문서에 궁합 유료 항목 요소 일곱이 하나도 없다. 버튼을 누르면 `MutationObserver` 기록에 `section_body` 만 있고 `match_paid_items` 가 없는 배치가 없다. 열린 뒤 `match_paid_items` 의 바로 뒤 형제가 `report_area` 이고 `match_score` 텍스트가 이름표 틀에 점수를 끼운 문구다. 카드 수와 카드 이름표와 카드 문장 및 조언 머리말과 조언이 픽스처와 이름표 그대로다. `openStepReducer` 의 `succeeded` 한 번이 `opened` 상태에 `sections` 와 `paidItems` 를 함께 낸다. luck-deep 은 응답 `paidItems` 가 null 이고 궁합 요소가 없다 | 같은 명령에서 TC-open-to-unlock-047·049 가 통과한다. 고지가 안내 문구와 따로 된 요소이고 `nextElementSibling` 이 `open_button` 이며 `PAYER_ONLY_PATTERNS` 가 맞지 않고, 방금 연 match-deep 의 문서 변화 기록에 `section_body` 만 있고 `match_paid_items` 가 없는 중간 문서가 없다. <!-- style-exempt: task V 원문 그대로 옮김 --> |
| V4 | 1 | static | 안내와 고지 `p` 가 쓰는 `NOTICE_BOX_CLASS` 줄(`notice-style.ts:줄`)을 인용하고 `text-base`(16px)와 `font-bold`(700)를 보인다. 글자색 `#e8e6e1` 과 배경 rgb(45, 45, 50) 쌍의 대비를 WCAG 상대 휘도 공식으로 계산해 6절 batch 1 칸과 PR 본문에 적는다(계획 손계산 ≈ 10.98:1). 안내 문구와 고지가 같은 `NOTICE_BOX_CLASS` 를 쓰는 두 줄(`OpenStepReport.tsx`)도 인용한다. 기준 크기는 기존 리포트 본문 문단 15px 과 `text-base` 16px 을 나란히 적는다 | 고지 칸의 글자색·배경색 쌍과 대비값(WCAG 상대 휘도 공식)이 PR 본문에 있고 4.5 이상이다. 고지 칸이 안내 문구 칸과 같은 클래스·토큰을 쓰고 글자 크기가 `--font-size-body` 이상, 굵기 700 이상임을 그 스타일 선언 줄로 보인다. |
| V4 | 2 | static | `corepack pnpm test --exclude '**/acceptance/**'`(G 에 든다)에서 `notice-contrast.test.ts` 가 `globals.css` 토큰과 `NOTICE_BOX_CLASS` 에서 대비를 계산해 4.5 이상을 단언한다. 검정 대 흰색 대비 21 로 공식도 확인한다 | 고지 칸의 글자색·배경색 쌍과 대비값(WCAG 상대 휘도 공식)이 PR 본문에 있고 4.5 이상이다. 고지 칸이 안내 문구 칸과 같은 클래스·토큰을 쓰고 글자 크기가 `--font-size-body` 이상, 굵기 700 이상임을 그 스타일 선언 줄로 보인다. |
| V5 | 1 | static | G(`gate_verify.sh`)가 install → 테스트(acceptance 제외) → typecheck → lint → build 순서로 돌고 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. batch 마다 돌린다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V5 | 2 | static | batch 2 뒤 G 재실행. 새 테스트 파일이 `--exclude '**/acceptance/**'` 테스트에 들어 도는지 확인한다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V5 | 3 | static | batch 3 뒤 G 재실행. 이 결과를 최종 근거로 삼는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

배정 근거: V1~V3 의 화면 동작(문구·순서·형제 관계·조건부 렌더·한 번의 갱신)은 인수 TC(`widget`)가 jsdom 으로 렌더해 단언한다. V4 의 대비는 소스(토큰 CSS 와 클래스 문자열)를 읽어 계산하는 `static` 이며 그 검사를 batch 2 가 만든다. 스타일 선언 줄 인용과 글자 크기·굵기 확인은 코드에 없는 토큰(`--font-size-body`) 때문에 값 증명이라 PR 본문 기록으로 남는다. `device` 만 받은 V 는 없다.

게이트 배정 점검: `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-3` 이 `GATE_MAPPING=skipped skipped_format=1` 을 냈다. task V 줄이 `V1 [widget]:` 꼴이라 스크립트의 V 항목 정규식이 번호 뒤 태그를 읽지 못한 것이다. 판정을 안 한 것이라 통과로 세지 않고 손으로 확인했다. 게이트 칸 값은 `widget`과 `static` 둘뿐이고 V1~V5 가 위 표에 모두 있으며 `out-of-scope` 는 쓰지 않았다.

## 5. 리스크·트레이드오프

- 리스크 1: 이 task 만 머지하면 match-deep 연 뒤 화면에 새 궁합 유료 항목이 안 나온다. 두 페이지가 `paidItemsLabels` 를 안 넘기고(`match/[id]/page.tsx` 215줄) 기존 점수·카드·조언 렌더가 그대로 남아 있다. 그래서 `ReportArea` 가 이름표가 없으면 건너뛴다.
  - 대응: TASK-4 가 이름표를 넘기고 기존 렌더(`MatchHero`·`MatchCard`·`AdvicePanel` 줄)를 걷는다. 그 전에 이 PR 이 머지돼도 중복 표시는 생기지 않는다(새 항목이 안 나오므로). 이름표가 빠졌을 때 건너뛰지 않고 실패하게 할지는 미결 사안 3행이다.
- 리스크 2: 방금 연 뒤 초점이 첫 섹션 제목으로 가서 위쪽의 궁합 점수와 카드가 화면 밖으로 밀릴 수 있다(brief 5.2 opened 가 초점을 첫 섹션 제목으로 정했다).
  - 대응: brief 를 따른다. TASK-4 캡처에서 점수가 첫 화면에서 안 보이는지 확인하고 보이지 않으면 PO 에게 초점 위치를 되묻는다.
- 리스크 3: V4 는 토큰이 없는 `--font-size-body` 대신 값으로 증명한다. 크기와 굵기는 상수를 되읽는 단언이라 검사에 넣지 않고 PR 본문 줄 인용에 맡긴다. 대비는 batch 2 검사가 지킨다.
  - 대응: 토큰이 도입되면(미결 2행) `notice-style.ts` 의 한 줄과 PR 본문 기록을 같이 고친다.
- 리스크 4: `color-mix(in srgb, ...)` 합성 결과를 검사가 직접 계산한 값과 브라우저가 그리는 값이 다를 수 있다.
  - 대응: sRGB 채널 선형 보간은 CSS `color-mix(in srgb)` 의 정의와 같다(감마 인코딩 값 위에서 섞는다). 검사는 반올림 전 실수로 계산한다. 6절에서 첫 판 손계산(rgb(45, 45, 50) 반올림)과 소수 둘째 자리까지 같은지 대조한다.
- 리스크 5: `paidItems` 꼴 검사가 서버 타입(`MatchPaidItems`)과 어긋나면 정상 응답을 error 로 보낼 수 있다.
  - 대응: `kind` 가 두 값(`strength`와 `friction`)뿐이라는 서버 모듈(`match-paid-items-source.ts` 의 `MatchCard`)과 같은 값을 쓴다. TC-049 가 정상 응답이 열리는 경로를 지키며 꼴이 틀린 응답은 가리키는 V 가 없어 새 테스트를 쓰지 않았다.
- 리스크 6: Product 시안 CSS 를 읽지 못해 두 칸과 항목의 간격·색이 시안과 다를 수 있다(미결 1·2행).
  - 대응: 기존 클래스를 재사용해 낯선 새 값을 만들지 않았다. TASK-4 캡처 뒤 대조한다.
- 공용 심볼 fan-in: 수정하는 export 는 `OPEN_STEP_MESSAGES_KO`와 `getOpenStepMessages`(값만 바뀜), `MatchPaidItemsView`(스텁을 채움), `ReportArea`와 `OpenStepReport`(props 시그니처 불변)다. 호출자를 좁힌 좌표의 Grep 으로 셌다. `getOpenStepMessages` 는 앱 코드 2곳(두 페이지)이고 `ReportArea` 도 같은 두 페이지가 부른다. `MatchPaidItemsView` 는 앱 코드 호출이 0곳이었고 이 task 가 `ReportArea`와 `OpenStepReport` 2곳을 더한다. `OPEN_STEP_MESSAGES_KO` 는 인수 TC와 지원 모듈 10개 파일이 읽는다(읽기 전용). 앱 코드 기준 모두 5 이하이고 시그니처를 바꾸지 않아 분할이나 호환 전략이 필요 없다. graphify skip 사유: worktree 에서는 hook 이 graphify MCP 를 막는다. 대조군: 호출된다고 아는 `getOpenStepMessages` 를 같은 방식으로 찾으면 두 페이지가 나와 이 방법이 호출자를 잡는다는 것을 확인했다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · static `gate_verify.sh --base origin/epic/open-to-unlock` GATE_VERIFY_RESULT=green(install·test·typecheck·lint·build 5/5).<br>V4(batch 1 몫) 충족 · static 값 증명: 스타일 선언 `notice-style.ts:10-11` `NOTICE_BOX_CLASS`(`text-base` 16px, `font-bold` 700, 기존 리포트 본문 문단 `text-[15px]` 보다 큼), 안내 `p` `OpenStepReport.tsx:106`(`mt-6 ${NOTICE_BOX_CLASS}`)와 고지 `p` `OpenStepReport.tsx:109`(`mt-3 ${NOTICE_BOX_CLASS}`)가 같은 상수. 글자색 `--color-text` #e8e6e1(`globals.css:14`), 배경은 `--color-gold` #d8b26a(12줄) 10% + `--color-card` #1a1e2c(10줄) 90% = rgb(45, 44.8, 50.2). WCAG 상대 휘도 글자 ≈ 0.792, 배경 ≈ 0.0267, 대비 ≈ 10.98:1(4.5 이상, 계획 손계산을 토큰 값으로 다시 따라 계산해 일치. 계산 스크립트는 실행 권한이 없어 손계산).<br>V1(TC-006)·V2(TC-008·013·014·015)·V3(TC-047) 미실행 — widget `test/acceptance/open-to-unlock/{report-area,open-flow,open-states,anyone-notice}.test.tsx`. 이 위임은 게이트 래퍼만 허용하는데 래퍼가 `--exclude '**/acceptance/**'` 로 인수 TC 를 제외해 돌리지 못함. 코드 반영은 마쳤고 문구는 `ux-registry.ts`(`UXDR_0002.notice`)·`ux-copy.ts`(`UXDR_0003.anyoneOpensNotice`)와 글자 그대로 같음을 grep 으로 대조(각 1건 일치). satisfied: not-yet<br>메인 재확인: `corepack pnpm test test/acceptance/open-to-unlock/report-area test/acceptance/open-to-unlock/anyone-notice test/acceptance/open-to-unlock/open-flow test/acceptance/open-to-unlock/open-states test/acceptance/open-to-unlock/open-match-paid` 에서 V1(TC-005·006)·V2(TC-008·013·014·015)·V3 중 TC-047 충족(7 통과). TC-049 는 batch 3 몫이라 red | skip: worktree 에서 graphify MCP 차단. 시그니처 변경 없음(`OPEN_STEP_MESSAGES_KO` 값 타입 동일, `getOpenStepMessages` 값만 바뀜, props 불변). 계획 단계 Grep 호출자 수 앱 코드 2곳 | 안 돌림 — 새 테스트 없음(batch 2 가 씀) | 테스트: 미작성 — 이 batch 는 새 테스트 파일이 없고 V1~V3 판정은 인수 TC 가 소유(batch 2 의 `notice-contrast.test.ts` 가 V4 대비를 맡음)<br>테스트 이름: 제목 0개 대조, 쓴 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4(batch 2 몫) 충족 · static `apps/web/components/open-step/__tests__/notice-contrast.test.ts` 가 `globals.css` 토큰과 `NOTICE_BOX_CLASS` 에서 대비를 계산해 4.5 이상을 단언하고 검정 대 흰색 21 로 공식도 확인. 래퍼가 `--exclude '**/acceptance/**'` 테스트에 이 파일을 넣어 돌림(red 회차 출력에 파일명이 나옴).<br>V5(batch 2 몫) 충족 · static `gate_verify.sh --base origin/epic/open-to-unlock` GATE_VERIFY_RESULT=green(install·test·typecheck·lint·build 5/5, `--- format WARN` 없음).<br>대비 값 대조: 래퍼는 통과 시 값을 찍지 않아 4.5 이상 판정만 확인함. 대신 revert-to-red 회차에서 글자색을 `--color-line`(#2a3042)으로 바꿨을 때 검사가 낸 1.0455 가 손계산(글자 L ≈ 0.030, 배경 L ≈ 0.0267 → 0.080/0.0767 ≈ 1.04)과 맞아, 검사가 배경 혼합색 L ≈ 0.0267 을 계획 손계산과 같게 계산함을 확인. satisfied: yes | skip: export 변경 없음(새 테스트 파일만 추가, `NOTICE_BOX_CLASS` 는 읽기만 함) | 글자색 클래스를 `text-[var(--color-text)]` → `text-[var(--color-line)]` 로 바꿔 래퍼 red(`안내 문구 칸의 글자와 배경 대비는 4.5:1 이상이다` 실패, expected 1.0454866168772754 to be greater than or equal to 4.5). 원복 뒤 래퍼 green, `notice-style.ts` 는 diff 에 없음 | 테스트: `apps/web/components/open-step/__tests__/notice-contrast.test.ts` ← V4 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (둘째 케이스가 임계 `>= 4.5` 경계 판정이고 첫째 케이스는 계산식 확인용 기준값 쌍이라 종류 합계가 1 이다. 모킹 0개)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응(둘째가 V4 를 소유하고 첫째는 그 검사가 거짓 통과하지 않게 하는 공식 확인이며 둘째만 지우면 공식 오류를 아무도 못 잡음)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V5 충족 · static `gate_verify.sh --base origin/epic/open-to-unlock` GATE_VERIFY_RESULT=green checks=5(install·test·typecheck·lint·build 5/5, `--- format WARN` 없음).<br>V1(TC-005)·V2(TC-008·013·014·015)·V3(TC-047·049) 충족 · widget `corepack pnpm test test/acceptance/open-to-unlock/{report-area,anyone-notice,open-flow,open-states,open-match-paid}` 에서 5파일 8건 통과(batch 3 이전에는 TC-049 만 red 였고 이번에 green). 문서 변화 기록에 `section_body` 만 있고 `match_paid_items` 가 없는 중간 문서가 없다는 단언과 `match_paid_items` 바로 뒤 형제가 `report_area` 라는 단언이 통과. satisfied: yes.<br>페이지 연결(`paidItemsLabels` 넘기기)과 기존 궁합 렌더 빼기는 TASK-4 몫이라 두 페이지에서는 아직 새 항목이 안 나옴(판정 요약 남은 위험 (a)). | skip: worktree 에서 graphify MCP 차단. export 시그니처 변경 없음(`MatchPaidItemsView` props 불변, `OpenStepReport`·`ReportArea` props 불변, 내부 함수 `readOpenedSections` → `readOpenedBody` 는 export 아님). 앱 코드 호출자는 `MatchPaidItemsView` 2곳(`OpenStepReport`·`ReportArea`), `ReportArea`·`OpenStepReport` 는 기존 그대로 5 이하 | 안 돌림 — 새 테스트 파일이 없고 V1~V3 판정은 인수 TC 가 소유함. 다만 batch 시작 전 TC-049 가 `match_paid_items: expected null not to be null` 로 red 였고 구현 뒤 green 이라 red 에서 green 으로 넘어간 것은 실측함 | 테스트: 미작성 — 인수 TC 가 소유(V1~V3). 꼴이 틀린 2xx 응답(`paidItems` 가 객체인데 점수·카드·조언 꼴이 아님)이 error 로 가는 분기와 이름표가 없을 때 항목을 건너뛰는 분기는 가리키는 V 가 없어 쓰지 않음<br>테스트 이름: 제목 0개 대조, 쓴 테스트 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: efe0a96
- 재계획 판이다. 첫 판 구현 문서(2026-10-12, 착수 지점 53729d8, PR #64)는 이 파일을 갈아쓰기 전의 git 이력에 있다. 첫 판의 자가검증 기록(6절)은 그 판의 것이라 옮기지 않았다.
- 테스트 배치: 새 테스트 파일은 batch 2 의 `notice-contrast.test.ts` 하나뿐이다. V1~V3 의 판정(문구·순서·형제 관계·한 번의 갱신)은 task 가 지정한 인수 TC 여덟 건이 소유한다. 그 파일은 고칠 수 없어 batch 포함 파일에 넣지 못한다. 인수 TC 가 직접 보지 않는 곳은 `paidItems` 꼴이 틀린 2xx 응답이 error 로 가는 분기(A6)와 이름표가 없을 때 건너뛰는 분기다. 둘 다 가리키는 V 줄이 없어 `test-conventions.md` 「언제 테스트를 쓰는가」 3번을 채우지 못하므로 쓰지 않는다. 6절 테스트 칸에는 `테스트: 미작성 — 인수 TC 가 소유(V1~V3) 꼴 오류와 이름표 없음 분기는 가리키는 V 없음` 으로 적는다.
- 후속 후보(이번에 하지 않음): (1) 오류와 오프라인 뒤 버튼이 다시 활성될 때 초점을 버튼으로 돌려주는 일(첫 판 후속 후보와 같다). (2) 진행 문구를 버튼 밖 live region 으로 옮기는 UXDR 개정(첫 판 후속 후보와 같다). (3) 이름표가 없을 때 조용히 건너뛰지 않고 개발 중 바로 드러나게 하는 장치(미결 3행 결과에 따른다).
- 로캘을 켤 때 해야 할 일: `apps/web/i18n/open-step.json` 에 그 로캘 항목(일곱 칸)을 더한다(A4). 지금은 `ko` 만 있다.
- PR 본문에 옮길 값(메인용): V4 의 스타일 선언 줄(`NOTICE_BOX_CLASS` 와 안내·고지 `p` 두 줄), 글자색·배경색 쌍, 대비값 계산 과정과 결과(6절 batch 1·2 칸), 판정 요약의 미결 사안 3행. 미결 사안이 3행이고 brief 와 다르게 가는 결정이 있어 무인 PR 은 draft 로 보낸다.
- 이 계획이 읽은 것: brief 5절(5.1·5.2·5.6~5.8), task 본문, `context/TASK-0a.md`와 `TASK-0b.md`, 인수 TC 다섯 파일(`report-area`·`anyone-notice`·`open-flow`·`open-states`·`open-match-paid`)과 지원 모듈(`widget-shared`·`ux-registry`·`ux-copy`·`paid-guard`·`match-paid-forbidden`·`mutation-recorder`), 지금의 `components/open-step/` 컴포넌트와 메시지 파일, `i18n/open-step.json`, `i18n/config.ts`, `globals.css`, `MatchPanels.tsx`·`MatchCard.tsx`, 궁합 페이지, `legacy-body-gate.ts`, `match-paid-items-source.ts`, `docs/conventions.md` 5·6·7절, `ultra.config.json`.
