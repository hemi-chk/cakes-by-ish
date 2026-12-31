import { Mail, Phone } from "lucide-react";

import { WhatsAppIcon } from "@/components/brand/social-icons";
import { whatsappCustomerUrl } from "@/config/site";

/** Admin: customer's name and details with big Call / WhatsApp / Email buttons. */
export function CustomerContact({
  name,
  phone,
  email,
  reference,
  kind,
}: {
  name: string;
  phone: string;
  email: string;
  /** e.g. CBI-0058 or CR-0042, used in the pre-filled messages */
  reference: string;
  kind: "order" | "custom request";
}) {
  const firstName = name.split(" ")[0];
  const whatsapp = whatsappCustomerUrl(phone, `Hi ${firstName}, it's Ishani from Cakes by Ish about your ${kind} ${reference}.`);
  const subject = encodeURIComponent(`Your Cakes by Ish ${kind} ${reference}`);

  return (
    <section aria-labelledby="customer-title" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id="customer-title" className="type-title text-cocoa">
        {name}
      </h2>
      <p className="type-small mt-1 text-cocoa-soft">{phone}</p>
      <p className="type-small break-all text-cocoa-soft">{email}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <ContactButton href={`tel:${phone.replace(/\s/g, "")}`} label="Call">
          <Phone aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </ContactButton>
        <ContactButton href={whatsapp} label="WhatsApp" external>
          <WhatsAppIcon className="size-5" />
        </ContactButton>
        <ContactButton href={`mailto:${email}?subject=${subject}`} label="Email">
          <Mail aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </ContactButton>
      </div>
    </section>
  );
}

function ContactButton({ href, label, external, children }: { href: string; label: string; external?: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex h-16 flex-col items-center justify-center gap-1 rounded-xl bg-blush-mist text-[13px] font-medium text-cocoa transition-colors hover:bg-blush-soft"
    >
      {children}
      {label}
    </a>
  );
}
