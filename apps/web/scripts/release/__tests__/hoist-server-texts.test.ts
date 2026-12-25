/** 글을 모은 묶음이 원래 묶음과 같은 값을 내는지 본다. 실제 묶음 대신 같은 꼴의 짧은 코드를 돌린다. */
import { describe, expect, it } from "vitest";

import { hoistServerTexts } from "../hoist-server-texts";

const LONG = "봄에는 미뤄 둔 연락을 먼저 하고 여름에는 새로 만난 사람과 오래 걷는 해입니다.";
const THAI = "ปีนี้เป็นปีที่เริ่มต้นสิ่งใหม่ได้ดี และได้พบเพื่อนเก่าอีกครั้งในฤดูใบไม้ร่วง";

/** `export default` 한 줄로 끝나는 코드를 돌려 그 값을 받는다. */
function run(code: string, texts = ""): unknown {
  const body = code.replace(/^import (\w+) from "\.\/server-texts\.txt";$/m, "const $1 = texts;").replace("export default ", "return ");
  return new Function("texts", body)(texts);
}

/** 묶음 도구처럼 ASCII 밖 글자를 `\u` 로 적은 문자열 표기다. */
const literal = (text: string): string =>
  JSON.stringify(text).replace(/[^ -~]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`);

describe("서버 글 모으기", () => {
  it("여러 벌 실린 글을 한 벌로 모으고 값은 그대로다", () => {
    const source = `const a=()=>{return${literal(LONG)}};const b={x:${literal(LONG)},y:[${literal(THAI)}]};export default [a(),b,JSON.parse(${literal(JSON.stringify({ t: THAI }))})]`;
    const { code, texts, replaced, unique } = hoistServerTexts(source);
    expect({ replaced, unique }).toEqual({ replaced: 4, unique: 3 });
    expect(texts.split(LONG)).toHaveLength(2);
    expect(code).not.toContain("\\u");
    expect(run(code, texts)).toEqual(run(source));
  });

  it("객체 이름·계산하지 않는 메서드 이름·태그 템플릿은 그대로 둔다", () => {
    const tag = "const t=(s)=>s.raw[0];";
    const source = `${tag}const o={${literal(LONG)}:1,${literal(THAI)}(){return 2}};export default [o,Object.keys(o),t\`${literal(LONG).slice(1, -1)}\`]`;
    const { code, texts, replaced } = hoistServerTexts(source);
    expect(replaced).toBe(0);
    expect(JSON.stringify(run(code, texts))).toBe(JSON.stringify(run(source)));
  });

  it("계산한 이름과 끼운 값이 없는 템플릿 문자열은 모은다", () => {
    const source = `const o={[${literal(LONG)}]:1};export default [o,\`${literal(THAI).slice(1, -1)}\\n\`]`;
    const { code, texts, replaced } = hoistServerTexts(source);
    expect(replaced).toBe(2);
    expect(run(code, texts)).toEqual(run(source));
  });

  it("짧은 글과 ASCII 글, 짝이 깨진 서로게이트는 손대지 않는다", () => {
    const source = `export default ["\\uac00\\ub098",${JSON.stringify("a".repeat(200))},"${"\\ud83d".repeat(12)}"]`;
    const { code, texts, replaced } = hoistServerTexts(source);
    expect({ replaced, texts }).toEqual({ replaced: 0, texts: "" });
    expect(run(code)).toEqual(run(source));
  });

  it("정규식의 글자도 이스케이프해 묶음에 ASCII 만 남긴다", () => {
    const source = `const r=/^[\\d\\s년월일]+$|₩|(?:가|😀)/u;export default ["2026년 1월".match(r)?.[0],"₩".match(r)?.[0],"😀".match(r)?.[0],${literal(LONG)}]`.replace(
      /"[^"]*"/g,
      (quoted) => (/\\u/.test(quoted) ? quoted : literal(JSON.parse(quoted) as string)),
    );
    const { code, texts } = hoistServerTexts(source);
    expect(code).toMatch(/^[\n -~]*$/);
    expect(run(code, texts)).toEqual(["2026년 1월", "₩", "😀", LONG]);
  });

  it("이미 모은 묶음에 다시 돌리면 멈춘다", () => {
    const { code } = hoistServerTexts(`export default ${literal(LONG)}`);
    expect(() => hoistServerTexts(code)).toThrow("이미 글을 모은 묶음");
  });
});
