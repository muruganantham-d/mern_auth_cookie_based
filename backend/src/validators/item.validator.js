export const validateItemInput = ({ title }) => {
  const errors = [];

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    errors.push("Title is required.");
  }

  if (typeof title === "string" && title.trim().length > 120) {
    errors.push("Title must be 120 characters or less.");
  }

  return errors;
};

