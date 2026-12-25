/**
 * 아이가 태어난 집 문에 치던 금줄이다. 왼쪽으로 꼰 새끼에 곧은 한지 조각과 솔가지와 숯을 끼운다.
 * 고추는 아들만 뜻해 넣지 않는다. 종이를 번개 모양으로 접으면 일본 신사의 장식이 되므로 곧게 둔다.
 */
import type { JSX } from "react";

const HANG = ["paper", "pine", "paper", "charcoal"] as const;

function rope(width: number, pieces: number) {
  const sag = (x: number): number => 12 + 40 * (x / width) * (1 - x / width);
  const strands: string[] = [];
  const wisps: string[] = [];
  for (let x = -8; x < width + 8; x += 9) {
    const y = sag(Math.min(width, Math.max(0, x)));
    strands.push(`M${x} ${Math.round(y - 5)}q9 -1 14 10q-9 1 -14 -10z`);
    if (x % 5 === 0) wisps.push(`M${x + 6} ${Math.round(y + 4)}l${(x % 3) * 3 - 2} ${8 + (x % 4) * 2}`);
    if (x % 7 === 0) wisps.push(`M${x + 4} ${Math.round(y - 4)}l${(x % 4) * 2 - 6} -7`);
  }
  const hung = Array.from({ length: pieces }, (_, i) => {
    const x = Math.round((width * (i + 0.5)) / pieces);
    return { x, y: Math.round(sag(x)), kind: HANG[i % HANG.length] ?? "paper" };
  });
  return { strands: strands.join(""), wisps: wisps.join(""), hung };
}

function Hung({ kind, x, y }: { kind: (typeof HANG)[number]; x: number; y: number }): JSX.Element {
  if (kind === "paper") return <path d={`M${x - 5} ${y - 9}l10 1l1 36l-10 -1z`} className="fill-(--kr-saemosi) stroke-(--kr-seam-day)" strokeWidth="1" />;
  if (kind === "charcoal") {
    return (
      <>
        <path d={`M${x - 5} ${y - 8}l9 -1l2 27l-4 3l-7 -2z`} className="fill-(--kr-ottchil) stroke-(--kr-ink-muted) dark:stroke-(--kr-seam-day)" strokeWidth="1.5" strokeLinejoin="round" />
        <path d={`M${x - 1} ${y - 4}l1 10M${x + 2} ${y + 6}l0 9`} className="stroke-(--kr-ink-muted) dark:stroke-(--kr-seam-day)" strokeWidth="1.5" strokeLinecap="round" />
      </>
    );
  }
  const needles = [0, 5, 10, 15].map((down) => `M${x} ${y + down}l-9 8M${x} ${y + down}l9 8M${x} ${y + down}l-5 11M${x} ${y + down}l5 11`).join("");
  return (
    <>
      <path d={`M${x} ${y - 10}v28`} className="stroke-(--kr-seam-day)" strokeWidth="2.5" strokeLinecap="round" />
      <path d={needles} fill="none" className="stroke-(--kr-ssuk)" strokeWidth="1.8" strokeLinecap="round" />
    </>
  );
}

export function StrawRope({ width, pieces, className }: { width: number; pieces: number; className: string }): JSX.Element {
  const { strands, wisps, hung } = rope(width, pieces);
  return (
    <svg viewBox={`0 0 ${width} 64`} aria-hidden="true" className={`w-full ${className}`}>
      <path d={wisps} fill="none" className="stroke-(--kr-seam-day)" strokeWidth="1.5" strokeLinecap="round" />
      {hung.map((piece) => (
        <Hung key={piece.x} {...piece} />
      ))}
      {/* 새끼를 나중에 그려 끼운 것들이 가닥 사이에 물린 듯 보이게 한다. */}
      <path d={strands} className="fill-(--kr-chija-mid) stroke-(--kr-seam-day)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
