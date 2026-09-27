<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: todo
epic-key: payment-launch
task-id: TASK-5
deps: [TASK-1]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - apps/web/i18n/legal/KR.ko.json
  - docs/research/legal/kr-and-global.md
supersedes: null
superseded-by: null
---

# TASK-5: 약관·처리방침·환불 정책을 실결제 기준으로 고치고 바뀌기 7일 전부터 첫 화면에 알린다

## 1. 목적

- 연결되는 brief 능력 (Capability): C6
- 끝나면 사용자가 무엇을 할 수 있어야 하는가:
  - 이용자는 약관·처리방침·환불 정책에서 실제 결제대행사, 결제 뒤 계약 내용 교부, 환불 절차를 읽는다.
  - 개정 적용일 7일 전부터 첫 화면에서 개정 공지를 보고 바뀌기 전 판도 볼 수 있다(지금 약관이 이 두 가지를 약속한다).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/legal/KR.ko.json` — 처리 위탁에 포트원과 PG 사를 더한다. "결제 연결 전" 절은 무료 기간에 연 리포트를 계속 청구하지 않는다는 약속만 남기고 과거형으로 바꾼다. 환불 방법에 결제 취소 경로를 적는다. 적용일과 개정일을 바꾼다.
  - `apps/web/lib/legal.ts` — 판 하나에 이전 판을 함께 두고 약관 화면에서 "바뀌기 전 약관 보기"로 여는 구조. `BUSINESS.paymentProvider`.
  - 첫 화면 공지 배너. 적용일 7일 전부터 적용일까지 보이고 개정 약관으로 이어진다. 유출 공지 같은 다른 공지에도 쓸 수 있게 문구와 기간을 값으로 받는다.
  - 공지·이전 판 문구는 약관 판 파일(`KR.ko.json`)에 둔다. `ui.json` 은 TASK-3 이 결제 문구로 고치므로 이 task 에서는 건드리지 않는다(병렬 충돌 방지).
  - `apps/web/lib/__tests__/legal.test.ts`.
- 명시적 제외 (non-goals): 해외 약관 판, 사업자 정보 표시(TASK-1), 결제 구현(TASK-3).
- 건드리면 회귀 나는 것: `{email}`·`{prices}` 자리 표시 채우기, 약관 화면의 사업자 정보 칸, 해외 초안 판이 `draft` 로 숨겨진 상태.

## 3. 의존성

- 선행 task: TASK-1(약관 화면의 사업자 정보 칸과 `legal.ts` 를 함께 고친다)
- 외부 자원·결정: brief Q1(PG 이름), Q6(적용일). 적용일이 정해져야 공지 기간이 정해진다.

## 4. 검증 기준

- [ ] V1: `legal.test.ts` 에서 한국 처리방침의 처리 위탁 절에 포트원과 정해진 PG 사 이름이 들어 있고 이용약관·처리방침·환불 정책의 `updatedAt` 이 새 적용일인 것을 확인한다.
- [ ] V2: 공지 배너 조립 함수에 적용일을 주고 적용일 8일 전, 7일 전, 적용일, 적용일 다음 날을 넣은 단위 테스트로 7일 전부터 적용일까지만 배너가 나오는 것을 확인한다.
- [ ] V3: 연기 테스트에서 개정 공지 기간으로 맞춘 날짜로 첫 화면을 열면 배너가 보이고 배너 링크가 `/legal/terms` 로 간다. 약관 화면의 "바뀌기 전 약관 보기"를 누르면 이전 판 본문(2026-09-25 적용)이 나온다.
- [ ] V4: `legal.test.ts` 에서 한국 판 세 문서에 "지금은 결제 수단이 연결되지 않아"처럼 결제 전 상태를 현재형으로 말하는 문장이 남지 않고 `{email}`·`{prices}` 밖의 자리 표시가 없는 것을 확인한다.

## N. Notes

- 근거: 약관 「약관의 변경」 절(7일·30일 전 공지, 이전 판 보관), 조사 문서 1-2절 11·12번과 2-4절 (바).
- 법률 문장이라 뜻을 바꾸는 개정은 사용자 확인을 받는다.
