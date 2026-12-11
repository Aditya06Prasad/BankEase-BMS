import Navbar from "../layouts/Navbar";
import Sidebar from "../layouts/Sidebar";

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#16382D]">
      <Navbar />

      <div className="flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};

export default MainLayout;
