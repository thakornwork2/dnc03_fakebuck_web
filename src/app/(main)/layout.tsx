import { Header } from "@/components/header/header";

/** Pages for signed-in users: the header on top of every page. */
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}
