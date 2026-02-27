// Form validation utilities
export const validations = {
  email: (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value) ? "" : "Invalid email address";
  },

  required: (value) => {
    return value?.toString().trim() ? "" : "This field is required";
  },

  number: (value) => {
    return !isNaN(value) && value !== "" ? "" : "Must be a valid number";
  },

  numberGreaterThanZero: (value) => {
    return parseFloat(value) > 0 ? "" : "Must be greater than 0";
  },

  text: (value) => {
    return /^[a-zA-Z\s'-]*$/.test(value)
      ? ""
      : "Only letters, spaces, and hyphens allowed";
  },

  slug: (value) => {
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
      ? ""
      : "Only lowercase letters, numbers, and hyphens allowed";
  },

  minLength: (min) => (value) => {
    return value?.toString().length >= min
      ? ""
      : `Must be at least ${min} characters`;
  },

  maxLength: (max) => (value) => {
    return value?.toString().length <= max
      ? ""
      : `Must be at most ${max} characters`;
  },
};

export const applyValidation = (value, validators) => {
  if (!Array.isArray(validators)) {
    validators = [validators];
  }

  for (const validator of validators) {
    const error = validator(value);
    if (error) return error;
  }
  return "";
};
