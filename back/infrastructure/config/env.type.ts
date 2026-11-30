export type RawEnvironment = Record<string, unknown>;

// `deployed` is true on the real deployment (under Passenger, the same signal
// main.ts uses), not on NODE_ENV: the local prod-like compose stacks run with
// NODE_ENV=production and a throwaway secret on purpose.
export type Options = { deployed: boolean };
