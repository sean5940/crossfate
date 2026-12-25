// @vitest-environment node
/**
 * 새 산통 장면 시험이다. 소프트웨어 WebGL 로 뽑기 화면을 열고 자리·모델·정지 그림·이벤트를 본다.
 * 막대가 통을 뚫는지는 브라우저 없이 물리 계산만 돌려 본다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Browser, Page } from "playwright";

import { SCENE_CANVAS_SIZE } from "@/components/omikuji/SceneFrame";
import { SANTONG_SCENE, escapedSticks, simulateDraw } from "@/components/omikuji/santong-scene";

import {
  KEYS,
  allGtagCalls,
  answerConsent,
  newToken,
  ownParams,
  reachedResult,
  sel,
  sleep,
  visible,
  visit,
} from "../epic-20261220/support/kit";
import { launchChromium } from "../three-js-bucket/web-server";
import {
  DESKTOP,
  PHONE,
  inside,
  open,
  rectOf,
  settledEvents,
  viewportRect,
  webglCanvasCount,
  type OpenOptions,
  type Opened,
} from "./support/browser";
import { DRAW_KEYS, SANTONG, SCENE_SIZE } from "./support/expected";
import { startWeb, type Web } from "./support/web";

vi.setConfig({ testTimeout: 900_000, hookTimeout: 2_400_000 });

const css = (key: string) => `[data-ux-key="${key}"]`;
const BOX = sel(KEYS.boxScene);
const FALLBACK = sel(KEYS.fallbackBox);
const SIZES = [
  { name: "폭 390", viewport: PHONE, size: SCENE_SIZE.narrow },
  { name: "폭 1280", viewport: DESKTOP, size: SCENE_SIZE.wide },
] as const;

let web: Web;
let browser: Browser;

beforeAll(async () => {
  web = await startWeb();
  browser = await launchChromium();
});

afterAll(async () => {
  await browser?.close();
  await web?.stop();
});

/** 새 토큰으로 뽑기 화면을 열고 동의한 뒤 맨 위에 둔다. */
async function openDraw(opts: OpenOptions): Promise<Opened> {
  const tab = await open(browser, web.baseUrl, { ...opts, token: newToken() });
  expect(await visit(tab.page, `${web.baseUrl}/ko/santong`), "뽑기 화면 응답").toBe(200);
  expect(await answerConsent(tab.page, "accept"), "동의 띠에 답하기").toBe(true);
  return tab;
}

/** 게이지가 다 찰 때까지 꾹 누르고 뗀다. 다 찼으면 참이다. */
async function holdUntilFull(page: Page): Promise<boolean> {
  const hold = page.locator(sel(KEYS.holdButton)).first();
  if (!(await visible(hold, 15_000))) return false;
  await hold.evaluate((node) => node.scrollIntoView({ block: "center" })).catch(() => undefined);
  const box = await hold.boundingBox().catch(() => null);
  if (box === null) return false;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  let full = false;
  for (let i = 0; i < 300 && !full; i += 1) {
    const value = await page
      .evaluate((selector) => document.querySelector(selector)?.getAttribute("aria-valuenow") ?? "", css(DRAW_KEYS.gauge))
      .catch(() => "");
    full = Number(value) >= 100;
    if (!full) await sleep(100);
  }
  await page.mouse.up();
  return full;
}

/** 뽑기를 마쳐 결과가 보이고 이벤트가 한 건씩 나갔는지 본다. */
async function drawAndCheck(page: Page, render: "webgl" | "fallback", where: string): Promise<void> {
  expect.soft(await holdUntilFull(page), `${where} 게이지 가득 채우기`).toBe(true);
  expect.soft(await reachedResult(page, 60_000), `${where} 결과 화면으로 이동`).toBe(true);
  expect.soft(await visible(page.locator(sel(KEYS.stickLine))), `${where} 번호 줄`).toBe(true);
  expect.soft(await visible(page.locator(sel(KEYS.gradeName))), `${where} 등급 이름`).toBe(true);
  const draws = (await settledEvents(page, allGtagCalls, "omikuji_draw")).map(ownParams);
  const renders = (await settledEvents(page, allGtagCalls, "omikuji_render")).map(ownParams);
  expect.soft(renders, `${where} omikuji_render`).toEqual([{ render }]);
  expect.soft(draws, `${where} omikuji_draw 건수`).toHaveLength(1);
  expect.soft(Object.keys(draws[0] ?? {}).sort(), `${where} omikuji_draw 매개변수`).toEqual([
    "draw_index",
    "grade",
    "input",
    "render",
    "visit",
  ]);
  expect.soft(draws[0]?.render, `${where} omikuji_draw 의 render`).toBe(render);
}

/** 바이너리 glTF 의 JSON 덩어리에서 이름을 읽는다. */
function gltfNames(bytes: Buffer): { nodes: string[]; materials: string[] } {
  if (bytes.length < 20 || bytes.toString("latin1", 0, 4) !== "glTF") return { nodes: [], materials: [] };
  const json = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12))) as {
    nodes?: { name?: string }[];
    materials?: { name?: string }[];
  };
  const names = (list: { name?: string }[] | undefined) => (list ?? []).map((item) => item.name ?? "");
  return { nodes: names(json.nodes), materials: names(json.materials) };
}

describe("산통 장면", () => {
  it("TC-crossfate-s3-design-md-005 산통이 장면 자리 안에서 잘리지 않고 뽑기까지 이어진다", async () => {
    expect.soft(SCENE_CANVAS_SIZE).toEqual(SCENE_SIZE);

    for (const { name, viewport, size } of SIZES) {
      const { page, close } = await openDraw({ viewport, slowClock: true });
      expect.soft(await visible(page.locator(`${BOX} canvas`), 60_000), `${name} 산통 그림`).toBe(true);
      const [scrollY, frame, slot, box, canvas] = [
        await page.evaluate(() => window.scrollY),
        await rectOf(page, css(DRAW_KEYS.sceneFrame)),
        await rectOf(page, css(DRAW_KEYS.bucketSlot)),
        await rectOf(page, `${css(DRAW_KEYS.bucketSlot)} ${BOX}`),
        await rectOf(page, `${BOX} canvas`),
      ];
      const nested = `${css(DRAW_KEYS.sceneFrame)} ${css(DRAW_KEYS.bucketSlot)} ${BOX} canvas`;
      expect.soft(scrollY, `${name} 내리지 않은 채로 잰다`).toBe(0);
      expect.soft(frame, `${name} 장면 틀`).not.toBeNull();
      expect.soft(box, `${name} 통 자리 안의 장면`).not.toBeNull();
      expect.soft(await page.locator(nested).count(), `${name} 틀 안의 캔버스 수`).toBe(1);
      expect.soft(inside(canvas, viewportRect(viewport)), `${name} 캔버스가 화면 안: ${JSON.stringify(canvas)}`).toBe(true);
      expect.soft(inside(canvas, slot), `${name} 캔버스가 통 자리 안`).toBe(true);
      expect.soft(Math.abs((canvas?.width ?? 0) - size[0]), `${name} 캔버스 폭 ${canvas?.width}`).toBeLessThanOrEqual(2);
      expect.soft(Math.abs((canvas?.height ?? 0) - size[1]), `${name} 캔버스 높이 ${canvas?.height}`).toBeLessThanOrEqual(2);
      const ratios = await page.evaluate((selector) => {
        const node = document.querySelector<HTMLCanvasElement>(selector);
        if (node === null || node.clientHeight === 0 || node.height === 0) return null;
        return { shown: node.clientWidth / node.clientHeight, drawn: node.width / node.height };
      }, `${BOX} canvas`);
      const stretch = ratios === null ? 1 : Math.abs(ratios.shown / ratios.drawn - 1);
      expect.soft(stretch, `${name} 그림이 눌리거나 늘어난 정도`).toBeLessThanOrEqual(0.02);
      await drawAndCheck(page, "webgl", name);
      await close();
    }
  });

  it("TC-crossfate-s3-design-md-006 뽑기 화면만 새 산통 모델 하나를 받아 3D 캔버스 하나를 쓴다", async () => {
    expect.soft(SANTONG_SCENE.model).toBe(SANTONG.model);
    expect.soft(SANTONG_SCENE.boxNode).toBe(SANTONG.boxNode);
    expect.soft(SANTONG_SCENE.stickNode).toBe(SANTONG.stickNode);
    expect.soft(SANTONG_SCENE.woodMaterial).toBe(SANTONG.woodMaterial);
    expect.soft(SANTONG_SCENE.rapier.walls).toBe(SANTONG.rapierWalls);

    const models = (tab: Opened) =>
      tab.requests.map(({ url }) => new URL(url).pathname).filter((path) => path.endsWith(".glb"));

    const home = await open(browser, web.baseUrl, { viewport: PHONE });
    expect(await visit(home.page, `${web.baseUrl}/ko`), "첫 화면 응답").toBe(200);
    await sleep(3000);
    expect.soft(models(home), "첫 화면이 받은 모델").toEqual([]);
    expect.soft(await webglCanvasCount(home.page), "첫 화면 3D 캔버스 수").toBe(0);
    await home.close();

    const draw = await openDraw({ viewport: PHONE, slowClock: true });
    expect.soft(await visible(draw.page.locator(`${BOX} canvas`), 60_000), "산통 그림").toBe(true);
    await sleep(3000);
    expect.soft(models(draw), "뽑기 화면이 받은 모델").toEqual([SANTONG.model]);
    expect.soft(await webglCanvasCount(draw.page), "뽑기 화면 3D 캔버스 수").toBe(1);
    expect.soft(await holdUntilFull(draw.page), "게이지 가득 채우기").toBe(true);
    expect(await reachedResult(draw.page, 60_000), "결과 화면으로 이동").toBe(true);

    // 결과 화면은 이동이 아니라 주소로 새로 열어 그 화면 몫만 센다.
    const resultUrl = draw.page.url();
    draw.requests.length = 0;
    expect(await visit(draw.page, resultUrl), "결과 화면 응답").toBe(200);
    await sleep(3000);
    expect.soft(models(draw), "결과 화면이 받은 모델").toEqual([]);
    expect.soft(await webglCanvasCount(draw.page), "결과 화면 3D 캔버스 수").toBe(0);
    await draw.close();

    const response = await fetch(`${web.baseUrl}${SANTONG.model}`);
    expect.soft(response.status, `${SANTONG.model} 응답`).toBe(200);
    const names = gltfNames(Buffer.from(await response.arrayBuffer()));
    expect.soft(names.nodes).toEqual(expect.arrayContaining([SANTONG.boxNode, SANTONG.stickNode]));
    expect.soft(names.materials).toContain(SANTONG.woodMaterial);
  });

  it("TC-crossfate-s3-design-md-012 3D 를 못 쓰거나 동작을 줄이면 정지 그림으로 끝까지 뽑는다", async () => {
    const modes = [
      { mode: "WebGL 끔", opts: { noWebgl: true } },
      { mode: "동작 줄이기", opts: { reducedMotion: true } },
    ] as const;
    for (const { mode, opts } of modes) {
      for (const { name, viewport } of SIZES) {
        const where = `${mode} ${name}`;
        const { page, close } = await openDraw({ viewport, ...opts });
        const still = page.locator(`${FALLBACK} img`);
        expect.soft(await visible(still, 30_000), `${where} 정지 그림`).toBe(true);
        const image = await page.evaluate((selector) => {
          const node = document.querySelector<HTMLImageElement>(selector);
          return node === null ? null : { src: node.currentSrc || node.src, alt: node.alt, loaded: node.naturalWidth > 0 };
        }, `${FALLBACK} img`);
        expect.soft(decodeURIComponent(image?.src ?? ""), `${where} 정지 그림 주소`).toContain(SANTONG.still);
        expect.soft(image?.loaded, `${where} 정지 그림을 받았다`).toBe(true);
        expect.soft(image?.alt.trim() ?? "", `${where} 정지 그림 이름`).not.toBe("");
        const rect = await rectOf(page, `${FALLBACK} img`);
        const frame = await rectOf(page, css(DRAW_KEYS.sceneFrame));
        expect.soft(inside(rect, frame), `${where} 정지 그림이 장면 틀 안`).toBe(true);
        expect.soft(inside(rect, viewportRect(viewport)), `${where} 정지 그림이 화면 안`).toBe(true);
        for (const selector of [css(DRAW_KEYS.wishHint), css(DRAW_KEYS.gauge), sel(KEYS.shakeStart), sel(KEYS.holdButton)]) {
          expect.soft(await visible(page.locator(selector), 5000), `${where} ${selector}`).toBe(true);
        }
        expect.soft(await webglCanvasCount(page), `${where} 3D 캔버스 수`).toBe(0);
        await drawAndCheck(page, "fallback", where);
        await close();
      }
    }
  });

  it("TC-crossfate-s3-design-md-013 어떤 세기로 흔들어도 막대는 하나만 나오고 통을 뚫지 않는다", async () => {
    const upright = [0, 0, 0, 1] as const;
    const box = { position: [0, 0, 0], rotation: upright } as const;
    const at = (x: number) => ({ position: [x, 0, 0] as const, rotation: upright });
    expect.soft(escapedSticks({ box, sticks: [at(0), at(0.1), at(-0.1)] }), "모두 통 안에 있을 때").toBe(0);
    expect.soft(escapedSticks({ box, sticks: [at(0), at(1.5)] }), "하나가 옆벽 밖에 있을 때").toBe(1);

    const problems: string[] = [];
    for (const engine of ["rapier", "spring"] as const) {
      for (const action of ["shake", "hold"] as const) {
        for (let seed = 1; seed <= 20; seed += 1) {
          const { sticksOut, escaped } = await simulateDraw({ engine, action, seed });
          if (sticksOut !== 1 || escaped !== 0) {
            problems.push(`${engine} ${action} seed ${seed}: 나온 막대 ${sticksOut}, 뚫은 막대 ${escaped}`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
