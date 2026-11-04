import type { Metadata } from "next";
import Link from "next/link";

import { createReading } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { BirthIntentNotice } from "@/components/start-intent/BirthIntentNotice";
import { StartIntentField } from "@/components/start-intent/StartIntentField";
import { getStartIntentMessages } from "@/components/start-intent/messages";
import { isGlobalLaunchEnabled, localePath } from "@/i18n/config";
import { rich } from "@/i18n/rich";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { asAppLocale, parseStartIntent, START_INTENT_PARAM, birthMatchLinkHref } from "@/lib/start-intent";

type Params = { params: Promise<{ locale: string }> };
type PageProps = Params & {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const KEY = "ux.epic_20261102.02";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.birth.metaTitle, description: ui.birth.metaDescription };
}

export default async function BirthPage({ params, searchParams }: PageProps) {
  const { locale, ui } = await pageContext(params);
  const t = ui.birth;
  const country = await visitorCountry(locale);
  const query = await searchParams;
  const app = asAppLocale(locale);
  const intent = app === null ? null : parseStartIntent(query?.[START_INTENT_PARAM], app);
  const matchLink = birthMatchLinkHref(localePath(locale, "/birth"), app, intent);

  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:max-w-xl sm:px-8 sm:pt-20">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        STEP 1
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold">{t.title}</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-muted)]">
        {t.lead}
      </p>

      <div data-ux-key={`${KEY}.intent_form`}>
        {intent !== null && app !== null && (
          <BirthIntentNotice messages={getStartIntentMessages(app, intent)} />
        )}

        {/* 넣을수록 무엇이 더 나오는지 미리 밝힌다. 선택 항목을 왜 받는지
            모르면 사람들은 그냥 건너뛴다. */}
        <ul className="mt-6 space-y-2">
          {t.hints.map((hint) => (
            <li
              key={hint}
              className="flex gap-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3"
            >
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
              <p className="text-[13px] leading-relaxed">
                {rich(hint, { b: (c) => <span className="font-semibold">{c}</span> })}
              </p>
            </li>
          ))}
        </ul>

        {/* 받는 항목과 목적과 보관 기간과 해외 보관 사실을 넣기 전에 알린다. */}
        <p className="mt-5 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
          {t.privacyNote}{" "}
          <Link
            href={localePath(locale, "/legal/privacy")}
            className="text-[var(--color-gold)] underline underline-offset-4"
          >
            {t.privacyLink}
          </Link>
        </p>

        <BirthForm
          action={createReading}
          submitLabel={t.submit}
          defaultCountry={country}
          uxKeys={{
            form: uxKeyGL("01", "birth_form"),
            date: uxKeyGL("01", "birth_date_input"),
            place: uxKeyGL("01", "birth_place_input"),
            submit: uxKeyGL("01", "submit_button"),
          }}
          extraFields={<StartIntentField intent={intent} />}
        />
      </div>

      {/* 궁합은 내 결과를 먼저 만든 뒤 초대로 이어진다. 그래서 같은 입력 화면을 궁합 시작 표시(start=match)를
          붙여 다시 연다. 표시 없이 같은 주소로 보내면 누른 사람에게는 아무 일도 안 일어난 것처럼 보인다.
          이미 궁합으로 시작했거나 시작 표시를 받지 않는 로캘이면 갈 곳이 없어 그리지 않는다.
          스위치를 끈 화면은 global-launch 에픽 전과 같아야 해서 켰을 때만 그린다. */}
      {isGlobalLaunchEnabled() && matchLink !== null && (
        <Link
          href={matchLink}
          data-ux-key={uxKeyGL("01", "match_link")}
          className="mt-6 block text-center text-[14px] text-[var(--color-gold)] underline underline-offset-4"
        >
          {ui.result.matchCta}
        </Link>
      )}
    </main>
  );
}
