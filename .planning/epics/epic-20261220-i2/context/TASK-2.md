# TASK-2 정본 사본

## 1. ADR-0075 2.6 약관·환불 개정 초안(REQ-005, AC-007)

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

- 초안 자리: Source 저장소 `docs/legal-drafts/terms-refund-free-open-draft.md`. 한 파일에 이용 약관과 환불 정책 둘을 다룬다.
  - 운영 배포 경로 밖이다. 배포 빌드는 `corepack pnpm --filter @crossfate/web release:build` 로 `apps/web` 만 묶고 출력은 `apps/web/.open-next` 다. 저장소 루트 `docs/` 는 그 빌드·정적 자산(`apps/web/public`)·공개 페이지 등록표(ADR-0009) 어디에도 들지 않는다. 그래서 운영 주소로 열리지 않고 sitemap·llms.txt 에도 오르지 않는다.
  - Source 에 두는 까닭은 N절 판단 6 이다(PRD N절은 Product 저장소 안을 가정했다).
- 초안이 담을 것(Q-epic-20261220-i2-01 선조치 답 「예」, PRD AC-007):
  1. 유료 상품 조항(운영 약관 제4조)을 「지금은 모든 리포트를 무료로 연다」 는 뜻으로 바꾼 개정안 문장
  2. 이미 결제한 사람의 계속 열람·환불 조항(운영 약관 제8·9조, 환불 정책)을 남긴 문장. ADR-0002(문의 시점 기준·열람 우선)와 어긋나지 않는다
  3. 게시할 때 적용일 7일 전에 낼 공지 문안과 개정 전후 비교 표
  - 머리에 「게시 전 초안. 운영 약관이 아니다. 게시 여부와 시점은 운영자가 정한다」 를 적는다.
- 운영 약관·환불 화면(`/legal/terms`·`/legal/refund`)의 본문 파일과 시행일(2026-10-23)은 이 증분에서 고치지 않는다. 시험은 두 화면의 렌더된 본문·시행일을 이 증분 시작 커밋의 같은 화면과 견준다(QA 계획).
- 초안은 Source 의 보통 task 하나가 쓴다(쓰기 범위 `docs/legal-drafts/`). 인수 시험(AC-007)은 저장소 루트 기준 상수 `LEGAL_DRAFT_PATH = 'docs/legal-drafts/terms-refund-free-open-draft.md'` 로 그 파일을 읽는다. CIC-0002 checkout 에 그대로 있어 다른 저장소를 꺼내 올 단계가 없다.
- 시행일·본문 불변 시험의 기대값은 이 증분 시작 main 의 같은 빌드에서 뜬 고정값이다(QA 계획). 운영 약관 본문 파일을 고치는 task 를 S4a 가 두지 않는다.

### ADR-0075 N절 판단 6 과 확인 8

- 판단 6(약관 초안 자리): PRD N절 「약관 초안」 은 초안 자리를 「Product 저장소 안, 운영 배포 경로 밖」 으로 가정했다. 이 결정은 Source 저장소 `docs/legal-drafts/` 에 둔다. 까닭은 셋이다.
  1. S4a 부터의 task·코드·시험은 Source 에 두고 모델 세션은 한 저장소에만 쓴다(하네스 ADR-0010). S4b 구현 워커는 Product 파일을 쓰지 못한다.
  2. 인수 시험 CIC-0002 는 Source checkout 에서만 돈다. Product 에 두면 TC-epic-20261220-i2-020 이 그 파일을 읽지 못해 늘 red 다.
  3. AC-007 은 「이 증분의 마지막 커밋에서 개정 초안 문서를 열면」·「같은 빌드의」 로 읽어 구현 커밋 안의 문서를 가리킨다.
  - 운영자가 초안을 볼 때는 Source 의 그 경로를 연다.
- 확인 8: 저장소 루트 `docs/` 가 배포 빌드·`apps/web/public`·공개 페이지 등록표에 들지 않는지. 들면 초안 자리를 배포 빌드에 들지 않는 다른 Source 경로로 옮기고 `LEGAL_DRAFT_PATH` 를 같이 바꾼다.

(S4a 주: 확인 8 은 TASK-0a 가 `impl/TASK-0a.md` 에 기록한다. 이 task 는 그 기록을 따른다.)

## 2. PRD AC-epic-20261220-i2-007

원본: product/epics/epic-20261220-i2/prd.md (git_blob 2b15347e007b803cbf0bae8298a451510f1e94c0)

이 증분의 마지막 커밋에서 개정 초안 문서를 열면 (1) 유료 상품 조항이 「지금은 모든 리포트를 무료로 연다」 는 뜻으로 바뀌어 있고 (2) 이미 결제한 사람의 계속 열람·환불 조항이 남아 있으며 (3) 게시할 때 적용일 7일 전 공지 문안과 개정 전후 비교가 있고, 같은 빌드의 `/legal/terms`·`/legal/refund` 본문과 시행일(2026-10-23)이 이 증분 시작 전 main 의 것과 글자 하나까지 같다.

## 3. TC 원문

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

### TC-epic-20261220-i2-020 약관·환불 개정 초안이 세 조건과 게시 전 머리말을 담는다
verifies: AC-epic-20261220-i2-007; oracle: integration

- 전제: 초안 파일은 Source 저장소 `docs/legal-drafts/terms-refund-free-open-draft.md` 다(ADR-0075 2.6). 시험은 시험 지원 모듈의 상수 `LEGAL_DRAFT_PATH`(저장소 루트 기준, ADR-0075 6절)로 그 파일을 읽는다. CIC-0002 가 도는 같은 Source checkout 안 파일이라 다른 저장소를 꺼내 오지 않는다.
- 동작: 저장소 루트와 `LEGAL_DRAFT_PATH` 를 이어 파일을 읽어 머리말·절 제목·표를 나눈다.
- 관측 결과:
  - `LEGAL_DRAFT_PATH` 가 `docs/legal-drafts/terms-refund-free-open-draft.md` 다. 파일이 있고 비지 않았다. 머리 열 줄 안에 「게시 전 초안」 과 「운영 약관이 아니다」 가 있다.
  - 초안이 운영 배포 경로 밖이다. 경로가 `apps/web/` 으로 시작하지 않는다. TC-021 과 같은 운영 빌드에서 `/docs/legal-drafts/terms-refund-free-open-draft.md` 를 열면 200 이 아니다. 같은 빌드의 `/sitemap.xml`·`/llms.txt` 본문에 「legal-drafts」·「terms-refund-free-open-draft」 가 0개다(REQ-005 「운영 배포 경로 밖」).
  - (1) 유료 상품 조항(제4조) 개정안 문장에 「무료」 가 있고 「모든 리포트」 를 담는다. 개정안 문장에 가격 꼴 `/\d[\d,]*\s*원/` 이 0개다.
  - (2) 이미 결제한 사람의 계속 열람과 환불을 다룬 조항(제8조·제9조와 환불 정책)이 개정안에 남아 있다. 「환불」 과 「열람」 이 개정안 쪽에 있다.
  - (3) 공지 문안 절이 있고 「7일」 을 담는다. 개정 전후 비교 표가 있고 머리 행에 「개정 전」·「개정 후」 가 있으며 행이 하나 이상이다.
- 비고: 낱말 검사는 세 조건이 빠지지 않았는지만 본다. 법 문구의 뜻이 맞는지는 운영자가 게시 전에 본다(PRD N절).

(S4a 주: 비교 표의 「개정 전」 칸은 현행 조항이라 가격이 들어도 된다. 가격 꼴 0개는 개정안 문장만 본다.)

### TC-epic-20261220-i2-021 운영 약관·환불 정책 화면 본문과 시행일이 이 증분 시작 전과 같다
verifies: AC-epic-20261220-i2-007; oracle: integration; baseline: green

- 전제: 운영과 같은 빌드다. 기대값은 이 TC 를 쓰는 커밋(이 증분 시작 main)의 같은 빌드에서 `/legal/terms`·`/legal/refund` 본문 영역 `innerText` 를 공백 정규화 없이 뜬 sha256 두 개와 시행일 문자열 「2026-10-23」 을 시험 파일에 고정값으로 적은 것이다.
- 동작: 두 화면을 열어 같은 방법으로 본문 지문을 만든다.
- 관측 결과:
  - 두 화면 모두 응답 상태가 200 이다.
  - 두 지문이 고정값과 같다.
  - 두 화면 본문에 시행일 「2026-10-23」 이 있다.
- 비고: 운영 약관을 고치지 않는다는 결정의 보존 TC 라 쓰자마자 green 이다.
