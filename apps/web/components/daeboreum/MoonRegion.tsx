"use client";

/**
 * 지역을 고르면 달 뜨는 시각이 바뀌는 칸과 그 시각을 보내는 단추다.
 * 고른 지역은 화면이 열린 동안 이 부품의 상태에만 있다. 주소, 저장소, 쿠키, 분석, 서버 어디에도 싣지 않는다.
 * 보내는 단추가 만든 링크의 `#` 뒤에만 번호가 든다.
 */
import { createContext, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";

import { ShareLink } from "@/components/bell/BellShare";
import { KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_COMPACT_CLASS } from "@/components/ui/Field";
import type { DaeboreumCopy } from "@/content/daeboreum";
import { fmt } from "@/i18n/format";
import { readRegion, regionUrl, SENT_ATTR } from "@/lib/daeboreum/link";
import { daeboreumKey as key } from "@/lib/daeboreum/paths";
import type { Region, RegionGroup } from "@/lib/daeboreum/region";
import { spokenTime } from "@/lib/daeboreum/time";

const onHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

interface Chosen {
  region: Region;
  groups: readonly RegionGroup[];
  /** 받은 링크의 지역을 화면에 다 옮겼는지다. */
  settled: boolean;
  choose: (id: number) => void;
}

const RegionContext = createContext<Chosen | null>(null);

function useRegion(): Chosen {
  const chosen = useContext(RegionContext);
  if (chosen === null) throw new Error("MoonRegionProvider 밖에서 지역을 읽었습니다");
  return chosen;
}

export function MoonRegionProvider({ groups, first, children }: { groups: readonly RegionGroup[]; first: number; children: ReactNode }): JSX.Element {
  const hash = useSyncExternalStore(onHash, () => window.location.hash, () => "");
  // 받은 링크를 같은 창에서 다시 열면 앞서 고른 것보다 링크를 따른다.
  const [picked, setPicked] = useState<{ id: number; from: string } | null>(null);
  const sent = readRegion(hash);
  const id = picked !== null && picked.from === hash ? picked.id : (sent ?? first);
  const region = groups.flatMap(({ places }) => places).find((place) => place.id === id);
  if (region === undefined) throw new Error(`${id}번 지역이 없습니다`);
  return <RegionContext value={{ region, groups, settled: sent !== null, choose: (next) => setPicked({ id: next, from: window.location.hash }) }}>{children}</RegionContext>;
}

export function RegionPicker({ label }: { label: string }): JSX.Element {
  const { region, groups, choose } = useRegion();
  const field = useRef<HTMLSelectElement>(null);
  const id = useId();

  // 화면 코드가 붙기 전에 고른 값을 상태로 옮긴다.
  useEffect(() => {
    const early = Number(field.current?.value);
    if (early !== region.id) choose(early);
    // 붙는 순간에만 본다. 그 뒤로는 onChange 가 맡는다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className={`${KR_LABEL} shrink-0`}>
        {label}
      </label>
      {/* `name` 과 `form` 을 두지 않는다. 고른 값이 주소나 요청에 실릴 길이 없다. */}
      <select ref={field} id={id} value={region.id} autoComplete="off" onChange={(event) => choose(Number(event.target.value))} data-ux-key={key("region")} className={`${FIELD_COMPACT_CLASS} max-w-[320px]`}>
        {groups.map(({ name, places }) =>
          places.length === 1 ? (
            <option key={name} value={places[0]?.id}>
              {places[0]?.name}
            </option>
          ) : (
            <optgroup key={name} label={name}>
              {places.map((place) => (
                <option key={place.id} value={place.id}>
                  {place.name}
                </option>
              ))}
            </optgroup>
          ),
        )}
      </select>
    </div>
  );
}

/** 고른 곳의 시각이다. 바뀌면 화면 읽기 기능이 읽는다. */
export function MoonTime({ when, className }: { when: string; className: string }): JSX.Element {
  const { region, settled } = useRegion();
  const root = useRef<HTMLDivElement>(null);

  // 받은 지역을 그린 뒤에 표시를 떼어야 서울 시각이 한 번도 비치지 않는다.
  useEffect(() => {
    if (!settled && readRegion(window.location.hash) !== null) return;
    root.current?.closest(`[${SENT_ATTR}]`)?.removeAttribute(SENT_ATTR);
  }, [settled]);

  return (
    <div ref={root} role="status" data-ux-key={key("answer")}>
      <span className="sr-only">{region.sendName} </span>
      <span className={`${KR_LABEL} block`}>{when}</span>
      <span className={`${className} block tabular-nums`}>{spokenTime(region.moonrise)}</span>
    </div>
  );
}

export function SendMoon({ copy, pageUrl, image, kakaoKey }: { copy: DaeboreumCopy["send"]; pageUrl: string; image: string; kakaoKey: string | null }): JSX.Element {
  const { region } = useRegion();
  return (
    <ShareLink
      copy={copy}
      label={copy.label}
      note={fmt(copy.note, { place: region.sendName })}
      url={regionUrl(pageUrl, region.id)}
      text={fmt(copy.text, { place: region.sendName, time: spokenTime(region.moonrise) })}
      image={image}
      kakaoKey={kakaoKey}
      quiet
      uxKeys={{ pass: key("send"), copy: key("copy") }}
    />
  );
}
