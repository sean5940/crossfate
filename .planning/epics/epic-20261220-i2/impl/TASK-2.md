<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: epic-20261220-i2
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/tasks/TASK-2.md
  - .planning/epics/epic-20261220-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 이용 약관·환불 정책 무료 전환 개정 초안

## 판정 요약

- 만드는 것: `docs/legal-drafts/terms-refund-free-open-draft.md` 한 장. 운영 약관 본문과 시행일은 고치지 않는다.
- 조항 번호: 화면이 절 차례로 번호를 그린다. 유료 콘텐츠·보관과 삭제·변경과 중단이 제4·8·9조라 task 의 번호를 그대로 쓴다.
- 제12조 개정안도 넣었다. 새 시행일과 바뀐 내용을 적을 자리가 그 조항이다.
- 현행 문장은 화면 기준으로 잡았다. 화면은 `KR.ko.json` 의 결제 즉시 열림 문장을 `open-step-legal.json` 의 열어보기 문장으로 갈아 끼운다.
- ADR-0002 의 「문의 시점 기준·열람 우선」은 현행 환불 화면의 열어보기 절 문장을 그대로 옮겨 지켰다. ADR 원문은 Product 저장소에 있어 읽지 못했다.
- 새 기준 하나를 가정으로 썼다. 무료로 본 것은 열어보기로 보지 않는다. 운영자가 게시 전에 정한다.
- 무료 전환만으로는 환불하지 않는다는 문장은 리뷰에서 뺐다. 열어보기 전 7일 환불은 이유를 묻지 않아 서로 어긋났다.
- 남은 위험: 법 문구의 뜻은 운영자가 게시 전에 본다.

## 6. 자가검증 기록

base sha 는 `46e5972a` 다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `aic-tc-preview` 에서 020·021 이 `TC_PREVIEW=green`. 명세의 전체 인수 명령은 무인 권한 밖이라 돌리지 않았다<br>V2 충족 · 초안 밖에는 이 기록 문서뿐이다<br>V3 충족 · `GATE_VERIFY_RESULT=green`<br>V4 충족 · `cf:build` 뒤 `.open-next` 에서 초안 이름이 내용과 파일 이름 모두 0건 | 미사용. 문서만 더해 호출자가 없다 | 따로 돌리지 않았다. 기준 커밋에는 초안 파일이 없어 020 의 파일 존재 단언이 성립하지 않는다. 021 은 보존 시험이라 원래 green 이다 | 테스트: `test/acceptance/epic-20261220-i2/legal.test.ts`<br>테스트 이름: 바꾸지 않았다<br>케이스 판단: 더할 단위 시험이 없다. 코드 변경이 없다<br>주석 문체: 해당 없음 |

## N. Notes

- 무료 열기 중에는 결과 화면이 이미 결제한 사람에게도 계약 내용을 그리지 않는다(`apps/web/app/[locale]/result/[id]/page.tsx` 437줄 주석). 현행 약관 제4조와 어긋나 초안 5절에 적었다.
