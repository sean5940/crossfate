/**
 * 브라우저 안에서 계산된 색과 모양을 읽는다. 색은 캔버스에 칠해 읽으므로 `oklab()` 같은 꼴도 rgb 로 맞는다.
 * 대비 계산과 하한 판정은 시험 쪽(`color.ts`)이 한다.
 */
import type { Page } from "playwright";

import { ratioOf, type Rgb } from "./color";

/** 경계와 포커스를 재는 부품이다. */
export const CONTROLS = 'button, input, select, textarea, [role="button"], [data-ui^="button-"]';
export const FOCUSABLES = `${CONTROLS}, a[data-ui="patch"], [data-language-links] a`;

interface Kit {
  rgba(color: string): [number, number, number, number];
  behind(node: Element | null): [number, number, number] | null;
  shown(node: Element): boolean;
  name(node: Element): string;
}

type KitWindow = Window & { __measure: Kit };

/** 재는 함수를 심고 움직임을 멈춘다. 색이 바뀌는 도중의 값을 읽지 않게 한다. */
async function install(page: Page): Promise<void> {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
  await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const paint = canvas.getContext("2d", { willReadFrequently: true });
    const rgba = (color: string): [number, number, number, number] => {
      if (paint === null) return [0, 0, 0, 0];
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = "rgba(0, 0, 0, 0)";
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0, a = 0] = paint.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    (window as unknown as { __measure: Kit }).__measure = {
      rgba,
      behind: (node) => {
        for (let at = node; at !== null; at = at.parentElement) {
          const [r, g, b, a] = rgba(getComputedStyle(at).backgroundColor);
          if (a > 0.99) return [r, g, b];
        }
        return null;
      },
      shown: (node) => {
        const rect = node.getBoundingClientRect();
        return rect.width > 1 && rect.height > 1 && node.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      },
      name: (node) => {
        const key = node.closest("[data-ux-key]")?.getAttribute("data-ux-key");
        const steps: string[] = [];
        for (let at: Element | null = node; at !== null && at !== document.body && steps.length < 4; at = at.parentElement) {
          const index = [...(at.parentElement?.children ?? [])].indexOf(at) + 1;
          steps.unshift(`${at.tagName.toLowerCase()}:nth-child(${index})`);
        }
        return `${key ?? "Key 없음"} ${steps.join(">")}`;
      },
    };
  });
}

interface Sample {
  name: string;
  fg: Rgb;
  bg: Rgb | null;
  min: number;
}

function misses(samples: readonly Sample[]): string[] {
  return samples.flatMap(({ name, fg, bg, min }) => {
    if (bg === null) return [`${name}: 단색 배경을 찾지 못했다`];
    const ratio = ratioOf(fg, bg);
    return ratio >= min ? [] : [`${name}: rgb(${fg.join(",")}) / rgb(${bg.join(",")}) = ${ratio.toFixed(2)} < ${min}`];
  });
}

/** axe 가 배경을 정하지 못한 글자를 직접 잰다. 선택자마다 요소 하나다. 못 찾은 선택자는 재지 못한 것이라 실패로 낸다. */
export async function textMisses(page: Page, selectors: readonly string[]): Promise<string[]> {
  await install(page);
  const lost = await page.evaluate((list) => list.filter((selector) => document.querySelector(selector) === null), selectors);
  const samples = await page.evaluate((list) => {
    const kit = (window as unknown as KitWindow).__measure;
    return list.flatMap((selector) => {
      const node = document.querySelector(selector);
      if (node === null || node.closest("canvas, img") !== null || !kit.shown(node)) return [];
      const style = getComputedStyle(node);
      const size = parseFloat(style.fontSize);
      const large = size >= 24 || (Number(style.fontWeight) >= 700 && size >= 18.66);
      const bg = kit.behind(node);
      const [r, g, b, a] = kit.rgba(style.color);
      const mix = (value: number, at: 0 | 1 | 2) => Math.round(value * a + (bg?.[at] ?? value) * (1 - a));
      const fg: [number, number, number] = [mix(r, 0), mix(g, 1), mix(b, 2)];
      return [{ name: kit.name(node), fg, bg, min: large ? 3 : 4.5 }];
    });
  }, selectors);
  return [...lost.map((selector) => `${selector}: 요소를 찾지 못해 재지 못했다`), ...misses(samples)];
}

/**
 * 버튼·입력칸의 경계를 잰다. 테두리 대비의 최솟값과 채움 대비 가운데 큰 쪽이 그 부품의 값이다.
 * `bordersOf` 를 주면 그 요소들의 테두리만 본다(오류 상태 입력칸).
 * 테두리도 채움도 없는 글자 버튼은 글자로 알아보므로 세지 않는다(WCAG 1.4.11). 그 글자는 글자 대비가 본다.
 * 브라우저가 그리는 체크박스·라디오도 뺀다. 채운 버튼·외곽 버튼·글 입력칸은 경계가 없으면 실패다.
 */
export async function edgeMisses(page: Page, bordersOf?: string): Promise<{ count: number; found: string[] }> {
  await install(page);
  const parts = await page.evaluate(
    ({ selector, onlyBorders }) => {
      const kit = (window as unknown as KitWindow).__measure;
      return [...document.querySelectorAll(selector)]
        .filter((node) => kit.shown(node) && !node.matches(':disabled, [aria-disabled="true"]'))
        .map((node) => {
          const style = getComputedStyle(node);
          const sides = ["Top", "Right", "Bottom", "Left"] as const;
          const borders = sides
            .filter((side) => parseFloat(style[`border${side}Width`]) > 0 && style[`border${side}Style`] !== "none")
            .map((side) => kit.rgba(style[`border${side}Color`]));
          const bare = borders.length === 0 && kit.rgba(style.backgroundColor)[3] === 0;
          const isField = node.matches("input, select, textarea");
          const isNative = node.matches('input[type="checkbox"], input[type="radio"]') && style.appearance !== "none";
          const needsEdge = isField || node.matches('[data-ui="button-primary"], [data-ui="button-secondary"]');
          return {
            name: kit.name(node),
            exempt: !onlyBorders && bare && (isNative || !needsEdge),
            borders,
            fill: onlyBorders ? ([0, 0, 0, 0] as [number, number, number, number]) : kit.rgba(style.backgroundColor),
            bg: kit.behind(node.parentElement),
          };
        });
    },
    { selector: bordersOf ?? CONTROLS, onlyBorders: bordersOf !== undefined },
  );
  const found = parts.flatMap(({ name, exempt, borders, fill, bg }) => {
    if (exempt) return [];
    if (bg === null) return [`${name}: 단색 배경을 찾지 못했다`];
    // 비치는 색은 바깥 배경과 섞인 색으로 본다.
    const against = ([r, g, b, a]: readonly [number, number, number, number]) =>
      ratioOf([r * a + bg[0] * (1 - a), g * a + bg[1] * (1 - a), b * a + bg[2] * (1 - a)], bg);
    const border = borders.length === 0 ? 1 : Math.min(...borders.map(against));
    const value = Math.max(border, against(fill));
    return value >= 3 ? [] : [`${name}: 테두리 ${JSON.stringify(borders[0] ?? null)} 채움 ${JSON.stringify(fill)} / ${JSON.stringify(bg)} = ${value.toFixed(2)} < 3`];
  });
  return { count: parts.length, found };
}

/**
 * Tab 으로 부품을 돌며 포커스 표시를 잰다. 묶음 안의 라디오처럼 Tab 이 건너뛰는 것은 바로 포커스를 준다.
 * 끝내 포커스를 받지 못한 부품은 재지 못한 것이라 실패로 낸다.
 */
export async function focusMisses(page: Page): Promise<{ count: number; found: string[] }> {
  await install(page);
  const total = await page.evaluate((selector) => {
    const kit = (window as unknown as KitWindow).__measure;
    const targets = [...document.querySelectorAll(selector)].filter(
      (node) => kit.shown(node) && !node.matches(':disabled, [aria-disabled="true"], [tabindex="-1"]'),
    );
    targets.forEach((node, i) => node.setAttribute("data-focus-probe", String(i)));
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo(0, 0);
    return targets.length;
  }, FOCUSABLES);

  const read = () =>
    page.evaluate(() => {
      const kit = (window as unknown as KitWindow).__measure;
      const node = document.activeElement;
      const probe = node?.getAttribute("data-focus-probe") ?? null;
      if (node === null || probe === null) return null;
      const style = getComputedStyle(node);
      let color: string | null = null;
      if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0) color = style.outlineColor;
      else {
        // `box-shadow` 의 겹마다 "색 x y 흐림 퍼짐" 이다. 흐림이 0 이고 색이 있는 첫 겹을 쓴다.
        const layers = style.boxShadow === "none" ? [] : style.boxShadow.split(/,(?![^(]*\))/);
        for (const layer of layers) {
          const lengths = layer.match(/-?[\d.]+px/g) ?? [];
          const paint = layer.replace(/-?[\d.]+px/g, "").replace("inset", "").trim();
          const drawn = lengths.some((length) => parseFloat(length) !== 0);
          if (parseFloat(lengths[2] ?? "0") === 0 && drawn && kit.rgba(paint)[3] > 0) {
            color = paint;
            break;
          }
        }
      }
      const ring = color === null ? null : kit.rgba(color);
      return { probe, name: kit.name(node), ring, bg: kit.behind(node.parentElement) };
    });

  const seen = new Map<string, NonNullable<Awaited<ReturnType<typeof read>>>>();
  const focusableCount = await page.locator("a[href], button, input, select, textarea, summary, [tabindex]").count();
  for (let i = 0; i < focusableCount + 5 && seen.size < total; i += 1) {
    await page.keyboard.press("Tab");
    const state = await read();
    if (state !== null) seen.set(state.probe, state);
  }
  for (let i = 0; i < total; i += 1) {
    if (seen.has(String(i))) continue;
    await page.evaluate((at) => document.querySelector<HTMLElement>(`[data-focus-probe="${at}"]`)?.focus(), i);
    const state = await read();
    if (state?.probe === String(i)) seen.set(state.probe, state);
  }

  const unreached = await page.evaluate(
    ({ count, reached }) => {
      const kit = (window as unknown as KitWindow).__measure;
      return Array.from({ length: count }, (_, i) => String(i))
        .filter((probe) => !reached.includes(probe))
        .map((probe) => {
          const node = document.querySelector(`[data-focus-probe="${probe}"]`);
          return `${node === null ? `${probe}번째 부품` : kit.name(node)}: 포커스를 받지 못했다`;
        });
    },
    { count: total, reached: [...seen.keys()] },
  );
  const found = [...seen.values()].flatMap(({ name, ring, bg }) => {
    if (ring === null) return [`${name}: 포커스 표시가 없다`];
    if (bg === null) return [`${name}: 단색 배경을 찾지 못했다`];
    const [r, g, b, a] = ring;
    return misses([{ name, fg: [r * a + bg[0] * (1 - a), g * a + bg[1] * (1 - a), b * a + bg[2] * (1 - a)], bg, min: 3 }]);
  });
  return { count: seen.size, found: [...unreached, ...found] };
}

export interface Look {
  name: string;
  /** 부품 표지(`data-ui`)다. 없으면 빈 글이다. */
  ui: string;
  /** 화면에 그려진 높이(px)다. 소수 첫째 자리까지 본다. */
  height: number;
  background: string;
  color: string;
  font: string;
  radius: string[];
  /** 네 변의 굵기·모양·색이다. */
  border: string[];
  shadow: string;
}

/** 보이는 요소들의 계산된 모양이다. 색은 rgb 로 맞춘다. */
export async function looksOf(page: Page, selector: string): Promise<Look[]> {
  await install(page);
  return page.evaluate((css) => {
    const kit = (window as unknown as KitWindow).__measure;
    const flat = (color: string) => `rgba(${kit.rgba(color).join(",")})`;
    return [...document.querySelectorAll(css)].filter(kit.shown).map((node) => {
      const style = getComputedStyle(node);
      const sides = ["Top", "Right", "Bottom", "Left"] as const;
      return {
        name: kit.name(node),
        ui: node.getAttribute("data-ui") ?? "",
        height: Math.round(node.getBoundingClientRect().height * 10) / 10,
        background: flat(style.backgroundColor),
        color: flat(style.color),
        font: style.fontFamily,
        radius: [
          style.borderTopLeftRadius,
          style.borderTopRightRadius,
          style.borderBottomRightRadius,
          style.borderBottomLeftRadius,
        ],
        border: sides.map(
          (side) => `${style[`border${side}Width`]} ${style[`border${side}Style`]} ${flat(style[`border${side}Color`])}`,
        ),
        shadow: style.boxShadow,
      };
    });
  }, selector);
}

/**
 * 버튼과 조각, 그 안에서 글자를 바로 가진 요소 가운데 글이 옆으로 넘친 것이다.
 * 인라인 요소는 자기 안쪽 폭이 없어(`clientWidth` 0) 가장 가까운 바깥 상자의 좌우 끝과 견준다.
 */
export async function textOverflows(page: Page): Promise<{ count: number; found: string[] }> {
  await install(page);
  return page.evaluate(() => {
    const kit = (window as unknown as KitWindow).__measure;
    const roots = [...document.querySelectorAll('[data-ui^="button-"], [data-ui="patch"]')];
    const holdsText = (node: Element) =>
      [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && (child.textContent ?? "").trim() !== "");
    const nodes = new Set(roots.flatMap((root) => [root, ...[...root.querySelectorAll("*")].filter(holdsText)]));
    const found = [...nodes].filter(kit.shown).flatMap((node) => {
      if (node.clientWidth > 0) {
        return node.scrollWidth > node.clientWidth ? [`${kit.name(node)}: ${node.scrollWidth} > ${node.clientWidth}`] : [];
      }
      let box = node.parentElement;
      while (box !== null && box.clientWidth === 0) box = box.parentElement;
      if (box === null) return [];
      const [inner, outer] = [node.getBoundingClientRect(), box.getBoundingClientRect()];
      const over = Math.max(inner.right - outer.right, outer.left - inner.left);
      return over > 1 ? [`${kit.name(node)}: 바깥 상자를 ${over.toFixed(1)}px 넘었다`] : [];
    });
    return { count: roots.length, found };
  });
}
