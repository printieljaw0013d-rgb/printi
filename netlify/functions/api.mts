import type { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';
import serverless from 'serverless-http';
import { createApp } from '../../backend/src/app.js';
import { restoreNetlifyPath } from '../../backend/src/netlify-path.js';

const app = createApp();
const serverlessHandler = serverless(app, {
  binary: ['image/*', 'application/octet-stream', 'application/pdf', 'multipart/form-data'],
});

export const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  context.callbackWaitsForEmptyEventLoop = false;
  event.path = restoreNetlifyPath(event.path);
  return serverlessHandler(event, context);
};
