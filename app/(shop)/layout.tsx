import { Footer, Header } from "@/components/Header";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-10 px-4 py-6 md:px-8 md:py-8">
        {children}
      </main>
      <Footer />
    </>
  );
}
