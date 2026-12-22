<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: epic-20261220-i2
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-epic-20261220-i2-005]
tested-by: [TC-epic-20261220-i2-020, TC-epic-20261220-i2-021]
authors: []
decided-by: [ADR-0075]
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 이용 약관·환불 정책 무료 전환 개정 초안(게시 전 문서)

## 1. 목적

이용 약관과 환불 정책의 유료 상품 조항을 무료 전환에 맞춘 개정 초안을 운영 배포 경로 밖 문서로 쓴다. 운영 약관·환불 화면의 본문과 시행일은 바꾸지 않는다.

- 연결되는 brief 능력: REQ-epic-20261220-i2-005.
- 끝나면: 운영자가 게시 여부와 시점을 정할 초안 한 파일이 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `docs/legal-drafts/terms-refund-free-open-draft.md`(새 파일, 한 파일에 약관과 환불 정책을 함께 다룬다). 현행 조항은 `/legal/terms`·`/legal/refund` 의 본문 파일을 읽어 옮긴다.
- 담을 것(ADR-0075 2.6):
  1. 머리 열 줄 안에 「게시 전 초안. 운영 약관이 아니다. 게시 여부와 시점은 운영자가 정한다」.
  2. 유료 상품 조항(제4조) 개정안. 「지금은 모든 리포트를 무료로 연다」 는 뜻이고 「무료」·「모든 리포트」 를 담고 가격 표시가 없다.
  3. 이미 결제한 사람의 계속 열람·환불 조항(제8조·제9조, 환불 정책)을 남긴 개정안. 「환불」·「열람」 이 개정안 쪽에 있다. ADR-0002(문의 시점 기준·열람 우선)와 어긋나지 않는다.
  4. 적용일 7일 전 공지 문안 절(「7일」 을 담는다)과 머리 행 「개정 전」·「개정 후」 인 비교 표.
- 명시적 제외: 운영 약관·환불 화면의 본문 파일과 시행일(2026-10-23), 첫 화면 1,000원 안내(PRD 6절), 앱 코드, 시험 파일.
- 건드리면 회귀 나는 것: `/legal/terms`·`/legal/refund` 렌더 결과(TC-021 보존).

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: `impl/TASK-0a.md` 확인 8(저장소 루트 `docs/` 가 배포 빌드 밖인지)의 기록.

## 4. 검증 기준

- [ ] V1: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 에서 TC-epic-20261220-i2-020 과 TC-epic-20261220-i2-021 이 green 이다.
- [ ] V2: `git diff --stat epic/epic-20261220-i2...HEAD` 의 경로가 `docs/legal-drafts/terms-refund-free-open-draft.md` 하나다.
- [ ] V3: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다.
- [ ] V4: 초안이 배포 산출물에 들지 않는다. `corepack pnpm --filter @crossfate/web cf:build` 뒤 `grep -rl "terms-refund-free-open-draft" apps/web/.open-next` 가 빈 출력이다(ADR-0075 2.6, N절 확인 8).

## N. Notes

stack_references: ~/.ai-config/references/domains/commerce-kr-legal.md, ~/.ai-config/references/domains/payments-kr.md

- ADR-0075 2.6 과 TC-020·021 원문은 `context/TASK-2.md` 다.
- 경로: 초안 자리는 ADR-0075 2.6·N절 판단 6 이 정한 Source `docs/legal-drafts/terms-refund-free-open-draft.md` 다. 운영 배포 경로(`apps/web`) 밖이라 PRD REQ-005 를 지킨다.
- 기본 갈래(경로 옮기기): `impl/TASK-0a.md` 확인 8 이 `docs/` 가 배포 빌드에 든다고 적었으면 빌드에 들지 않는 다른 Source 경로에 쓰고 판정 요약에 적는다. 그때 `LEGAL_DRAFT_PATH`(QA 소유)는 이 task 가 고치지 않으므로 PR 본문에 새 경로를 적는다(ADR-0075 N절 확인 8). S4a 가 본 값으로는 `docs/` 가 빌드 밖이다.
- 기본 갈래(조항 번호): 현행 약관 본문의 조항 번호가 제4·8·9조와 다르면 실제 번호를 따르고 판정 요약에 적는다(ADR-0075 2.6).
- 남은 위험: 법 문구의 뜻이 맞는지는 운영자가 게시 전에 본다(PRD N절). 낱말 검사는 세 조건이 빠지지 않았는지만 본다.
