# Senior Design Partners

## Acknowledgments
Please see ACKNOWLEDGMENTS.md

## Project workbench

Open **Senior-Design-Workbench.html** directly in Chrome for the standalone synthetic demo. The file bundles the interface, fonts, and actual matcher. It uses local browser storage for its two demo profiles and a tab-specific selection. The server-backed app below uses SQLite, supports separate sessions, and can enable Penn sign-in and live extraction. To regenerate the standalone file, run `node build-preview.mjs` after installing dependencies.

On the workbench, edit the idea or explore interests. Search the skill library for **Circuit design**, then click or drag it into Project skills. Inspect **Profile & fit** to see a student's actual skills and why they rank. Adding a student updates Team coverage with the name of the person bringing each skill. Click a selected skill, or drag it back to the library, to remove it. Project requirements persist independently of personal skills.

## Build from source

Clone this repository, open its directory in a terminal, and use Node.js 24 and npm.

```sh
npm ci
npm run build
npm test
npm start
```

Open **http://localhost:3000** in Chrome and choose **Continue as Alex Morgan**. For a second cookie session, open the same URL in an Incognito window and choose Jules Park. The local database is shared between windows. The initial workload contains 300 synthetic profiles. Demo accounts are shared fixtures intended for synthetic information only.

## Demo smoke test

1. At a 1440px Chrome viewport open **Hello World & styles** from sign-in or the sidebar. Inspect the five color samples, Inter weights and sizes, and Lucide chevrons.
2. Enter as Alex. Open **My profile**, edit name, major, ambition, willingness and current skills. Save, refresh, and reopen the profile.
3. In **Explore interests**, move through all eight areas using the arrows. On Robotics, check Save Interest, then Want to Learn. Observe the shared lists, refresh and revisit. Only Want to Learn should remain.
4. Enter “Autonomous robotic system for indoor navigation” under Project idea and select **Extract & save skills**. With C++ as your sole skill, the workbench shows Controls and Optimization as missing. Learning Robotics alone leaves both missing.
5. Inspect a ranked candidate's reason. Add a candidate who brings Controls and Optimization. The dashboard recalculates team coverage and ranking. Refresh and inspect Potential team. Remove the teammate to restore the gaps.
6. In the second session as Jules, search Alex's saved name, add Alex and refresh. Inspect the two profiles' independent teams. Stop and restart the server to confirm durable state.
7. Repeat extraction for the five examples in `domain.mjs` using the configured mode. For a live evaluation, time the request through Chrome's Network panel and check the returned skills for each idea. Goal: under 3 seconds per idea. The credential-free test exercises local rules only.
8. With Google configured, try an actual Penn Workspace account, refresh, then try a non-Penn identity. Verify the latter is rejected. Demo buttons are separate from the verified sign-in path.

## Runtime configuration

Environment variables are read from the server process. Alternatively, create a private local `.env` and launch with `node --env-file=.env server.mjs`.

| Setting | Purpose |
| --- | --- |
| DB_PATH | SQLite database file (default data/partners.sqlite). Mount persistent disk for a single server instance. Hosted DB provisioning and durability must be verified separately. |
| PORT, HOST | Defaults to 3000 and 127.0.0.1. |
| DEMO_MODE | Set to 0 to disable synthetic logins. Production mode always disables them. |
| GOOGLE_CLIENT_ID | Google Web application OAuth client ID. Register the exact origin (http://localhost:3000 locally) under Authorized JavaScript origins. The server checks signature, issuer, audience, expiration, verified email and Google Workspace hosted domain. Both email and hosted domain must belong to upenn.edu or a subdomain. This verifies an institutional account, not enrollment status. |
| NODE_ENV, COOKIE_SECURE | Use production with HTTPS for real users. Production enforces Secure cookies. Set COOKIE_SECURE=1 for HTTPS development. |
| LLM_API_KEY | Server-only key for a chat-completions-compatible provider. Leave unset for local extraction. Use an already-authorized provider and budget before enabling. |
| LLM_BASE_URL, LLM_MODEL | Default https://api.openai.com/v1 and gpt-4o-mini. Only project idea text and the fixed skill vocabulary go to the configured provider. Failures surface in the UI without overwriting the saved project. |

## Matching and storage

`domain.mjs` exports `rank(me, candidates, team)` and `coverage(me, team)`. Adjust the weights there. The score assigns up to 50 points for filling current skill gaps, 20 for overlap with the student's saved areas, 20 for similar ambition, and 10 for willingness when a candidate wants to learn an area associated with a missing skill they do not already have. Ties use candidate ID. The service excludes the viewer and existing teammates. Reasons use the same factor values as the score. Learning selections never supply current skills. Seeds are synthetic fixtures, not user research. The timer inside How matches work measures ranking inside the server.

SQLite stores each profile and its team IDs, plus hashed expiring session tokens. Authenticated demo and Penn profiles have separate candidate pools alongside the seeded fixtures. No public deployment or hosted database is included.

## Credit

The Senior Design Partners team designed the application and developed and implemented the original teammate-matching algorithm. The team used OpenAI Codex to integrate matching into the app, debug and harden the implementation, and write automated tests. Codex also helped build the application infrastructure, synthetic demo profiles, build scripts, and demo documentation. See [Acknowledgments](ACKNOWLEDGMENTS.md) for details.

## Host the app with Penn sign-in

Use a Node.js 24 host or build the included Dockerfile. Point HTTPS at the server and mount persistent storage at `/app/data` for Docker, or set `DB_PATH` to a writable file on the mounted disk. Run a single instance with this SQLite configuration. For a Node host, build with `npm ci && npm run build` and start with `npm start`. Set `NODE_ENV=production`, `HOST=0.0.0.0`, and use the port assigned by the host. The Dockerfile sets these defaults and runs Node as a non-root user. Give the container's Node user write access to the SQLite directory.

Register the exact HTTPS origin on a Google OAuth web client and set its client ID as `GOOGLE_CLIENT_ID` on the host. Penn sign-in requires a Google Workspace identity whose verified email and hosted domain belong to Penn. Production disables the demo accounts and uses secure cookies.

To enable the model for skill suggestions, put an approved provider key in the host's secret settings as `LLM_API_KEY`. If you omit it, the app uses its local rules. See the runtime configuration above for model and endpoint overrides.

Before sharing the address, sign in with a Penn account, try a non-Penn identity, and confirm profile and team changes persist across browser sessions and a restart. Run the five parser examples in live mode once the provider is configured.
