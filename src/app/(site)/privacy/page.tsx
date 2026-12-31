import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Cakes by Ish collects, uses and looks after your personal information.",
};

// Values in [square brackets] still need the client's decision (CLAUDE.md "Open items") and must not
// ship. The notice as a whole should be read and approved by the client before launch (build phase 7).
const policy = {
  lastUpdated: "[date of launch]",
  slipsKeptFor: "[12 months after your order]",
  unacceptedRequestsKeptFor: "[12 months]",
};

const sections = [
  { id: "who", title: "Who we are" },
  { id: "what", title: "What we collect" },
  { id: "why", title: "Why we use it" },
  { id: "device", title: "What stays on your device" },
  { id: "sharing", title: "Who we share it with" },
  { id: "keeping", title: "How long we keep it" },
  { id: "rights", title: "Your rights" },
  { id: "contact", title: "Contact and complaints" },
];

export default function PrivacyPage() {
  return (
    <>
      <section aria-labelledby="privacy-title" className="bg-blush px-5 pt-12 pb-10 sm:px-10 lg:pt-16 lg:pb-12">
        <div className="mx-auto max-w-[720px] text-center">
          <p className="type-eyebrow text-rose-text">Your information</p>
          <h1 id="privacy-title" className="type-display-lg mt-4">
            Privacy notice
          </h1>
          <p className="type-body-lg mt-4 text-cocoa-body">
            We only ask for what we need to bake and deliver your order, and we never sell it or use it for advertising.
          </p>
          <p className="type-small mt-3 text-cocoa-soft">Last updated: {policy.lastUpdated}</p>
        </div>
      </section>

      <div className="bg-cream px-5 py-12 sm:px-10 lg:py-16">
        <div className="mx-auto grid max-w-[1040px] gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
            <p className="type-small font-medium text-cocoa">On this page</p>
            <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="type-small inline-flex h-9 items-center rounded-full border border-line-strong bg-white/60 px-3.5 text-cocoa hover:bg-blush-mist lg:h-9 lg:rounded-[4px] lg:border-0 lg:bg-transparent lg:px-2 lg:text-cocoa-body lg:hover:text-cocoa"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className="flex max-w-[680px] flex-col gap-10 text-cocoa-body [&_a]:font-medium [&_a]:text-rose-text [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-cocoa [&_ul]:mt-3 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
            <Section id="who" title="Who we are">
              <p>
                Cakes by Ish is a home cake business in {site.location}, run by {site.owner}. For this website, {site.owner}{" "}
                (trading as Cakes by Ish) decides how your personal information is used. In data protection terms, that
                makes her the &ldquo;controller&rdquo;.
              </p>
              <p>
                You can contact us about anything in this notice at <a href={`mailto:${site.email}`}>{site.email}</a>.
              </p>
            </Section>

            <Section id="what" title="What we collect">
              <p>You don&apos;t need an account to order. We collect only what you give us:</p>
              <ul>
                <li>
                  <strong>When you order:</strong> your name, phone number, email, the date you need your order, whether
                  you&apos;re collecting or want delivery, your delivery address (for delivery only), any notes, and what
                  you ordered (including the message for the cake).
                </li>
                <li>
                  <strong>When you pay your deposit:</strong> the payment slip or screenshot you upload. We don&apos;t take
                  card payments, and we never see your bank login.
                </li>
                <li>
                  <strong>When you ask for a custom cake or cupcakes:</strong> your contact details, the photos you upload,
                  and the details of what you&apos;d like.
                </li>
                <li>
                  <strong>Allergies and dietary needs:</strong> if you tell us about an allergy or dietary need, this can
                  be information about health. We use it only to make your order safely, and only because you chose to
                  tell us.
                </li>
                <li>
                  <strong>When you leave a review:</strong> the name you give, your star rating and your review.
                </li>
                <li>
                  <strong>When you message us on WhatsApp or by email:</strong> whatever you send us there.
                </li>
              </ul>
            </Section>

            <Section id="why" title="Why we use it">
              <ul>
                <li>
                  <strong>To make and deliver your order</strong>, send you your order link and updates, and contact you
                  about it. We need your details to do what you asked us to (the legal basis is a contract with you).
                </li>
                <li>
                  <strong>To keep accounts</strong>, because the law requires businesses to keep financial records (legal
                  obligation).
                </li>
                <li>
                  <strong>To show reviews</strong> on the website. Your review and the name you gave are shown publicly
                  once Ishani has approved them. We have a legitimate interest in sharing honest feedback, and you can
                  ask us to remove your review at any time.
                </li>
                <li>
                  <strong>To keep the website safe</strong>, for example stopping spam reviews (legitimate interests).
                </li>
                <li>
                  <strong>Allergy information</strong> is used only to make your order safely, on the basis of your
                  explicit consent. You can ask us to delete it, but please tell us if your order still needs to avoid
                  something.
                </li>
              </ul>
              <p>We don&apos;t send marketing emails, and we don&apos;t sell or rent your information to anyone.</p>
            </Section>

            <Section id="device" title="What stays on your device">
              <p>Some things are kept only in your own browser, on your device, and never sent to us until you place an order:</p>
              <ul>
                <li>
                  <strong>Your cart</strong>, so it&apos;s still there when you come back.
                </li>
                <li>
                  <strong>Your saved details</strong>, only if you choose &ldquo;Save your details for next time&rdquo;
                  after ordering. You can remove them any time with &ldquo;Forget them&rdquo; at checkout, or by clearing
                  your browser&apos;s site data.
                </li>
                <li>
                  <strong>A note that you&apos;ve closed a seasonal pop-up</strong>, so it doesn&apos;t keep appearing.
                </li>
              </ul>
              <p>
                We don&apos;t use advertising or tracking cookies, or analytics that follow you around the web. The only
                cookie we set is a sign-in cookie for Ishani&apos;s admin area.
              </p>
            </Section>

            <Section id="sharing" title="Who we share it with">
              <p>We use a few trusted services to run the website. They only handle your information on our instructions:</p>
              <ul>
                <li>
                  <strong>Cloudflare</strong> hosts the website and stores orders, uploads and requests. It also checks
                  that reviews come from real people.
                </li>
                <li>
                  <strong>Resend</strong> sends our emails, such as your order link and updates.
                </li>
                <li>
                  <strong>WhatsApp</strong> (Meta), only if you choose to message us there.
                </li>
              </ul>
              <p>
                Some of these companies may handle data outside the UK, for example in the USA. When they do, they use the
                safeguards UK law requires, such as approved data transfer agreements.
              </p>
              <p>We&apos;ll also share information if the law requires it, for example with HMRC.</p>
            </Section>

            <Section id="keeping" title="How long we keep it">
              <ul>
                <li>
                  <strong>Orders:</strong> for as long as the law requires us to keep business records (up to 6 years),
                  then deleted.
                </li>
                <li>
                  <strong>Payment slips:</strong> {policy.slipsKeptFor}, then deleted.
                </li>
                <li>
                  <strong>Custom requests you don&apos;t go ahead with:</strong> {policy.unacceptedRequestsKeptFor}, then
                  deleted. Requests that become orders are kept like orders.
                </li>
                <li>
                  <strong>Reviews:</strong> until you ask us to remove them, or we take them down.
                </li>
              </ul>
            </Section>

            <Section id="rights" title="Your rights">
              <p>Under UK data protection law, you can ask us to:</p>
              <ul>
                <li>give you a copy of the information we hold about you</li>
                <li>correct anything that&apos;s wrong</li>
                <li>delete your information, where we don&apos;t have to keep it</li>
                <li>stop or limit how we use it, or send it to you in a format you can reuse</li>
                <li>withdraw your consent, for example for allergy information</li>
              </ul>
              <p>
                Just email <a href={`mailto:${site.email}`}>{site.email}</a>. It&apos;s free, and we&apos;ll reply within one
                month.
              </p>
            </Section>

            <Section id="contact" title="Contact and complaints">
              <p>
                If you have a question or you&apos;re unhappy with how we&apos;ve used your information, please contact us
                first at <a href={`mailto:${site.email}`}>{site.email}</a> and we&apos;ll do our best to put it right.
              </p>
              <p>
                You can also complain to the Information Commissioner&apos;s Office (ICO), the UK&apos;s data protection
                regulator, at{" "}
                <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">
                  ico.org.uk
                </a>{" "}
                or on 0303 123 1113.
              </p>
              <p>
                If we change this notice, we&apos;ll update the date at the top. <Link href="/">Back to the homepage</Link>
              </p>
            </Section>
          </article>
        </div>
      </div>
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="type-body flex scroll-mt-28 flex-col gap-4">
      <h2 id={`${id}-title`} className="type-title text-cocoa">
        {title}
      </h2>
      {children}
    </section>
  );
}
