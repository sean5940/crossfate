# Supabase 붙이기

- 작성일: 2026-09-07
- 걸리는 시간: 10분 남짓
- 필요한 것: Supabase 계정 (무료로 만들 수 있다)

---

## 지금 상태

코드는 이미 두 갈래로 되어 있다. 설정이 있으면 Supabase 에 쓰고, 없으면 `apps/web/.data/` 아래 파일에 쓴다. **지금은 파일에 쓰고 있고, 그대로 두어도 서비스는 온전히 돌아간다.**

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

1. 왼쪽 아래 `Project Settings` 를 연다.
2. `API` 를 고른다.
3. 두 가지를 복사한다.
   - `Project URL`
   - `service_role` 열쇠 (`anon` 이 아니다)

`service_role` 열쇠는 행 수준 보안을 넘어선다. **브라우저로 나가면 안 된다.** 서버에서만 쓴다.

## 4. 넣기

```bash
cp apps/web/.env.example apps/web/.env.local
```

`.env.local` 을 열어 채운다.

```
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

이름 앞에 `NEXT_PUBLIC_` 을 붙이지 않는다. 붙이면 브라우저 번들에 들어가 열쇠가 샌다.

`.env.local` 은 `.gitignore` 에 걸려 있어 저장소에 올라가지 않는다.

## 5. 확인

```bash
node scripts/check-db.mjs
```

표가 있는지, 읽고 쓸 수 있는지, 결과를 지우면 궁합도 사라지는지까지 본다. 점검용으로 넣은 것은 스스로 지운다.

`8/8 통과` 가 나오면 붙은 것이다.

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

1. [계정 설정의 Access Tokens](https://supabase.com/dashboard/account/tokens) 에서 토큰을 하나 만든다.
2. 프로젝트 참조 아이디를 확인한다. 대시보드 주소의 `/project/` 뒤에 붙은 문자열이다.
3. 아래 명령을 돌린다.

```bash
claude mcp add supabase \
  -e SUPABASE_ACCESS_TOKEN=<발급받은 토큰> \
  -- npx -y @supabase/mcp-server-supabase@latest \
     --read-only --project-ref=<프로젝트 참조 아이디>
```

4. 대화창을 다시 연다. MCP 서버는 세션이 시작될 때 물리므로 이미 열려 있는 창에서는 바로 쓰이지 않는다.

### 주의할 것

- **`--read-only` 를 붙인다.** 읽기만 하게 막아 두면 실수로 지우는 일이 없다. 쓰기가 필요하면 그때 떼면 된다.
- **`--project-ref` 로 프로젝트를 묶는다.** 토큰 자체는 계정 전체에 닿으므로 범위를 좁혀 둔다.
- 토큰이 `.mcp.json` 에 들어간다. 그 파일은 `.gitignore` 에 걸어 두었다.
- 쓰지 않게 되면 대시보드에서 토큰을 폐기한다.

### 무엇이 달라지나

MCP 는 개발할 때 쓰는 도구다. 서비스가 데이터베이스에 붙는 길과는 무관하다. 서비스는 `.env.local` 의 열쇠로 붙고, MCP 는 대화창이 붙는다. 둘은 따로 논다.

## 무료로 어디까지

Supabase 무료 티어는 데이터베이스 500MB 와 월 5만 명 활성 사용자를 준다. 우리가 저장하는 것은 결과 한 건에 백 바이트 남짓이라 한동안 넉넉하다.

일주일 넘게 아무도 안 쓰면 프로젝트가 잠시 멈춘다. 다시 열면 깨어난다.
