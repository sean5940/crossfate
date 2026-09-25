import { withJosa } from "./josa";

type Josa = Parameters<typeof withJosa>[1];
export type FormatVars = Record<string, string | number>;

const TOKEN = /\{(\w+)(?::([^}]+))?\}/g;

/**
 * 문구 틀의 {이름} 자리를 채운다.
 *
 * 한국어는 앞말 받침에 따라 조사가 갈려서 틀에 {who:과}, {blurb:이에요}처럼
 * 조사를 함께 적는다. 값을 넣은 뒤 받침을 보고 알맞은 쪽을 고른다. 다른
 * 언어 틀에는 조사 표시를 쓰지 않는다. 화면(apps/web)도 이 함수를 쓴다.
 */
export function fmt(template: string, vars: FormatVars = {}): string {
  return template.replace(TOKEN, (whole, key: string, josa?: string) => {
    if (!(key in vars)) return whole;
    const value = String(vars[key]);
    return josa ? withJosa(value, josa as Josa) : value;
  });
}
