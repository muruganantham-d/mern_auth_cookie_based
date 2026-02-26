const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegisterInput = ({ name, email, password }) => {
  const errors = [];

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  }

  if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
    errors.push("Valid email is required.");
  }

  if (!password || typeof password !== "string" || password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  return errors;
};

export const validateLoginInput = ({ email, password }) => {
  const errors = [];

  if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
    errors.push("Valid email is required.");
  }

  if (!password || typeof password !== "string") {
    errors.push("Password is required.");
  }

  return errors;
};

