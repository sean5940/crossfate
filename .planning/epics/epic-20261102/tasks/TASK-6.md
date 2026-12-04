<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-6
deps: [TASK-0m, TASK-2, TASK-3, TASK-5]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261102-022, REQ-epic-20261102-023, REQ-epic-20261102-024, REQ-epic-20261102-025, REQ-epic-20261102-026, REQ-epic-20261102-027, UX-epic-20261102-05]
tested-by: [TC-epic-20261102-030, TC-epic-20261102-031, TC-epic-20261102-032, TC-epic-20261102-033, TC-epic-20261102-034, TC-epic-20261102-036, TC-epic-20261102-037, TC-epic-20261102-038]
decided-by: [ADR-0024, UXDR-0019]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-6-bf0687a90861
---

# TASK-6: 루트 레이아웃이 분석 쿠키 동의 띠와 쿠키 설정 링크를 그려 허용했을 때만 GA4 를 불러오고 선택을 쿠키 analytics_consent 에 180일 저장하며 거두면 수집을 멈추고 _ga 쿠키를 지운다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0024 2.1(측정 ID 의 `next.config` 자리·CSP)·2.2(배너·쿠키 설정)·2.3(선택 저장)과 6절의 `consent-client.ts` 쓰기 쪽·`consent-server.ts`·`ConsentProvider`·`ConsentBanner`·`CookieSettingsButton`·`components/analytics/messages.ts`·붙이는 자리(원문 사본 `context/TASK-2.md` 2·3절), UX-epic-20261102-05(`brief.md` 5.5, 문구 `context/TASK-1.md` 6절), UXDR-0019 의 05 행.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 분석 선택을 저장한 적 없는 방문자가 어느 페이지를 열든 화면 아래 띠(설명·처리방침 링크·같은 꼴 허용·거부 버튼)를 보고, 고르지 않아도 카드 이동·결제가 같다. 허용하면 페이지를 다시 받지 않고 GA4 를 불러 지금 화면 보기 이벤트를 한 번 보낸다. 고른 값은 180일 기억하고, 저장하지 못한 브라우저는 다음 화면에서 다시 묻는다. 바닥의 「쿠키 설정」 으로 배너를 다시 열어 거두면 수집이 멈추고 `_ga` 쿠키가 지워진다. 띠는 카드·제한 사실 문장·동의 칸·결제 버튼을 가리지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics/consent-client.ts` 쓰기 쪽: `setConsent`(쿠키 쓰고 다시 읽어 확인, 실패면 `{ value, pathname }` 메모리, 경로가 바뀌면 메모리 무효와 `ga-disable` 켬, `analytics-consent` 이벤트), `withdrawAnalytics`, `clearGaCookies`(지금 호스트와 상위 도메인 각각 `Max-Age=0; Path=/`), `openConsentBanner`. 웹 저장소로 대신 저장하지 않는다.
  - `apps/web/lib/analytics/consent-server.ts`(`readConsentFromRequest`).
  - `apps/web/components/analytics/{ConsentProvider,ConsentBanner,CookieSettingsButton}.tsx`·`messages.ts`(`CONSENT_MESSAGES_KO`·`_EN`, `getConsentMessages`, `privacyGa4Href`)와 `apps/web/i18n/<locale>/` 의 `consent.*`(값은 `context/TASK-1.md` 6절, 영역 이름 포함).
  - 배너: `section[aria-label]` > 설명 → 처리방침 링크 → 허용·거부 `button`(같은 컴포넌트·같은 클래스, `data-sdlc-consent="accept"|"reject"`, 높이 44), `position: fixed; bottom: 0`, 문서 순서는 본문·쿠키 설정 뒤, 모달 아님(포커스 가두기·옮기기·스크롤 막기·닫기 단추·ESC 없음), `ResizeObserver` 로 `--consent-banner-h`, 닫히면 지움. 닫힐 때 포커스 돌려주기(쿠키 설정으로 연 배너는 그 버튼, 처음 뜬 배너는 `main`, 배너 안에 포커스가 없었으면 옮기지 않음).
  - `apps/web/app/[locale]/layout.tsx`: `ConsentProvider initialConsent={await readConsentFromRequest()} measurementId={measurementIdFromEnv()} siteOrigin={사이트 원점} locale` 로 본문을 감싸고 기존 `<footer>` 끝에 `CookieSettingsButton`. Source 는 `main` 이 레이아웃이 아니라 각 페이지 안에 있다. 포커스 돌려주기 대상은 INDEX N절 상류 확인 요청 3 의 기본값(배너가 닫힐 때 문서의 첫 `main` 을 찾아 `tabindex` 가 없으면 `-1` 을 달고 포커스한다. 페이지 파일은 고치지 않는다)을 따르고 PR 본문에 적는다.
  - `apps/web/app/globals.css`: `html { scroll-padding-bottom: var(--consent-banner-h, 0px) }`, `body { padding-bottom: var(--consent-banner-h, 0px) }`.
  - `apps/web/next.config.ts`: `env: { GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '' }`. CSP 가 있으면(TASK-0a 대응표) `script-src`·`connect-src` 에 GA4 세 도메인.
- 명시적 제외 (non-goals): 처리방침 GA4 항목(TASK-7), 이벤트 전송 코드(TASK-2)와 결제 화면 이벤트 자리(TASK-5), Consent Mode·CMP·웹 저장소 저장(ADR-0024 4절), 나라별 동의 기본값, Cloudflare Web Analytics 비콘, 측정 ID 값(코드·문서에 적지 않는다), 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 레이아웃까지 렌더하거나 페이지 전체 텍스트·링크 수를 세는 앞 에픽 시험(테스트 계획 5절 마지막 줄), 시작 자리 제목 포커스(TASK-3, 배너가 포커스를 가져가지 않아야 한다), 결제 버튼 앞 두 요소 이웃 관계(TASK-4), legal·메인·결과 페이지 렌더(레이아웃이 요청 쿠키를 읽어 동적 렌더가 된다. ADR-0024 3절이 받아들인 비용), 측정 ID 없는 `corepack pnpm build`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`consent-client.ts` 읽기 쪽·`AnalyticsLoader`·`flushQueuedEvents` 를 이 task 가 잇는다. 같은 파일), TASK-3(TC-epic-20261102-031·034 가 `birthPageElement` 의 `02.intent_form` 을 렌더한다), TASK-5(TC-epic-20261102-032 가 허용 뒤 결제 화면 `checkout_view` 1건을 본다)
- 외부 자원·결정: 루트 레이아웃·`main`·바닥글·CSP·사이트 원점·처리방침 slug 는 TASK-0a 대응표. `main` 자리는 INDEX N절 상류 확인 요청 3.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-030(ko·en 메인·결제 화면의 배너 꼴·문구·링크·같은 클래스 두 버튼·`data-sdlc-consent`·`main` 뒤·포커스 안 옮김·Tab 차례)·031(고르기 전과 거부 뒤 GA4 요청 (ㄱ)(ㄴ)(ㄷ) 합 0, `gtag`·`dataLayer` 없음, `_ga` 0, 거부 뒤 배너 없음)·032(허용하면 문서 다시 받기 0, script 1, `home_view`·`checkout_view` 1건, `send_page_view: false`, 쿠키 granted, 포커스 `main`)의 테스트가 모두 통과한다.
- [ ] V2 [widget]: 같은 실행에서 TC-epic-20261102-033(요청 쿠키 granted·denied 의 서버 HTML 에 배너 없음, `consentCookieString` 두 값, 180일)·034(쿠키 쓰기 막힘: `{ persisted: false }`, 클라이언트 이동 뒤 배너 다시 뜸과 `ga-disable`, 문서 이동 뒤 요청 0)·036(`--consent-banner-h` 180px 와 닫힌 뒤 빈 값, 전역 CSS 두 규칙, 카드·결제 세 요소가 배너 밖·배너 앞, 이웃 관계, 모달 아님)·038(배너를 고르지 않고 카드 이동 1번·결제창 1번, GA4 요청 0)의 테스트가 모두 통과한다.
- [ ] V3 [device]: TC-epic-20261102-037 서명 준비. 이 task PR 본문에 GA4 시험 속성 측정 ID 를 넣은 시험 빌드로 375×812·1280×720 에서 `/`·`/en`·luck-deep 결제 화면의 `elementFromPoint` 결과, 375px `scrollWidth <= innerWidth`, Tab 포커스 고리 스크린샷 경로, 고르기 전·거부 뒤 GA4 도메인 요청 0과 `_ga` 0, 허용 대조 문맥의 gtag.js 요청과 `_ga` 생성을 적는다. 운영 속성 측정 ID 는 쓰지 않는다. 서명(`sdlc sign`)은 S5 시험 대상 커밋에서 한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다(`GA4_MEASUREMENT_ID` 없이 빌드). `rg -n "G-[A-Z0-9]{6,}" apps/web --glob '!**/__tests__/**'` 가 `G-TEST1234` 밖의 측정 ID 를 내지 않는다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. 레이아웃 변경으로 깨진 앞 에픽 시험이 있으면 이름과 까닭(배너·쿠키 설정 요소를 세는 단언)을 PR 본문에 적고 이 task 를 blocked 로 둔다(그 시험 고침은 QA 쓰기 범위다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC-epic-20261102-035(쿠키 설정에서 거두기)는 처리방침의 `06.cookie_settings_link` 누름까지 봐서 TASK-7 의 V 다. 거두기 코드(`withdrawAnalytics`·`clearGaCookies`)는 이 task 가 쓴다. TASK-7 에서 035 가 실패하면 이 task 코드부터 본다.
- risk high: 모든 페이지를 감싸는 레이아웃과 개인정보 수집 동의 처리를 바꾼다.

### blocked 사유 (2026-11-03)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-034 둘째 시험이 허용 뒤 300ms 이동 대기를 기다리지 않아 실패합니다. 구현은 ADR-0024 를 따르므로 시험 대기 보정 여부를 사람이 정해야 합니다(draft PR 346). · 세션 7864a3c7-5dda-44d7-80c1-e90fd8c48ba7 · 기록: ultra_run_one (2026-11-03)
