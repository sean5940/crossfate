import type { Metadata } from "next";

import { KR_BODY, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";
import { pageContext } from "@/i18n/server";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.deleted.metaTitle, robots: { index: false, follow: false } };
}

/** 결과를 지운 뒤 오는 화면. 무엇이 지워졌고 무엇이 남는지 밝힌다. */
export default async function DeletedPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.deleted;

  return (
    <PageFrame locale={locale} pathname="/deleted">
      <div className="max-w-2xl pt-4">
        <Patch tone="kr-saemosi" weave>
          <h1 className={KR_HEADLINE}>{t.title}</h1>
          <div className={`mt-4 space-y-3 ${KR_BODY}`}>
            {t.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Patch>
        <Button variant="secondary" href={localePath(locale, "/")} className="mt-6">
          {t.home}
        </Button>
      </div>
    </PageFrame>
  );
}
