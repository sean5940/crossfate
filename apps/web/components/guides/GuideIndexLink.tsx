// 홈의 해설 글 목록 링크. 테두리만 있는 한 줄 칸이고 채움은 없다.

import { Link } from "@/components/ui/Link";
import { guideIndexPath } from "@/server/guides/guide-routing";
import type { GuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";

export function GuideIndexLink(props: { lang: GuideLang }) {
  const { lang } = props;
  return (
    <Link
      href={guideIndexPath(lang)}
      data-ux-key="ux.seo_geo_aeo.03.guide_index_link"
      className="mt-4 flex min-h-[52px] items-center justify-between rounded-2xl border border-[var(--color-line)] px-4 text-[15px] font-semibold break-keep wrap-break-word"
    >
      {GUIDE_UI_COPY[lang].homeLink}
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-[var(--color-muted)]" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 3l5 5-5 5" />
      </svg>
    </Link>
  );
}
