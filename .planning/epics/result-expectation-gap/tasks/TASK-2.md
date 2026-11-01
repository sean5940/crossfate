<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-result-expectation-gap-008, REQ-result-expectation-gap-012, REQ-result-expectation-gap-020, REQ-result-expectation-gap-023]
tested-by: [TC-result-expectation-gap-012, TC-result-expectation-gap-013, TC-result-expectation-gap-018, TC-result-expectation-gap-027]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-2-aa794eed7b6c
---

# TASK-2: 반응 저장소 세 구현과 창작자 판정, `POST /api/result-reactions` 를 짓고 결과를 지우는 모든 길이 그 결과의 반응을 같은 묶음에서 지우게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0017 2절 표·저장·지우기·route handler·결과 지우기, ADR-0016 2절 `CreatorCheck`(`context/TASK-0a.md` 2.1·2.2). REQ-result-expectation-gap-008(마지막 선택 하나 저장), 012(결과를 지우면 반응도), 020(다른 브라우저 거부), 023(같은 선택지를 다시 누르면 지움)의 서버 쪽.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 만든 브라우저만 반응을 남기고 지울 수 있고, 다른 브라우저 요청은 저장소에 닿지 않는다. 결과를 지우면 그 결과의 반응이 함께 사라진다. 화면(TASK-4)과 집계(TASK-6)가 이 저장소 하나를 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/reactions/`: `createD1ReactionStore`(2절 SQL 은 이 파일에만), `createFileReactionStore`(기존 파일 저장소와 같은 파일, 판정·쓰기 사이 `await` 없음, 반응이 없던 옛 파일은 빈 목록), `createMemoryReactionStore`(`snapshot`·`failNext`), `getReactionStore`(`store()` 갈림과 같은 기준). 시각은 UTC `Z` 꼴 ISO 문자열이고 SQL 비교는 `julianday`.
  - `apps/web/server/result-view/creator-check.ts`·`request-cookie.ts`: 기존 소유 쿠키(`own_<id>`, HMAC) 검증을 Cookie 헤더 문자열에서 하도록 `apps/web/lib/ownership.ts` 의 서명 함수를 함께 쓰는 길을 낸다. `isOwner`·`grantOwnership` 의 동작·쿠키 이름·속성은 바꾸지 않는다. `creatorCookieHeader` 는 기존 서명 함수로 헤더 값을 만든다.
  - `apps/web/server/reactions/handle-reaction.ts`·`apps/web/app/api/result-reactions/route.ts`: 2절 처리 순서 1~4(본문 꼴 → 415·400 → 창작자 판정 403 → 결과 읽기 404 → `unknown_item` 400 → 저장소 한 문장, throw 면 500). 실패 응답에 다른 항목의 반응을 싣지 않는다.
  - 결과 지우기: `Store.deleteReading` 의 D1 `db.batch` 에 `delete from result_reactions where result_id = ?` 를 더하고 파일 구현은 같은 동기 쓰기 안에서 그 결과의 반응을 뺀다. 보관 기간 지우기(`purgeExpired`·D1 `delete from readings where created_at < ?`)도 지우는 결과들의 반응을 같은 묶음에서 지운다. TASK-0a 대응표가 찾은 다른 지우기 길(운영 SQL 절차 등)이 있으면 같은 메서드를 거치게 하거나 PR 본문에 남은 길을 적는다.
  - 비인수 단위 시험: 세 구현의 같은 기대값(덮어쓰기·지우기 멱등·옛 파일), 보관 기간 지우기 뒤 반응 행, 기존 `deleteReading` 시험의 결과 행·궁합 기대값 그대로.
- 명시적 제외 (non-goals): `ReactionList` 와 문구(TASK-4), 결과 페이지(TASK-5), 집계(TASK-6), 운영 D1 이관 적용(사람). 새 쿠키·저장 칸 더하기(ADR-0016 4절 B).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web/lib/__tests__/db.test.ts` 의 `deleteReading` 기대값(결과·궁합 지우기, 없는 id 에 false), 결과 지우기 동작(`app/actions.ts`), 궁합 페이지의 `isOwner`, 이관 0001~0005, `purgeExpired` 의 기존 결과·구매 보관 기간.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`handleReactionRequest` 가 `getResultReadingSource`·`pickReactionItems` 를 부른다)
- 외부 자원·결정: 소유 쿠키 SameSite 가 `None` 으로 바뀌어 있으면 blocked 로 두고 ADR-0017 로 돌린다(지금은 `lax`, `context/TASK-0a.md` 3절).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-012·013·018·027 이 통과한다. TC-018 은 D1·파일 두 구현 모두에서, TC-027 은 다른 브라우저 문맥 셋 모두에서 돈다.
- [ ] V2 [integration]: 비인수 단위 시험이 (1) 세 구현에서 같은 결과·항목 키로 저장 두 번 뒤 행 1건·값과 시각이 둘째 것, (2) 지우기 두 번이 `removed` true·false, (3) 반응 칸이 없는 옛 파일 저장소에서 `listReactionRows()` 가 `[]`, (4) `purgeExpired` 로 지운 결과의 반응이 0건이고 남은 결과의 반응이 그대로, (5) D1 `deleteReading` 이 `db.batch` 한 번으로 반응·궁합·결과를 지움을 확인하고 통과한다.
- [ ] V3 [integration]: route 단위 시험이 `content-type` 이 `application/json` 이 아닌 요청에 415, 본문 꼴 오류에 400 `invalid_input`, 없는 결과에 404 `not_found`, 지금 반응 항목에 없는 키에 400 `unknown_item` 을 내고 그때 저장소 쓰기 호출이 0회임을 확인하고 통과한다.
- [ ] V4 [static]: `rg -n "result_reactions" apps/web --glob '!**/__tests__/**' --glob '!migrations/**'` 결과가 `d1-reaction-store.ts`, D1 결과 지우기·보관 기간 지우기 자리뿐이다. 결과 행을 지우는 SQL 전부(`rg -n "delete from readings" apps/web`)가 같은 묶음에 반응 지우기를 담는다는 표가 PR 본문에 있다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 지우기가 멱등인 까닭과 404 를 쓰지 않는 까닭은 ADR-0017 4절 D 다.
- 보관 기간 지우기는 ADR-0017 이 이름을 들지 않은 결과 지우기 길이다. 같은 규칙(REQ-result-expectation-gap-012 "결과를 지우면")을 적용한다.
