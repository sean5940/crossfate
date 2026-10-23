# 공정위 디지털 콘텐츠 청약철회 지침 대조 기록

열어보기 단계(열어보기를 누르는 때 리포트 제공이 시작되고 그 뒤 청약철회를 할 수 없는 구조)가 지침의 요건을 갖췄는지 운영자가 대조해 남기는 기록이다. REQ-open-to-unlock-017·018·019 의 근거가 된다. 판정과 날짜는 운영자가 대조를 마친 뒤에 채운다. 2026-10-22 에 채웠다.

## 1. 쓰는 법

- 판정 칸에는 `충족` 또는 `미충족` 둘 중 하나만 적는다.
- 대조 날짜는 `YYYY-MM-DD`(KST)로 적는다. 열어보기 단계 운영 배포 시각 D 의 KST 날짜보다 이르거나 같아야 한다. D 와 같은 날이면 배포 체크리스트의 지침 대조 완료 확인 시각이 D 보다 앞서야 한다.
- 미충족이 하나라도 있으면 체크리스트의 `대조 미충족 요건의 보강안 준비` 항목이 `확인됨` 이 될 때까지 열어보기 단계를 운영에 배포하지 않는다(REQ-open-to-unlock-019).
- 대조를 마치면 체크리스트 3.1 `지침 대조 완료` 의 근거 칸에 이 파일 경로와 대조 날짜를 옮긴다.

## 2. 대조한 지침

| 칸 | 값 |
|---|---|
| 지침 이름과 판(개정일) | 「전자상거래 등에서의 소비자보호에 관한 법률」(2026-07-21 시행본)과 같은 법 시행령(2026-07-21 시행본). 공정거래위원회 고시 「전자상거래 등에서의 소비자보호 지침」(2025-10-24 시행 개정판)은 본문의 디지털 콘텐츠 항목을 확인하지 못해 법·시행령 조문으로 대조했다 |
| 대조한 조항 | 법 제17조 제2항 제5호(디지털 콘텐츠 제공이 개시된 경우 청약철회 제한)·같은 항 단서(제6항 조치를 하지 않으면 제한되지 않음)·제6항(불가 사실의 명확한 표시와 시험 사용 상품 제공), 시행령 제21조의2(시험 사용 상품 등의 제공 방법 네 가지) |

## 3. 요건별 판정

| 요건 | 판정 (충족 또는 미충족) | 근거 |
|---|---|---|
| 고지 요건 | 충족 | 청약철회를 할 수 없게 되는 때(열어보기를 누른 뒤)를 결제 전·열기 전·약관 세 곳에 적는다. 결제 화면 `ux.open_to_unlock.04.withdrawal_notice`·`anyone_opens_notice`·`consent_label`, 열기 전 리포트 자리 `ux.open_to_unlock.01.anyone_opens_notice`·`ux.open_to_unlock.02.anyone_opens_notice`(열어보기 버튼 바로 앞), 약관 새 절 `ux.open_to_unlock.03.open_terms` 와 고친 조항 `ux.open_to_unlock.03.refund_clause_withdrawal_limit`·`terms_clause_withdrawal_limit`(문장 값은 UXDR-0004 2절 표). 자동 TC 가 epic root `e123954` 에서 모두 통과했다(S5 시험 보고 r1) |
| 시험 사용 요건 | 충족 | 열기 전 결과·궁합 페이지가 리포트 목차(섹션 제목)를 본문과 같은 순서·문자열로 보인다(`ux.open_to_unlock.01.toc`·`ux.open_to_unlock.02.toc`, TC-open-to-unlock-004·005 통과). 시행령 제21조의2 제1호 "일부 이용의 허용(미리보기)" 으로 읽고, 목차만으로 미리보기가 약하다고 보더라도 제4호 "디지털콘텐츠에 관한 정보 제공" 에 든다. 약관 새 절이 목차 공개를 적는다(`clause_toc_preview`). 다툼 여지: 목차는 본문 일부가 아니라서 제1호로 인정받지 못하고 제4호(앞 세 방법이 곤란한 경우)의 "곤란" 을 다툴 수 있다. 그 경우에도 열기 전에는 7일 안 전액 환불이 열려 있다 |

- 고지 요건의 근거에는 열기 전 안내 문구와 약관 문장의 위치를 적는다.
- 시험 사용 요건의 근거에는 열기 전 목차 공개를 확인한 위치를 적는다.
- 근거 칸에 적을 위치의 예시다. 이번 판 보강의 화면 요소를 UX Key(`data-ux-key`)와 문구 출처로 가리킨다. 어느 요건의 근거로 쓸지는 대조하는 사람이 정한다. Key 는 ADR-0001·0003·0004 6절이 정한 이름이고 구현이 서면 코드의 값과 맞는지 대조할 때 함께 본다.
  - 누구나 열기 고지(리포트 자리): `ux.open_to_unlock.01.anyone_opens_notice`(luck-deep), `ux.open_to_unlock.02.anyone_opens_notice`(match-deep). 표시 컴포넌트는 `apps/web/components/open-step/` 의 `OpenStepReport.tsx` 다.
  - 결제 화면 문구(`CheckoutOpenStepBlock`): `ux.open_to_unlock.04.delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_label`·`pay_button`. 문구 출처는 `checkout-messages.ts` 다.
  - 계약 내용 화면 문구(`ContractDeliveryMethod`): `ux.open_to_unlock.05.delivery_method_label`·`delivery_method`.
  - 약관 새 절(`OpenStepTermsSection`): `ux.open_to_unlock.03.open_terms` 와 문장 `clause_open_start`·`clause_refund_window`·`clause_toc_preview`.
  - 약관 기존 조항(`OpenStepClauseSentence`): 환불 정책 「리포트가 열리는 때」 `ux.open_to_unlock.03.refund_clause_open_timing`, 「청약철회가 제한되는 경우」 `ux.open_to_unlock.03.refund_clause_withdrawal_limit`, 이용약관 「유료 콘텐츠」 `ux.open_to_unlock.03.terms_clause_content_kind`·`ux.open_to_unlock.03.terms_clause_withdrawal_limit`. 문장 값은 UXDR-0004 2절 표다.
  - 열기 전 목차 공개(시험 사용 요건): `ux.open_to_unlock.01.toc`·`ux.open_to_unlock.02.toc`.

## 4. 대조 날짜와 대조한 사람

| 칸 | 값 |
|---|---|
| 대조 날짜 | 2026-10-22 |
| 대조한 사람 | Sean Jung(운영자). 조문 확인과 초안은 Claude 가 했고 판정은 운영자가 채팅으로 확정했다. 법률 자문을 받은 판정은 아니다 |

## 5. 체크리스트 연결

- 배포 체크리스트: `.planning/epics/open-to-unlock/deploy-checklist.md` 의 3.1 `지침 대조 완료`
