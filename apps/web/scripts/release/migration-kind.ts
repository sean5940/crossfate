/**
 * 이관 SQL 이 데이터를 지우거나 고치는가 (ADR-0058 2.4). 주석·문자열 밖만 본다.
 *
 * 스텁이다. TASK-1 이 채운다.
 * 운영자가 Node 로 직접 읽는 파일이다. 지워도 남는 문법만 쓴다.
 */

export function isDestructiveMigration(sql: string): boolean {
  void sql;
  return false;
}
