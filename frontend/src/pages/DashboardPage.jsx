import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import ErrorMessage from "../components/common/ErrorMessage";
import Loader from "../components/common/Loader";
import ItemForm from "../components/items/ItemForm";
import ItemList from "../components/items/ItemList";
import { createItem, deleteItem, fetchItems, updateItem } from "../features/items/itemSlice";

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { list, loading, mutationLoading, error } = useSelector((state) => state.items);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchItems());
  }, [dispatch]);

  const handleCreateItem = (title) => dispatch(createItem({ title })).unwrap();

  const handleUpdateItem = (id, title) => dispatch(updateItem({ id, title })).unwrap();

  const handleDeleteItem = (id) => dispatch(deleteItem(id)).unwrap();

  return (
    <div className="dashboard-grid">
      <section className="card dashboard-card">
        <h1>Dashboard</h1>
        <p className="muted">
          Welcome back, <strong>{user?.name || "User"}</strong>.
        </p>
        <p className="muted">Manage your protected item list below.</p>
      </section>

      <ErrorMessage message={error} />
      <ItemForm onSubmit={handleCreateItem} isSubmitting={mutationLoading} />

      <section className="card dashboard-card">
        <h2>Your Items</h2>
        {loading ? (
          <Loader label="Loading items..." />
        ) : (
          <ItemList
            items={list}
            onUpdate={handleUpdateItem}
            onDelete={handleDeleteItem}
            busy={mutationLoading}
          />
        )}
      </section>
    </div>
  );
};

export default DashboardPage;

/*
FILE EXPLANATION
- Protected page that loads and mutates item data via Redux thunks.
- Keeps form/list reusable by passing handlers as props.
- Common mistake: not handling async thunk errors with `unwrap()`.

INTERVIEW PERSPECTIVE
Q1: Why fetch items in `useEffect`?
A1: Ensures data loads on route entry and remains side-effect driven.
Q2: Why separate mutationLoading from loading?
A2: UX stays responsive while list loads vs individual create/update/delete actions.
*/
