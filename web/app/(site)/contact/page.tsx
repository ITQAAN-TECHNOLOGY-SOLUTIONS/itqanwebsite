import type { Metadata } from "next";
import ContactPage from "@/components/contact/ContactPage";
import { titleFor } from "@/lib/brand";

export const metadata: Metadata = {
  title: titleFor("Contact"),
  description: "Contact ITQAN Technology Solution (ITS) in Mogadishu: ask a question, request a demo or book a free consultation.",
};

export default function Page() {
  return <ContactPage />;
}
