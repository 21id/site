// Code shown on the page. It follows the published SDK (@21id/app) and the app that `21id init` creates.
const signin = `<script defer
  src="https://app.21id.uz/auth/static/button.js"
  data-client-id="YOUR_CLIENT_ID"
  data-redirect-uri="https://example.org/callback"
  data-scope="openid profile"></script>`

const app = `import { connect } from "@21id/app/client";

const hello = document.querySelector("#hello")!;
const count = document.querySelector("#count")!;
const button = document.querySelector<HTMLButtonElement>("#visit")!;

const app = await connect(); // null while signing in
if (app) {
  hello.textContent = \`Hello, \${app.user.nickname}!\`;
  button.disabled = false;
  button.onclick = async () => {
    const answer = await app.fetch("/api/visits", { method: "POST" });
    const { visits } = await answer.json();
    count.textContent = \`Visits: \${visits}\`;
  };
}`

const server = `import { db, handleSession, session } from "@21id/app/server";

export default {
  async fetch(request: Request): Promise<Response> {
    const signIn = await handleSession(request);
    if (signIn) return signIn;
    const me = await session(request);
    if (!me) return new Response("Sign in first", { status: 401 });

    await db.migrate([{
      id: "001_visits",
      sql: "CREATE TABLE visits (sub TEXT PRIMARY KEY, visits INTEGER)",
    }]);
    const { rows } = await db.query(
      \`INSERT INTO visits VALUES (?, 1) ON CONFLICT (sub)
       DO UPDATE SET visits = visits + 1 RETURNING visits\`,
      [me.user.sub],
    );
    return Response.json(rows[0]);
  },
};`

const widget = `import { connectWidget } from "@21id/app/widget";

const widget = await connectWidget<{ today: number }>();

widget.onData(({ today }) => {
  document.querySelector("strong")!.textContent = String(today);
});
document.querySelector("button")!.onclick = () => widget.open();`

export const samples = {
  signin: { file: 'index.html', code: signin, docs: 'sign-in' },
  app: { file: 'public/main.ts', code: app, docs: 'mini-apps/quickstart' },
  server: { file: 'src/server.ts', code: server, docs: 'mini-apps/data' },
  widget: { file: 'public/widgets/pulse.ts', code: widget, docs: 'mini-apps/widgets' },
} as const
export type Sample = keyof typeof samples

export type Token = { text: string; kind?: 'comment' | 'string' | 'keyword' }
const pattern = /(\/\/[^\n]*)|("[^"\n]*"|`[^`]*`)|\b(import|from|const|await|async|if|return|export|default|new)\b/g

/** Just enough colouring for the samples above. A quoted address is a string, not a comment: strings are found first from the left. */
export function tokens(code: string): Token[] {
  const found: Token[] = []
  let last = 0
  for (const match of code.matchAll(pattern)) {
    if (match.index > last) found.push({ text: code.slice(last, match.index) })
    found.push({ text: match[0], kind: match[1] ? 'comment' : match[2] ? 'string' : 'keyword' })
    last = match.index + match[0].length
  }
  if (last < code.length) found.push({ text: code.slice(last) })
  return found
}
