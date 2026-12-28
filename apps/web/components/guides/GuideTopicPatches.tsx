/** 해설 글 목록 아래에 다른 쪽을 주제로 묶어 잇는 조각들이다. `PatchGrid` 안에 둔다. */
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { Patch } from "@/components/ui/Patch";
import type { GuideTopic } from "@/server/guides/guide-topics";
import type { GuideLang } from "@/server/guides/guide-types";

import { GUIDES_DEPTH_UX_KEYS as KEYS } from "./ux-key";

export function GuideTopicPatches({ topics, lang }: { topics: readonly GuideTopic[]; lang: GuideLang }): JSX.Element {
  return (
    <>
      {topics.map(({ id, title, links }) => (
        <Patch key={id} tone="kr-saemosi" weave>
          <section data-ux-key={KEYS.topicGroup} aria-labelledby={id}>
            <h2 id={id} className={`${KR_BRAND} break-keep wrap-break-word`}>
              <HeadingText text={title} locale={lang} />
            </h2>
            <ul className="mt-2 divide-y divide-(--kr-seam-line)">
              {links.map(({ key, href, title: name, note }) => (
                <li key={key} className="pb-4 last:pb-0">
                  {/* 위 16, 글 26, 아래 6 으로 누르는 높이 48 을 채운다. 링크가 많아 미리 받지 않는다. */}
                  <Link
                    href={href}
                    prefetch={false}
                    data-ux-key={KEYS.topicLink}
                    className="block pt-4 pb-1.5 text-[16px] leading-[26px] font-bold break-keep wrap-break-word hover:underline"
                  >
                    <HeadingText text={name} locale={lang} />
                  </Link>
                  <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>
                    <HangulText text={note} locale={lang} />
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </Patch>
      ))}
    </>
  );
}
