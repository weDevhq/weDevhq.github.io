import { useSEO } from "../lib/seo";

export function Privacy() {
  useSEO(
    "Privacy — weDev Studio",
    "Where form and CV data goes, who can read it, and how to have it deleted — short, plain, and the whole truth.",
  );
  return (
    <div className="mx-auto max-w-3xl px-4 site-pad md:px-6">
      <p className="kicker">Privacy</p>
      <h1 className="mt-3">Your data, your site — never a third party's.</h1>
      <div data-zone className="z-violet mt-6 space-y-5 text-[15px] text-paper/85">
        <p>
          <span className="font-medium text-paper">What we collect:</span> from the contact form,
          your name, phone, business, city, service, budget and message. From a job application,
          name, phone, email, city, portfolio link, experience and the CV file. Nothing beyond what
          you sent us. There is no cookie banner because no tracking or analytics script runs here.
        </p>
        <p>
          <span className="font-medium text-paper">Where it goes:</span> the form does not store
          anything on a form server. It copies your details for you and opens our Instagram DM, so
          the message and CV sit in that one chat, on Instagram (Meta) — the channel you chose.
          There is no third-party analytics, no "partner network", and no automatic email reply; we
          answer as people.
        </p>
        <p>
          <span className="font-medium text-paper">Who reads it:</span> only the people at the studio
          who need to (Anurag and the hiring team). We keep applications in the active list for no
          longer than 6 months.
        </p>
        <p>
          <span className="font-medium text-paper">To have it removed:</span>{" "}
          DM us on{" "}
          <a href="https://ig.me/m/ky.reon_" target="_blank" rel="noopener noreferrer" className="text-violet underline">Instagram (@ky.reon_)</a>{" "}
          with your name — we delete the message within 7 days.
        </p>
        <p className="text-sm text-muted">
          This page can change too. When it does, the change appears here with a date. Last updated: November 2026.
        </p>
      </div>
    </div>
  );
}
