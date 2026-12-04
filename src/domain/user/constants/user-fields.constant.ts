export const USER_FIELD_LIMITS = {
  email: { max: 100 },
  phone: { min: 10, max: 15 },
  fullName: { min: 2, max: 255 },
} as const;
