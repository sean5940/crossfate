# Supabase 붙이기

- 작성일: 2026-09-07
- 걸리는 시간: 10분 남짓
- 필요한 것: Supabase 계정 (무료로 만들 수 있다)

---

## 지금 상태

코드는 두 갈래로 되어 있다. 설정이 있으면 Supabase 에 쓰고, 없으면 `apps/web/.data/` 아래 파일에 쓴다.

**이 저장소는 이미 붙였다.** `apps/web/.env.local` 에 열쇠가 들어 있고 그 파일은 저장소에 올라가지 않는다. 새로 받아 온 사람은 아래 절차대로 자기 프로젝트를 만들면 되고, 설정 없이도 파일 저장소로 온전히 돌아간다.

Supabase 로 옮기면 이런 것이 달라진다.

| | 파일 | Supabase |
|---|---|---|
| 여러 사람이 동시에 | 어긋날 수 있다 | 괜찮다 |
| 서버를 새로 띄우면 | 파일이 남아 있으면 유지 | 유지 |
| 여러 대에 배포하면 | 서버마다 따로 논다 | 하나로 모인다 |
| 배포 환경 | 쓸 수 있는 디스크가 필요 | 필요 없다 |

Vercel 같은 곳에 올리면 디스크가 요청마다 초기화되므로 파일 저장소는 쓸 수 없다. **배포할 생각이면 Supabase 가 필요하다.**

## 1. 프로젝트 만들기

1. [supabase.com](https://supabase.com) 에서 계정을 만든다.
2. `New project` 를 누른다.
3. 이름은 아무거나, 지역은 `Northeast Asia (Seoul)` 을 고른다. 가까울수록 빠르다.
4. 데이터베이스 비밀번호를 정한다. 이건 따로 쓸 일이 없지만 어딘가 적어 둔다.
5. 만들어지는 데 1분쯤 걸린다.

## 2. 표 만들기

1. 왼쪽 메뉴에서 `SQL Editor` 를 연다.
2. `New query` 를 누른다.
3. 이 저장소의 `supabase/schema.sql` 을 통째로 복사해 붙여 넣는다.
4. `Run` 을 누른다.

`Success. No rows returned` 가 나오면 된 것이다.

무엇이 만들어지는지는 그 파일에 주석으로 적어 두었다. 표 셋과 접근 정책이다.

## 3. 열쇠 가져오기

Supabase 에는 성격이 다른 열쇠가 둘 있다. 헷갈리면 곤란해지므로 먼저 정리한다.

| 무엇 | 어디에 쓰나 | 권한 |
|---|---|---|
| **프로젝트 API 열쇠** | 서비스가 데이터베이스에 붙을 때 | 그 프로젝트 안에서만 |
| **개인 접근 토큰** | 대화창이나 명령줄에서 프로젝트를 다룰 때 | 계정 전체 |

지금 필요한 것은 **프로젝트 API 열쇠**다. 개인 접근 토큰은 뒤의 MCP 절에서만 쓴다.

1. 왼쪽 아래 `Project Settings` 를 연다.
2. `API Keys` 를 고른다.
3. 두 가지를 복사한다.
   - `Project URL`
   - **비밀 열쇠**

비밀 열쇠는 프로젝트를 만든 시기에 따라 이름이 다르다.

- 새로 만든 프로젝트: `sb_secret_` 로 시작하는 `Secret key`
- 예전 프로젝트: `service_role` 이라는 이름의 긴 JWT

두 형식 모두 받아들이지만 새 프로젝트라면 `Secret key` 를 쓴다. `service_role` 형식은 2026년 말에 지원이 끝난다고 공지됐다.

**옆에 있는 `Publishable key`(또는 `anon`)를 가져오면 안 된다.** 그것은 브라우저용이라 행 수준 보안에 막혀 쓰기가 되지 않는다.

비밀 열쇠는 행 수준 보안을 넘어선다. **브라우저로 나가면 안 된다.** 서버에서만 쓴다.

## 4. 넣기

```bash
cp apps/web/.env.example apps/web/.env.local
```

`.env.local` 을 열어 채운다.

```
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
```

예전 프로젝트라면 이렇게 쓴다.

```
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

이름 앞에 `NEXT_PUBLIC_` 을 붙이지 않는다. 붙이면 브라우저 번들에 들어가 열쇠가 샌다.

`.env.local` 은 `.gitignore` 에 걸려 있어 저장소에 올라가지 않는다.

## 5. 확인

```bash
node scripts/check-db.mjs
```

표가 있는지, 읽고 쓸 수 있는지, 결과를 지우면 궁합도 사라지는지까지 본다. 점검용으로 넣은 것은 스스로 지운다.

`10/10 통과` 가 나오면 붙은 것이다.

## 6. 쓰던 것 옮기기 (있다면)

파일로 돌리며 만든 결과가 있으면 옮긴다.

```bash
node scripts/migrate-to-supabase.mjs --dry   # 무엇이 옮겨지는지만 본다
node scripts/migrate-to-supabase.mjs         # 실제로 옮긴다
```

여러 번 돌려도 같은 것이 두 번 들어가지 않는다. 파일은 그대로 두므로 확인한 뒤에 지우면 된다.

## 7. 서버 다시 띄우기

```bash
corepack pnpm dev
```

환경 변수는 서버가 뜰 때 읽으므로 다시 띄워야 바뀐다.

결과를 하나 만들어 보고 Supabase 대시보드의 `Table Editor` 에서 `readings` 표에 줄이 늘었는지 보면 확실하다.

## 명령줄로 한 번에 하기

대시보드에 들어가지 않고 끝낼 수도 있다. 이 저장소를 붙일 때 쓴 방법이다.

- 명령줄 도구는 브라우저를 띄울 수 없는 자리에서 `supabase login` 이 통하지 않는다. `--token` 이나 `SUPABASE_ACCESS_TOKEN` 을 줘야 한다.
- 표는 대시보드에 들어가지 않고도 만들 수 있다. 관리 API 의 `/database/query` 에 SQL 을 그대로 보내면 된다.
- 비밀 열쇠는 `supabase projects api-keys` 로 보면 가려져 나온다. `--reveal` 을 붙여야 전체가 나온다.

```bash
export SUPABASE_ACCESS_TOKEN=<개인 접근 토큰>
supabase projects list                       # 프로젝트 참조 아이디 확인

curl -X POST "https://api.supabase.com/v1/projects/<ref>/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @<schema.sql 을 감싼 JSON>

supabase projects api-keys --project-ref <ref> --reveal --output json
```

## 접근 정책에 대해

회원가입이 없어서 사용자를 구분할 수단이 없다. 대신 이렇게 나눴다.

- **읽기는 누구나** 할 수 있다. 대신 아이디가 무작위라 아이디를 모르면 열 수 없다. 이것이 사실상의 자물쇠다.
- **쓰기는 서버만** 한다. 브라우저에서 오는 요청은 정책이 없어 막힌다.

나중에 회원가입을 붙이면 정책을 사용자 기준으로 다시 짜야 한다.

## 배포할 때

Vercel 에 올린다면 프로젝트 설정의 `Environment Variables` 에 같은 두 값을 넣는다. 여기서도 `NEXT_PUBLIC_` 을 붙이지 않는다.

`NEXT_PUBLIC_SITE_URL` 도 함께 넣는다. 공유했을 때 그림이 뜨려면 절대 주소가 있어야 한다.

## 대화로 데이터베이스를 다루려면 (선택)

Supabase 는 MCP 서버를 낸다. 붙여 두면 대화창에서 표를 조회하거나 마이그레이션을 만들 수 있다. 없어도 서비스는 잘 돈다.

### 붙이는 법

**토큰을 미리 만들 필요가 없다.** MCP 서버가 브라우저를 열어 인증을 받는다. 처음 쓸 때 승인 화면이 한 번 뜬다.

1. 프로젝트 참조 아이디를 확인한다. 대시보드 주소의 `/project/` 뒤에 붙은 문자열이다.
2. 아래 명령을 돌린다.

```bash
claude mcp add supabase \
  -- npx -y @supabase/mcp-server-supabase@latest \
     --read-only --project-ref=<프로젝트 참조 아이디>
```

3. 대화창을 다시 연다. MCP 서버는 세션이 시작될 때 물리므로 이미 열려 있는 창에서는 바로 쓰이지 않는다.

### 토큰을 직접 만들어야 하는 경우

자동 배포처럼 브라우저를 띄울 수 없는 자리에서는 개인 접근 토큰이 필요하다. [계정 설정의 Access Tokens](https://supabase.com/dashboard/account/tokens) 에서 만들고 `SUPABASE_ACCESS_TOKEN` 으로 넘긴다.

**권한은 고를 수 없다.** Supabase 문서가 이렇게 적어 두었다.

> Grant write access to all of the available scopes. In the future, the MCP server will support more fine-grained scopes, but for now all scopes are required.

즉 토큰 하나가 계정 전체에 닿는다. 그래서 아래 두 가지로 범위를 좁힌다.

### 주의할 것

- **`--read-only` 를 붙인다.** 모든 질의가 읽기 전용 사용자로 돌아간다. 쓰기가 필요할 때만 뗀다.
- **`--project-ref` 로 프로젝트를 묶는다.** 계정 단위 도구가 아예 꺼지고 그 프로젝트만 보인다. 토큰 권한을 좁힐 수 없으니 여기서 좁힌다.
- **운영 데이터에는 필요할 때만 붙인다.** 문서도 "Connect to a production project only when the task requires production evidence" 라고 적는다.
- 토큰을 쓴다면 `.mcp.json` 에 들어간다. 그 파일은 `.gitignore` 에 걸어 두었다.
- 쓰지 않게 되면 대시보드에서 토큰을 폐기한다.

### 프롬프트 주입에 대해

MCP 로 데이터베이스를 읽으면 그 안에 든 글도 함께 읽힌다. 누군가 결과 화면의 닉네임 같은 자리에 지시문처럼 보이는 글을 넣어 두면, 그것을 읽은 도구가 엉뚱하게 움직일 수 있다.

문서도 이 위험을 짚으며 도구 호출을 사람이 하나씩 확인하라고 권한다. 읽기 전용으로 두는 이유가 여기에도 있다.

### 무엇이 달라지나

MCP 는 개발할 때 쓰는 도구다. 서비스가 데이터베이스에 붙는 길과는 무관하다. 서비스는 `.env.local` 의 열쇠로 붙고, MCP 는 대화창이 붙는다. 둘은 따로 논다.

## 무료로 어디까지

Supabase 무료 티어는 데이터베이스 500MB 와 월 5만 명 활성 사용자를 준다. 우리가 저장하는 것은 결과 한 건에 백 바이트 남짓이라 한동안 넉넉하다.

일주일 넘게 아무도 안 쓰면 프로젝트가 잠시 멈춘다. 다시 열면 깨어난다.
