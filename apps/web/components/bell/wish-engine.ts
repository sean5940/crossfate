/**
 * 소원줄의 움직임이다. 브라우저에서만 쓴다. 종의 움직임처럼 React 를 거치지 않고 캔버스에 바로 그린다.
 * 흔들림이 잦아들면 그리기를 멈춘다.
 */
import { SECRET_WISH, wishLayout, wishPaper, type WishLayout } from "@/lib/bell/wish";
import { drawPaperGlow, drawRope, drawStrawTail, drawWishPaper, seeded } from "@/lib/bell/wish-paint";
import { drawLetter, outward, type WishText } from "@/lib/bell/wish-picture";

/** 새 종이가 내려와 묶이기까지의 시간(초) */
const TIE_SECONDS = 0.55;
/** 줄이 새로 바뀔 때 위에서 내려오는 시간(초) */
const DROP_SECONDS = 0.7;

export interface WishEngine {
  /** 캔버스의 폭이 바뀌었다. 새 자리를 돌려준다. */
  resize(width: number, ratio: number): WishLayout;
  /**
   * 줄에 걸린 소원들을 바꾼다. `hung` 은 방금 내가 건 차례(0부터)다.
   * `seats` 는 빈자리까지 센 수다. 장수에 따라 배치가 달라지는 줄에서만 넘긴다.
   */
  setRow(row: number, wishes: readonly number[], hung?: number, seats?: number): void;
  /** 종이 울렸다. 줄이 한 번 흔들린다. */
  strike(power: number): void;
  /** 걸린 종이가 모두 함께 밝아졌다 잦아든다. */
  brighten(): void;
  /** 같은 소원의 종이만 밝힌다. null 이면 거둔다. */
  highlight(wish: number | null): void;
  /** 내 소원지의 차례다. 늘 조금 밝다. */
  setMine(slot: number | null): void;
  setReduced(reduced: boolean): void;
  stop(): void;
}

interface Paper {
  wish: number;
  rest: number;
  angle: number;
  speed: number;
  glow: number;
  /** 묶이기 시작한 때(초). 이미 걸려 있던 종이는 -1 이다. */
  born: number;
}

export interface WishEngineOptions {
  /** 폭과 자리 수에 맞춘 배치. 없으면 모두의 소원줄이다. */
  layoutOf?(width: number, seats: number): WishLayout;
  /** 넓은 종이에 적는 소원 글 */
  letterOf?(wish: number): WishText;
}

export function createWishEngine(canvas: HTMLCanvasElement, { layoutOf = wishLayout, letterOf }: WishEngineOptions = {}): WishEngine {
  const g = canvas.getContext("2d");
  let seats = 0;
  let layout = layoutOf(390, seats);
  let ratio = 1;
  let row = 0;
  let papers: Paper[] = [];
  let ropes: HTMLCanvasElement[] = [];
  const sprites = new Map<string, HTMLCanvasElement>();
  let sway: { y: number; v: number }[] = [];
  let mine: number | null = null;
  let lit: number | null = null;
  let flash = 0;
  let dropAt = -1;
  let reduced = false;
  let frame = 0, last = 0;

  const surface = (width: number, height: number, draw: (brush: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
    const sheet = document.createElement("canvas");
    sheet.width = Math.ceil(width * ratio);
    sheet.height = Math.ceil(height * ratio);
    const brush = sheet.getContext("2d");
    if (brush !== null) {
      brush.scale(ratio, ratio);
      draw(brush);
    }
    return sheet;
  };

  /** 종이 그림의 가운데에서 옆 끝까지다. 비스듬한 뒷자락이 잘리지 않을 만큼 넓다. */
  const reach = () => layout.paper.width * Math.max(1.2, (layout.strip ?? 0) * 1.05);
  const fontFamily = () => getComputedStyle(canvas).getPropertyValue("--kr-font-serif") || "serif";

  /** 종이 그림은 소원과 모양 셋마다 한 번만 그려 두고 다시 쓴다. */
  const sprite = (wish: number, i: number): HTMLCanvasElement => {
    const lean = layout.strip === undefined ? undefined : outward(i, seats);
    const shape = i % 3;
    const key = `${wish}:${shape}:${lean}`;
    const made = sprites.get(key);
    if (made !== undefined) return made;
    const { width, length } = layout.paper;
    const { rope, strip, letter } = layout;
    const sheet = surface(reach() * 2, length * 1.35 + rope * 2, (brush) => {
      brush.translate(reach(), rope * 2);
      drawWishPaper(brush, { width, length, rope, token: wishPaper(wish), folded: wish === SECRET_WISH, seed: wish * 7 + shape * 131, strip, lean });
      if (letter !== undefined && letterOf !== undefined && wish !== SECRET_WISH) {
        drawLetter(brush, letterOf(wish), { ...letter, x: 0, width: width * (strip ?? 1) }, fontFamily());
      }
    });
    sprites.set(key, sheet);
    return sheet;
  };

  /** 단마다 줄을 곧은 띠로 그려 두고 그릴 때 세로로 잘라 늘어진 자리에 놓는다. */
  const paintRopes = () => {
    const { rope, straws } = layout;
    ropes = layout.tiers.map(({ ropeY }, tier) =>
      surface(layout.width, layout.height, (brush) => {
        for (const straw of straws) if (straw.tier === tier) drawStrawTail(brush, straw.x, ropeY(straw.x) + rope * 0.3, straw.long, straw.seed);
        drawRope(brush, { from: -12, to: layout.width + 12, at: ropeY, thick: rope, seed: tier + 3 });
      }),
    );
  };

  /** 배치가 바뀌었다. 그려 둔 줄과 종이를 버린다. */
  const relayout = (next: WishLayout) => {
    layout = next;
    sprites.clear();
    sway = layout.tiers.map(() => ({ y: 0, v: 0 }));
    paintRopes();
  };

  /** 화면에 아직 쓰지 않은 글자는 글꼴 조각이 없어 다른 글꼴로 적힌다. 받는 대로 다시 적는다. */
  const loadLetters = (wishes: readonly number[]) => {
    if (letterOf === undefined || document.fonts === undefined) return;
    const text = wishes.map((wish) => letterOf(wish).text).join("");
    void document.fonts.load(`700 16px ${fontFamily()}`, text).then(() => {
      sprites.clear();
      wake();
    }, () => {});
  };

  const shift = (tier: number, x: number): number => (sway[tier]?.y ?? 0) * Math.sin((Math.PI * x) / layout.width);

  const paint = (now: number) => {
    if (g === null) return;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, layout.width, layout.height);
    if (dropAt >= 0) {
      const t = Math.min(1, (now - dropAt) / DROP_SECONDS);
      g.translate(0, (t - 1) ** 3 * layout.height * 0.5);
      g.globalAlpha = t;
      if (t >= 1) dropAt = -1;
    }
    const base = g.globalAlpha;
    const slice = 6;
    ropes.forEach((rope, tier) => {
      if (Math.abs(sway[tier]?.y ?? 0) < 0.05) {
        g.drawImage(rope, 0, 0, layout.width, layout.height);
        return;
      }
      for (let x = 0; x < layout.width; x += slice) {
        g.drawImage(rope, x * ratio, 0, slice * ratio, rope.height, x, shift(tier, x), slice, layout.height);
      }
    });
    const { width, length } = layout.paper;
    const { rope: thick, strip } = layout;
    papers.forEach((paper, i) => {
      const slot = layout.slots[i];
      if (slot === undefined) return;
      const tie = paper.born < 0 ? 1 : Math.min(1, (now - paper.born) / TIE_SECONDS);
      const fall = (1 - tie) ** 2;
      g.save();
      g.translate(slot.x, slot.y + shift(slot.tier, slot.x) - fall * 58);
      g.rotate(((paper.rest + paper.angle) * Math.PI) / 180 + fall * (strip === undefined ? 0.9 : 0.3));
      if (paper.glow > 0.02) {
        // 큰 종이의 빛은 캔버스 끝에서 잘려 보이지 않게 좁힌다.
        g.save();
        if (strip !== undefined) g.translate(0, length * 0.15);
        drawPaperGlow(g, width, strip === undefined ? length : length * 0.7, paper.glow);
        g.restore();
      }
      const grow = 1 + fall * (strip === undefined ? 0.7 : 0.16);
      g.scale(grow, grow);
      // 밝힌 종이가 있으면 나머지는 물러난다.
      const dimmed = lit !== null && lit !== paper.wish && i !== mine;
      g.globalAlpha = base * (dimmed ? 0.42 : 1) * Math.min(1, tie * 2.5);
      const sheet = sprite(paper.wish, i);
      g.drawImage(sheet, -reach(), -thick * 2, sheet.width / ratio, sheet.height / ratio);
      if (paper.glow > 0.02) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = base * paper.glow * 0.2;
        g.drawImage(sheet, -reach(), -thick * 2, sheet.width / ratio, sheet.height / ratio);
      }
      g.restore();
    });
  };

  const tick = (ms: number) => {
    const now = ms / 1000, dt = Math.min(0.034, Math.max(0.001, now - last));
    last = now;
    let moving = dropAt >= 0;
    for (const rope of sway) {
      rope.v += (-95 * rope.y - 3.6 * rope.v) * dt;
      rope.y += rope.v * dt;
      if (Math.abs(rope.y) > 0.05 || Math.abs(rope.v) > 0.5) moving = true;
      else rope.y = rope.v = 0;
    }
    flash = Math.max(0, flash - dt / 5);
    papers.forEach((paper, i) => {
      paper.speed += (-26 * paper.angle - 1.5 * paper.speed) * dt;
      paper.angle += paper.speed * dt;
      if (Math.abs(paper.angle) > 0.05 || Math.abs(paper.speed) > 0.3) moving = true;
      else paper.angle = paper.speed = 0;
      if (paper.born >= 0 && now - paper.born >= TIE_SECONDS) {
        paper.born = -1;
        paper.glow = 1;
        const slot = layout.slots[i];
        const rope = slot === undefined ? undefined : sway[slot.tier];
        if (!reduced && rope !== undefined) rope.v += 95;
        if (!reduced) for (const [k, other] of papers.entries()) if (Math.abs(k - i) < 4) other.speed += (k < i ? -34 : 34) / (Math.abs(k - i) + 1);
      }
      if (paper.born >= 0) moving = true;
      const goal = Math.max(flash, lit === paper.wish ? 0.85 : 0, i === mine ? 0.5 : 0);
      const step = (goal - paper.glow) * (1 - Math.exp(-dt * (goal > paper.glow ? 7 : 1.6)));
      paper.glow += step;
      if (Math.abs(goal - paper.glow) > 0.01) moving = true;
      else paper.glow = goal;
    });
    paint(now);
    frame = moving || flash > 0 ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame !== 0) return;
    last = performance.now() / 1000;
    frame = requestAnimationFrame(tick);
  };

  return {
    resize(width, nextRatio) {
      const next = layoutOf(width, seats);
      ratio = Math.min(3, Math.max(1, nextRatio));
      canvas.width = Math.round(next.width * ratio);
      canvas.height = Math.round(next.height * ratio);
      relayout(next);
      wake();
      return layout;
    },
    setRow(nextRow, wishes, hung, nextSeats = wishes.length) {
      if (nextSeats !== seats) {
        seats = nextSeats;
        if (layoutOf !== wishLayout) relayout(layoutOf(layout.width, seats));
      }
      const now = performance.now() / 1000;
      const kept = nextRow === row ? papers : [];
      if (row !== 0 && nextRow !== row && !reduced) dropAt = now;
      row = nextRow;
      papers = wishes.map((wish, i) => {
        const old = kept[i];
        if (old !== undefined && old.wish === wish) return old;
        const random = seeded(i * 31 + nextRow);
        return { wish, rest: (random() - 0.5) * (layout.strip === undefined ? 7 : 2.4), angle: 0, speed: 0, glow: 0, born: i === hung && !reduced ? now : -1 };
      });
      loadLetters(wishes);
      const mineNow = hung === undefined ? undefined : papers[hung];
      if (mineNow !== undefined && reduced) mineNow.glow = 1;
      wake();
    },
    strike(power) {
      if (reduced) {
        flash = Math.max(flash, 0.35 * power);
        wake();
        return;
      }
      sway.forEach((rope, tier) => {
        rope.v += (tier % 2 === 0 ? 70 : -58) * power;
      });
      // 큰 종이는 무겁게 흔들린다. 옆 종이의 글을 가리지 않는다.
      const heft = layout.strip === undefined ? 1 : 0.36;
      papers.forEach((paper, i) => {
        const random = seeded(i + Math.floor(performance.now()));
        paper.speed += heft * (34 + random() * 46) * power * (random() > 0.35 ? 1 : -1);
      });
      wake();
    },
    brighten() {
      flash = 1;
      wake();
    },
    highlight(wish) {
      lit = wish;
      wake();
    },
    setMine(slot) {
      mine = slot;
      wake();
    },
    setReduced(next) {
      reduced = next;
      if (!next) return;
      for (const rope of sway) rope.y = rope.v = 0;
      for (const paper of papers) paper.angle = paper.speed = 0;
      dropAt = -1;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
