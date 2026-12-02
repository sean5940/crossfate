<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: todo
epic-key: ad-open-global-i2-redo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-ad-open-global-i2-redo-004, REQ-ad-open-global-i2-redo-005, REQ-ad-open-global-i2-redo-006, REQ-ad-open-global-i2-redo-007, UX-ad-open-global-i2-redo-02, UX-ad-open-global-i2-redo-03]
tested-by: [TC-ad-open-global-i2-redo-005, TC-ad-open-global-i2-redo-006, TC-ad-open-global-i2-redo-007, TC-ad-open-global-i2-redo-009, TC-ad-open-global-i2-redo-010]
decided-by: [ADR-0062, UXDR-0057]
input-docs:
  - .planning/epics/ad-open-global-i2-redo/brief.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-1.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0a.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 켜기 준비 설정·점검 모드·SSV 광고 단위 대조·처리방침 광고 절·결과 화면 문구 확정·운영 점검 절차서

## 1. 목적

광고 모드가 켜기 준비 값 둘이 다 있을 때만 켜지게 하고, 운영 점검 모드(`ad_check`)를 둔다. SSV 콜백의 `ad_unit` 을 대조해 다르면 날짜별 건수만 센다. ko·en 처리방침 새 판에 광고 절을 넣고, 광고 모드 결과 화면 문구를 확정하며, 운영자가 스위치를 켜기 전에 따를 절차서를 쓴다(ADR-0062 2.1·2.7~2.11).

- 연결되는 brief 능력 (Capability): REQ-004·005·006·007, UX-02·03, AC-004~008.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 방문자는 처리방침에서 광고 고지를 읽는다. 운영자는 점검 쿠키로 운영 사이트에서 실제 광고 한 편을 확인한 뒤 절차서대로 스위치를 켠다. 위조 콜백은 열지 못하고 건수로 보인다.

## 2. 범위

자리는 `context/TASK-0a.md` 3절 표다.

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/ad-unlock/mode.ts`: `MonetizationConfig` 를 6절 꼴 `{ mode: 'pay' } | { mode: 'ad'; rewardedUnitPath; ssvAdUnit }` 로 바꾸고 2.1 판정 전부(`ad_check` 와 `AD_OPS_CHECK_KEY` 상수 시간 비교 포함). `getMonetizationConfig` 와 `unitPath` 를 읽던 곳(`page-state.ts`·`slot.ts`·`handlers.ts`·패널을 만드는 서버 컴포넌트)을 새 칸 이름으로 고친다.
  - 요청 쿠키 `ad_ops_check` 를 읽어 `monetizationConfig` 둘째 인자로 넘기는 서버 자리(`page-state.ts` 의 `loadMonetizationSlot` 과 광고 열기 요청 처리기). SSV 처리기는 쿠키 없이 `ad_check` 를 광고 설정으로 본다(2.1 끝 불릿).
  - `apps/web/server/ad-unlock/handlers.ts`: `handleSsvCallback` 의 서명 확인 뒤 `ad_unit` 대조 단계, 결제 모드 `ignored`, 불일치 세기(실패해도 같은 응답, 로그). 보관 지우기에 `ad_unit_mismatch_counts` 240일.
  - `apps/web/server/ad-unlock/store.ts`·`memory-store.ts`·`d1-store.ts`·`file-store.ts`: `countAdUnitMismatch`·`readAdUnitMismatchCount` 실제 구현과 지우기.
  - 새 `apps/web/migrations/0013_ad_unit_mismatch_counts.sql`.
  - `apps/web/components/legal/PrivacyAdSection.tsx` 본구현(UX-02 1·3·4절, `context/TASK-0a.md` 4·5절)과 처리방침 페이지(`apps/web/app/[locale]/legal/[slug]/page.tsx` 와 `privacy-page-element.ts`)의 머리 아래·기존 본문 앞 자리. 시행일 줄(`ux.ad_open_global_i2_redo.02.edition_date`), 판 목록 새 판과 바뀐 점 한 줄(`apps/web/i18n/legal/editions.ts`·`apps/web/lib/legal.ts` 쪽 판 자료), 문구 칸 `apps/web/i18n/{ko,en}/` 의 `privacyAd.*`. 「쿠키 선택 다시 열기」 버튼은 `reopenConsentChoices(useAdRegion(), <네트워크 코드 또는 null>)` 를 부르는 `button` 이다(두 함수의 실제 동작은 TASK-2).
  - 결과 화면 광고 갈래(`apps/web/server/ad-unlock/slot.ts` 와 궁합 안내 줄을 그리는 컴포넌트): 궁합 안내 줄에 `data-ux-key="ux.ad_open_global_i2_redo.03.match_hint"` 를 달고 광고 갈래에서 가격 조각 없는 문구(UX-03 표)를 쓴다. 지금 동작(가격 조각·결제 안내 줄 빼기, 제외 대상 결과)은 바꾸지 않고 확인한다.
  - 새 `.planning/epics/ad-open-global-i2-redo/ops-check.md`: ADR-0062 2.11 의 1~9 항목과 운영 절(되돌리기·일일 관측·CSP 해당 없음)을 칸이 빈 확인 기록 표와 함께 쓴다. 각 항목에 확인 날짜·확인한 사람·결과 칸을 둔다. 8번 기준선 칸, 9번 켠 날짜와 신년 수요 표시 칸을 둔다.
  - 이 task 가 바꾼 꼴 때문에 깨지는 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`, 예: `MonetizationConfig` 를 손으로 지은 곳, `offer-copy.test.ts`)과 보관 지우기 기존 시험에 불일치 표 행 하나.
- 명시적 제외 (non-goals): 동의 배너 광고 줄, 패널 동의 규칙, 지역·GPC·아동 판정, Google 동의 메시지, GPT 개인정보 설정(모두 TASK-2). 인수 시험 파일(QA 소유). 운영 변수·비밀 값과 운영 D1 적용(운영자 몫, 절차서에 적기만 한다). 기존 처리방침 본문 글.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결제 모드 화면 전부(TC-ad-mode-global-redo-008), `SsvResponse` 꼴, 기존 SSV 서명 확인과 `bad_signature`, `ad_reward_counts` 세기와 240일 보관, 없는 결과 403, 키 목록 실패 500.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: 없음. 기본 갈래(구현 문서 「판정 요약」 에 적는다):
  - `PRIVACY_AD_EDITION_DATE` 는 이 PR 날짜로 둔다. 운영 배포 날과 다르면 운영자가 배포 PR 에서 바꾸도록 `ops-check.md` 5번 앞에 한 줄을 둔다(ADR-0062 2.9 「배포 PR 에서 정한다」).
  - 지금 `matchCtaNote` 문구에서 가격 조각을 뺀 앞부분이 UX-03 표와 같으면 문구를 새로 만들지 않고 그 값을 쓴다. 다르면 지금 문구에서 가격 조각만 빼고 차이를 `.planning/epics/ad-open-global-i2-redo/discoveries.md` 에 적는다(ADR-0062 2.8).
  - 6절의 `handleSsvCallback(query: URLSearchParams, deps)` 꼴은 지금 Source 꼴(`request: Request`)을 그대로 쓴다(ADR-0062 N절, `context/TASK-0a.md` 3절).
  - 처리방침 판 자료가 JSON 판 본문(`KR.ko.json`·`GLOBAL.en.json`)으로 관리되면 새 판 항목을 그 꼴로 더하고 광고 절 글은 `PrivacyAdSection` 문구 칸에만 둔다(ADR-0062 2.9 「기존 본문 파일의 글은 바꾸지 않는다」).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/ad-open-global-i2-redo` 가 green 이다(TC-005·006·007·009). TC-009 는 이 task 전후 모두 green 이다.
- [ ] V2: 엔지니어 단위 시험 `apps/web/server/ad-unlock/__tests__/mode.test.ts`(또는 같은 자리 기존 파일)가 2.1 판정 표를 본다: `ad`+두 값 → 광고 설정, 한 값이라도 비거나 꼴이 틀리면 `{ mode: 'pay' }`, `ad_check`+같은 쿠키 → 광고 설정, `ad_check`+다른 쿠키·쿠키 없음 → `pay`, `AD_OPS_CHECK_KEY` 가 32자 미만이면 `pay`, 알 수 없는 모드 → `pay`. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --only apps/web/server/ad-unlock/__tests__/mode.test.ts` 가 green 이다.
- [ ] V3: 마이그레이션. `apps/web/migrations/0013_ad_unit_mismatch_counts.sql` 이 있고 `git grep -c "mismatch_count INTEGER NOT NULL DEFAULT 0" -- apps/web/migrations/0013_ad_unit_mismatch_counts.sql` 가 1 이다. 보관 지우기 단위 시험이 241일 된 불일치 행을 지우고 240일 된 행을 남긴다.
- [ ] V4: 절차서. `.planning/epics/ad-open-global-i2-redo/ops-check.md` 에 ADR-0062 2.11 의 1~9 번호 항목이 차례대로 있고, `grep -cE "^\| *[1-9] *\|" .planning/epics/ad-open-global-i2-redo/ops-check.md` 로 세는 확인 기록 표의 행이 9개 이상이며, 「되돌리기」·「관측」 절과 `MONETIZATION_MODE=ad` 를 확인 날짜를 적은 뒤에만 배포한다는 문장이 있다.
- [ ] V5: `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다(설치·단위 시험·typecheck·lint·`corepack pnpm build`).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 위반 가운데 이 task 가 바꾼 파일(`git diff --name-only epic/ad-open-global-i2-redo...HEAD -- apps/web` 목록)에 든 것이 0건이다.
- [ ] V7: 범위. `git diff --name-only epic/ad-open-global-i2-redo...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/` 아래 파일이 0개이고 `apps/web/components/analytics/ConsentBanner.tsx`·`apps/web/lib/ad-unlock/privacy.ts`·`apps/web/lib/ad-unlock/consent-message.ts` 가 없다(TASK-2 몫).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- TC-010(device_manual, `phase: post_deploy`)은 이 task 의 절차서가 앵커 문서다. 서명은 운영 배포 뒤 운영자가 남긴다.
- 남은 위험: 웹 SSV 쿼리 이름이 앱 꼴과 다르면 모든 콜백이 대조에서 막힌다. 배포 전에는 볼 수 없고 절차서 6번이 잡는다(ADR-0062 3절 Risks).
