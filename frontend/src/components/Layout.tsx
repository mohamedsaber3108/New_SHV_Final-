import BackgroundSystem from "./BackgroundSystem";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CustomCursor from "./CustomCursor";

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="relative min-h-screen flex flex-col">
    <CustomCursor />
    <BackgroundSystem />
    <Navbar />
    <main className="relative z-10 flex-1 pt-16">{children}</main>
    <Footer />
  </div>
);

export default Layout;
