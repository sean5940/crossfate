<!-- template: adr/v1.1 -->
---
doc-type: adr
template-version: adr/v1.1
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
project: crossfate
stack: nextjs
adr-id: '0001'
input-docs:
  - docs/superpowers/specs/2026-09-06-crossfate-design.md
  - docs/architecture.md
related: []
supersedes: null
superseded-by: null
---

# ADR-0001: 배포는 Cloudflare Workers(OpenNext)로 하고 저장은 D1 로 한다

## 1. Context

설계 스펙 10.1 의 원안은 Vercel 배포와 Supabase(Postgres) 저장이었다. 이 ADR 은 이미 코드에 들어간 결정을 커밋 본문에서 옮겨 적은 것이다. 결정은 하루에 내려지지 않았다.

- 2026-09-07 `c28a345`: 저장소를 인터페이스로 두고 파일 구현과 Supabase 구현을 함께 붙였다. 파일 쪽은 계정 없이 받아서 바로 돌려 볼 수 있게 남겼다.
- 2026-09-25 `446a2b0`: 배포를 Cloudflare Workers 로 옮겼다. Vercel Pro 월 20달러 대신 무료로 상업적 이용이 되고 동아시아 접근도 빠르다는 이유였다.
- 2026-09-25 `28c9258`: DB 를 D1 로 옮겼다. Supabase 무료 플랜은 방치되면 잠들어 배포한 서비스가 멈췄고 이번에 겪었다. D1 은 잠들지 않고 Workers 에 내장이라 더 빠르며 무료 한도로 상업적 이용이 된다.

## 2. Decision

**결정**: 배포는 Cloudflare Workers(OpenNext)로 하고 운영 저장은 D1 로 한다.

부연:

- `apps/web/lib/db/index.ts` 는 D1 바인딩(`DB`)이 있으면 `d1Store` 를 쓰고 없으면(로컬 `next dev`) `fileStore` 를 쓴다. 두 구현은 `apps/web/lib/db/types.ts` 의 `Store` 인터페이스를 함께 지킨다.
- 표를 바꿀 때는 `apps/web/migrations/` 에 이관 파일을 더한다(`920aef4`, `docs/architecture.md` 4.3 과 4.5). `d1/schema.sql` 은 `create table if not exists` 라 이미 있는 운영 표에 열을 더해도 반영되지 않았기 때문이다.

## 3. Consequences

### Positive

- D1 은 잠들지 않고 Workers 에 내장이라 더 빠르다(`28c9258`).
- workerd 프리뷰에서 Turbopack 빌드와 정적 페이지와 OG 이미지(Satori)가 동작하고 결과 생성부터 삭제 cascade 까지 돈다는 것을 확인했다(`446a2b0` `28c9258`).

### Negative

- Workers 런타임 제약이 따라온다. `node:fs` 로 파일을 읽을 수 없다. 아이디는 Web Crypto 로 만든다. 공유 이미지(Satori)는 웹피를 못 읽는다(AGENTS.md).
- 브라우저가 D1 에 닿을 길이 없어 모든 읽기와 쓰기를 서버가 맡는다. 공개 열쇠와 행 수준 보안이 없다(`docs/architecture.md` 4.3).
- 저장소 구현이 둘(`file`·`d1`)이라 한쪽만 바꾸지 않고 함께 지켜야 한다(AGENTS.md).
- 무료 요금제의 요청당 CPU 10ms 로는 페이지와 공유 이미지가 503 이 났다. 그래서 운영자가 Workers Paid 로 올렸고 `wrangler.jsonc` 의 `limits.cpu_ms: 30000` 이 전제가 됐다(`a3364b0`). `446a2b0` 이 배포 쪽 근거로 든 "무료로 상업적 이용"은 Workers 요금에서는 더 이상 맞지 않는다.

### Risks

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 무료 계정에서 배포하면 `limits.cpu_ms` 때문에 배포가 거절된다 | 배포가 멈춘다 | 거절이 곧 유료 적용 여부를 확인하는 구실을 한다(`a3364b0`) |
| 파일과 D1 두 저장소 구현이 서로 어긋난다 | 로컬에서 되던 흐름이 운영에서 다르게 동작한다 | `apps/web/lib/__tests__/db.test.ts` 에서 일부 케이스를 파일·D1 두 구현에 같이 돌린다 |

## 4. Alternatives Considered

### A: Vercel + Supabase(설계 스펙 10.1 원안)

- 핵심 차이: 배포는 Vercel 이고 저장은 Supabase(Postgres)다.
- 거절 이유: Vercel Pro 는 월 20달러가 든다(`446a2b0`). Supabase 무료 플랜은 방치되면 잠들어 서비스가 멈췄다(`28c9258`).

### B: 파일 저장소를 운영에도 쓴다

- 핵심 차이: 로컬 개발용으로 남긴 `apps/web/lib/db/file.ts` 를 운영 저장소로도 쓴다.
- 거절 이유: 동시 쓰기에 맞지 않는다(`docs/architecture.md` 4.3).

## 5. References

- 근거 커밋: `446a2b0` `28c9258` `c28a345` `a3364b0` `920aef4`
- 문서: `docs/superpowers/specs/2026-09-06-crossfate-design.md` 10.1 스택 표(원안) / `docs/architecture.md` 4.3 저장소와 4.5 배포
- 설정과 진입점: `apps/web/wrangler.jsonc` / `apps/web/worker.ts` / `apps/web/open-next.config.ts`
- 저장소 코드: `apps/web/lib/db/index.ts` / `apps/web/lib/db/types.ts` / `apps/web/lib/db/d1.ts` / `apps/web/lib/db/file.ts`
- 표 정의와 테스트: `apps/web/migrations/0001_init.sql` / `apps/web/lib/__tests__/db.test.ts`

## 6. 공개 API 시그니처

_N/A_ — 이미 코드에 있는 결정을 적을 뿐이라 새로 생기거나 바뀌는 공개 심볼이 없다.

## 7. CI 체크

_N/A_ — CI 가 아직 없다(`docs/architecture.md` 4.5).

## N. Notes

대안 B 는 커밋에 대안으로 적혀 있지 않아 `docs/architecture.md` 4.3 의 파일 저장소 서술에서 뽑았다. 대안 A 의 거절 이유는 월 20달러를 `446a2b0` 본문에서 잠듦을 `28c9258` 본문에서 옮겼다.
