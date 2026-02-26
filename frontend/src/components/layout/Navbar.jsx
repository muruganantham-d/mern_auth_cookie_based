import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../features/auth/authSlice";
import { resetItemsState } from "../../features/items/itemSlice";
import Button from "../common/Button";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(resetItemsState());
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">MERN Cookie Auth</div>
      <div className="navbar-actions">
        <span className="navbar-user">{user?.name || "User"}</span>
        <Button variant="secondary" onClick={handleLogout} disabled={loading}>
          {loading ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </header>
  );
};

export default Navbar;

