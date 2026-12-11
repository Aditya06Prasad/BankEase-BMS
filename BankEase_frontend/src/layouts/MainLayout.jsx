import Navbar from "../layouts/Navbar";
import Sidebar from "../layouts/Sidebar";

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />

      <div className="flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};

export default MainLayout;
