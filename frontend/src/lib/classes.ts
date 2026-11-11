export const classes = (...values: (string | undefined | false)[]) =>
  values.filter(Boolean).join(' ')
