import { globSync, readFileSync } from 'node:fs';
import { buildSchema, parse, validate } from 'graphql';
import { describe, expect, it } from 'vitest';
import { graphqlDocument } from './graphql-document';

const BACK_ROOT = `${__dirname}/../..`;

const schema = buildSchema(
  readFileSync(`${BACK_ROOT}/infrastructure/graphql/schema.gql`, 'utf8'),
);

const documentNames = globSync(
  ['domain/**/testing/*.graphql', 'infrastructure/**/testing/*.graphql'],
  {
    cwd: BACK_ROOT,
  },
).map((file) => file.replaceAll('\\', '/').replace(/\.graphql$/, ''));

describe('GraphQL documents of the tests', () => {
  it('finds the documents', () => {
    expect(documentNames.length).toBeGreaterThan(0);
  });

  it.each(documentNames)('%s is valid against the generated schema', (name) => {
    const errors = validate(schema, parse(graphqlDocument(name)));

    expect(errors.map((error) => error.message)).toEqual([]);
  });
});
