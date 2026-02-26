import { useState } from "react";
import Button from "../common/Button";

const ItemRow = ({ item, onUpdate, onDelete, busy = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(item.title);

  const handleSave = async () => {
    if (!title.trim()) {
      return;
    }
    try {
      await onUpdate(item.id, title.trim());
      setIsEditing(false);
    } catch (error) {
      // Error is displayed by page-level error banner.
    }
  };

  const handleCancel = () => {
    setTitle(item.title);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    try {
      await onDelete(item.id);
    } catch (error) {
      // Error is displayed by page-level error banner.
    }
  };

  return (
    <li className="item-row">
      {isEditing ? (
        <input
          className="item-edit-input"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={busy}
        />
      ) : (
        <span>{item.title}</span>
      )}

      <div className="item-actions">
        {isEditing ? (
          <>
            <Button variant="primary" onClick={handleSave} disabled={busy}>
              Save
            </Button>
            <Button variant="ghost" onClick={handleCancel} disabled={busy}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setIsEditing(true)} disabled={busy}>
              Edit
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={busy}>
              Delete
            </Button>
          </>
        )}
      </div>
    </li>
  );
};

export default ItemRow;
