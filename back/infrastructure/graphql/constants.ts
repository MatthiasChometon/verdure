// The front's deepest query is 4 levels. Introspection fields (__schema, __type)
// are not counted by the rule, so codegen can still introspect.
export const MAX_QUERY_DEPTH = 10;
