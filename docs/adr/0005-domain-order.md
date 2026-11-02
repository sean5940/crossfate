<!-- template: adr/v1.1 -->
---
doc-type: adr
template-version: adr/v1.1
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
project: crossfate
stack: nextjs
adr-id: '0005'
input-docs:
  - docs/conventions.md
related:
  - Product ADR-0016 (result-expectation-gap 결과 페이지 접힌 구획 목록)
supersedes: null
superseded-by: null
---

# ADR-0005: 영역은 성격 → 애정 → 직업 → 재물 → 시기 순서로 늘어놓는다

## 1. Context

- 2026-09-07 `8c3b7fe` 가 결과 화면을 성격·재물운·애정운·직업운·운의 흐름 순서로 짰다. 재물은 두 번째였다.
- 2026-09-26 사용자가 재물운을 직업운 뒤로 옮기기로 정했다(`d51bdaf`). 이유는 커밋 본문과 conventions.md 에 적혀 있지 않다.
- `d51bdaf` 는 `packages/axes/src/definitions.ts` 의 `DOMAINS` 배열에서 재물을 뒤로 보내 영역별 막대와 영역 풀이를 바꿨다. 결과 화면과 유형 페이지는 순서 목록을 따로 들고 있어 같은 커밋에서 함께 고쳤다.
- 같은 날 `5a55c3d` 가 이 순서를 conventions.md 의 사용자 노출 문구 규약에 적었다. 이 ADR 은 새 결정이 아니라 이미 코드와 규약에 있는 결정을 옮겨 적는다.

## 2. Decision

**결정**: 영역은 성격 → 애정 → 직업 → 재물 → 시기 순서로 늘어놓는다.

부연:

- 영역 순서의 기준은 `DOMAINS` 배열이다. 결과 화면은 `apps/web/app/[locale]/result/[id]/page.tsx` 에 순서 목록(`["A", "C", "D", "B"]`, 시기는 인생 흐름 뒤)을 따로 들고 있어 배열만 바꿔서는 화면 순서가 다 바뀌지 않는다.
- 영역 아이디 글자(A~E)는 설계 문서의 이름이라 순서와 맞지 않아도 바꾸지 않는다(`definitions.ts` 주석). 지금 배열은 A, C, D, B, E 순서다.
- 코드 라벨은 성향·관계·일·재물·시기이고 결정 문장과 `docs/conventions.md` 7절 「사용자 노출 문구 규약」의 영역 순서 항목은 성격·애정·직업이라 쓴다. 이 ADR 은 라벨을 바꾸지 않는다.

## 3. Consequences

### Positive

- 프로필의 막대·풀이 목록(`profile.stats`·`profile.sections`)은 `DOMAINS` 배열 순서로 만들어진다(`packages/narrate/src/profile.ts`).
- 순서가 `docs/conventions.md` 7절 「사용자 노출 문구 규약」에 적혀 있어 문구를 새로 쓰는 사람이 영역 순서를 확인할 수 있다(`5a55c3d`).

### Negative

- `d51bdaf` 는 `DOMAINS` 밖도 함께 고쳤다. 결과 화면과 유형 페이지가 따로 들고 있던 순서 목록, 유료 인생 흐름 카드의 재물·관계·일 줄, 다른 8개 언어의 첫 화면 목록·검색 설명·로딩 문구·상품 설명의 낱말 순서다. 순서를 또 바꾸면 이 파일들도 함께 봐야 한다.
- 순서 변경이 한 커밋에 다 담기지 않았다. 한국어 첫 화면 목록과 검색 설명은 문구 교정과 같은 파일이라 `d51bdaf` 에서 빠졌고 `e8ab8ab` 에서 맞췄다(두 커밋 본문).

### Risks

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| `DOMAINS` 만 바꾸고 따로 든 순서 목록을 빠뜨림 | 화면마다 영역 순서가 어긋남 | `d51bdaf` 변경 파일 목록(결과 화면·유형 페이지·유료 인생 흐름 카드·8개 언어 ui.json 과 products.json)과 `e8ab8ab` 의 한국어 ui.json 변경과 대조 |

## 4. Alternatives Considered

### A: 성격 → 재물 → 애정 → 직업 → 시기

- 핵심 차이: 재물이 두 번째다. `8c3b7fe` 가 처음 짠 화면 순서다(커밋 본문 표기는 성격·재물운·애정운·직업운·운의 흐름).
- 거절 이유: 2026-09-26 사용자 결정이다. 그 이상의 사유는 `d51bdaf` 본문과 conventions.md 에 없다(사유 기록 없음).

## 5. References

- 근거 커밋: `d51bdaf` `5a55c3d` `8c3b7fe`
  - `d51bdaf`(2026-09-26): 재물을 직업 뒤로 옮김. `DOMAINS` 순서와 따로 든 순서 목록을 함께 고침
  - `5a55c3d`(2026-09-26): conventions.md 문구 규약에 영역 순서를 적음
  - `8c3b7fe`(2026-09-07): 결과 화면의 처음 영역 순서를 짬
- 관련 커밋: `e8ab8ab` (한국어 첫 화면 영역 목록과 검색 설명을 같은 순서로 맞춤)
- 근거 문서: `docs/conventions.md` 7절 「사용자 노출 문구 규약」의 영역 순서 항목
- 코드: `packages/axes/src/definitions.ts` 의 `DOMAINS` 배열과 위쪽 주석

## 6. 공개 API 시그니처

_N/A_ — 이미 코드에 있는 결정을 적을 뿐이고 새로 생기는 공개 심볼이 없다.

## 7. CI 체크

_N/A_ — 배포 설계 ADR 이 아니다.

## N. Notes

- 영역 순서를 바꾼 이유는 사용자 결정으로만 남아 있다. 커밋 본문과 conventions.md 에 이유가 없어 지어 쓰지 않았다.
- 대안 A 는 `8c3b7fe` 가 처음 짠 순서에서 뽑았고 커밋에 대안으로 적혀 있지는 않다.
