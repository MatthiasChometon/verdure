// The mutation handlers run only after their input is set; this makes that explicit
// instead of asserting it with `!`.
export const inputOf = <T>(input: T | undefined): T => {
  if (input === undefined) {
    throw new Error('A care mutation ran before its input was set');
  }
  return input;
};
