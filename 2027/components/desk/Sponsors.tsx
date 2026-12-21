"use client";

import config, { type Sponsor } from "@/hackuncp.config";
import Window from "./Window";
import { useDesk } from "./DeskProvider";
import { asset } from "./asset";

const { sponsors, links, event } = config;

/*
  Sponsor logos in one window on a desktop wallpaper, biggest tier first.
  This year's logos come first. Last year's sponsors show with a thank-you: on their own
  until `sponsors.list` has entries, then in a row below. With neither, each tier shows
  "logo coming soon" spaces.
*/
function Logo({ sponsor: s }: { sponsor: Omit<Sponsor, "tier"> }) {
  /* eslint-disable-next-line @next/next/no-img-element */
  const img = <img src={asset(s.logo)} alt={s.name} />;
  return s.url ? (
    <a href={s.url} target="_blank" rel="noreferrer" className="sponsor-logo">
      {img}
    </a>
  ) : (
    <span className="sponsor-logo">{img}</span>
  );
}

/** The logo sheet: tag, heading, logo rows biggest first, and the sponsor button. */
export function SponsorsBody() {
  const { navigate } = useDesk();
  const announced = sponsors.list.length > 0;
  const past = !announced && sponsors.past.list.length > 0;
  const sponsorHref = links.sponsor ?? (links.email ? `mailto:${links.email}?subject=Sponsoring%20HackUNCP%20${event.year}` : null);

  return (
    <>
      <div className="flex flex-wrap-reverse items-end justify-between gap-x-6 gap-y-3">
        <span className="tag-pill">{past ? sponsors.past.tag : sponsors.tag}</span>
        <h2 className="sponsor-heading">{sponsors.heading}</h2>
      </div>

      {past ? (
        <ul className="sponsor-row sponsor-row-past">
          {sponsors.past.list.map((s) => (
            <li key={s.name}>
              <Logo sponsor={s} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="sponsor-tiers">
          {sponsors.tiers.map((tier) => {
            const logos = sponsors.list.filter((s) => s.tier === tier.id);
            if (announced && !logos.length) return null;
            return (
              <ul key={tier.id} className={`sponsor-row sponsor-row-${tier.id}`}>
                {announced
                  ? logos.map((s) => (
                      <li key={s.name}>
                        <Logo sponsor={s} />
                      </li>
                    ))
                  : Array.from({ length: tier.slots }, (_, i) => (
                      <li key={i} className="logo-slot" aria-hidden="true">
                        logo coming soon
                      </li>
                    ))}
              </ul>
            );
          })}
        </div>
      )}

      {announced && <p className="mt-8 text-center text-[15px] text-ink/60">{sponsors.more}</p>}

      {announced && sponsors.past.list.length > 0 && (
        <div className="mt-12 border-t border-ink/10 pt-8">
          <span className="tag-pill">{sponsors.past.tag}</span>
          <ul className="sponsor-row sponsor-row-past">
            {sponsors.past.list.map((s) => (
              <li key={s.name}>
                <Logo sponsor={s} />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-[15px] text-ink/60">{sponsors.past.thanks}</p>
        </div>
      )}

      {!announced && (
        <p className="mt-8 text-center text-[15px] text-ink/60">{past ? `${sponsors.past.thanks} ${sponsors.comingSoon}` : sponsors.comingSoon}</p>
      )}

      <div className="mt-8 flex justify-end">
        {sponsorHref ? (
          <a href={sponsorHref} className="btn-rose">
            {sponsors.cta}
          </a>
        ) : (
          <button type="button" className="btn-rose" onClick={() => navigate("contact")}>
            {sponsors.cta}
          </button>
        )}
      </div>
    </>
  );
}

export default function Sponsors() {
  return (
    <section id="sponsors" data-tone="light" className="desk-hero">
      <div className="desk-bg" style={{ backgroundImage: `url(${asset("/backgrounds/sponsors.jpg")})` }} aria-hidden="true" />
      <div className="window-stage">
        <Window title={sponsors.windowTitle} className="sponsor-window" bodyClassName="px-5 pb-7 pt-6 sm:px-12 sm:pb-10 sm:pt-9">
          <SponsorsBody />
        </Window>
      </div>
    </section>
  );
}
