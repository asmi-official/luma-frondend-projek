export const emailRules = {
  required: 'Email wajib diisi',
  pattern: {
    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    message: 'Format email tidak valid',
  },
}
