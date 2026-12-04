import type { LegalVersion } from "@/lib/legal";

/**
 * 약관의 바뀌기 전 본문을 한 접힘 안에 판별로 보인다. 이전 판이 없으면 아무것도 그리지 않는다.
 * 약관이 "바뀌기 전 약관도 볼 수 있게 둡니다"라고 약속한 자리다.
 *
 * `openStepKeys` 가 참이면 접힘과 제목에 열어보기 UX Key 를 단다. 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서
 * 열어보기 모듈을 가져오지 않고 Key 문자열을 여기에 둔다.
 */
export function PreviousVersions({
  label,
  versions,
  openStepKeys = false,
}: {
  label: string;
  versions: LegalVersion[];
  openStepKeys?: boolean;
}) {
  if (versions.length === 0) return null;
  const detailsKey = openStepKeys ? { "data-ux-key": "ux.open_to_unlock.03.previous_versions" } : {};
  const summaryKey = openStepKeys ? { "data-ux-key": "ux.open_to_unlock.03.previous_versions_label" } : {};
  return (
    <details className="mt-10 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5" {...detailsKey}>
      <summary className="cursor-pointer font-display text-[15px] font-bold" {...summaryKey}>
        {label}
      </summary>
      <div className="mt-5 space-y-10">
        {versions.map((v) => (
          <section key={v.updatedAt}>
            <h3 className="font-display text-lg font-bold text-[var(--color-gold-soft)]">{v.title}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text)]/85">{v.intro}</p>
            <div className="mt-5 space-y-6">
              {v.sections.map((s) => (
                <section key={s.heading}>
                  <h4 className="font-display text-base font-bold">{s.heading}</h4>
                  <div className="mt-2 space-y-2.5">
                    {s.paragraphs.map((p) => (
                      <p key={p} className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </section>
        ))}
      </div>
    </details>
  );
}
