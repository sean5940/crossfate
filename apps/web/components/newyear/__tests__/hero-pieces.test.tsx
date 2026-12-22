import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { JagaeBand } from "../JagaeBand";
import { JagaeHero } from "../JagaeHero";
import { JogakHeroDay } from "../JogakHeroDay";

const HERO_SIZES = [
  [132, 114],
  [168, 146],
  [196, 170],
  [252, 219],
] as const;

const JAGAE_COLORS = ["", "-deep", "-pink", "-teal", "-violet"].map((suffix) => `var(--kr-jagae${suffix})`);

const hero = (width: number, height: number) => renderToStaticMarkup(<JagaeHero width={width} height={height} />);
const jogak = (sidePiece: 44 | 64 = 44) =>
  renderToStaticMarkup(
    <JogakHeroDay width={354} height={228} sidePiece={sidePiece}>
      <h1>제목</h1>
    </JogakHeroDay>,
  );

/** 조각마다 실제 좌표를 낸다. `transform` 이동을 더하고 상사 선(fill 이 none)은 뺀다. */
function polygons(html: string) {
  return [...html.matchAll(/<path d="([^"]+)"(?: transform="translate\(([\d.-]+) ([\d.-]+)\)")? fill="var[^>]*>/g)].map(
    ([, d, dx, dy]) => {
      const points: [number, number][] = [];
      let [x, y] = [0, 0];
      for (const [, command, first, second] of d!.matchAll(/([MLHV])\s*(-?[\d.]+)(?:\s+(-?[\d.]+))?/g)) {
        if (command === "V") y = Number(first);
        else x = Number(first);
        if (command === "M" || command === "L") y = Number(second);
        points.push([x + Number(dx ?? 0), y + Number(dy ?? 0)]);
      }
      return { side: dx !== undefined, points };
    },
  );
}

describe("자개 머리 판", () => {
  it.each(HERO_SIZES)("%i×%i 에서 조각이 모두 자리 안에 온전히 들어간다", (width, height) => {
    const html = hero(width, height);
    expect(html).not.toMatch(/NaN|Infinity|undefined/);
    expect(html).toContain(`width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`);

    const all = polygons(html);
    const medal = all.filter(({ side }) => !side);
    const pieces = all.filter(({ side }) => side);
    expect(medal).toHaveLength(12);
    expect(pieces.length).toBeGreaterThanOrEqual(10);
    for (const [x, y] of all.flatMap(({ points }) => points)) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(height);
    }
    for (const { points } of all) {
      const twiceArea = points.reduce((sum, [x, y], i) => {
        const [nextX, nextY] = points[(i + 1) % points.length]!;
        return sum + x * nextY - nextX * y;
      }, 0);
      expect(Math.abs(twiceArea)).toBeGreaterThan(100);
    }
  });

  it.each(HERO_SIZES)("%i×%i 에서 메달이 상사 선 안쪽에 있고 상사 선이 조각과 겹치지 않는다", (width, height) => {
    const html = hero(width, height);
    const lines = [...html.matchAll(/<path d="M([\d.]+) ([\d.]+)V([\d.]+)" fill="none"[^>]*>/g)];
    expect(lines).toHaveLength(2);
    for (const [tag] of lines) expect(tag).toContain('stroke-width="1.5" stroke-dasharray="6 1.5"');
    const [left, right] = lines.map(([, x]) => Number(x)) as [number, number];
    expect(left + right).toBeCloseTo(width, 1);

    const all = polygons(html);
    const xs = (side: boolean) => all.filter((p) => p.side === side).flatMap(({ points }) => points.map(([x]) => x));
    expect(Math.min(...xs(false))).toBeGreaterThan(left);
    expect(Math.max(...xs(false))).toBeLessThan(right);
    expect(xs(true).filter((x) => x > left - 1 && x < right + 1)).toEqual([]);
  });

  it("자개 다섯 빛을 다 쓰고 짙기가 0.78~1 이다", () => {
    for (const [width, height] of HERO_SIZES) {
      const html = hero(width, height);
      const fills = new Set([...html.matchAll(/fill="(var[^"]+)"/g)].map(([, fill]) => fill));
      expect([...fills].sort()).toEqual([...JAGAE_COLORS].sort());
      const opacities = [...html.matchAll(/fill-opacity="([\d.]+)"/g)].map(([, value]) => Number(value));
      expect(Math.min(...opacities)).toBeGreaterThanOrEqual(0.78);
      expect(Math.max(...opacities)).toBeLessThanOrEqual(1);
      expect(new Set(opacities).size).toBeGreaterThan(3);
      expect(html).not.toContain("Gradient");
    }
  });

  it("같은 크기면 같은 그림이고 좌표가 소수 둘째 자리를 넘지 않는다", () => {
    for (const [width, height] of HERO_SIZES) {
      expect(hero(width, height)).toBe(hero(width, height));
      expect(hero(width, height)).not.toMatch(/\d\.\d{3}/);
    }
  });
});

describe("자개 띠", () => {
  it("높이 12 로 부모 폭을 채우고 귀갑 선이 1px 이다", () => {
    const html = renderToStaticMarkup(<JagaeBand className="mb-2" />);
    expect(html).toMatch(/^<svg class="mb-2" width="100%" height="12"/);
    expect(html).toContain('stroke-width="1"');
    expect(html).toBe(renderToStaticMarkup(<JagaeBand className="mb-2" />));
  });

  it("한 쪽에 두 번 놓아도 무늬 id 가 겹치지 않고 저마다 제 무늬를 쓴다", () => {
    const html = renderToStaticMarkup(
      <>
        <JagaeBand />
        <JagaeBand />
      </>,
    );
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    expect(new Set(ids).size).toBe(2);
    expect([...html.matchAll(/url\(#([^)]+)\)/g)].map(([, id]) => id)).toEqual(ids);
  });
});

describe("조각보 머리 판", () => {
  it("가운데 치자 조각에 내용을 놓고 옆 조각만 화면 읽기에서 뺀다", () => {
    const html = jogak();
    const root = html.match(/^<div[^>]*>/)![0];
    expect(root).not.toContain("aria-hidden");
    expect(root).toContain('data-kr-day-only=""');
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(6);
    expect(html).toMatch(/<div style="[^"]*background:var\(--kr-chija\)"><h1>제목<\/h1><\/div><\/div>$/);
  });

  it("왼쪽과 오른쪽에 셋씩 놓고 대비 조각은 쪽마다 하나다", () => {
    const pieces = [...jogak().matchAll(/grid-area:([lr])\d;[^"]*background:var\(([^)]+)\)/g)];
    const colors = (side: string) => pieces.filter(([, s]) => s === side).map(([, , color]) => color);
    expect(colors("l")).toEqual(["--kr-yeonchija", "--kr-chija-mid", "--kr-yeonjjok"]);
    expect(colors("r")).toEqual(["--kr-yeonssuk", "--kr-yeonchija", "--kr-chija-mid"]);
  });

  it("옆 조각 폭과 솔기·시접 굵기가 정한 값이다", () => {
    expect(jogak(44)).toContain("grid-template-columns:44px minmax(0,1fr) 44px");
    expect(jogak(64)).toContain("grid-template-columns:64px minmax(0,1fr) 64px");
    expect(jogak()).toMatch(/^<div style="[^"]*gap:2px;background:var\(--kr-seam-day\)/);
    expect(jogak().match(/border:3px solid var\(--kr-seam-day\);opacity:0\.28/g)).toHaveLength(6);
    expect(jogak()).not.toContain("shadow");
    expect(jogak()).toBe(jogak());
  });
});

describe("세 부품 공통", () => {
  it("자개 두 부품은 장식이고 어두운 판에만 보인다", () => {
    for (const html of [renderToStaticMarkup(<JagaeBand />), hero(168, 146)]) {
      const root = html.match(/^<svg[^>]*>/)![0];
      expect(root).toContain('aria-hidden="true"');
      expect(root).toContain('data-kr-night-only=""');
    }
  });

  it.each(["JagaeBand", "JagaeHero", "JogakHeroDay"])("%s 소스에 그림 태그·색 값·바깥 주소가 없다", (name) => {
    const source = readFileSync(fileURLToPath(new URL(`../${name}.tsx`, import.meta.url)), "utf8");
    expect(source).not.toMatch(/<img|<image/i);
    expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/i);
    expect(source).not.toMatch(/https?:|\/\/[a-z]/i);
  });
});
