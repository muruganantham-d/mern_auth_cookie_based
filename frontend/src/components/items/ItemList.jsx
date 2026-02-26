import ItemRow from "./ItemRow";

const ItemList = ({ items, onUpdate, onDelete, busy = false }) => {
  if (!items.length) {
    return <p className="empty-state">No items yet. Add your first item above.</p>;
  }

  return (
    <ul className="item-list">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} onUpdate={onUpdate} onDelete={onDelete} busy={busy} />
      ))}
    </ul>
  );
};

export default ItemList;

