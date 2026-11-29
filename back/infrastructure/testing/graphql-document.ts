import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const BACK_ROOT = join(__dirname, '..', '..');

// The text of a GraphQL document shared by several tests, kept in a `.graphql`
// file under `<slice>/testing/` so the generated schema can validate it
// (`graphql-documents.test.ts`). `name` is the path from the back root without
// the extension: 'domain/plant/testing/createPlant'.
export const graphqlDocument = (name: string): string =>
  readFileSync(join(BACK_ROOT, `${name}.graphql`), 'utf8').trim();
