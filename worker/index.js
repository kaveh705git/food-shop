// worker/index.js
import { handleRequest } from './src/routes.js';

export default {
  async fetch(request, env, ctx) {
    return handleRequest(request, env);
  },
};
