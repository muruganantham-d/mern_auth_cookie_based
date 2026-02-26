import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const AppLayout = () => (
  <div className="page">
    <Navbar />
    <main className="container">
      <Outlet />
    </main>
  </div>
);

export default AppLayout;

