import Header from "@/components/Header";
import WhatsAppButton from "@/components/WhatsAppButton";
import SiteFooter from "@/components/contact/SiteFooter";
import { ProductsNavProvider } from "@/components/products/ProductsNavProvider";
import { getProductNav } from "@/lib/products";

/**
 * Public website chrome: header, footer and the WhatsApp chat button on every public page.
 * Product links in the menu come from the published products.
 */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <ProductsNavProvider products={await getProductNav()}>
      <Header />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <WhatsAppButton />
    </ProductsNavProvider>
  );
}
