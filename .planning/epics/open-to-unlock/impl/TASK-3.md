<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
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

# Impl: TASK-3 리포트 자리 컴포넌트가 열기 전·여는 중·오류·오프라인·연 뒤를 화면 명세대로 바꾸고 요청을 한 번만 보낸다

## 판정 요약

승인자가 표 네 개를 끝까지 읽지 않고도 "지금 내가 정할 것"을 알 수 있게 맨 앞에 둔다. 번호를 붙이지 않는 예외 섹션이다(`_conventions.md` 2절).

- 만드는 것: UI task 다(화면 명세 대조 표는 1절 「화면 명세 대조」). 결과·궁합 페이지의 리포트 자리 컴포넌트 `ReportArea`·`OpenStepReport`·`OpenedReport`와 상태 전이 `openStepReducer`, 한국어 문구 사전(`apps/web/i18n/open-step.json`), `screenOf` 를 스텁에서 채운다. 열기 전(제목·`목차` 머리말·목차 `ol`·눈에 띄는 안내 문구·열어보기 버튼)에서 여는 중(같은 버튼 비활성, `여는 중…`, 요청 1회)으로, 오류·오프라인(버튼 바로 아래 `role="alert"`)을 거쳐 연 뒤(같은 자리가 본문으로 바뀌고 초점이 첫 섹션 제목으로)까지 brief 5.1·5.2 와 UXDR-0001·0002 대로 그린다. 페이지에 붙이는 일은 TASK-4 몫이라 이 PR 만으로는 앱 화면이 바뀌지 않는다. 화면 변화(AS-IS/TO-BE)에서 찍을 화면은 luck-deep 자리(UX-open-to-unlock-01)와 match-deep 자리(UX-open-to-unlock-02) 각각 열기 전·여는 중·오류·오프라인·연 뒤 다섯 상태를 폭 360·1280 두 가지로 본 스무 장이다. 캡처는 TASK-4 PR 에서 찍는다(1절 「화면 목록」).
- 지금 판정할 것: (1) 문구 사전 위치. task 2절의 권고 위치(`apps/web/i18n/<locale>/ui.json`) 대신 `apps/web/i18n/open-step.json`(로캘 키 객체, 지금은 `ko` 만)에 둔다. `ko/ui.json` 에 키를 더하면 `UiMessages` 타입이 8개 로캘 파일의 동시 수정을 요구하고 `scripts/i18n/check-locale.test.mjs` 도 깨진다. 먼저 머지된 약관 사전(`i18n/legal/open-step-terms.json`)이 이미 같은 모양이다. `ko` 외 로캘은 항목이 없어 ko 문구로 물러선다(전 로캘 `enabled: false`). (2) `--font-size-body` 토큰. task V4 와 brief 5.1 이 이름으로 가리키는 토큰이 이 저장소에 없다(`globals.css` 에 정의가 없고 저장소 Grep 에서 brief·task 두 문서에만 나온다). 새 토큰을 만들지 않고 안내 문구를 `text-base`(16px)·`font-bold`(700)로 둔다. 기존 유료 리포트 본문 문단이 15px 이고 한국어 UI 기준 하한이 16px 이라 둘 다 넘는 값이다. V4 는 토큰 이름 대신 값으로 증명한다. (3) 근거(brief·UXDR·사용자 답)가 없이 정한 기본값 셋. 2xx 로 답했는데 본문이 `{ status: 'opened', sections: 배열 }` 꼴이 아니면 error 문구를 보인다. 응답 대기에 시간 제한을 두지 않는다. 환불 처리 중 409 에도 같은 error 문구를 보인다(UXDR-0002 문구가 고정이라 "다시 눌러 주세요"가 나간다).
- 남은 위험: (a) 이 PR 에는 앱 화면 변화가 없어 실화면 캡처를 못 한다. 시각은 jsdom 의 DOM 단언과 V4 계산 기록으로만 본다. (b) Product 시안 CSS 를 읽지 못해 간격·색은 기존 유료 리포트 클래스를 따랐다. 시안과 다를 수 있다(미결 사안 1행). (c) 명세가 `open_progress`(`role="status"`)를 `<button>` 안에 두라고 한다. ARIA 에서 button 의 자식은 표현 요소라 일부 스크린 리더가 "여는 중…" 을 읽지 않을 수 있다. (d) V4 는 자동 검사가 아니라 기록한 계산이다. 팔레트 토큰이 바뀌면 대비가 조용히 깨질 수 있다. (e) 인수 TC 가 훅을 쓰는 컴포넌트를 돌린다(약관 절에는 훅이 없다). react 사본은 하나(`.pnpm/react@19.2.8`)라 위험은 낮다. batch 4 첫 실행에서 확인한다. (f) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 를 냈다. task V 줄이 `V1 [widget]:` 꼴이라 스크립트의 V 항목 정규식이 번호 뒤 태그를 읽지 못해 판정하지 않은 것이다(`skipped_format=1`). 통과로 세지 않고 손으로 확인했다. 게이트 칸 값은 `widget`·`static` 둘뿐이고 V1~V5 가 4절 표에 모두 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `--font-size-body` 의 실제 값과 Product 시안(`tokens.css`·`screens.css`)의 간격·색을 이 세션이 읽지 못했다. Source 에 같은 이름의 토큰이 없다 | Product 디자인 소유자(사람) | TASK-4 로 화면이 붙은 뒤 안내 문구 `text-base`(16px)가 시안의 본문 크기 이상인지 대조한다. 간격·색도 시안과 견준다. 시안 값이 16px 보다 크면 `OpenStepReport.tsx` 안내 문구 클래스의 `text-base` 한 곳만 올린다 |

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1. 범위는 컴포넌트·상태 전이·문구 사전·`screenOf` 까지다. 결과·궁합 페이지의 `getReportView` 분기와 `getOpenStepMessages(locale)` 호출은 TASK-4 몫이다. 확인: `apps/web` 에서 `ReportArea`·`OpenStepReport`·`OpenedReport`·`getOpenStepMessages` 를 부르는 앱 코드는 `components/open-step/` 안의 스텁 네 파일뿐이다(Grep). 이 PR 이 머지돼도 사용자 화면은 그대로다.
- A2. 컨테이너는 "화면 안 요소"(리포트 자리 안 상태 전환)다. UXDR-0001 이 정했고 대안을 다시 보아도 배제 근거가 선다.
  - 확인 대화 상자(모달): PRD 5절이 확인 창·동의 칸을 두지 않기로 했다. 안내 문구가 버튼 바로 앞에 늘 보이므로 대화 상자는 같은 고지를 한 번 더 하는 셈이다. 포커스 가둠과 닫기 처리도 늘어난다.
  - 새 라우트(페이지 이동): 열었다는 사실은 서버 열람 시각 하나로 정해진다(ADR-0001). 주소가 같은 상태를 한 번 더 들게 된다. 방금 연 사람은 같은 자리에서 본문을 받고 초점만 옮기면 된다(UXDR-0001).
  - 바텀시트: 긴 본문이 시트 안으로 들어가면 스크롤과 초점 복귀가 복잡해진다. 본문이 페이지 흐름(공유·인쇄 구획) 밖에 놓이는 문제도 있다.
  - 시안 헤더 모양(X 닫기)은 근거로 쓰지 않았다.
- A3. 문구 사전은 `apps/web/i18n/open-step.json` 이다. 근거 셋. (a) `UiMessages` 는 `ko/ui.json` 에서 타입이 나오고 `MESSAGES` 의 다른 8개 로캘이 같은 모양을 지켜야 한다(`apps/web/i18n/messages.ts` 47-54, 75-86). (b) `check-locale.mjs` 는 `apps/web/i18n/ko/*.json` 의 모든 파일을 로캘마다 요구한다(65-95). `ko/` 안에 키나 파일을 더하면 `check-locale.test.mjs` 가 모든 로캘에서 빨개진다. 루트 사전은 이 검사 밖이다. (c) `terms-messages.ts` 가 `i18n/legal/open-step-terms.json` 에서 `Object.hasOwn` 으로 읽고 없으면 ko 로 물러서는 모양을 이미 세웠다. `messages.ts` 가 같은 모양을 따른다.
- A4. `ko` 외 로캘 항목은 두지 않는다. `LOCALE_SETTINGS`(`apps/web/i18n/config.ts` 24-34)에서 ko 만 `enabled: true` 라 다른 로캘 주소는 404 다. 검수용 미리보기 빌드(`NEXT_PUBLIC_PREVIEW_LOCALES`)에서만 ko 문구가 보인다. 로캘을 켤 때 그 나라 말로 옮긴 항목을 이 JSON 에 더해야 한다. 청약철회 고지라 번역을 이 task 에서 만들지 않는다(약관을 나라 법에 맞춰 따로 쓰는 것과 같은 이유다, ADR-0004).
- A5. 요청은 클릭 핸들러가 `fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product, subjectId }) })` 를 한 번 부른다. 분류는 이렇다. `fetch` 가 reject 하면 `network_failed`. `response.ok` 가 아니면 `server_failed`. `ok` 인데 `await response.json()` 이 던지거나 `status !== 'opened'` 이거나 `sections` 가 배열이 아니면 `server_failed`(판정 요약 (3)의 추가 가정). 전역 `fetch` 를 호출 시점에 부른다(테스트가 `vi.stubGlobal` 로 바꿔 끼운다). `online` 이벤트나 타이머로 다시 보내지 않는다.
- A6. 요청 1회 보장은 두 겹이다. 클릭 핸들러의 `useRef` 잠금(같은 틱에 연달아 눌러도 둘째는 돌아간다)과 loading 중 `disabled` 다. 상태 층에서도 `openStepReducer` 가 loading 중 press 를 무시한다(ADR-0001 6절).
- A7. `OpenedReport` 에 `'use client'` 를 단다. 초점 이동이 `useEffect`·`useRef` 를 쓰고 서버 컴포넌트인 `ReportArea` 가 이 컴포넌트를 직접 렌더하기 때문이다(Next 16 문서 `use-client.md`: 상태·이펙트가 필요한 컴포넌트를 서버 컴포넌트에서 직접 렌더하려면 그 파일에 `'use client'` 를 둔다). 넘기는 props 는 문자열과 배열이라 직렬화된다. 열기 전 경로에서는 `ReportArea` 가 `pre_open` 뷰(본문 없음)만 `OpenStepReport` 에 넘기므로 본문이 클라이언트 payload 로 새지 않는다.
- A8. `ReportSection.body` 는 줄을 `\n` 으로 잇는다(`report-sections.ts` 의 `luckReportToContent`·`matchReportToContent`). `section_body` 는 `<p>` 하나에 `whitespace-pre-line` 을 걸어 줄바꿈을 보인다. `<p>` 를 줄마다 쪼개면 섹션당 `section_body` 하나라는 Key 규칙(TC-008)이 깨진다.
- A9. 색·간격·글꼴은 기존 유료 리포트 클래스를 재사용한다(`PremiumReports.tsx`·`LuckChapterCard.tsx`·`CheckoutForm.tsx` 의 카드·경고·금색 버튼). 새 토큰도 `globals.css` 변경도 없다.
- A10. 인수 TC(`test/acceptance/open-to-unlock/*`)와 지원 모듈(`integration_test/acceptance/open-to-unlock/support/*`)은 고치지 않는다. 구현이 TC 에 맞춘다.

### 화면 명세 대조 (brief 5.1·5.2 ↔ 이 계획)

두 화면(01 luck-deep, 02 match-deep)은 문구·배치·Key 가 같고 `screen` 값만 다르다. 한 표로 대조한다.

| 상태 | brief 5.1·5.2 명세 | 이 계획 | 다른 점 |
|---|---|---|---|
| default | 리포트 제목 → `목차` 머리말 → 목차 목록(`ol`/`li`, 링크·버튼 모양 없음) → 열기 전 안내 문구(버튼 바로 앞 형제) → 열어보기 버튼. 본문 문장은 화면·응답에 없다. 확인 창·동의 칸 없음. 안내 문구는 본문 크기 이상 굵은 글씨, 왼쪽 색 띠, 옅은 배경 | `section`(report_area) 안에 `h2`·`h3`·`ol`>`li`×N·`p`(안내)·`button` 이 이 순서의 직계 형제다. 안내 `p` 가 `button` 바로 앞 형제다. 목차 항목 텍스트는 섹션 제목뿐(번호는 CSS `list-decimal`)이라 `li` 안에 `a`·`button` 이 없다 | `--font-size-body` 를 이름으로 못 쓰고 `text-base`(16px)로 쓴다(판정 요약 (2)) |
| loading | 같은 버튼이 `disabled`·`aria-busy="true"`, 안에 진행 표시와 `여는 중…`(`role="status"`). 목차·안내 그대로. 더 눌러도 요청 1회. 저장 성공 응답 뒤에만 opened(낙관적 표시 없음) | 같은 `button` 요소를 두고 자식만 `open_progress` 로 바꾼다(스피너 `aria-hidden` + 문구, 텍스트는 `여는 중…` 뿐). 목차·안내는 그대로 렌더 | 없음. `role="status"` 가 button 안이라 읽힘이 보장되지 않는 것은 남은 위험 (c) |
| error | 본문 없이 default 의 목차·안내·버튼이 남고 버튼은 다시 눌린다. 버튼 바로 아래 `리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"`. 안내와 버튼 사이에 끼우지 않는다. 다시 누르면 loading 이 되고 문구는 사라진다 | `button` 바로 다음 형제 `p`(role alert, `open_error`). 다시 누르면 reducer 가 loading 으로 보내 `p` 가 사라진다 | 없음 |
| offline | error 와 같고 문구만 `인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.`. 네트워크 오류로 끝난 요청에만 쓴다. 자동 재전송 없음 | `fetch` 가 reject 한 경우만 `network_failed` 로 offline 이 된다. 타이머·`online` 이벤트 없음 | 없음 |
| opened | 리포트 제목과 섹션마다 섹션 제목·본문. 목차 머리말·목차·안내·버튼은 없다. 방금 연 경우 페이지 이동 없이 같은 자리가 본문으로 바뀌고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 간다. 다시 방문해도 같은 표시 | `OpenedReport`: `section`(report_area) > `h2` + 섹션마다 `article` > `h3`(section_title, `tabIndex={-1}`) + `p`(section_body, `whitespace-pre-line`). `focusFirstSection` 일 때만 첫 `h3` 에 `focus()`. `ReportArea` 의 opened 는 초점을 옮기지 않는다 | 없음 |

UX Key 와 요소(두 화면 모두 `ux.open_to_unlock.<NN>.<element>`, 속성은 `data-ux-key`):

| Key | 요소 | 있는 상태 |
|---|---|---|
| report_area | `section` | 전부 |
| report_title | `h2` | default·loading·error·offline·opened |
| toc_heading | `h3` | default·loading·error·offline |
| toc | `ol` | default·loading·error·offline |
| toc_item | `li` (섹션마다) | default·loading·error·offline |
| pre_open_notice | `p` | default·loading·error·offline |
| open_button | `button type="button"` | default·loading·error·offline |
| open_progress | `span role="status"` (button 의 자손) | loading |
| open_error | `p role="alert"` (button 의 바로 다음 형제) | error·offline |
| section_title | `h3 tabIndex={-1}` (섹션마다) | opened |
| section_body | `p` (섹션마다) | opened |

### 화면 목록 (AS-IS/TO-BE 캡처)

이 PR 은 컴포넌트를 페이지에 붙이지 않는다(A1). AS-IS(지금 결과·궁합 페이지의 유료 리포트 직접 표시)와 TO-BE(열어보기 단계)의 실화면 비교는 TASK-4 PR 에서 찍는다. 찍을 목록은 아래와 같다.

- 화면: UX-open-to-unlock-01(결과 페이지 luck-deep 자리), UX-open-to-unlock-02(궁합 페이지 match-deep 자리)
- 상태: 열기 전·여는 중·오류·오프라인·연 뒤 (여는 중·오류·오프라인은 Playwright 의 `route` 로 요청을 지연·500·abort 시켜 만든다)
- 폭: 360, 1280 (한국어 오프라인 문구가 긴 줄로 넘치지 않는지는 360 에서 본다)
- 합계: 2 화면 × 5 상태 × 2 폭 = 20장

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 아래 기존 파일 여섯 개는 읽어서 실재와 현재 내용을 확인했다. 신규 JSON 의 부모 디렉터리(`apps/web/i18n/`)도 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/open-step.json` | 신규 | 여섯 문구를 UXDR-0002 표(brief 5.5)와 글자 그대로 담는 로캘 키 사전. 지금은 `ko` 만 | read |
| `apps/web/components/open-step/messages.ts` | 수정 | 빈 문자열 여섯 칸을 사전에서 읽게 한다. `getOpenStepMessages` 는 로캘이 사전에 없으면 ko. 스텁 주석·eslint-disable 줄을 지운다 | read |
| `apps/web/components/open-step/ux-key.ts` | 수정 | `screenOf` 가 항상 `"01"` 을 돌려주는 스텁이다. match-deep 은 `"02"` 로 고친다. 스텁 주석·eslint-disable 줄을 지운다 | read |
| `apps/web/components/open-step/OpenStepReport.tsx` | 수정 | 열기 전 표시(batch 2)와 요청·상태별 표시(batch 4) | read |
| `apps/web/components/open-step/OpenedReport.tsx` | 수정 | 연 뒤 표시와 초점 이동. `'use client'` 추가 | read |
| `apps/web/components/open-step/ReportArea.tsx` | 수정 | `pre_open` 이면 `OpenStepReport`, `opened` 이면 `OpenedReport`(초점 없음) | read |
| `apps/web/components/open-step/open-step-state.ts` | 수정 | 스텁은 상태를 그대로 돌려준다. press·succeeded·server_failed·network_failed 전이를 채운다 | read |

**손대지 말 것**:

- `apps/web/components/open-step/OpenStepTermsSection.tsx`, `terms-messages.ts`, `apps/web/i18n/legal/open-step-terms.json`: TASK-7 몫이고 이미 채워져 있다.
- `test/acceptance/**`, `integration_test/acceptance/**`: 인수 TC 와 지원 모듈.
- `apps/web/i18n/<locale>/ui.json` 아홉 개와 `scripts/i18n/check-locale.mjs`: `ko/ui.json` 에 키를 더하면 타입과 검사가 8개 로캘 동시 수정을 요구한다(A3).
- `apps/web/app/globals.css`: 새 토큰을 만들지 않는다(판정 요약 (2)).
- `apps/web/app/[locale]/result/[id]/page.tsx`, `match/[id]/page.tsx`, `PremiumReports.tsx`, `premium/*`: 페이지 연결은 TASK-4 이고 `unchanged` 경로의 기존 렌더는 그대로 둔다.
- `apps/web/server/**`: 이 task 는 `ReportView`·`ReportSection`·`PremiumProduct` 타입을 `import type` 으로만 가져온다. 클라이언트 번들에 서버 전용 모듈(`server-only`)을 끌어오지 않는다.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다. 아래 두 명령을 batch 마다 돌린다. 게이트는 이 래퍼로만 돌고 테스트 러너·tsc·eslint 를 직접 부르거나 서브셸·파이프·리다이렉트로 감싸지 않는다.

- 게이트(G): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 의 마지막 줄이 `GATE_VERIFY_RESULT=green`
- 인수 TC(T): `corepack pnpm test test/acceptance/open-to-unlock/report-area.test.tsx test/acceptance/open-to-unlock/open-states.test.tsx test/acceptance/open-to-unlock/open-flow.test.tsx`

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 문구 사전과 화면 번호 | `apps/web/i18n/open-step.json`(신규), `apps/web/components/open-step/messages.ts`, `apps/web/components/open-step/ux-key.ts` | G green. T 는 여섯 건이 아직 red 이되 첫 실패 위치가 `ux-registry.ts:101`(문구 대조)에서 각 TC 의 DOM 단언으로 넘어간다(진행 확인용이며 V 충족은 아님). 새 테스트 파일 없음(Notes 의 「테스트 배치」) |
| 2 | 열기 전 표시와 안내 문구 칸 | `apps/web/components/open-step/OpenStepReport.tsx` | G green. T 에서 TC-open-to-unlock-006 통과(나머지 다섯은 red). V4 의 스타일 선언 줄과 대비 계산을 6절에 기록 |
| 3 | 연 뒤 표시·초점 이동과 자리 가르기 | `apps/web/components/open-step/OpenedReport.tsx`, `apps/web/components/open-step/ReportArea.tsx` | G green. T 에서 TC-open-to-unlock-005·006 통과(나머지 넷은 red) |
| 4 | 열어보기 요청과 여는 중·오류·오프라인 | `apps/web/components/open-step/open-step-state.ts`, `apps/web/components/open-step/OpenStepReport.tsx` | G green. T 여섯 건 모두 통과(TC-open-to-unlock-005·006·008·013·014·015) |

### 커밋 초안

제목은 `docs/conventions.md` 6절 패턴(`<type>: <한국어 요약>`, scope 없음, 명사형 끝)을 따른다. 본문은 `- ` 목록으로 증상 → 바꾼 것(파일 이름을 앞세움) → 확인 결과 숫자 순서다. 마지막에 `Refs: TASK-open-to-unlock-3` 줄을 두고 그 아래에 기존 `Co-Authored-By:` 트레일러가 온다. 커밋은 메인이 한다.

1. `feat: 열어보기 화면 문구를 사전으로 넣고 상품별 화면 번호를 맞춤`: V 대응 없음(batch 2 이후의 바탕)
2. `feat: 열기 전 리포트 자리에 목차와 눈에 띄는 안내 문구, 열어보기 버튼을 추가`: V1(TC-006)·V4
3. `feat: 연 뒤 리포트 자리가 섹션 제목과 본문을 보이고 방금 연 경우 첫 제목으로 초점을 옮기게 함`: V1(TC-005)
4. `feat: 열어보기 버튼이 요청을 한 번만 보내고 여는 중·오류·오프라인 문구를 보이게 함`: V2·V3·V5

### batch 구현 메모

공통: 파일 첫머리 `/** */` 는 스텁의 "지금은 스텁이다" 설명을 지우고 이 파일이 무엇이고 왜 이렇게 했는지로 다시 쓴다(`docs/conventions.md` 3절). 주석은 "~다" 체로 쓴다. 클라이언트 번들에 실리는 파일이라 서버 전용 모듈 타입은 `import type` 으로만 가져온다. 요소의 Key 는 `OpenStepTermsSection.tsx` 의 `keyAttr` 와 같은 모양(`{ [UX_KEY_ATTR]: uxKey(screen, element) }` 펼치기)으로 단다.

batch 1:

- `open-step.json` 의 `ko` 여섯 칸 값은 brief 5.5 표와 `ux-registry.ts` 의 `UXDR_0002` 에서 복사한다(다시 타이핑하지 않는다). `tocHeading` 은 `목차` 다(UXDR 표에는 없고 화면 명세 default 의 「`목차` 머리말」이 정본). `opening` 은 `여는 중…` 이다(말줄임표 한 글자 `…`).
- `messages.ts`: `import openStepDictionary from "@/i18n/open-step.json"` 으로 읽는다. `OPEN_STEP_MESSAGES_KO = openStepDictionary.ko` 이다. `getOpenStepMessages` 는 `terms-messages.ts` 와 같이 `Object.hasOwn` 으로 찾고 없으면 `OPEN_STEP_MESSAGES_KO` 를 돌려준다. `OpenStepMessages` 인터페이스(여섯 칸)는 그대로 둔다. TC 가 `toEqual` 로 정확히 여섯 칸을 본다.
- `ux-key.ts`: `screenOf(product)` 가 `product === "match-deep" ? "02" : "01"` 을 돌려준다. 스텁의 eslint-disable 줄과 머리 주석의 "스텁" 문장을 지운다.

batch 2 (`OpenStepReport.tsx`, 이 시점에는 훅·요청 없음):

- `endpoint` 는 destructure 하지 않는다(batch 4 에서 쓴다). 안 쓰는 변수로 lint 경고를 만들지 않는다.
- 직계 형제 순서: `h2`(report_title, `font-display text-2xl font-bold`, `PremiumReports.tsx:44` 와 같은 틀) → `h3`(toc_heading) → `ol`(toc, `list-decimal`, 카드 틀 `rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)]`, `marker:` 색은 `--color-muted`) → `li`(toc_item, 텍스트는 섹션 제목뿐, `text-[15px] leading-relaxed break-keep`) → `p`(pre_open_notice) → `button`(open_button, `type="button"`).
- 안내 문구 칸 클래스(V4): `mt-6 rounded-r-xl border-l-4 border-[var(--color-gold)] bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))] px-4 py-3.5 text-base font-bold leading-relaxed break-keep text-[var(--color-text)]`. 배경을 반투명(`/10`)이 아니라 불투명 합성으로 둔 것은 대비값을 색 한 쌍으로 확정하기 위해서다(반투명이면 뒤 배경에 따라 값이 달라진다). `text-base` 는 1rem(16px)이고 `font-bold` 는 700 이다.
- 버튼은 `CheckoutForm.tsx:275` 의 금색 둥근 버튼을 줄인 모양이다: `mt-4 flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50`. 바깥 `section` 은 `mt-12` 다(기존 리포트 구획과 같은 위쪽 여백).
- V4 기록(6절 batch 2 칸과 PR 본문에 옮길 값): ① 스타일 선언 줄 `파일:줄` 인용. ② 글자색 `--color-text` = `#e8e6e1`(`globals.css` 14줄). 배경 = `--color-gold` `#d8b26a`(12줄) 10% + `--color-card` `#1a1e2c`(10줄) 90% ≈ `rgb(45, 45, 50)`. ③ WCAG 상대 휘도: 채널을 255 로 나눠 `c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4` 로 선형화한 뒤 `L = 0.2126R + 0.7152G + 0.0722B`. ④ 대비 = `(L밝은 + 0.05) / (L어두운 + 0.05)`. 계획 단계 손계산은 글자 L≈0.792 / 배경 L≈0.0266 / 대비 ≈ 11.0:1 이다. 워커는 이 값을 다시 계산해 적고 4.5 이상임을 확인한다. ⑤ 글자 크기: 기존 유료 리포트 본문 문단 `text-[15px]`(`PremiumReports.tsx:47·106`, `LuckChapterCard.tsx:40`)와 `text-base`(16px)를 나란히 적는다.

batch 3 (`OpenedReport.tsx`, `ReportArea.tsx`):

- `OpenedReport`: 파일 맨 위에 `"use client";` 를 둔다. `useRef<HTMLHeadingElement>(null)` 을 첫 섹션 제목에만 건다(`ref={index === 0 ? firstTitle : undefined}`). `useEffect(() => { if (focusFirstSection) firstTitle.current?.focus(); }, [focusFirstSection])` 로 옮긴다. 모든 `section_title` 에 `tabIndex={-1}` 을 단다(ADR-0001 6절 "섹션마다 tabindex=-1"). `focus()` 는 기본 스크롤 동작을 그대로 둔다. 첫 섹션 제목이 화면 밖이면 스크롤로 보이게 된다. 섹션 카드는 `LuckChapterCard.tsx:23` 의 틀(`rounded-2xl border ... p-5`)을 따른다. 본문 `p` 는 `text-[15px] leading-relaxed whitespace-pre-line break-keep` 이다.
- `ReportArea`: `view.kind === "pre_open"` 이면 `<OpenStepReport product subjectId title toc messages />` 를 그린다. 아니면 `<OpenedReport product title sections />` 를 그린다(`focusFirstSection` 을 주지 않는다. TC-005 가 연 뒤 렌더에서 초점이 가지 않음을 본다). `"use client"` 는 달지 않는다(서버 컴포넌트).

batch 4 (`open-step-state.ts`, `OpenStepReport.tsx`):

- reducer:

  ```ts
  export function openStepReducer(state: OpenStepState, event: OpenStepEvent): OpenStepState {
    switch (event.type) {
      case "press":
        return state.phase === "idle" || state.phase === "error" || state.phase === "offline" ? { phase: "loading" } : state;
      case "succeeded":
        return state.phase === "loading" ? { phase: "opened", sections: event.sections } : state;
      case "server_failed":
        return state.phase === "loading" ? { phase: "error" } : state;
      case "network_failed":
        return state.phase === "loading" ? { phase: "offline" } : state;
    }
  }
  ```

- `OpenStepReport`: `'use client'` 를 유지한다. `useReducer(openStepReducer, { phase: "idle" })` 와 `useRef(false)` 잠금을 쓴다. 훅은 모두 early return 위에 둔다. `phase === "opened"` 이면 `<OpenedReport product title sections={state.sections} focusFirstSection />` 를 돌려준다(report_area 는 OpenedReport 의 것 하나만 남는다, TC-008).
- 클릭 핸들러(요약): 잠금이면 return. 아니면 잠금을 켜고 `dispatch({ type: "press" })`. `try { response = await fetch(...) } catch { dispatch network_failed; return }`. `response.ok` 이면 `await response.json()` 을 따로 try 로 읽어 `sections` 를 검사한다(A5). 결과에 따라 `succeeded` 또는 `server_failed`. `finally` 에서 잠금을 푼다. fetch 의 reject 와 응답 본문 파싱 실패를 한 try 에 섞지 않는다(파싱 실패는 offline 이 아니라 error).
- loading 렌더: 같은 `button` 에 `disabled` 와 `aria-busy={true}` 를 달고 자식을 `<span role="status" data-ux-key=open_progress className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />{messages.opening}</span>` 로 바꾼다. `open_progress` 의 텍스트가 정확히 `여는 중…` 이어야 하므로 스피너 span 에 글자를 넣지 않는다.
- error·offline 렌더: `button` 바로 다음에 `<p role="alert" data-ux-key=open_error className="mt-3 break-keep text-[14px] font-semibold leading-relaxed text-[var(--color-split)]">` 를 둔다. 문구는 phase 로 `errorServer`/`errorOffline` 을 고른다. 버튼은 `disabled` 가 아니다.
- 안 하는 것: 확인 창·동의 칸, 낙관적 표시, 자동 재전송, `online` 이벤트 구독, 타이머, `router.refresh()`.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮긴다.

V1~V3 은 task 가 CIC-0002 명령을 적었지만 그 명령에는 다른 task 몫의 실패(환불·guarded-routes·미열람 비율 등)가 이미 있다. 그래서 이 task 의 여섯 TC 는 3절의 T 명령(세 파일)으로 확인한다. 같은 TC 를 같은 코드로 돌리므로 판정은 같다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `report-area.test.tsx` TC-open-to-unlock-006: 화면 01·02 의 열기 전 뷰로 `OpenStepReport` 를 렌더해 `pre_open_notice` 와 `open_button` 이 `report_area` 안에 있고 `follows(notice, button)` 이며 안내·버튼·목차 머리말 텍스트가 UXDR-0002 와 같다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-005·006 이 통과한다. 목차 항목과 섹션 제목 목록이 같고 `toc` 가 `ol`·`toc_item` 이 `li` 이며 그 안에 `a`·`button` 이 없고, 안내 문구가 `report_area` 안에서 버튼보다 앞이며 문구가 UXDR-0002 와 글자 그대로 같다. <!-- style-exempt: task V 원문 그대로 옮김 --> |
| V1 | 3 | widget | `report-area.test.tsx` TC-open-to-unlock-005: `ReportArea` 에 `pre_open`·`opened` 뷰를 각각 렌더해 `toc_item` 텍스트 목록과 `section_title` 텍스트 목록이 같다. `toc` 는 `OL` 이고 `toc_item` 은 `LI` 이며 그 안 `a, button` 은 0개다. 열기 전 `section_body` 는 0개다. 연 뒤 첫 제목에 초점이 없다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-005·006 이 통과한다. 목차 항목과 섹션 제목 목록이 같고 `toc` 가 `ol`·`toc_item` 이 `li` 이며 그 안에 `a`·`button` 이 없고, 안내 문구가 `report_area` 안에서 버튼보다 앞이며 문구가 UXDR-0002 와 글자 그대로 같다. <!-- style-exempt: task V 원문 그대로 옮김 --> |
| V2 | 4 | widget | `open-flow.test.tsx` TC-open-to-unlock-008: 버튼 클릭 뒤 `fetch` 1회(주소 `/api/open-step/open`, POST, 본문 `{product, subjectId}`). 같은 `report_area` 안에 `section_title`·`section_body` 가 섹션 수만큼 있고 `toc`·안내·버튼이 없으며 `document.activeElement` 가 첫 `section_title`(`tabindex="-1"`)이다. TC-013: 첫 응답 500 뒤 `open_error` 문구·`role="alert"`·버튼 뒤·버튼 `disabled` 아님·안내 그대로·본문 없음이고 다시 누르면 본문이 보이며 오류 문구가 없다. `open-states.test.tsx` TC-014: `fetch` 가 `TypeError` 로 reject 하면 offline 문구·버튼 눌림·`markOpened` 0회이고 가짜 타이머로 60초를 흘려도 `fetch` 새 호출이 없으며 다시 누르면 열린다 | 같은 명령에서 TC-open-to-unlock-008·013·014 가 통과한다. 성공 뒤 같은 자리에 본문과 첫 `section_title` 초점(`tabindex="-1"`), 서버 실패 뒤 `role="alert"` 의 error 문구가 버튼 뒤에 있고 버튼이 다시 눌리며, `fetch` reject 뒤 offline 문구와 `markOpened` 0회·자동 재전송 없음이다. |
| V3 | 4 | widget | `open-states.test.tsx` TC-open-to-unlock-015: 끝나지 않는 `fetch` 에서 버튼을 네 번 눌러 `open_progress` 가 `open_button` 자손이고 텍스트가 `여는 중…` 이며 `role="status"` 임을 본다. 버튼은 `disabled` 와 `aria-busy="true"` 다. `fetch` 호출은 1회다. `openStepReducer({ phase: 'loading' }, { type: 'press' })` 는 `{ phase: 'loading' }` 이다. 응답을 풀면 `open_progress` 가 사라진다 | 같은 명령에서 TC-open-to-unlock-015 가 통과한다. 응답 전 `open_progress`(`role="status"`, "여는 중…")가 `open_button` 자손이고 버튼에 `disabled`·`aria-busy="true"` 가 있으며 네 번 눌러도 `fetch` 호출이 1회, `openStepReducer({ phase: 'loading' }, { type: 'press' })` 가 `{ phase: 'loading' }` 이다. |
| V4 | 2 | static | 안내 문구 칸 클래스 줄(`OpenStepReport.tsx` 의 `파일:줄`)을 인용하고 `text-base`·`font-bold`(16px·700)를 보인다. 글자색 `#e8e6e1` 과 배경 `rgb(45, 45, 50)` 근사 쌍의 대비를 WCAG 상대 휘도 공식으로 계산해 6절 batch 2 칸과 PR 본문에 기록한다. 계획 단계 손계산은 ≈ 11.0:1 (4.5 이상)이다. 기준 크기는 기존 리포트 본문 문단 15px 과 `text-base` 16px 을 나란히 적는다 | 안내 문구 칸의 글자색·배경색 쌍과 그 대비값(WCAG 상대 휘도 공식으로 계산)이 PR 본문에 있고 4.5 이상이다. 칸의 글자 크기가 `--font-size-body` 이상이고 굵기가 700 이상임을 그 스타일 선언 줄로 보인다. |
| V5 | 4 | static | 3절의 G 명령(`gate_verify.sh`)이 install → 테스트(acceptance 제외) → typecheck → lint → build 를 순서대로 돌리고 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. batch 1~4 마다 돌려 매번 green 을 확인하고 batch 4 의 결과를 최종 근거로 삼는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크 1: `open_progress`(`role="status"`)를 `<button>` 안에 두는 구조(TC-015 가 자손 관계를 단언한다)라 ARIA 상 button 의 자식이 표현 요소로 취급된다. 일부 스크린 리더가 "여는 중…" 을 읽지 않을 수 있다.
  - 대응: 명세와 TC 가 정한 구조라 이 PR 에서는 따른다. 상태 전달은 `disabled`·`aria-busy="true"` 가 맡는다. 버튼 밖 live region 으로 옮기는 개정은 UXDR 쪽 결정이라 TASK-4 화면 확인 뒤 PO 에게 제안한다(Notes 의 후속 후보).
- 리스크 2: 응답이 영영 안 오면 버튼이 계속 loading 이다(시간 제한 없음). 환불 처리 중인 구매(409 `not_openable`)는 몇 번을 눌러도 "다시 눌러 주세요" 문구를 받는다.
  - 대응: 둘 다 brief·UXDR 에 근거가 없어 판정 요약 (3)에 올렸다. 새로고침이 탈출구다. 시간 제한과 409 전용 문구는 후속 UXDR 로 넘긴다(자동 재전송 금지 규칙과 부딪히지 않게 먼저 정해야 한다).
- 리스크 3: V4 는 기계 검사가 아니라 기록한 계산이다(task 가 `static` 으로 적고 PR 본문 증거를 요구한다). 팔레트 토큰(`--color-card`·`--color-text`)이 바뀌어도 이 계산이 다시 돌지 않는다.
  - 대응: 값과 계산 과정을 6절과 PR 본문에 남겨 팔레트를 고치는 사람이 대조할 수 있게 한다. 토큰을 읽어 대비를 단언하는 테스트는 코드 값을 되읽는 테스트에 가까워 이번에 만들지 않는다.
- 리스크 4: 인수 TC 가 훅(`useReducer`·`useRef`·`useEffect`)을 쓰는 컴포넌트를 돌린다. 약관 절에는 훅이 없어 그 경로로는 확인되지 않는다. react 가 둘이면 `Invalid hook call` 이 난다.
  - 대응: `node_modules/.pnpm` 에 `react@19.2.8` 한 벌뿐이고 `@testing-library/react`·`apps/web` 이 모두 그 한 벌로 링크돼 있어 위험은 낮다. batch 4 첫 T 실행에서 확인한다. 나면 batch 4 를 멈추고 보고한다.
- 리스크 5: `screenOf` 를 고치면 이 함수를 쓰는 `integration_test/acceptance/open-to-unlock/report-pages.test.ts`(TASK-4 TC)의 기대가 달라질 수 있다.
  - 대응: 테스트 계획 TC-002 가 `screenOf('match-deep')` 를 `'02'` 로 보므로 고치는 방향이 맞다. 이 task 범위의 TC 는 아니다.
- 리스크 6: 시안 CSS 를 못 읽어 간격·색이 시안과 다를 수 있다(미결 사안 1행).
  - 대응: 기존 유료 리포트 클래스를 재사용해 어색한 새 값을 만들지 않았다. TASK-4 캡처 뒤 대조한다.
- 공용 심볼 fan-in: 수정하는 export 의 호출자는 `screenOf` 가 컴포넌트 스텁 3곳과 `report-pages.test.ts` 1곳이다. `OPEN_STEP_MESSAGES_KO` 는 인수 TC 3곳과 `ux-registry.ts` 1곳이다. `getOpenStepMessages` 는 앱 코드 0곳이다(TASK-4 가 처음 부른다). `openStepReducer` 는 `open-states.test.tsx` 1곳이다. 모두 5 이하이고 시그니처를 바꾸지 않으므로 분할이나 호환 전략이 필요 없다. graphify skip 사유: 이 세션에서 graphify MCP 연결이 실패했고 worktree 에서는 hook 이 막는다. 대신 좁힌 좌표에서 Grep 으로 import 를 셌다. 대조군: 호출된다고 아는 `OpenStepTermsSection` 을 같은 방식으로 찾으면 `legal/[slug]/page.tsx` 가 나와 이 방법이 호출자를 잡는다는 것을 확인했다.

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
| 1 | 이 batch 에 매핑된 V 없음(batch 2 이후의 바탕). 돌린 게이트: G(`gate_verify.sh --base origin/epic/open-to-unlock`) `GATE_VERIFY_RESULT=green checks=5`. T 는 여섯 건 모두 red 유지이고 첫 실패가 `ux-registry.ts:101`(문구 대조)에서 각 TC 의 DOM 단언(`found` null: TC-005 `toc`, TC-006 `pre_open_notice`, TC-008·013·014·015 `open_button`)으로 넘어갔다(진행 확인이며 V 충족 아님) | skip: graphify MCP 연결 실패, worktree 에서는 hook 이 막음. 시그니처·이름·타입 변경 없이 `screenOf`·`getOpenStepMessages` 본문과 `OPEN_STEP_MESSAGES_KO` 값만 바뀌어 4a 필수 대상이 아님. 좁힌 좌표 Grep 으로 호출자를 셌다: `screenOf` 앱 코드 3곳(`ReportArea`·`OpenStepReport`·`OpenedReport`)과 `report-pages.test.ts`, `getOpenStepMessages` 앱 코드 0곳, `OPEN_STEP_MESSAGES_KO` 인수 TC 3곳과 `ux-registry.ts` | 미실행(되돌려 재실행 안 함). 기준선 실측(착수 지점 53729d8, 스텁 상태, 이 문서 N절)으로 갈음: 같은 T 명령이 여섯 건 모두 `ux-registry.ts:101` 에서 멈췄고 문구 사전을 채운 뒤 DOM 단언으로 옮겨 갔다. 판별자는 `OPEN_STEP_MESSAGES_KO` 값이다. `screenOf` 의 match-deep → `"02"` 분기는 이 batch 의 인수 TC 가 닿지 못해(TC-005 는 luck-deep 에서 먼저 멈춘다) 판별하지 못했다. 대응 TC 는 TASK-4 의 `report-pages.test.ts` | 테스트: 미작성 — 인수 TC 가 소유(V1~V3) 폴백·늦은 응답은 가리키는 V 없음<br>테스트 이름: 해당 없음, 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 (`messages.ts`·`ux-key.ts` 머리 주석 2건과 `getOpenStepMessages` 주석 1건 점검) |
| 2 | V1(이 batch 몫) 충족 · widget `test/acceptance/open-to-unlock/report-area.test.tsx` TC-open-to-unlock-006 통과. T 여섯 건 중 한 건이 통과하고 다섯 건은 red 로 남았다(TC-005 는 `ReportArea` 스텁이라 `toc` 를 못 찾아 batch 3 몫, TC-008·013·014·015 는 버튼 동작이 없어 batch 4 몫). 직계 형제 순서가 `h2`→`h3`→`ol`→`p`(안내)→`button` 이고 `li` 안에 `a`·`button` 이 없음은 T 실패 출력의 DOM 덤프로 봤다<br>돌린 게이트: G(`gate_verify.sh --base origin/epic/open-to-unlock`) `GATE_VERIFY_RESULT=green checks=5`, revert-to-red 앞뒤 두 번 모두 green<br>V4 충족 · static (스타일 선언 줄 인용과 손계산)<br>① 스타일 선언 줄: `apps/web/components/open-step/OpenStepReport.tsx:33-34` 의 `NOTICE_CLASS` = `"mt-6 rounded-r-xl border-l-4 border-[var(--color-gold)] bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))] px-4 py-3.5 text-base font-bold leading-relaxed break-keep text-[var(--color-text)]"`, 안내 `p` 에 붙인 줄은 `:58`<br>② 글자색 `--color-text` = `#e8e6e1` = rgb(232, 230, 225) (`apps/web/app/globals.css:14`). 배경 = `--color-gold` `#d8b26a` rgb(216, 178, 106) (`globals.css:12`) 10% + `--color-card` `#1a1e2c` rgb(26, 30, 44) (`globals.css:10`) 90%. 채널별로 R 0.1×216 + 0.9×26 = 21.6 + 23.4 = 45.0, G 17.8 + 27.0 = 44.8, B 10.6 + 39.6 = 50.2 이라 rgb(45, 45, 50)<br>③ 선형화는 채널을 255 로 나눈 c 에 `c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4` 를 쓴다. 글자: R 232 → 0.9098 → 0.8070, G 230 → 0.9020 → 0.7913, B 225 → 0.8824 → 0.7529. L = 0.2126×0.8070 + 0.7152×0.7913 + 0.0722×0.7529 = 0.1716 + 0.5659 + 0.0544 = 0.7919. 배경: R 45 → 0.1765 → 0.02624, B 50 → 0.1961 → 0.03189 (R·G 가 45). L = (0.2126 + 0.7152)×0.02624 + 0.0722×0.03189 = 0.02435 + 0.00230 = 0.02665<br>④ 대비 = (0.7919 + 0.05) / (0.02665 + 0.05) = 0.8419 / 0.07665 = 10.98 이라 약 11.0:1 이고 4.5 이상이다. 계획 단계 손계산(0.792 / 0.0266 / ≈ 11.0)과 같다. python3 스크립트(스크래치 경로 `contrast.py`)를 썼지만 Bash 가 python3 실행을 거부해 돌리지 못했고 위 값은 손계산이다. 선형화 값은 sRGB 변환표의 알려진 값(232 → 0.807, 230 → 0.791, 225 → 0.753, 45 → 0.0262, 50 → 0.0319)과 맞다<br>⑤ 글자 크기: `text-base` = 1rem = 16px (`globals.css` 에 루트 글자 크기를 바꾼 곳이 없다), `font-bold` = 700. 기존 유료 리포트 본문 문단 `text-[15px]`(`apps/web/components/PremiumReports.tsx:47·106`, `apps/web/components/premium/LuckChapterCard.tsx:40`) 15px 보다 크고 한국어 UI 본문 하한 16px 과 같다. `--font-size-body` 토큰이 이 저장소에 없어(판정 요약 (2)) 값으로 증명한다: 16px ≥ 15px, 굵기 700 ≥ 700<br>화면 확인: 아직 결과·궁합 페이지에 붙지 않아(TASK-4) 브라우저 캡처는 없다. jsdom DOM 단언과 위 계산 기록으로만 봤다 | skip: graphify MCP 연결 실패, worktree 에서는 hook 이 막음. `OpenStepReport`·`OpenStepReportProps` 의 이름·props·시그니처는 그대로고 모듈 안 상수 `NOTICE_CLASS` 만 늘어 4a 필수 대상이 아님. 좁힌 좌표 Grep 으로 호출자를 셌다: `apps/web` 앱 코드 0곳(`ReportArea.tsx` 는 주석에서 이름만 언급), 인수 TC 3곳(`report-area`·`open-flow`·`open-states`). 같은 Grep 이 인수 TC 3곳을 잡았으므로 앱 코드 0곳은 방법 문제가 아니다(TASK-4 가 처음 부른다) | 판별자: `grep -c pre_open_notice apps/web/components/open-step/OpenStepReport.tsx` (Grep count 로 셈). 되돌리기 전 `git status --porcelain -- <path>` = ` M`, 변경본을 스크래치 `OpenStepReport.batch2.tsx` 에 복사하고 `cmp` 로 같음 확인(판별자 1). `git show HEAD:<path>` 내용으로 되돌린 뒤 `git status --porcelain` 이 빈 출력(HEAD 와 같음), 판별자 0 이고 T 여섯 건이 모두 red, TC-006 은 `report-area.test.tsx:120` 에서 `luck-deep pre_open_notice: expected null not to be null`. 복사본으로 되살린 뒤 `cmp` 가 같음을 확인했고 판별자 1, T 에서 TC-006 이 다시 통과(나머지 다섯 건 red 유지), G 재실행 green | 테스트: 미작성 — 인수 TC 가 소유(V1 TC-006). 이 batch 는 정적 표시만 그리고 새로 쓴 판정(경계값·단위 변환·판정 순서·null 빈값·화면 동작)이 없다<br>테스트 이름: 해당 없음, 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 (`OpenStepReport.tsx` 머리 주석과 `NOTICE_CLASS` 주석 2건 점검) |
| 3 | V1(이 batch 몫) 충족 · widget `test/acceptance/open-to-unlock/report-area.test.tsx` TC-open-to-unlock-005 통과. T 여섯 건 중 TC-005·006 두 건이 통과하고 네 건(TC-008·013·014·015)은 버튼을 눌러도 동작이 없어 red 로 남았다(batch 4 몫). TC-005 단언 대조: luck-deep·match-deep 두 상품에서 `toc_item` 텍스트 목록 = `section_title` 텍스트 목록 = 픽스처 섹션 제목 목록, `toc` 는 `OL`·`toc_item` 은 `LI` 이고 그 안 `a`·`button` 0개, 열기 전 `section_body` 0개, 연 뒤 `document.activeElement` 가 첫 `section_title` 이 아님<br>돌린 게이트: G(`gate_verify.sh --base origin/epic/open-to-unlock`) `GATE_VERIFY_RESULT=green checks=5`, 구현 직후와 revert-to-red 복원 뒤 두 번 모두 green(트리 해시 같음)<br>TC-008 연 뒤 단언과의 구조 대조(batch 4 에서 통과할 몫): `OpenedReport` 는 `report_area` 하나 안에 `section_title`·`section_body` 를 섹션 수만큼 그리고 `toc`·`pre_open_notice`·`open_button` 은 그리지 않는다. 첫 `section_title` 에 `tabindex="-1"` 이 있고 `focusFirstSection` 이 참이면 그 `h3` 로 초점이 간다(아래 revert-to-red 라운드 3 에서 `focusFirstSection` 을 넘기자 jsdom 의 `document.activeElement` 가 첫 `h3` 가 된 것으로 확인)<br>화면 확인: 아직 결과·궁합 페이지에 붙지 않아(TASK-4) 브라우저 캡처는 없다. jsdom DOM 단언으로만 봤다 | skip: graphify MCP 연결 실패, worktree 에서는 hook 이 막음. `OpenedReport`·`ReportArea` 와 `OpenedReportProps`·`ReportAreaProps` 의 이름·props·시그니처는 그대로이고 본문만 채워 4a 필수 대상이 아님. 좁힌 좌표 Grep 으로 호출자를 셌다: `apps/web` 앱 코드에서 `OpenedReport` 는 `ReportArea.tsx` 1곳, `ReportArea` 는 앱 코드 0곳(TASK-4 가 처음 부른다), 인수 TC 는 `report-area.test.tsx` 1곳이 `ReportArea` 를 import 한다. 같은 Grep 이 인수 TC 1곳을 잡았으므로 앱 코드 0곳은 방법 문제가 아니다 | 판별자(Grep count): `section_title` 수 in `OpenedReport.tsx`(변경본 1, HEAD 0), `OpenStepReport` 수 in `ReportArea.tsx`(변경본 3, HEAD 1). 되돌리기 전 `git status --porcelain -- <두 경로>` = 둘 다 ` M`, 변경본을 스크래치에 복사하고 `cmp` 로 같음 확인<br>라운드 1(두 파일 모두 HEAD): `git status` 빈 출력, 판별자 0·1. T 에서 TC-005 가 `report-area.test.tsx:73` 의 `luck-deep 열기 전 toc: expected null not to be null` 로 빨개졌다. TC-006 은 batch 2 몫이라 통과, 나머지 네 건은 red 유지<br>라운드 2(`OpenedReport.tsx` 만 HEAD, `ReportArea.tsx` 는 변경본): 판별자 0. TC-005 가 `:82` 의 `luck-deep 연 뒤 첫 section_title: expected null not to be null` 에서 멈췄다. `toc` 단언은 지나고 섹션 제목에서 빨개진다<br>라운드 3(변이: `ReportArea.tsx` 가 `OpenedReport` 에 `focusFirstSection` 을 넘김, `OpenedReport.tsx` 는 변경본): TC-005 가 `:96` 의 `luck-deep 연 뒤 초점: expected <h3 tabindex="-1"> not to be <h3 tabindex="-1">` 로 빨개졌다. 다시 방문한 화면은 초점을 옮기지 않는다는 규칙을 TC-005 가 지킨다<br>매 회 변경본으로 되살린 뒤 `cmp` 가 같음을 확인했고 최종 판별자 1·3, T 에서 TC-005·006 통과(네 건 red 유지), G 재실행 green | 테스트: 미작성 — 인수 TC 가 소유(V1 TC-005). 이 batch 의 분기는 뷰 종류로 컴포넌트를 고르는 것과 `focusFirstSection` 이 참일 때만 초점을 옮기는 한 줄이다. 둘 다 TC-005(연 뒤 초점 없음·`section_title` 목록)와 TC-008(초점 있음, batch 4)이 관측점이라 새 테스트 파일을 만들지 않는다(N절 「테스트 배치」)<br>테스트 이름: 해당 없음, 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 (`OpenedReport.tsx`·`ReportArea.tsx` 머리 주석 2건 점검) |
| 4 | V2(이 batch 몫) 충족 · widget `test/acceptance/open-to-unlock/open-flow.test.tsx` TC-open-to-unlock-008·013 + `test/acceptance/open-to-unlock/open-states.test.tsx` TC-open-to-unlock-014 통과. TC-008 은 버튼 클릭 뒤 fetch 1회(`/api/open-step/open` · POST · 본문 `{product, subjectId}`)이다. `report_area` 하나 안에 `section_title`·`section_body` 가 섹션 수만큼 있으며 `toc`·`pre_open_notice`·`open_button` 이 없다. `document.activeElement` 는 `tabindex="-1"` 인 첫 `section_title` 이다. TC-013 은 첫 응답이 저장 실패면 `open_error` 가 `errorServer` 문구와 `role="alert"` 를 갖고 버튼 뒤에 온다. 버튼은 `disabled` 가 아니고 안내는 그대로이며 본문은 없다. 다시 누르면 본문이 나오고 오류 문구가 사라진다. TC-014 는 `fetch` 가 `TypeError` 로 거부되면 `errorOffline` 문구가 보이고 버튼은 눌린다. `markOpened` 는 0회다. 가짜 타이머로 60초를 흘려도 새 `fetch` 호출이 없고 다시 누르면 열린다<br>V3(이 batch 몫) 충족 · widget `test/acceptance/open-to-unlock/open-states.test.tsx` TC-open-to-unlock-015 통과. 끝나지 않는 fetch 에서 네 번 눌러도 fetch 는 1회다. `open_progress` 는 `open_button` 의 자손이고 텍스트는 `여는 중…` 이며 `role="status"` 다. 버튼은 `disabled` 와 `aria-busy="true"` 를 갖는다. `openStepReducer({ phase: 'loading' }, { type: 'press' })` 는 `{ phase: 'loading' }` 이다. 응답을 풀면 `open_progress` 가 사라진다<br>V5(이 batch 몫) 충족 · static G(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`) 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=55a866c tree=31c44365fe03e261b94fb2b9e28aa01a557552c3 tests=unset`. 구현 직후와 revert-to-red 복원 뒤 두 번 모두 green 이고 트리 해시가 같다<br>T 여섯 건(TC-open-to-unlock-005·006·008·013·014·015)이 모두 통과한다. 앞 batch 몫 V1(TC-005·006)도 계속 통과한다. 리스크 4 해소: 훅을 쓰는 컴포넌트를 인수 TC 가 처음 돌렸는데 `Invalid hook call` 이 없었다<br>화면 확인(design-craft 5절): 환경은 jsdom DOM 단언뿐이다. 결과·궁합 페이지에 아직 붙지 않아(TASK-4) 브라우저 캡처가 없다. 확인하지 못한 항목: 폭 360·1280 캡처(긴 오프라인 문구의 줄바꿈) · 다크 모드 · 글자 200% 확대 · Tab 순서와 포커스 링 · 스피너 회전(`motion-reduce:animate-none` 은 클래스로만 확인) · 브라우저 콘솔 경고. 코드 확인: 새 색·토큰 없음. 오류 문구는 기존 `--color-split` 이고 14px 은 `CheckoutForm.tsx:266`·`GenderPick.tsx:83` 알림 글자 크기와 같다 | skip: graphify MCP 연결 실패. worktree 에서는 hook 이 막음. export 의 이름·props·시그니처·타입(`openStepReducer`·`OpenStepState`·`OpenStepEvent`·`OpenStepReport`·`OpenStepReportProps`)은 그대로이고 본문만 채워 4a 필수 대상이 아님. 좁힌 좌표 Grep 으로 호출자를 셌다: `openStepReducer` 는 앱 코드 `OpenStepReport.tsx` 1곳과 인수 TC `open-states.test.tsx` 1곳이다. `OpenStepReport` 는 앱 코드 `ReportArea.tsx` 1곳과 인수 TC 3곳(`report-area`·`open-flow`·`open-states`)이다. 모두 5 이하다. 같은 Grep 이 인수 TC 를 잡았으므로 방법 문제가 아니다 | 변이는 파일을 HEAD 로 되돌리지 않고 이 batch 의 판정 한 줄을 빼거나 바꾸는 방식이다. 되돌리기 전 `git status --porcelain -- <두 경로>` 는 둘 다 ` M` 이었다. 변경본을 스크래치 `OpenStepReport.batch4.tsx`·`open-step-state.batch4.ts` 에 복사하고 `cmp` 로 같음을 확인했다. 판별자는 Grep count 한 줄씩이다<br>라운드 1(요청 잠금 `if (requesting.current) return` 과 `disabled={loading}` 을 함께 뺌): 판별자는 두 줄의 합 2 → 0. TC-015 가 `open-states.test.tsx:152` 에서 `기다리는 동안 버튼이 막힌다: expected false to be true` 로 빨개졌다(나머지 다섯 건 통과). fetch 호출 수 단언(`:154`)은 그 앞 단언에서 멈춰 이 라운드에서는 닿지 못했다<br>라운드 1b(`disabled={loading}` 만 되살리고 잠금은 뺀 채): 판별자 1. 여섯 건이 모두 통과했다. 잠금은 `disabled` 가 이미 막는 클릭을 한 번 더 막을 뿐이라 인수 TC 로는 판별되지 않는다. 화면이 다시 그려지기 전의 연속 클릭이 대상인데 RTL 의 `fireEvent` 는 클릭마다 act 로 감싸 렌더를 비워 TC 가 그 상황을 만들지 못한다. 잠금은 TC 가 소유하지 않는 방어로 남는다<br>라운드 2(`fetch` 거부를 `server_failed` 로 보냄): 판별자는 `type: "network_failed"` 1 → 0. TC-014 가 `open-states.test.tsx:116` 에서 `오프라인 문구: expected '리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.' to be '인터넷에 연결되어 있지 않아 …'` 로 빨개졌다<br>라운드 3(reducer 가 loading 중 press 를 `idle` 로 보냄): 판별자는 press 전이의 `state.phase === "idle"` 줄 1 → 0. TC-015 가 `open-states.test.tsx:155` 에서 `loading 에서 누른 뒤의 상태: expected { phase: 'idle' } to deeply equal { phase: 'loading' }` 로 빨개졌다. 컴포넌트 클릭 경로는 `disabled` 가 먼저 막아 reducer 직접 단언만 이 변이를 문다. press 를 무시하는 대신 loading 으로 다시 보내는 변이는 결과 상태가 같아(동치 변이) 구분되지 않는다<br>라운드 4(성공 뒤 `OpenedReport` 에 `focusFirstSection` 을 넘기지 않음): 판별자는 `sections={state.sections} focusFirstSection` 1 → 0. TC-008 이 `open-flow.test.tsx:115` 에서 `초점: expected <body>… to be <h3 tabindex="-1">` 로 빨개졌다(나머지 다섯 건 통과)<br>매 회 변이를 되돌린 뒤 `cmp` 가 스크래치 복사본과 같음을 확인했다. 최종 판별자 네 줄이 각 1이고 T 여섯 건이 통과했으며 G 재실행도 green 이다 | 테스트: 미작성 — 인수 TC 가 소유(V2 TC-008·013·014 · V3 TC-015). 이 batch 는 상태 전이(판정 순서)와 요청 분류·버튼 동작(화면 동작 판정)을 새로 썼다. 관측점은 인수 TC 가 이미 갖고 있다. 그 파일은 고칠 수 없어 batch 포함 파일에 넣지 못한다. 인수 TC 가 직접 보지 않는 곳은 둘이다. 2xx 인데 본문이 `{ status: 'opened', sections: 배열 }` 꼴이 아닐 때 error 로 보내는 분기(판정 요약 (3)의 가정)와 reducer 가 loading 이 아닐 때 온 응답 사건을 무시하는 분기(N절 「테스트 배치」)다. 둘 다 가리키는 V 줄이 없어 쓰지 않는다<br>테스트 이름: 해당 없음. 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개. 새 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 (`open-step-state.ts` 머리 주석 · `OpenStepReport.tsx` 머리 주석에 더한 문장 4줄 · `readOpenedSections` 설명 주석과 catch 안 주석 점검) |

## N. Notes

- 테스트 배치: 새 테스트 파일을 만들지 않는다. 이 task 의 판정 코드(상태 전이·요청 분류·초점 이동·문구 사전)는 task 가 지정한 인수 TC 여섯 건이 소유한다. 그 파일은 고칠 수 없어 batch 의 포함 파일에 넣지 못한다. 인수 TC 가 직접 보지 않는 곳은 두 군데다. `getOpenStepMessages` 의 ko 폴백(null·빈값 종류)과 reducer 의 "loading 이 아닐 때 온 응답 사건 무시"(판정 순서 종류)다. 둘 다 가리키는 V 줄이 없어 `test-conventions.md` 「언제 테스트를 쓰는가」 3번을 채우지 못하므로 쓰지 않는다. 약관 쪽 폴백은 TC-027 이 따로 본다. 6절 테스트 칸에는 `테스트: 미작성 — 인수 TC 가 소유(V1~V3) 폴백·늦은 응답은 가리키는 V 없음` 으로 적는다.
- 후속 후보(이번에 하지 않음): (1) 오류·오프라인 뒤 버튼이 다시 활성될 때 초점을 버튼으로 돌려주는 일. 비활성 버튼에 있던 초점이 body 로 빠진다. brief 5절에 없어서 추측으로 채우지 않았다. (2) 진행 문구를 버튼 밖 live region 으로 옮기는 UXDR 개정(리스크 1). (3) 응답 시간 제한과 409 전용 문구(리스크 2).
- 로캘을 켤 때 해야 할 일: `apps/web/i18n/open-step.json` 에 그 로캘 항목을 더한다(A4). 지금은 `ko` 만 있다.
- PR 본문에 옮길 값(메인용): V4 의 스타일 선언 줄, 글자색·배경색 쌍, 대비값 계산 과정과 결과(6절 batch 2 칸), 판정 요약의 미결 사안 1행. 미결 사안이 1행이므로 무인 PR 은 draft 로 보낸다.
- 이 계획이 읽은 것: brief 5절(5.1·5.2·5.4·5.5), task 본문, `context/TASK-0a.md`·`TASK-0b.md`, 인수 TC 세 파일과 지원 모듈(`widget-shared`·`ux-registry`·`fetch-swap`·`fixtures`), 스텁 여덟 파일, `i18n/messages.ts`·`config.ts`·`check-locale.mjs`, `report-sections.ts`, `PremiumReports.tsx`·`LuckChapterCard.tsx`·`CheckoutForm.tsx`·`Paywall.tsx`, `docs/conventions.md`, Next 16 문서 `use-client.md`. 기준선: 2026-10-12 에 T 명령을 실행해 여섯 건이 모두 red 이고 첫 실패가 `ux-registry.ts:101`(문구 여섯 칸이 빈 문자열)임을 확인했다.
- 착수 지점: 53729d8
