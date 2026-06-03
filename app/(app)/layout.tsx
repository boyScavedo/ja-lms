import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Cursor from "@/components/cursor";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Cursor />
      <Navbar />
      <main className="flex-1 pt-[60px]">{children}</main>
      <Footer />
    </>
  );
}
