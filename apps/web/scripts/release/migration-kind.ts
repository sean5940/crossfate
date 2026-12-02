/**
 * 이관 SQL 이 데이터를 지우거나 고치는가 (ADR-0058 2.4). 주석·문자열 밖만 본다.
 * 표시용이다. 적용 여부를 바꾸지 않는다. 확신이 없는 꼴(`UPDATE`·`DELETE`·`REPLACE`)은 고치기로 센다.
 * SQL 키워드 대소문자는 가리지 않는다.
 * 운영자가 Node 로 직접 읽는 파일이다. 지워도 남는 문법만 쓴다.
 */

/** 주석(`--` 줄, `/* *\/` 묶음)과 작은따옴표 문자열을 빈칸으로 바꾼다. 문자열 안 `''` 는 따옴표 하나다. */
function stripCommentsAndStrings(sql: string): string {
  let out = "";
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (ch === "-" && next === "-") {
      const end = sql.indexOf("\n", i);
      i = end < 0 ? sql.length : end;
      out += " ";
    } else if (ch === "/" && next === "*") {
      const end = sql.indexOf("*/", i + 2);
      i = end < 0 ? sql.length : end + 2;
      out += " ";
    } else if (ch === "'") {
      i += 1;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") i += 2;
        else if (sql[i] === "'") break;
        else i += 1;
      }
      i += 1;
      out += " ";
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

/** 지우기(`DROP …`), 이름 바꾸기(`ALTER TABLE … RENAME`), 표를 새로 만들어 옮기기(뒤에 `DROP TABLE`), 확신 없는 고치기다. */
const DESTRUCTIVE: readonly RegExp[] = [
  /\bDROP\s+(TABLE|COLUMN|INDEX|VIEW|TRIGGER)\b/i,
  /\bALTER\s+TABLE\b[^;]*\b(RENAME|DROP)\b/i,
  /\bUPDATE\b/i,
  /\bDELETE\s+FROM\b/i,
  /\bREPLACE\s+INTO\b/i,
  /\bINSERT\s+OR\s+REPLACE\b/i,
  /\bTRUNCATE\b/i,
];

export function isDestructiveMigration(sql: string): boolean {
  const code = stripCommentsAndStrings(sql);
  return DESTRUCTIVE.some((pattern) => pattern.test(code));
}
