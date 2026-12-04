<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-12
last-reviewed: 2026-11-15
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
  - .planning/epics/epic-20261104/context/TASK-21.md
  - .planning/epics/epic-20261104/context/TASK-22.md
  - .planning/epics/epic-20261104/context/TASK-23.md
  - .planning/epics/epic-20261104/context/TASK-24.md
  - .planning/epics/epic-20261104/context/TASK-26.md
  - .planning/epics/epic-20261104/context/TASK-27.md
  - .planning/epics/epic-20261104/context/TASK-28.md
supersedes: null
superseded-by: null
---

# epic-20261104 — Task Index

## 1. 개요

교차운세 화면 다듬기다. 결과 화면을 유형 → 운세 요약 → 유료 안내 자리 → 세 묶음 접힘 목록 → 반응·시기 특징 순서로 다시 놓고, 결과·잠긴 궁합 화면의 결제 칸을 결제 칸 없는 안내 카드와 고정 구매 막대로 줄여 상품별 결제 화면 한 덩어리로 옮긴다. 결제 화면·영수증 법 고지는 뜻을 그대로 두고 해요체 새 판으로 바꾸되 `liveAt` 시각에 판이 넘어가고 동의 기록은 칸을 더하지 않고 체크 시각으로 판을 가른다. 생년월일·초대 폼은 입력 칸을 먼저 보이고 초대 화면은 소유 쿠키로 받은 사람·만든 사람 배치를 가른다. 잠긴 궁합 화면에 보내기 상자를 둔다. 한국어 화면 문장을 해요체·운영자 검토 83건 판으로 고치고 재물 문장의 매매 권유를 걷으며 결과 계산은 그대로 둔다. 유형 그림 32장·공유 이미지·홈 카드를 파스텔 토큰으로 바꾼다. GA4 이벤트 다섯을 ADR-0024 `trackEvent` 한 길에 더한다(ADR-0029). 배포는 11/10 결제 판정 뒤 운영자가 배포 체크리스트로 한 번 한다(ADR-0030, release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0029 6절 원문, N절 TASK-0a 확인 목록, copy-review-83 규칙, S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4절 원문, 화면 명세 3절 문구), [context/TASK-0b.md](../context/TASK-0b.md)·[TASK-0p](../context/TASK-0p.md)·[TASK-0q](../context/TASK-0q.md)(TC 파일 배치·골든·앞 에픽 시험 맞춤), task 별 context(ADR 해당 절과 그 task 의 TC 원문)
- 2026-11-14 재계획: S5 서명(SGN-epic-20261104-08, TC-047 fail)에 따라 S3 가 다시 돌아 ADR-0029 2.1·2.4·2.10 과 테스트 계획(새 TC-049, TC-034·039 의 oracle 을 integration 으로)이 바뀌었다. 그 차이만 새 task 넷(TASK-21~24)으로 더했다. 이미 쓴 task 본문은 고치지 않았다(N절 「2026-11-14 재계획」).
- 2026-11-15 재계획: S3 가 다시 돌아 「이 결과 지우기」 Key `03.delete_result` 가 레지스트리·ADR-0029 2.1·TC-001 에 들고 TC-039 에 `baseline: green` 이 붙었다. 새 task 셋(TASK-26~28)을 더하고 옛 판 V 를 가진 TASK-24 를 dropped 로 두었다(N절 「2026-11-15 재계획」).
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261104     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261104   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0029 6절의 새 심볼을 타입 기본값 스텁으로 두고 공용 판정·분석 상수·지금 경로 픽스처는 실제로 채우며 copy-review-83.json 과 Source 대응표를 만든다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | epic-20261104 TC 가 함께 쓸 픽스처·Key·문구 상수와 GA4·관찰자·공유·네트워크 대역을 QA 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | done | TASK-0a | 5 |
| [TASK-0b](./TASK-0b.md) | 결제 화면·법 고지·영수증과 생년월일·초대 폼의 자동 TC 열다섯과 골든 넷을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0p](./TASK-0p.md) | 결과 화면 새 순서·묶음·진입과 잠긴 궁합 화면·보내기 상자의 자동 TC 열여섯을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 모두 assertion 으로 실패하는지 확인한다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0q](./TASK-0q.md) | 파스텔·화면 문장·통합 흐름의 자동 TC 열하나와 골든 둘을 인수 테스트로 쓰고, 앞 에픽 인수 시험의 문장 단언을 지금 판과 새 판 모두에서 서는 꼴로 먼저 고친다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·지원 모듈·인수 테스트 셋)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0d, TASK-0p, TASK-0q | 2 |
| [TASK-1](./TASK-1.md) | 결제 진입 부품(주소·안내 카드·고정 구매 막대)과 상품별 결제 화면 한 덩어리, 법 고지 해요체 문구 판 표와 동의 판 읽기, 영수증 청약철회 칸을 만든다 | in_progress | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 생년월일·초대 폼을 개인정보 요약 → 생년월일 칸 → 나머지 칸 → 안내 전문 → 제출 순서로 옮기고 초대 화면을 소유 쿠키로 가른 역할별 배치와 invite_view·invite_submit 이벤트로 그린다 | done | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 유형 그림 32장을 파스텔 토큰 색만 쓰는 SVG 로 바꿔 해시 표와 반입 스크립트를 맞추고 결과·궁합 공유 이미지와 홈 카드가 파스텔 토큰에서만 색을 가져오게 한다 | done | TASK-0m | 4 |
| [TASK-4](./TASK-4.md) | 기존 문구 사전·결과 문장 사전의 한국어 화면 문장을 해요체·83건 판으로 고치고 재물 문장의 매매 권유를 걷으며 결과 골든을 다시 뽑고 문체 기준 문서와 해요체·재물 검사 도구를 둔다 | done | TASK-0m | 5 |
| [TASK-5](./TASK-5.md) | 결과 화면을 유형 → 운세 요약 → 유료 안내 자리 → 세 묶음 접힘 목록 → 반응·시기 특징 순서로 조립해 result_section_open 을 보내고, 잠긴 궁합 화면을 유형 카드 → 잠긴 점수 → 안내 카드 → 보내기 상자로 그려 보내기 이벤트를 단다 | done | TASK-0m, TASK-1 | 5 |
| [TASK-6](./TASK-6.md) | 모든 화면을 잇는 통합 흐름으로 남은 합니다체·83건 문장을 닫고 이벤트 묶음·GA4 차단 동작을 확인하며 불러오는 중 표시, 대비·첫 화면 검사 스크립트, 배포 체크리스트를 둔다 | todo | TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-5 | 5 |
| [TASK-7](./TASK-7.md) | TASK-2 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-8](./TASK-8.md) | TASK-1 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-9](./TASK-9.md) | TASK-3 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-10](./TASK-10.md) | TASK-1 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-11](./TASK-11.md) | TASK-2 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-12](./TASK-12.md) | TASK-4 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-13](./TASK-13.md) | TASK-4 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-14](./TASK-14.md) | TASK-1 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-15](./TASK-15.md) | TASK-4 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-16](./TASK-16.md) | TASK-4 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-17](./TASK-17.md) | TASK-5 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-18](./TASK-18.md) | TASK-6 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-19](./TASK-19.md) | TASK-1 을 막은 시험 고치기(시험 수정) | dropped | _N/A_ | 3 |
| [TASK-20](./TASK-20.md) | TASK-1 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-21](./TASK-21.md) | 결제 미리보기 카드 투명도 가드 TC-049 와 앞 에픽 시험 묶음 자식 실행 TC-034 를 인수 테스트로 쓰고 골든 prior-acceptance-inventory.json 을 뽑는다 | blocked | TASK-0m | 4 |
| [TASK-22](./TASK-22.md) | 결제 미리보기 카드 안 글을 card 위 불투명 text·muted 로 그리고 색 투명도 클래스를 걷는다 | todo | TASK-0m, TASK-1, TASK-21 | 5 |
| [TASK-23](./TASK-23.md) | 결과 공유 상자의 보조 버튼 「공유」 글자를 gold 에서 gold-soft 로 바꾼다 | todo | TASK-0m, TASK-21 | 4 |
| [TASK-24](./TASK-24.md) | 홈 카드 파일의 raw_color·ai_tell_hex 판정 TC-039 를 인수 테스트로 쓴다 | dropped | TASK-0m | 3 |
| [TASK-25](./TASK-25.md) | TASK-1 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-26](./TASK-26.md) | TC-001 이 「이 결과 지우기」 를 새 Key 03.delete_result 로 찾고 거짓 통과 방지 단언을 더하게 인수 시험을 고친다 | todo | TASK-0m | 4 |
| [TASK-27](./TASK-27.md) | 결과 화면의 「이 결과 지우기」 조작에 Key ux.epic_20261104.03.delete_result 를 단다 | todo | TASK-0m, TASK-26 | 4 |
| [TASK-28](./TASK-28.md) | 홈 카드 파일의 raw_color·ai_tell_hex 판정 TC-039 를 baseline green 인수 테스트로 쓴다 | todo | TASK-0m | 3 |
| [TASK-29](./TASK-29.md) | TASK-6 을 막은 시험 고치기(시험 수정) | todo | _N/A_ | 3 |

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

2026-11-14 재계획으로 더한 task (TASK-0m 뒤, 위 사슬과 나란히)
TASK-21 (TC-049·034 작성, QA)  ‖  TASK-24 (TC-039 작성, QA)
  ↓
TASK-22 (미리보기 카드 글, TASK-1 뒤)  ‖  TASK-23 (결과 공유 보조 버튼 글자)

2026-11-15 재계획으로 더한 task (TASK-0m 뒤, 위 사슬과 나란히. TASK-24 는 dropped)
TASK-26 (TC-001 지우기 Key 로 고침, QA)  ‖  TASK-28 (TC-039 baseline green 작성, QA)
  ↓
TASK-27 (결과 화면 지우기 조작에 Key)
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
| TASK-22 | 049 | integration | `integration_test/…/task22-preview-opacity.test.ts`(21) | 없음 |
| TASK-22·23 | 034(baseline green) | integration | `integration_test/…/prior-acceptance.test.ts`(21), 골든 `prior-acceptance-inventory.json`(21) | 골든 머리 칸 |
| TASK-22 | 015·016 | integration | 위 TASK-1 줄의 파일(0b) | `assertLegalCopy` |
| TASK-23 | 008 | integration | 위 TASK-5 줄의 파일(0p) | `assertResultCopy` |
| (tested-by 없음) | 039(baseline green) | integration | `integration_test/…/home-card-lint.test.ts`(28, TASK-24 를 대신한다) | 없음 |
| TASK-27 | 001 | integration | 위 TASK-5 줄의 `task5-result.test.ts`(0p 가 쓰고 26 이 `DELETE_KEY` 로 고친다) | `assertResultCopy` |

경로의 `…` 는 `acceptance/epic-20261104` 다. device_manual TC 넷(003·038·047)과 `phase: post_deploy` TC-048 은 시험 파일이 없고 S5(048 은 배포 뒤) 사람 서명이다. 그 준비는 TASK-3(038)·TASK-6(003·047 의 스크립트와 체크리스트, 048 의 체크리스트 칸)의 V 가 맡는다. TC-034·039 는 2026-11-14 테스트 계획에서 integration 으로 바뀌어 TASK-21·24 가 시험 파일을 쓴다(그 전 판에서 그 둘의 준비를 맡던 TASK-0q·3·6 의 V 는 고치지 않았다). TC-047 의 「측정 범위 확인」 두 자리(결과 공유 보조 버튼, 결제 미리보기 카드 글)는 TASK-23·22 가 고친 화면을 S5 에서 잰다.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261104-001·002·004~008, UX-epic-20261104-03 | TASK-5(TC-001·002·004~008), TASK-27(TC-001 의 지우기 Key `03.delete_result`) |
| REQ-epic-20261104-003 | TASK-5(배치), TASK-6(TC-003 검사 도구, S5 서명) |
| REQ-epic-20261104-009 | TASK-5(TC-009) |
| REQ-epic-20261104-010·011 | TASK-1(TC-012), TASK-5(TC-010·011) |
| REQ-epic-20261104-012·013 | TASK-5(TC-013·014) |
| REQ-epic-20261104-014·015·019, UX-epic-20261104-04 | TASK-1(TC-015·016·020·021) |
| REQ-epic-20261104-016 | TASK-1(TC-017) |
| REQ-epic-20261104-017, UX-epic-20261104-05 | TASK-1(TC-018) |
| REQ-epic-20261104-018 | TASK-1(TC-019) |
| REQ-epic-20261104-020~024, UX-epic-20261104-02·06 | TASK-2(TC-022~027), TASK-6(TC-003 초대 측정, S5 서명) |
| REQ-epic-20261104-025·026, UX-epic-20261104-07 | TASK-5(TC-028·029) |
| REQ-epic-20261104-027·028, UX-epic-20261104-09 | TASK-4(문구 값), TASK-6(TC-030·031) |
| REQ-epic-20261104-029·030·032 | TASK-4(TC-032·033·035) |
| REQ-epic-20261104-031 | TASK-4(비인수 시험·smoke·골든), TASK-0q(앞 에픽 인수 시험), TASK-21(TC-034 작성), TASK-22·23(TC-034 지킴) |
| REQ-epic-20261104-033~035, UX-epic-20261104-01·08 | TASK-3(TC-036·037, TC-038 S5 서명), TASK-28(TC-039 작성, TASK-24 를 대신한다) |
| REQ-epic-20261104-036 | TASK-5(TC-040) |
| REQ-epic-20261104-037 | TASK-2(TC-041) |
| REQ-epic-20261104-038 | TASK-5(TC-042) |
| REQ-epic-20261104-039 | TASK-1(`checkout_view` 자리), TASK-6(TC-043) |
| REQ-epic-20261104-040·041 | TASK-6(TC-044·045) |
| REQ-epic-20261104-042 | TASK-6(TC-046) |
| NFR-epic-20261104-01 | TASK-6(TC-047 검사 도구, S5 서명), TASK-21(TC-049 작성), TASK-22(TC-049, 미리보기 카드 글), TASK-23(결과 공유 보조 버튼 글자, TC-047 측정 범위 ①) |
| UX-epic-20261104-03·04(2026-11-14 판의 대비 줄) | TASK-23(03), TASK-22(04) |
| NFR-epic-20261104-02 | TASK-6(배포 체크리스트 「판정 기간 감시(H)」, TC-048 배포 뒤 서명) |
| AC-epic-20261104-001~045 | 위 표의 TC 가 `verifies` 로 잇는 task V(AC-003·021 은 TC-003, AC-032 는 TC-034(TASK-21·22·23), AC-035 는 TC-037·038, AC-036 은 TC-039(TASK-28), AC-044 는 TC-047, AC-045 는 TC-048) |
| EVT-epic-20261104-01~08(`observes`) | TC-040(01, TASK-5), TC-043(02·03·04, TASK-6), TC-041(05·06, TASK-2), TC-042(07·08, TASK-5), TC-044(01·05~08, TASK-6). 작성은 진입 웨이브 TASK-0b·0p·0q |

테스트 계획의 TC 49개(001~049)가 모두 어느 task 의 V 에 있다. 자동 TC 45개는 TASK-0b(15)·0p(16)·0q(11)·21(2: 034·049)·28(1: 039)가 처음 쓰는 task 로 `authors` 에 가진다. TC-001 만 시험을 고치는 TASK-26 의 `authors` 에도 든다(sdlc-plan 처리 절차 4 의 시험 고침 QA task 규칙. TASK-0p 는 done). dropped 인 TASK-24 의 `authors`(039)는 세지 않는다. `baseline: green` 은 TC-020·021·026·027·033·034·039 일곱이다(2026-11-14 S3 재실행 판). PRD 의 must AC 는 모두 위 표의 task V 에 있다. PRD REQ 42개는 모두 scope in 이고 각각 어느 구현 task 의 `implements` 에 있다. 화면 명세 UX-epic-20261104-01~09 도 모두 어느 구현 task 의 `implements` 에 있다.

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
- 2026-11-14 재계획(S4a 반복 1, 입력 사본에 `findings/` 없음):
  - 까닭: S5 서명 SGN-epic-20261104-08(TC-047 fail)이 결과 공유 단추와 결제 미리보기 글자색의 대비 미달을 짚어 S3 가 다시 돌았다. 바뀐 상류는 ADR-0029 2.1(결과 공유 보조 버튼 글자 gold-soft)·2.3(성별 없이 만든 결과는 안내 카드 조건 밖)·2.4(미리보기 카드 글은 불투명 text·muted)·2.10, UX-epic-20261104-03·04·08, UXDR-0022·0023 N절, 테스트 계획(새 TC-049, TC-034·039 oracle 을 integration 으로, TC-034 `baseline: green`, TC-047 측정 범위 확인, TC-001 P3 줄)이다. ADR-0030 은 N절만 바뀌어 task 에 닿는 것이 없다.
  - 고친 것: 바뀐 상류의 차이만 새 task 넷으로 더했다. TASK-21(QA, TC-034·049 작성과 골든), TASK-24(QA, TC-039 작성), TASK-22(엔지니어, 미리보기 카드 글), TASK-23(엔지니어, 결과 공유 보조 버튼 글자). context 는 `context/TASK-21~24.md` 에 새 판 원문과 git_blob 을 실었다. 이미 쓴 task·context 의 본문은 시점 박제라 고치지 않았다. 그래서 TASK-0q N절의 「TC-034 device_manual」, TASK-3 N절의 「TC-039 S5 서명」 과 옛 context 의 TC 원문은 옛 판으로 남는다. 새 판은 위 넷의 context 가 정본이다. 2절 표의 상태 칸은 task 파일에 맞췄다(TASK-2·3·5 done, TASK-6 todo, TASK-20 done).
  - TASK-0m 을 되돌리지 않은 까닭: 새 QA task 둘은 진입 웨이브가 아니다. 진입 웨이브 번호(0a·0b·0d·0p·0q)는 모두 끝났고 0c 는 CI 골격 몫이라 쓸 수 없다. 하네스 시험 수정 task(TASK-7~20)와 같은 꼴로 두고, 그 TC 를 `tested-by` 로 가진 엔지니어 task 가 deps 로 기다린다(sdlc-plan 처리 절차 4 의 QA task 를 앞에 두는 규칙).
  - TASK-22 가 TASK-1 에 기대는 까닭: 같은 두 카드(`LuckChapterCard`·`MatchAxisCard`)의 `plain` 갈래와 결제 화면을 TASK-1 이 만들었고 PR #520 이 아직 열려 있다. TASK-1 이 이 색을 먼저 고쳐 머지하면 TASK-21 의 TC-049 가 작성 직후 green 이 되어 red-first 에서 멈출 수 있다. 그때 TASK-21 은 V1 대로 사람에게 올린다.
  - TASK-6(통합 흐름, todo)은 새 task 에 기대지 않는다. 본문을 고칠 수 없고, 새 task 는 색 클래스 두 자리라 TASK-6 의 TC(030·031·043~046)에 닿지 않는다.
  - 열린 점:
    - 렌더 스냅숏: TASK-22·23 은 글자색 클래스를 바꿔 앞 에픽 렌더 골든(`test/acceptance/seo-geo-aeo/__golden__/private-*.ko.html`, `test/acceptance/result-expectation-gap/__golden__/paid-slot.*.ko.html` 등)을 깰 수 있다. 두 task 는 그 파일이 Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 들면 자기 PR 에서 다시 뽑는다(ADR-0054). 이 세션은 Product `pipeline.yaml` 을 입력으로 받지 못해 그 키가 있는지 확인하지 못했다. 없으면 `owns.qa.snapshots` 에 스냅숏 glob 을 더한다. 더하지 않으면 두 task 가 `needs_test_fix` 로 멈추고 하네스 시험 수정 task 가 붙는다.
    - 시험 잠금: S4b 잠금 기록의 `tc_counts` 는 진입 웨이브 머지 때 얼린 값이라 TC-034·039·049 가 없다. TASK-21·24 가 머지된 뒤 S5 가 새 TC 수를 읽지 못하면 `sdlc relock-test-env epic-20261104 --reason "2026-11-14 재계획 TC-034·039·049"` 로 다시 만든다(사람 몫).
- 상류 확인 요청(2026-11-14 재계획에서 더함):
  7. (닫힘 2026-11-15: 테스트 계획이 TC-039 에 `baseline: green` 을 달았다. TASK-28 이 대신한다) (QA, `[S3]`) TC-039 에 `baseline: green` 이 없는데 홈 카드는 이미 위반 0 이다(`impl/TASK-3.md`). 테스트 계획 N절 15 가 이 경우를 미리 적었다. TASK-24 는 red-first 에서 멈출 것이 거의 확실하다. 이 계획은 task 글로 예외를 풀지 않았다. S3 가 TC-039 에 `baseline: green` 을 달거나 PO 가 REQ-epic-20261104-035 에 바꿀 것이 없음을 확인해 계획을 고친다.
  8. (닫힘 2026-11-15: ADR-0030 7절이 고쳐졌다, 테스트 계획 N절 16) (인프라, `[S3]`, 테스트 계획 N절 15 의 요청) ADR-0030 7절 CIC-0002 「이 job 이 돌리지 않는 것」 이 아직 AC-epic-20261104-036·032 를 device_manual 로 적는다. 그 절을 「두 TC 는 이 job 에서 도는 integration 이고 034 는 앞 에픽 인수 시험을 자식 실행으로 한 번 더 돌린다」 로 고친다. S4a 엔지니어는 Product 를 쓰지 못해 여기 남긴다. job 명령·필수 여부는 바뀌지 않아 task 를 막지 않는다.
  9. (PO, `[S2]`, UXDR-0022·ADR-0029 N절) 성별 없이 만든 결과의 유료 안내 자리. 답이 나기 전에는 어느 task 도 그 갈래를 바꾸지 않는다. 테스트 계획도 TC-001 P3 줄에서 그 자리를 단언하지 않는다. 답이 나면 S2·S3 를 거쳐 다시 계획한다.
- 2026-11-15 재계획(S4a 반복 1, 입력 사본에 `findings/` 없음):
  - 까닭: 2026-11-14 S3 재실행(그 실행의 마지막 판)이 테스트 계획 N절 2·16 의 요청대로 레지스트리에 `ux.epic_20261104.03.delete_result` 를 더했다(UX-epic-20261104-03 3·4절·creator-end, ADR-0029 2.1·6절 주석, keys.md 53행). 테스트 계획은 TC-001 이 그 Key(`DELETE_KEY`)로 지우기 요소를 찾고 `result_body` 밖·`next_actions` 뒤·글 「이 결과 지우기」 를 단언하게 바꿨다. TC-039 에 `baseline: green` 이 붙었고(N절 9) ADR-0030 7절 CIC-0002 가 TC-034·039 를 integration 으로 고쳤다(N절 16). 테스트 계획 git_blob 은 8678c26f…, ADR-0029 는 ffd3357d… 다.
  - 고친 것:
    - TASK-26(QA): TC-001 시험을 `DELETE_KEY` 로 찾고 새 거짓 통과 방지 단언을 더하게 고친다. 지금 파일의 P3 `guide_card`·`sticky_buy_bar` 0개 단언(TASK-5 수리 결정)도 테스트 계획 P3 줄(P3 `paid_slot` 안을 단언하지 않는다)에 맞게 걷는다. Key 상수·env 시험의 Key 수(53·78)를 맞춘다. 작성 뒤 TC-001 은 assertion 으로 red 다.
    - TASK-27(엔지니어): 결과 화면 `DeleteReading` 의 `summary` 에 Key 를 단다. 같은 컴포넌트를 궁합 화면이 써서 화면 03 Key 가 궁합 화면에 새지 않게 결과 화면에만 단다(선택 prop 하나까지 허용, `context/TASK-27.md` 2절 S4a 주). 자리는 이미 맞다(`page.tsx` 449줄). TASK-26 에 기댄다(시험을 고치는 QA task 를 앞에 두는 규칙).
    - TASK-28(QA): TC-039 를 `baseline: green` 판으로 쓴다. TASK-24 는 V2 가 「green 이면 needs_human 으로 멈춘다」 는 옛 판이라 본문을 고칠 수 없어 dropped 로 두고 이 task 가 대신한다(`supersedes`). 상류 확인 요청 7 은 닫혔다.
    - 2절 표 상태 칸을 task 파일에 맞췄다(TASK-21 blocked, TASK-24 dropped, TASK-25 done).
  - 고치지 않은 것:
    - TASK-21(blocked, `red_first_missing`: TC-049 가 assertion 이 아니라 예외로 red, PR #528): 시험 작성 결함이라 계획 변경으로 풀 일이 아니다. 그 task 의 재개 조건대로 사람이나 하네스가 todo 로 되돌린다. TASK-22·23 은 그때까지 기다린다. 예외의 원인이 TASK-1(PR #520) 머지 전 결제 화면 상태에 있다면 TASK-21 을 TASK-1 뒤로 미루는 재계획이 필요하다. 이 세션은 PR 을 읽지 못해 원인을 확인하지 못했다.
    - TASK-6(통합 흐름, todo)은 새 task 에 기대지 않는다. 본문을 고칠 수 없고 6 의 TC(030·031·043~046)는 지우기 Key·홈 카드 판정을 보지 않는다.
    - ADR-0029 N절 「상류 확인 요청」 의 성별 없이 만든 결과 줄(요청 9)은 아직 답이 없다. TASK-26 은 P3 의 유료 안내 자리를 어느 쪽으로도 단언하지 않는다.
  - 사람 대기(더함): TASK-24 의 draft PR #529 를 닫는다(TASK-28 이 새 가지로 같은 시험을 쓴다). 상류 확인 요청 8(ADR-0030 7절)은 S3 가 고쳐 닫혔다.
- 남은 위험: 결과 화면의 지금 결제 구획(TASK-5 가 걷는다)과 TASK-1 의 결제 화면이 epic root 에 함께 있는 중간 상태가 있다. 운영 배포는 이 에픽 전체 한 번이라 운영에는 서지 않는다(ADR-0030). 앞 에픽 인수 시험 가운데 순서·Key 가 바뀌는 단언은 구현 뒤 CIC-0002 에서 red 로 보이고 하네스 시험 수정 경로가 고친다.
