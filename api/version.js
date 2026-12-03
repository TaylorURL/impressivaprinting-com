/* global process */
// The commit this deployment was built from. Never cached, so it never names an old build.
// The global is declared because this file runs on the server, and the linter is set up
// for the browser.
export default function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.status(200).json({ build: process.env.VERCEL_GIT_COMMIT_SHA || 'dev' });
}
