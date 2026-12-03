/* global process */
// The commit this deployment was built from; never cached, so it never names an old build.
// The global is declared because this runs on the server and the linter expects a browser.
export default function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.status(200).json({ build: process.env.VERCEL_GIT_COMMIT_SHA || 'dev' });
}
