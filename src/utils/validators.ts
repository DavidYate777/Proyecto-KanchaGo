export const sanitizeText = (input: string): string => {
  return input.replace(/[<>]/g, '').trim();
};

export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};
