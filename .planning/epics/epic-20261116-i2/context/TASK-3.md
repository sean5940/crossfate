<!-- template: task-context/v1.0 -->
# TASK-3 설계 사본 (영어 유형 페이지 문장·마지막 통합 확인)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0045-reaction-slot-and-type-page-overlap.md` / git_blob `561766ebcc4eb18da8fb11788e362b213b6114d5` (2.4·2.5·2.6·2.7·7절)
- 원본: `epics/epic-20261116-i2/prd.md` / git_blob `2272cae30bf1543624c04b42e7f449094dabe6b7` (REQ-004~007, AC-005~008)
- 이 task 가 따르는 TC 원문(TC-epic-20261116-i2-005·007·008·009)은 `context/TASK-0d.md` 3절 사본에 있다. 고친 시험 목록과 변경 목록은 `test/acceptance/epic-20261116-i2/support/changed-expectations.json` 이다.
- 유형 페이지 문장 규칙(겹침의 정의·고치는 문장 고르기·새 문장의 조건)은 `context/TASK-2.md` 1절이다. 이 task 는 영어 쪽에 같은 규칙을 적용한다.

## 1. 이 task 가 하는 일

- `packages/narrate/src/subtypes/type-page-fixes-en.ts` 에 `typePageFixTargets('en')` 위치 전부(TASK-0a 가 `impl/type-page-fix-targets.json` 에 적은 목록. 함수 계산이 정본)의 영어 문장을 쓴다. 영어 문장은 해요체가 아니라 지금 영어 판 문장의 말투·길이를 따르고 단정 낱말(`always`·`definitely`·`certainly` 류)과 건강·돈·관계의 결과를 약속하는 문장을 쓰지 않는다. 새 영어 문장은 다른 영어 문장(유형 페이지·세부형)과 정규화한 글이 같지 않다.
- 영어 쪽 필수 게이트 시험: `type page fixes match overlaps (en)`·`type page sentences do not overlap (en)`·`undivided results follow type page sentences (en)`(ADR-0045 6절 마지막 목록의 영어 판. TASK-2 가 한국어 판을 두었다).
- 마지막 통합 확인(ADR-0045 2.6·2.7):
  - `typePageOverlaps()` 가 빈 목록(`page`·`subtype` 모두, 두 로캘).
  - 인수 시험 전체가 green(`corepack pnpm test test/acceptance integration_test/acceptance`). 기대값이 바뀐 시험은 `changed-expectations.json` 의 목록과 같다.
  - ADR-0019 골든(`apps/web/server/results/__fixtures__/selection-base.json` 등)에 고친 위치가 든 것이 있으면 다시 뽑고 차이가 `TYPE_PAGE_FIXES` 위치 밖에 없음을 `diffTypePageFixes` 로 본다(TASK-2 가 한국어 쪽을 이미 처리했을 수 있다).
  - 배포 체크리스트 요약(ADR-0045 2.7 의 2)에 쓸 값을 `.planning/epics/epic-20261116-i2/impl/TASK-3.md` 에 적는다: 604명 표본의 갈래별 결과 수, `axis-only` 중 반응 후보가 있는 수, 반응 항목 마지막 자리가 바뀐 결과 수, `TYPE_PAGE_FIXES` 로 고친 문장 수(로캘·절마다)와 고친 위치 목록, 고정 Node 판 파일 이름(`.nvmrc`)과 기준 파일의 `nodeVersion`, 나눌 수 없는 대유형 반응 항목이 고친 문장인 결과 수.
- 이 task 는 배포하지 않는다. 배포는 운영자가 ADR-0045 2.7 체크리스트로 한다(release.json `target: none`).

## 2. 바뀌지 않아야 하는 것 (REQ-005, AC-006)

같은 출생 입력의 대유형 키·세부형 코드, 소축 ID 19개·유형 키 32개, 유형 이름, 유형 페이지의 주소·제목·설명 메타와 성격·재물운 밖 본문, 공유 그림, 궁합 결과 화면, 나눌 수 있는 대유형 개인 결과의 성격·재물운 절 문장과 그 밖 절 문장. TC-006·007·008·009 가 `baseline: green` 이라 이 task 와 앞 task 에서 늘 green 이어야 한다.

## 3. ADR-0045 7절 CI 체크 요지

새 CI 체크·새 job 이 없다. CIC-0001(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`, 필수)과 CIC-0002(인수 테스트, 비필수)를 쓴다. 두 job 모두 `.nvmrc` 의 고정 판을 쓴다. workflow 를 고치지 않는다.
