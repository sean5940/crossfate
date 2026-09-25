import { withJosa } from "@crossfate/narrate";

type Josa = Parameters<typeof withJosa>[1];
export type Vars = Record<string, string | number>;

const TOKEN = /\{(\w+)(?::([^}]+))?\}/g;

/**
 * 문구 틀의 {이름} 자리를 채운다.
 *
 * 한국어는 앞말 받침에 따라 조사가 갈려서 틀에 {who:과} 처럼 조사를 함께
 * 적는다. 값을 넣은 뒤 받침을 보고 "과/와"를 고른다. 다른 언어 틀에는
 * 조사 표시를 쓰지 않는다.
 */
export function fmt(template: string, vars: Vars = {}): string {
  return template.replace(TOKEN, (whole, key: string, josa?: string) => {
    if (!(key in vars)) return whole;
    const value = String(vars[key]);
    return josa ? withJosa(value, josa as Josa) : value;
  });
}
