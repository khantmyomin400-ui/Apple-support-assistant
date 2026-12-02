# Apple Support Assistant — Cloudflare Workers

## Deploy (no local Node.js required if using Cloudflare dashboard + GitHub)
1. Upload the contents of this folder to a GitHub repository (not the ZIP file itself).
2. In Cloudflare Dashboard, open Workers & Pages → Create application → Connect to Git.
3. Select this repository. Set the root directory to `/` (or the folder containing `wrangler.jsonc` if nested).
4. Save and deploy. Cloudflare reads `wrangler.jsonc` and publishes `public/index.html` plus the Worker API.
5. Open the Worker → Settings → Variables and Secrets → Add → Secret.
   - Name: `OPENAI_API_KEY`
   - Value: your OpenAI API key
6. Optionally add a Text variable named `OPENAI_MODEL` with a model available to your API project. Default is `gpt-6.2-astra`.
7. Redeploy / create a new deployment, then test the `workers.dev` URL.

## Security notes
- Never put the OpenAI key in `public/index.html`, GitHub, or a chat message.
- This starter limits request body size and input length but does not yet include a durable per-user rate limiter. Before sharing widely, add Cloudflare rate limiting / abuse controls and monitor OpenAI usage limits and billing.
- This is an independent translation and writing helper, not affiliated with Apple. It cannot access Apple accounts or remove account balances.
