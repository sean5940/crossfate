/**
 * 결과를 사람이 읽는 형태로 조립한다.
 *
 * 판정 숫자만 늘어놓으면 읽을 것이 없다. 정체성을 먼저 주고, 능력치로
 * 한눈에 보여주고, 축마다 문장으로 풀어야 결과가 이야기가 된다.
 */

import {
  AXES,
  DOMAINS,
  type AxisVerdict,
  type CrossReading,
  type DomainCuts,
  type DomainId,
  TIMING_DOMAIN_SUB_AXES,
  TYPE_DOMAIN_CUTS,
  type TimingSubAxisId,
  alignedSubAxis,
  domainAverage,
  subAxisValuesOf,
  timingLetterDirection,
  typeKeyOf,
} from "@crossfate/axes";
import type { SystemId } from "@crossfate/engines";

import { copyBook } from "./copy";
import { domainCopy, domainNuance } from "./domainCopy";
import { emblemFor, type EmblemSpec } from "./emblem";
import { renderBasis } from "./evidence";
import { fmt } from "./format";
import type { Locale } from "./locale";
import { axisNames, domainLabel, systemLabel, type AxisNames } from "./names";
import { pack } from "./packs";
import { isNarrateLocale } from "./rich/locales";
import { reconcileTimingSentence, timingTraitCode } from "./timing-reconcile";
import { TYPE_NAME_PREFIX_MIN_SPLITS, typeNameFor } from "./typeNames";
import type { AxisCopyBook, DirectionCopy } from "./types";
import { axisLead, axisNuance } from "./variety";

/** 대축을 능력치 한 줄로 요약한 것. */
export interface Stat {
  domain: DomainId;
  label: string;
  /** 0에서 100. 그 영역의 기운이 얼마나 뚜렷한지를 나타낸다. */
  intensity: number;
  /** 그 영역에서 가장 뚜렷한 축의 이름. */
  strongest: string;
  /** 그 영역에 상반된 기운이 섞여 있는가. */
  mixed: boolean;
}

/** 체계 하나가 한 축에 낸 점수와 그 근거. 화면 언어로 지은 것이다. */
export interface Evidence {
  system: SystemId;
  name: string;
  score: number;
  basis: string;
}

export interface AxisNarrative {
  verdict: AxisVerdict;
  /** 축 이름과 양끝 이름. 화면 언어로 옮긴 것이다. */
  names: AxisNames;
  /** 체계마다 낸 점수와 근거. 접힌 곳에서 보여 준다. */
  evidence: Evidence[];
  about: string;
  /** 합의나 다수일 때의 서술. 갈림이면 비어 있다. */
  direction: DirectionCopy | null;
  /** 갈림일 때의 설명. */
  splitNote: string | null;
  /** 어느 체계가 어느 쪽을 보는지 사람 말로 적은 줄. */
  systemLines: string[];
}

/** 유형 열쇠의 다섯 방향을 언어와 무관한 영문 코드로 옮기는 고정 표. */
const TYPE_PART_CODE: Record<string, string> = {
  발산: "out",
  축적: "acc",
  순환: "cir",
  속전: "fast",
  만전: "slow",
  확장: "exp",
  심화: "dep",
  만기: "late",
  조기: "early",
};

/** 문장을 고른 사전 자리. 사전 종류, 판정 이름, 그 목록 안 순번이다. */
export interface PointSource {
  system: string;
  verdict: string;
  slot: number;
}

/** 영역 하나를 한 덩어리로 읽히게 묶은 것. 화면의 주인공이다. */
export interface DomainSection {
  domain: DomainId;
  title: string;
  headline: string;
  copy: string;
  points: string[];
  /** `points` 와 같은 순서·길이로, 각 문장을 고른 사전 자리. */
  pointSources: PointSource[];
  /** 체계가 갈릴 때만 붙는 한 줄. */
  nuance: string | null;
  /** 더 보고 싶은 사람을 위한 소축 서술. */
  details: AxisNarrative[];
}

export interface Profile {
  /** 유형 이름. 결과 화면의 첫 줄이 된다. */
  typeName: string;
  /** 유형을 찾은 열쇠. 다섯 방향을 영문 코드로 옮겨 `-` 로 이은 값이다(예: `out-cir-fast-exp-late`). */
  typeKey: string;
  /** 유형 문양. 축 조합에서 나오므로 같은 유형이면 같은 모양이다. */
  emblem: EmblemSpec;
  /** 유형 그림 파일 이름. 파일이 없으면 문양이 대신 나온다. */
  typeArt: string;
  /** 유형을 한 문장으로 설명한 것. */
  typeLine: string;
  /** 네 체계가 한목소리인 비율. */
  agreementScore: number;
  stats: Stat[];
  /** 남들이 보는 나. 합의 축에서 뽑는다. */
  seen: string;
  /** 실제의 나. 갈림 축에서 뽑는다. */
  real: string;
  /** 갈림 축의 서술. 이 제품이 파는 것이다. */
  splits: AxisNarrative[];
  /** 합의 축의 서술. */
  agreements: AxisNarrative[];
  /** 영역별 종합. 화면은 이걸 중심으로 짠다. */
  sections: DomainSection[];
  /** 조심할 것. 상반된 기운이 섞인 자리에서 뽑는다. */
  cautions: Array<{ title: string; body: string }>;
}

const isTimingSubAxis = (id: string): id is TimingSubAxisId =>
  (TIMING_DOMAIN_SUB_AXES as readonly string[]).includes(id);

/** 소축이 영역의 양수 쪽을 가리키면 양수다. 시기 소축은 부호를 늦은 쪽에 맞춘다. */
const leanOf = ({ axis, direction }: AxisVerdict): number =>
  isTimingSubAxis(axis.id) ? alignedSubAxis(axis.id, direction) : direction;

/** 체계 점수가 가장 높은 것과 낮은 것의 차이. */
const spreadOf = ({ scores }: AxisVerdict): number => {
  const values = scores.map((s) => s.score);
  return Math.max(...values) - Math.min(...values);
};

/** 체계들이 얼마나 한목소리인지 0에서 100으로 잰다. */
function agreementOf(verdicts: AxisVerdict[]): number {
  if (verdicts.length === 0) return 0;
  const weight = { consensus: 1, majority: 0.6, split: 0, none: 0.5 } as const;
  const sum = verdicts.reduce((acc, v) => acc + weight[v.kind], 0);
  return Math.round((sum / verdicts.length) * 100);
}

function systemLine(v: AxisVerdict, locale: Locale): string[] {
  const t = pack(locale).profile;
  const axis = axisNames(v.axis.id, locale);
  return v.scores
    .filter((s) => s.score !== 0)
    .map((s) =>
      fmt(t.systemLine, {
        system: systemLabel(s.system, locale),
        strength: Math.abs(s.score) === 2 ? t.strong : t.weak,
        side: s.score > 0 ? axis.positive : axis.negative,
      }),
    );
}

/** 점수와 근거를 화면 언어로 옮긴다. 궁합 카드도 같은 모양으로 쓴다. */
export function evidenceOf(v: AxisVerdict, locale: Locale): Evidence[] {
  return v.scores.map((s) => ({
    system: s.system,
    name: systemLabel(s.system, locale),
    score: s.score,
    basis: renderBasis(s.basis, locale),
  }));
}

function narrate(v: AxisVerdict, book: AxisCopyBook, locale: Locale): AxisNarrative {
  const copy = book[v.axis.id];
  const isSplit = v.kind === "split";

  return {
    verdict: v,
    names: axisNames(v.axis.id, locale),
    evidence: evidenceOf(v, locale),
    about: copy.about,
    direction:
      isSplit || v.direction === 0
        ? null
        : v.direction > 0
          ? copy.positive
          : copy.negative,
    splitNote: isSplit ? copy.split : null,
    systemLines: systemLine(v, locale),
  };
}

/**
 * `typeNameSplitCount` 는 유형 이름 앞말과 유형 줄(`typeLine`·`typeLineMixed`)을 고를 갈림 수다.
 * 결과 화면은 기준 시각을 읽지 않는 `splitCountOf(input)` 값을 넘긴다(ADR-0026 2.11).
 * 주지 않으면 `cross.splits.length` 를 쓴다. 궁합·공유 이미지는 이 인자를 넘기지 않는다.
 * `cuts` 는 유형 글자를 가르는 값이다. 바꾸기 전 규칙과 견주는 도구만 넘긴다.
 */
export function buildProfile(
  cross: CrossReading,
  nickname: string | undefined,
  locale: Locale,
  typeNameSplitCount: number = cross.splits.length,
  cuts: DomainCuts = TYPE_DOMAIN_CUTS,
): Profile {
  const t = pack(locale).profile;
  const book = copyBook(locale);
  const narrateOne = (v: AxisVerdict) => narrate(v, book, locale);
  const verdicts = cross.verdicts;
  const agreementScore = agreementOf(verdicts);

  // 다섯 영역이 각각 어느 쪽으로 기울었는지로 서른두 가지 이름 가운데 하나를 찾는다.
  const key = typeKeyOf(verdicts, cuts);
  const timingDirection = timingLetterDirection(subAxisValuesOf(verdicts), cuts.E);
  const manySplits = typeNameSplitCount >= TYPE_NAME_PREFIX_MIN_SPLITS;
  const type = typeNameFor(key, typeNameSplitCount, locale);
  const typeName = type.name;

  // 유형 설명에 체계 이야기를 넣지 않는다. 몇 개 축이 갈렸는지는 우리
  // 사정이지 결과를 보러 온 사람이 알고 싶은 것이 아니다.
  //
  // "당신은 ~을 타고났습니다"는 누구에게나 들어맞는 말투라 쓰지 않는다.
  // 한 줄 설명에 그 유형의 장면을 붙인다. 닉네임이 없으면 주어 없이 설명부터
  // 한다. 바로 위에 유형 이름이 제목으로 있어 누구 이야기인지 읽힌다.
  // 기운이 여러 갈래로 섞인 사람에게는 한 줄을 더 붙인다. 성격 영역의 덧붙임
  // ("자리마다 딴사람이 돼요")과 같은 말이 되지 않게 다르게 쓴다.
  // 한국어 틀은 {blurb:이에요}로 받침을 보고 "이에요/예요"를 고른다.
  const who = nickname ? fmt(t.whoNamed, { name: nickname }) : "";
  const typeLine = fmt(manySplits ? t.typeLineMixed : t.typeLine, {
    who,
    blurb: type.blurb,
    scene: type.scene,
  });

  // 능력치는 그 영역의 기운이 얼마나 뚜렷한지를 잰다. 체계가 얼마나
  // 동의하는지는 내부 사정이라 화면에 올리지 않는다.
  const stats: Stat[] = DOMAINS.map((d) => {
    const items = verdicts.filter((v) => v.axis.domain === d.id);
    const strongest = [...items].sort(
      (a, b) => Math.abs(b.average) - Math.abs(a.average),
    )[0];
    const intensity = Math.round(
      Math.min(Math.abs(domainAverage(verdicts, d.id)) / 2, 1) * 100,
    );
    return {
      domain: d.id,
      label: domainLabel(d.id, locale),
      intensity,
      strongest: strongest ? axisNames(strongest.axis.id, locale).label : "",
      mixed: items.filter((v) => v.kind === "split").length >= 2,
    };
  });

  const splits = cross.splits.map(narrateOne);
  const agreements = cross.consensus.map(narrateOne);

  // 겉으로 일관되게 보이는 면을 "사람들이 보는 나", 안에서 엇갈리는 면을
  // "실제의 나"로 세운다. 체계가 갈린다는 말 대신 이 프레임을 쓴다.
  const seen = agreements[0]?.direction?.headline ?? t.seenFallback;

  // 갈림 설명(split)은 장면으로만 써 두었으므로 통째로 쓴다. 예전에는
  // "~라는 뜻입니다"로 시작해서 첫 문장을 잘라 썼다. 그러면 "~식으로요."
  // 같은 반쪽 문장이 남았다.
  const real = splits[0]?.splitNote ?? t.realFallback;

  // 영역마다 종합 문단을 앞에 세우고 소축은 뒤로 접는다. 체계가 갈리는
  // 영역에만 그 사람이 자리마다 어떻게 달라지는지 한 줄을 덧붙인다.
  const sections: DomainSection[] = DOMAINS.map((d) => {
    const items = verdicts.filter((v) => v.axis.domain === d.id);
    // 시기 영역의 글은 유형 키의 시기 글자와 같은 방향이다(ADR-0079 2.2). 다른 영역은 평균이 0 이상인지로 고른다.
    const positive = d.id === "E" ? timingDirection === "late" : domainAverage(verdicts, d.id) >= 0;
    const copy = domainCopy(d.id, positive ? 1 : -1, locale);
    // 갈린 소축이 여럿이면 점수가 가장 크게 벌어진 것을 쓴다. 같으면 평균이 0 에 가까운 쪽이다.
    const split = items
      .filter((v) => v.kind === "split")
      .sort((a, b) => spreadOf(b) - spreadOf(a) || Math.abs(a.average) - Math.abs(b.average))[0];

    // 짚어줄 점은 대축이 아니라 소축 판정에서 뽑는다. 대축 방향만 보면
    // 같은 쪽으로 기운 사람이 전부 같은 문장을 받는다. 소축마다 방향이
    // 갈리므로 여기서 사람마다 다른 조합이 나온다.
    // 결론과 반대쪽으로 기운 소축은 뺀다. 예전에는 "늦게 풀리는 운" 바로
    // 아래에 "스물다섯이면 벌써…"가 붙어 한 문단이 제 말을 뒤집었다.
    const judged = items
      .filter((v) => v.kind !== "none" && v.direction !== 0)
      .sort((a, b) => Math.abs(b.average) - Math.abs(a.average));
    const agreeing = judged.filter((v) => leanOf(v) > 0 === positive);
    // 첫 두 문장은 영역에서 가장 뚜렷한 소축을 따른다. 그 소축에 맞춘 글이 없으면 영역 글을 쓴다.
    // 갈린 소축은 덧붙임 한 줄이 양쪽 모습을 말하므로 첫 문장으로 쓰지 않는다. 쓰면 두 문장이 어긋난다.
    const clearest = agreeing.find((v) => v.kind !== "split");
    const lead = clearest ? axisLead(d.id, positive, clearest.axis.id, locale) : null;
    const fromAxes = agreeing.flatMap((v) => {
      const c = book[v.axis.id];
      const side = v.direction > 0 ? c.positive : c.negative;
      const sideName = v.direction > 0 ? "positive" : "negative";
      return side.points.slice(0, 2).map((text, slot) => ({
        text,
        source: { system: "axis", verdict: `${v.axis.id}_${sideName}`, slot },
      }));
    });
    // 시기 영역은 제목과 반대로 기운 소축을 빼지 않고 그 소축의 중립 문장으로 바꾼다(ADR-0073 2.2).
    // 중립 문장이 없는 언어는 다른 영역처럼 뺀다.
    const neutralized =
      d.id === "E" && isNarrateLocale(locale)
        ? judged.flatMap((v) => {
            const id = v.axis.id;
            if (!isTimingSubAxis(id) || leanOf(v) > 0 === positive) return [];
            const code = timingTraitCode(id, v.direction > 0 ? "positive" : "negative", 0);
            const { text } = reconcileTimingSentence(code, id, timingDirection, locale);
            return [{ text, source: { system: "axis", verdict: `${id}_neutral`, slot: 0 } }];
          })
        : [];
    const fromDomain = copy.points.map((text, i) => ({
      text,
      source: { system: "domain", verdict: `${d.id}_${positive ? "positive" : "negative"}`, slot: 2 + i },
    }));

    // 소축에서 뽑은 것을 앞에 두고, 모자라면 대축 문장으로 채운다.
    // 같은 글이 겹치면 처음 나온 것을 남긴다.
    const picked = new Map<string, PointSource>();
    for (const p of [...fromAxes, ...neutralized, ...fromDomain]) {
      if (!picked.has(p.text)) picked.set(p.text, p.source);
    }
    const pointEntries = [...picked].slice(0, 5);
    const points = pointEntries.map(([text]) => text);
    const pointSources = pointEntries.map(([, source]) => source);

    return {
      domain: d.id,
      title: copy.title,
      headline: lead?.headline ?? copy.headline,
      copy: lead?.copy ?? copy.copy,
      points,
      pointSources,
      nuance: split ? (axisNuance(split.axis.id, locale) ?? domainNuance(d.id, locale)) : null,
      details: items.map(narrateOne),
    };
  }).filter((s) => s.details.length > 0);

  // 조심할 것에도 체계 이름을 넣지 않는다. 무엇을 조심하라는 말만 남긴다.
  // 제목은 축 이름("에너지 방향") 대신 생활어 제목(splitTitle)을 쓴다. 축
  // 이름은 심리검사 문항처럼 읽힌다.
  const cautions = splits.slice(0, 3).map((s) => ({
    title: book[s.verdict.axis.id].splitTitle,
    body: s.splitNote ?? s.about,
  }));

  return {
    typeName,
    typeKey: key
      .split("-")
      .map((part) => {
        const code = TYPE_PART_CODE[part];
        // 표에 없는 방향 이름이면 빈 조각으로 이어 붙이지 않고 바로 알린다.
        if (code === undefined) throw new Error(`유형 방향 코드가 없다: ${part}`);
        return code;
      })
      .join("-"),
    emblem: emblemFor(key),
    typeArt: type.art,
    typeLine,
    agreementScore,
    stats,
    seen,
    real,
    splits,
    agreements,
    sections,
    cautions,
  };
}

export { AXES };
