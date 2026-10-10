<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: payment-launch
task-id: TASK-1
deps: []
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - docs/research/legal/kr-and-global.md
supersedes: null
superseded-by: null
issue: 23
---

# TASK-1: 사업자 정보를 넣으면 모든 화면 아래에 사업자 정보와 공정위 조회 링크가 나온다

## 1. 목적

- 연결되는 brief 능력 (Capability): C1
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이용자는 첫 화면을 포함한 모든 화면 아래쪽에서 상호·대표자·영업소 주소·전화·이메일·사업자등록번호·(신고했다면) 통신판매업 신고번호·호스팅 제공자를 보고 공정위 사업자정보 조회 페이지로 넘어갈 수 있다. 운영자는 등록증을 받으면 값 몇 개만 채워 배포한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/legal.ts` 의 `BUSINESS` — 전화, 통신판매업 신고번호(비울 수 있음), 호스팅 제공자 칸을 더한다. 공정위 조회 주소(`https://www.ftc.go.kr/bizCommPop.do?wrkr_no=<숫자만>`)를 만드는 순수 함수.
  - `apps/web/app/[locale]/layout.tsx` 푸터.
  - `apps/web/app/[locale]/legal/[slug]/page.tsx` 사업자 정보 칸.
  - `apps/web/i18n/ko/ui.json` 푸터·약관 화면 문구. 다른 8개 언어 `ui.json` 에도 같은 키를 둔다(번역 파일 키 검사가 있다).
- 명시적 제외 (non-goals): 해외 약관 판의 사업자 정보, 결제 연동, 약관 본문 개정(TASK-5).
- 건드리면 회귀 나는 것:
  - 값이 비어 있는 동안에는 지금처럼 약관 화면에 "아직 사업자 등록을 마치지 않았다"(`legalPage.businessPending`)가 나와야 한다. 빈 칸을 빈 채로 푸터에 찍지 않는다.
  - 모든 페이지 하단의 오락 목적 안내(`footer.disclaimerLine1`)는 그대로 둔다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정:
  - 사업자등록증(2026-09-28 주 예정). 값이 없어도 구현과 테스트는 먼저 끝낼 수 있다. 실제 값은 등록증을 받은 뒤 채운다.
  - brief Q2(통신판매업 신고 여부), Q3(전화·주소 공개 방식).

## 4. 검증 기준

- [ ] V1: `BUSINESS` 에 모든 값을 채운 픽스처로 푸터 조립 함수를 부르면 상호·대표자·주소·전화·이메일·사업자등록번호·호스팅 제공자가 모두 나온다. 조회 링크는 `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=` 뒤에 하이픈 없는 등록번호 10자리를 붙인 주소다. 둘 다 단위 테스트로 확인한다.
- [ ] V2: 값이 빈 픽스처로는 푸터에 사업자 정보 줄이 하나도 나오지 않고 `businessReady()` 가 거짓인 것을 단위 테스트로 확인한다. 통신판매업 신고번호만 비었을 때는 그 줄만 빠진다.
- [ ] V3: `corepack pnpm dev` 로 띄운 로컬에서 값을 채운 상태로 `/`, `/birth`, `/legal/terms` 세 화면의 푸터 글에 사업자등록번호와 조회 링크가 들어 있는지 연기 테스트(`scripts/smoke.mjs`)에 검사를 더해 확인한다.
- [ ] V4: `scripts/i18n/check-locale.test.mjs` 를 포함한 `corepack pnpm test` 와 `corepack pnpm typecheck` 가 통과한다.

## N. Notes

- 근거: 전자상거래법 제10조 제1항, 시행규칙 제7조(초기 화면 표시와 공정위 공개페이지 연결). 조사 문서 2-1절 (가).
- PG 가맹 심사가 이 표시를 보므로 이 에픽에서 가장 먼저 배포할 task 다.
