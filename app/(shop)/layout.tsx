import { Footer, Header } from "@/components/Header";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-12 px-5 py-6 md:gap-20 md:px-12 md:py-12">
        {children}
      </main>
      <Footer />
    </>
  );
}
