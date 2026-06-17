// Client-side validation helpers used to block malformed submissions before
// they reach the network pipeline.

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const isUrl = (value) => /^https?:\/\/\S+$/i.test(value.trim());

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required';
  else if (!isEmail(email)) errors.email = 'Enter a valid email';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ username, email, password, confirmPassword }) {
  const errors = {};
  if (!username.trim()) errors.username = 'Username is required';
  else if (username.trim().length < 3) errors.username = 'Username must be at least 3 characters';
  if (!email.trim()) errors.email = 'Email is required';
  else if (!isEmail(email)) errors.email = 'Enter a valid email';
  if (!password) errors.password = 'Password is required';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateProperty(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Title is required';
  else if (values.title.trim().length < 3) errors.title = 'Title must be at least 3 characters';
  if (!values.description.trim()) errors.description = 'Description is required';
  else if (values.description.trim().length < 10)
    errors.description = 'Description must be at least 10 characters';
  if (values.price === '' || values.price === null) errors.price = 'Price is required';
  else if (Number.isNaN(Number(values.price)) || Number(values.price) < 0)
    errors.price = 'Price must be a positive number';
  if (!values.city.trim()) errors.city = 'City is required';
  if (!values.country.trim()) errors.country = 'Country is required';
  if (!['Apartment', 'House', 'Studio'].includes(values.propertyType))
    errors.propertyType = 'Select a property type';
  if (values.imagesText && values.imagesText.trim()) {
    const bad = values.imagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .some((url) => !isUrl(url));
    if (bad) errors.imagesText = 'Each image must be a valid http(s) URL on its own line';
  }
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
