import { Camera, MessageCircleHeart, PartyPopper } from "lucide-react";
import type { Metadata } from "next";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { CustomRequestForm } from "@/modules/custom-requests/components/custom-request-form";

export const metadata: Metadata = {
  title: "Custom cakes & cupcakes",
  description: "Send us a photo of the cake or cupcakes you're dreaming of and we'll send you a price before you pay anything.",
};

const steps = [
  { icon: Camera, title: "Send your idea", text: "Add a photo or two and tell us what you'd like." },
  { icon: MessageCircleHeart, title: "Get your price", text: "Ishani looks it over and sends you a quote by email." },
  { icon: PartyPopper, title: "Accept and enjoy", text: "Happy with it? Accept, pay the deposit and we'll start baking." },
];

export default async function CustomCakesPage({ searchParams }: PageProps<"/custom-cakes">) {
  // /custom-cakes?type=cupcakes (and the /custom-cupcakes shortcut) opens with Cupcakes picked.
  const initialKind = (await searchParams).type === "cupcakes" ? "cupcakes" : "cake";

  return (
    <>
      <section aria-labelledby="custom-title" className="bg-blush px-5 pt-12 pb-12 sm:px-10 lg:pt-16 lg:pb-16">
        <RevealGroup onLoad className="mx-auto flex max-w-[720px] flex-col items-center text-center">
          <RevealItem>
            <p className="type-eyebrow text-rose-text">Custom cakes &amp; cupcakes</p>
          </RevealItem>
          <RevealItem>
            <h1 id="custom-title" className="type-display-lg mt-4">
              Your design, your way
            </h1>
          </RevealItem>
          <RevealItem>
            <p className="type-body-lg mt-4 max-w-[560px] text-cocoa-body">
              Seen a cake or cupcakes you love, or have a theme in mind? Send it to us and we&apos;ll bake it for
              your day.
            </p>
          </RevealItem>
        </RevealGroup>

        <ol className="mx-auto mt-10 grid max-w-[960px] gap-4 sm:grid-cols-3 lg:mt-12 lg:gap-6">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex gap-4 rounded-xl bg-white-choc/80 p-5 sm:flex-col sm:items-center sm:text-center">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blush-soft text-rose-text">
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.7} />
              </span>
              <div>
                <p className="font-medium text-cocoa">
                  <span className="sr-only">Step {i + 1}: </span>
                  {title}
                </p>
                <p className="type-small mt-1 text-cocoa-body">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Custom request form" className="bg-cream px-5 py-12 sm:px-10 lg:py-16">
        <div className="mx-auto max-w-[760px] rounded-2xl bg-white-choc p-5 shadow-photo sm:p-10">
          <CustomRequestForm key={initialKind} initialKind={initialKind} />
        </div>
      </section>
    </>
  );
}
