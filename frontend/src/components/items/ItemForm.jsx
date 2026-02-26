import { useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";

const ItemForm = ({ onSubmit, isSubmitting = false }) => {
  const [title, setTitle] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setLocalError("Title is required.");
      return;
    }

    setLocalError("");
    try {
      await onSubmit(title.trim());
      setTitle("");
    } catch (error) {
      // Keep value so user can retry after API error.
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>Create Item</h2>
      <Input
        id="new-item-title"
        label="Title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Enter item title"
        disabled={isSubmitting}
      />
      {localError ? <p className="inline-error">{localError}</p> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Add Item"}
      </Button>
    </form>
  );
};

export default ItemForm;
