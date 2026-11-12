<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: epic-20261104
input-docs:
  - .planning/epics/epic-20261104/brief.md
related:
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
  - .planning/epics/epic-20261104/context/TASK-0b.md
  - .planning/epics/epic-20261104/context/TASK-0p.md
  - .planning/epics/epic-20261104/context/TASK-0q.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-2.md
  - .planning/epics/epic-20261104/context/TASK-3.md
  - .planning/epics/epic-20261104/context/TASK-4.md
  - .planning/epics/epic-20261104/context/TASK-5.md
  - .planning/epics/epic-20261104/context/TASK-6.md
supersedes: null
superseded-by: null
---

# epic-20261104 — Task Index

## 1. 개요

교차운세 화면 다듬기다. 결과 화면을 유형 → 운세 요약 → 유료 안내 자리 → 세 묶음 접힘 목록 → 반응·시기 특징 순서로 다시 놓고, 결과·잠긴 궁합 화면의 결제 칸을 결제 칸 없는 안내 카드와 고정 구매 막대로 줄여 상품별 결제 화면 한 덩어리로 옮긴다. 결제 화면·영수증 법 고지는 뜻을 그대로 두고 해요체 새 판으로 바꾸되 `liveAt` 시각에 판이 넘어가고 동의 기록은 칸을 더하지 않고 체크 시각으로 판을 가른다. 생년월일·초대 폼은 입력 칸을 먼저 보이고 초대 화면은 소유 쿠키로 받은 사람·만든 사람 배치를 가른다. 잠긴 궁합 화면에 보내기 상자를 둔다. 한국어 화면 문장을 해요체·운영자 검토 83건 판으로 고치고 재물 문장의 매매 권유를 걷으며 결과 계산은 그대로 둔다. 유형 그림 32장·공유 이미지·홈 카드를 파스텔 토큰으로 바꾼다. GA4 이벤트 다섯을 ADR-0024 `trackEvent` 한 길에 더한다(ADR-0029). 배포는 11/10 결제 판정 뒤 운영자가 배포 체크리스트로 한 번 한다(ADR-0030, release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0029 6절 원문, N절 TASK-0a 확인 목록, copy-review-83 규칙, S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4절 원문, 화면 명세 3절 문구), [context/TASK-0b.md](../context/TASK-0b.md)·[TASK-0p](../context/TASK-0p.md)·[TASK-0q](../context/TASK-0q.md)(TC 파일 배치·골든·앞 에픽 시험 맞춤), task 별 context(ADR 해당 절과 그 task 의 TC 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261104     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261104   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0029 6절의 새 심볼을 타입 기본값 스텁으로 두고 공용 판정·분석 상수·지금 경로 픽스처는 실제로 채우며 copy-review-83.json 과 Source 대응표를 만든다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | epic-20261104 TC 가 함께 쓸 픽스처·Key·문구 상수와 GA4·관찰자·공유·네트워크 대역을 QA 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | todo | TASK-0a | 5 |
| [TASK-0b](./TASK-0b.md) | 결제 화면·법 고지·영수증과 생년월일·초대 폼의 자동 TC 열다섯과 골든 넷을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0p](./TASK-0p.md) | 결과 화면 새 순서·묶음·진입과 잠긴 궁합 화면·보내기 상자의 자동 TC 열여섯을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 모두 assertion 으로 실패하는지 확인한다 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0q](./TASK-0q.md) | 파스텔·화면 문장·통합 흐름의 자동 TC 열하나와 골든 둘을 인수 테스트로 쓰고, 앞 에픽 인수 시험의 문장 단언을 지금 판과 새 판 모두에서 서는 꼴로 먼저 고친다 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·지원 모듈·인수 테스트 셋)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0d, TASK-0p, TASK-0q | 2 |
| [TASK-1](./TASK-1.md) | 결제 진입 부품(주소·안내 카드·고정 구매 막대)과 상품별 결제 화면 한 덩어리, 법 고지 해요체 문구 판 표와 동의 판 읽기, 영수증 청약철회 칸을 만든다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 생년월일·초대 폼을 개인정보 요약 → 생년월일 칸 → 나머지 칸 → 안내 전문 → 제출 순서로 옮기고 초대 화면을 소유 쿠키로 가른 역할별 배치와 invite_view·invite_submit 이벤트로 그린다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 유형 그림 32장을 파스텔 토큰 색만 쓰는 SVG 로 바꿔 해시 표와 반입 스크립트를 맞추고 결과·궁합 공유 이미지와 홈 카드가 파스텔 토큰에서만 색을 가져오게 한다 | todo | TASK-0m | 4 |
| [TASK-4](./TASK-4.md) | 기존 문구 사전·결과 문장 사전의 한국어 화면 문장을 해요체·83건 판으로 고치고 재물 문장의 매매 권유를 걷으며 결과 골든을 다시 뽑고 문체 기준 문서와 해요체·재물 검사 도구를 둔다 | todo | TASK-0m | 5 |
| [TASK-5](./TASK-5.md) | 결과 화면을 유형 → 운세 요약 → 유료 안내 자리 → 세 묶음 접힘 목록 → 반응·시기 특징 순서로 조립해 result_section_open 을 보내고, 잠긴 궁합 화면을 유형 카드 → 잠긴 점수 → 안내 카드 → 보내기 상자로 그려 보내기 이벤트를 단다 | todo | TASK-0m, TASK-1 | 5 |
| [TASK-6](./TASK-6.md) | 모든 화면을 잇는 통합 흐름으로 남은 합니다체·83건 문장을 닫고 이벤트 묶음·GA4 차단 동작을 확인하며 불러오는 중 표시, 대비·첫 화면 검사 스크립트, 배포 체크리스트를 둔다 | todo | TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-5 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·공용 판정·분석 상수·지금 경로 픽스처·copy-review-83·Source 대응표)
  ↓
TASK-0d (QA 지원 모듈·대역·환경 확인)
  ↓
TASK-0b (결제·폼 TC 15, 골든 4)  ‖  TASK-0p (결과·궁합 TC 16)  ‖  TASK-0q (파스텔·문장·통합 TC 11, 골든 2, 앞 에픽 시험 맞춤)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (결제 화면·법 고지·영수증·진입 부품)  ‖  TASK-2 (생년월일·초대 폼·역할)  ‖  TASK-3 (파스텔 그림·공유 이미지·홈 카드)  ‖  TASK-4 (화면 문장·골든·문체 문서)
  ↓
TASK-5 (결과·잠긴 궁합 화면, TASK-1 뒤)
  ↓
TASK-6 (통합 흐름·불러오는 중·검사 도구·배포 체크리스트, 모든 구현 task 뒤)
```

- TASK-0m 다음 줄에 넷이 나란히 선다. TASK-0m 뒤 의존 사슬은 TASK-1 → TASK-5 둘이고, TASK-6 은 나머지 전부에 기대는 통합 흐름 task 하나다.
- 크리티컬 패스: TASK-1 → TASK-5 → TASK-6. TASK-5 가 TASK-1 에 기대는 까닭은 결과·궁합 화면 TC 가 TASK-1 의 안내 카드·고정 구매 막대·결제 주소·결제 화면 시험 진입점·해요체 법 고지 메시지를 값으로 견주기 때문이다(import 는 TASK-0a 스텁으로 이미 된다).
- 같은 파일을 두 구현 task 가 고치지 않게 나눴다. 새 문구 키는 task 별 새 파일(`apps/web/i18n/epic-20261104-{checkout,forms,result}.json`, TASK-0a 가 빈 값으로 만든다)에, 기존 문구 키 값은 TASK-4 만 고친다. 시험 도움 `apps/web/test-support/epic-20261104.ts` 는 다시 내보내기만 하고 몸체는 `epic-20261104/{fixtures,checkout,forms,match,screens}.ts` 로 나눴다. 유형 그림은 공용 자리(`TypeArt`·`lib/typeArt.ts`·`result-reading.ts` 그림 주소)에서만 바꿔 TASK-3 이 결과·궁합 페이지 파일을 고치지 않는다.
- 여러 구현 task 의 TC 가 함께 쓰는 값(분석 허용 값 표와 이벤트별 값 우선, 상자 판정, 초대·궁합·구매·결제 제출 픽스처)은 TASK-0a 가 실제로 둔다(`plan-qa-07`, TASK-0a N절).

### TC 와 파일 배치

TASK-0b·0p·0q 는 TC 를 그 TC 를 `tested-by` 로 가진 task 별 파일에 나눈다. 파일 머리 공통 단언은 그 task 와 선행 task 가 채우는 값만 견준다. 문구 머리 단언 함수는 TASK-0d 가 운영 상수별로 나눠 둔다(`assertResultCopy`→TASK-5, `assertGuideCardCopy`·`assertLegalCopy`→TASK-1, `assertInviteCopy`→TASK-2). GA4 대역 머리 단언(`result_section_open` 1건)은 TASK-0a 의 분석 상수로 서므로 어느 task 파일에서나 쓸 수 있다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 015·016·017·018·019 | integration | `integration_test/…/task1-checkout.test.ts`(0b) | `assertLegalCopy` |
| TASK-1 | 012 | widget | `test/…/task1-sticky-buy-bar.test.tsx`(0b) | `assertGuideCardCopy` |
| TASK-1 | 020·021 | golden(baseline green) | `test/…/task1-checkout-golden.test.tsx`(0b) | 골든 머리 칸 |
| TASK-2 | 022·023·024·025 | integration | `integration_test/…/task2-forms.test.ts`(0b) | `assertInviteCopy` |
| TASK-2 | 026·027 | golden(baseline green) | `test/…/task2-forms-golden.test.tsx`(0b) | 골든 머리 칸 |
| TASK-2 | 041 | widget | `test/…/task2-invite-events.test.tsx`(0b) | `assertInviteCopy`, GA4 대역 |
| TASK-3 | 036·037 | integration | `integration_test/…/task3-pastel.test.ts`(0q) | 없음 |
| TASK-4 | 032·035 | integration | `integration_test/…/task4-copy.test.ts`(0q) | 없음 |
| TASK-4 | 033 | golden(baseline green) | `test/…/task4-selection-golden.test.ts`(0q) | 골든 머리 칸 |
| TASK-5 | 001·002·004·006·008·013 | integration | `integration_test/…/task5-result.test.ts`(0p) | `assertResultCopy` |
| TASK-5 | 009·010·011·014·028 | integration | `integration_test/…/task5-entry.test.ts`(0p) | `assertResultCopy`, `assertGuideCardCopy` |
| TASK-5 | 005·007·040 | widget | `test/…/task5-result-widget.test.tsx`(0p) | `assertResultCopy`, GA4 대역 |
| TASK-5 | 029·042 | widget | `test/…/task5-match-share.test.tsx`(0p) | GA4 대역 |
| TASK-6 | 030·031 | integration | `integration_test/…/task6-copy-all.test.ts`(0q) | `assertLegalCopy`, `assertInviteCopy` |
| TASK-6 | 046 | integration | `integration_test/…/task6-loading.test.ts`(0q) | 없음 |
| TASK-6 | 043·044·045 | widget | `test/…/task6-events.test.tsx`(0q) | GA4 대역, `assertResultCopy`, `assertGuideCardCopy` |

경로의 `…` 는 `acceptance/epic-20261104` 다. device_manual TC 다섯(003·034·038·039·047)과 `phase: post_deploy` TC-048 은 시험 파일이 없고 S5(048 은 배포 뒤) 사람 서명이다. 그 준비는 TASK-3(038·039 의 `ui_lint`)·TASK-6(003·034·047 의 스크립트와 체크리스트, 048 의 체크리스트 칸)·TASK-0q(034 의 앞 에픽 시험 표)의 V 가 맡는다.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261104-001·002·004~008, UX-epic-20261104-03 | TASK-5(TC-001·002·004~008) |
| REQ-epic-20261104-003 | TASK-5(배치), TASK-6(TC-003 검사 도구, S5 서명) |
| REQ-epic-20261104-009 | TASK-5(TC-009) |
| REQ-epic-20261104-010·011 | TASK-1(TC-012), TASK-5(TC-010·011) |
| REQ-epic-20261104-012·013 | TASK-5(TC-013·014) |
| REQ-epic-20261104-014·015·019, UX-epic-20261104-04 | TASK-1(TC-015·016·020·021) |
| REQ-epic-20261104-016 | TASK-1(TC-017), TASK-0q·TASK-6(TC-034, S5 서명) |
| REQ-epic-20261104-017, UX-epic-20261104-05 | TASK-1(TC-018) |
| REQ-epic-20261104-018 | TASK-1(TC-019) |
| REQ-epic-20261104-020~024, UX-epic-20261104-02·06 | TASK-2(TC-022~027), TASK-6(TC-003 초대 측정, S5 서명) |
| REQ-epic-20261104-025·026, UX-epic-20261104-07 | TASK-5(TC-028·029) |
| REQ-epic-20261104-027·028, UX-epic-20261104-09 | TASK-4(문구 값), TASK-6(TC-030·031) |
| REQ-epic-20261104-029·030·032 | TASK-4(TC-032·033·035) |
| REQ-epic-20261104-031 | TASK-4(비인수 시험·smoke·골든), TASK-0q(앞 에픽 인수 시험), TC-034(S5 서명) |
| REQ-epic-20261104-033~035, UX-epic-20261104-01·08 | TASK-3(TC-036·037, TC-038·039 S5 서명) |
| REQ-epic-20261104-036 | TASK-5(TC-040) |
| REQ-epic-20261104-037 | TASK-2(TC-041) |
| REQ-epic-20261104-038 | TASK-5(TC-042) |
| REQ-epic-20261104-039 | TASK-1(`checkout_view` 자리), TASK-6(TC-043) |
| REQ-epic-20261104-040·041 | TASK-6(TC-044·045) |
| REQ-epic-20261104-042 | TASK-6(TC-046) |
| NFR-epic-20261104-01 | TASK-6(TC-047 검사 도구, S5 서명) |
| NFR-epic-20261104-02 | TASK-6(배포 체크리스트 「판정 기간 감시(H)」, TC-048 배포 뒤 서명) |
| AC-epic-20261104-001~045 | 위 표의 TC 가 `verifies` 로 잇는 task V(AC-003·021 은 TC-003, AC-032 는 TC-034, AC-035 는 TC-037·038, AC-036 은 TC-039, AC-044 는 TC-047, AC-045 는 TC-048) |
| EVT-epic-20261104-01~08(`observes`) | TC-040(01, TASK-5), TC-043(02·03·04, TASK-6), TC-041(05·06, TASK-2), TC-042(07·08, TASK-5), TC-044(01·05~08, TASK-6). 작성은 진입 웨이브 TASK-0b·0p·0q |

테스트 계획의 TC 48개(001~048)가 모두 어느 task 의 V 에 있다. 자동 TC 42개는 TASK-0b(15)·0p(16)·0q(11)가 하나씩만 `authors` 로 가진다. `baseline: green` 은 TC-020·021·026·027·033 다섯이다. PRD 의 must AC 는 모두 위 표의 task V 에 있다. PRD REQ 42개는 모두 scope in 이고 각각 어느 구현 task 의 `implements` 에 있다. 화면 명세 UX-epic-20261104-01~09 도 모두 어느 구현 task 의 `implements` 에 있다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 질문(Q-epic-20261104-01~05)은 모두 답이 났다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`CIC-0001 local gates`, `corepack pnpm test --exclude '**/acceptance/**'` 를 포함한 다섯 명령)과 CIC-0002(`CIC-0002 acceptance`, JSON 리포터와 `ultra-acceptance-report` 업로드 포함)가 이미 있다. ADR-0030 7절은 새 job·새 CIC 를 두지 않았고 인수 테스트는 이미 필수 체크에서 빠져 있다(`plan-infra-05` (b) 해당 없음). 그 workflow 의 `on:` 에 `pull_request` 가 남아 있는 것(하네스 ADR-0049 는 `workflow_dispatch` 만 권한다)은 이 에픽 범위 밖이라 고치지 않는다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3). ADR-0030 N절의 대조(「`settings/local-gates.json` 의 `gates` 다섯 명령이 7절 CIC-0001 명령과 순서·글자가 같다」)를 따른다. 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 무인 워커의 V 명령은 `corepack pnpm …`·`rg …`·`gh pr view …`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py …` 꼴이다. 정본 allowlist 가 `Bash(corepack pnpm:*)`·`Bash(rg:*)` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보인다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 스물일곱에 배정했다(`plan-qa-05`). nextjs 라 공유 설정 파일 대신 지원 모듈과 `env:` 테스트로 환경을 세운다.
- 인수 테스트를 셋으로 나눈 까닭: 자동 TC 가 42개라 스물을 넘는다(sdlc-plan 처리 절차 3). 화면·모듈 단위로 갈랐고 세 task 는 같은 선행(TASK-0a·0d)에 기대 나란히 돈다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가 이미 운영에 두었고 이 에픽은 이벤트만 더한다.
- 사람 대기:
  - `@axe-core/playwright` 개발 의존성 추가(TASK-6 3절). 무인 워커는 패키지를 더할 수 없다. `corepack pnpm add -D -w @axe-core/playwright` 를 사람이 돌려 lockfile 과 함께 epic root 에 넣는다. 그 전에는 대비 검사(TC-047, 배포 전 확인 6)를 돌릴 수 없다.
  - S5 서명: device_manual TC-003·034·038·039·047. TC-048 은 배포 뒤.
  - 운영 배포: TASK-6 이 만든 체크리스트로 운영자가 한다(S6 는 열리지 않는다). `HAEYO_EDITION_LIVE_AT` 실제 값은 배포 PR 이 정한다.
- 상류 확인 요청:
  1. (PO) ADR-0029 N절 「TASK-0a 가 이 절에 적는다」 는 Product ADR 에 쓰라는 뜻이지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 대응표는 PR 본문과 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(e2-e3-54-23 과 같다).
  2. (PO, 조건부, ADR-0029 N절 그대로) TASK-0a 가 초대 기록에 만든 결과 아이디가 없다고 확인하면 초대 역할을 가를 수 없다. 선택지 (a) 초대를 만들 때 초대 소유 HMAC 쿠키를 새로 준다 / (b) 늘 받은 사람 배치로 두고 REQ-epic-20261104-021 을 CR 로 고친다. ADR 제안은 (a). 그때 TASK-2 를 blocked 로 두고 답을 기다린다.
  3. (디자이너) 영수증 다른 언어 판 `ui.paywall.withdrawalNote` 의 en 값. ADR-0029 2.6 은 「S4a 가 화면 명세 디자이너 확인을 받아 정한다」 고 적었다. S4a 는 ko 새 판과 같은 뜻의 en 문장을 `context/TASK-1.md` 5절에 제안값으로 두었다. 이 값을 단언하는 TC 는 없어 TASK-1 을 막지 않는다. 다른 문장을 원하면 TASK-1 머지 전에 알린다.
  4. (PO) 운영자 검토 copy.md 의 제안과 승인된 화면 명세가 다른 곳(G5 상품 이름 「인생 흐름 상세 리포트」, G6 결과 버튼 「궁합 보러 가기」, G7 결제 버튼 「결제하기」)은 화면 명세를 따르고, copy-review-83.json 의 G 행 `before` 는 화면 명세가 남기지 않는 변형으로 골랐다(`context/TASK-0a.md` 7절). 법 검토자 몫 행(A3·A19·F1)은 사실을 바꾸지 않고 끝맺음만 고친다(`context/TASK-4.md` 3절 끝). 다르게 하려면 S3 테스트 계획이나 화면 명세를 고쳐야 한다(`[S3]`).
  5. (PO, 테스트 계획 N절 3 그대로) AC-result-expectation-gap-001·003·007, AC-epic-20261102-015 에 CR 이 필요하다. CR 이 승인되기 전에는 TC-034 가 통과할 수 없어 S5 가 막힌다. TASK-0q 는 그 줄을 고치지 않고 표로 남긴다.
  6. (PO, ADR-0030·0029 N절에서 넘어온 것) e2-e3-54-23 판정 기간과 이 에픽 배포가 겹칠 때의 처리, 처리방침 GA4 처리 항목 글에 이 에픽 이벤트를 담을지. 둘 다 배포 전 확인(체크리스트)이 답을 적는다. 구현 task 를 막지 않는다.
- 남은 위험: 결과 화면의 지금 결제 구획(TASK-5 가 걷는다)과 TASK-1 의 결제 화면이 epic root 에 함께 있는 중간 상태가 있다. 운영 배포는 이 에픽 전체 한 번이라 운영에는 서지 않는다(ADR-0030). 앞 에픽 인수 시험 가운데 순서·Key 가 바뀌는 단언은 구현 뒤 CIC-0002 에서 red 로 보이고 하네스 시험 수정 경로가 고친다.
