import { createApiApp } from '../server/apiApp.ts';

const app = createApiApp({ mountAtRootAlso: true });

export default app;
