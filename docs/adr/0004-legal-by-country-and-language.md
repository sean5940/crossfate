<!-- template: adr/v1.1 -->
---
doc-type: adr
template-version: adr/v1.1
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
project: crossfate
stack: nextjs
adr-id: '0004'
input-docs:
  - docs/legal-launch-checklist.md
related: []
supersedes: null
superseded-by: null
---

# ADR-0004: 약관은 나라 × 언어 판으로 따로 쓴다

## 1. Context

2026-09-25 에 내린 결정이다. 이 ADR 은 2026-10-09 에 그 결정을 옮겨 적었고 새로 정한 것은 없다.

- 화면 문구를 언어별 사전으로 옮기면서 약관 모듈 주석에 "다른 나라는 번역이 아니라 그 나라 법을 분석해 따로 쓴다"는 방침을 적었다(`39344f6`).
- 같은 날 약관을 나라마다 그 나라 법(소비자보호·개인정보·디지털 콘텐츠 판매·점술 규제)을 분석해 따로 쓰려고 15개 나라를 조사한 문서를 더했다(`ba495b0`).
- 조사는 공개 자료를 본 것이고 법률 자문이 아니다. 나라마다 현지 검토가 필요하다.
- 한 언어를 여러 나라가 쓴다. 영어는 말레이시아·싱가포르·필리핀이, 아랍어는 UAE·이집트가, 중국어 번체는 대만·홍콩이 쓴다(`apps/web/lib/legal.ts` 의 `EDITIONS`).

## 2. Decision

**결정**: 약관은 번역으로 옮기지 않고 나라마다 그 나라 법으로 따로 써서 '나라 × 언어' 판으로 둔다.

부연:

- 판 파일은 `apps/web/i18n/legal/<나라>.<언어>.json` 이고 목록은 `apps/web/lib/legal.ts` 의 `EDITIONS` 다. 한국어 판 `KR.ko` 는 옛 `i18n/ko/legal.json` 을 `33b2e83` 이 옮긴 것이다.
- 한 언어를 여러 나라가 쓰면 접속 나라(`cf-ipcountry` 헤더)로 판을 고른다. 접속 나라의 `live` 판이 없으면 그 언어의 첫 `live` 판이다(`editionFor`).
- 현지 검토를 마치기 전의 판은 `status: "draft"` 로 두고 화면에 내보내지 않는다. 2026-10-09 기준 `live` 는 `KR.ko` 하나다. 한국 판은 `473086a` 가 한국 법에 맞춰 다시 썼고 나머지 판은 `33b2e83` 이 draft 로 넣었다.
- 점술 콘텐츠 자체가 처벌이나 금지 대상으로 나온 사우디·카타르·중국 본토는 약관 대신 접속을 막는다(`daf491d`, `apps/web/lib/geo/blocked.ts`). 이 결정에 넣지 않고 관련 사항으로만 적는다.

## 3. Consequences

### Positive

- 나라 법에 맞춘 약관을 나라별로 따로 열 수 있다.
- 열기 전에 할 일과 현지 검토 질문이 나라별로 `docs/legal-launch-checklist.md` 에 모여 있다(`33b2e83`).
- 모든 판에 이용약관·처리방침·환불정책이 있는지와 검토 전 초안이 화면에 나가지 않는지를 `apps/web/lib/__tests__/legal.test.ts` 에서 확인한다.

### Negative

- 판마다 따로 쓴 약관이라 법이 바뀌면 판마다 손봐야 한다.
- 새 나라를 열려면 번역에 앞서 그 나라 법 조사와 현지 검토가 필요하다.
- 조사는 공개 자료이고 법률 자문이 아니다(`ba495b0`). draft 판은 현지 검토를 거치지 않았다.

### Risks

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 현지 검토 없이 draft 판이 `live` 로 바뀐다 | 검토하지 않은 약관이 그 나라 사용자에게 나간다 | `status` 는 `EDITIONS` 한 곳에만 있다. `legal.test.ts` 의 "현지 검토 전 초안은 화면에 나가지 않는다"는 ja 판과 zh-hant 판만 확인한다 |
| 접속 나라를 읽지 못하거나 어긋난다 | 한 언어에 `live` 판이 둘 이상이면 접속 나라의 판 대신 그 언어의 첫 `live` 판이 나간다 | 2026-10-09 기준 `live` 가 하나라 아직 일어나지 않는다. 접속 나라별 선택을 확인하는 케이스는 `legal.test.ts` 에 없다 |

## 4. Alternatives Considered

### A: 한국어 약관을 번역해 모든 언어에 쓴다

- 핵심 차이: 약관 한 벌을 언어별로 옮긴다.
- 거절 이유: 나라마다 소비자보호·개인정보·디지털 콘텐츠 판매·점술 관련 법이 달라서 번역으로 옮기지 않고 나라별로 분석해 쓰기로 했다(`apps/web/lib/legal.ts` 머리 주석).

### B: 언어마다 판 하나를 두고 나라는 가리지 않는다

- 핵심 차이: 판을 언어로만 나눈다.
- 거절 이유: 한 언어를 여러 나라가 쓰고 나라마다 법이 갈린다(`apps/web/lib/legal.ts` 머리 주석).

## 5. References

- 근거 커밋: `39344f6`, `33b2e83`, `ba495b0`, `473086a`
- 관련 커밋: `daf491d`
- 근거 문서: `docs/legal-launch-checklist.md`, `docs/research/legal/`
- 코드: `apps/web/lib/legal.ts`, `apps/web/lib/__tests__/legal.test.ts`, `apps/web/i18n/legal/`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/lib/geo/blocked.ts`

## 6. 공개 API 시그니처

_N/A_ — 이 ADR 이 새로 만드는 공개 심볼은 없다. 이미 코드에 있는 `EDITIONS` 와 `editionFor` 를 적었을 뿐이다.

## 7. CI 체크

_N/A_ — 배포 설계 ADR 이 아니다.

## N. Notes

대안 A 와 B 는 커밋에 대안으로 적혀 있지 않다. `apps/web/lib/legal.ts` 머리 주석의 서술에서 뽑았다.
