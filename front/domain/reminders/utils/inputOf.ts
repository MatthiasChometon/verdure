// The mutation handlers run only after their input is set; this makes that explicit
// instead of sending an empty value.
export const inputOf = <T>(input: T | undefined): T => {
  if (input === undefined) {
    throw new Error('A reminders mutation ran before its input was set');
  }
  return input;
};
