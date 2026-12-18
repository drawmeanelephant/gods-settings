# God’s Settings Menu

You’re the administrator of Earth. Your first support ticket comes from Ellie, age eight. She would like her dog to live forever.

![HeavenOS 98 showing Ellie’s dog-immortality prayer as a celestial settings panel](screenshot.png)

## Play the offline game

Open **Gods-Settings-Menu.html** in a current desktop browser. The HTML contains the game, the React and OpenUI runtimes, and the pixel art. No install or key is needed.

Drag **Lifespan** all the way to **Forever**, check **Apply to all dogs**, then click **Deploy to production**. Read the incoming prayer. The **System log** lets you undo the most recent change. **Start** lets you restart the universe. The game saves locally when browser storage is available.

The five starting prayers and two possible follow-ups are written by hand. **New prayer** in offline mode matches keywords to one of five templates, with a general miracle panel for anything else. The **View** menu shows the actual OpenUI Lang program behind each panel. There is no inference in the standalone file.

## Run the source

Use Node.js 20.12 or newer. In this directory, run

```sh
npm ci --ignore-scripts
npm test
npm start
```

With Bun, use `bun install --ignore-scripts`, `bun run test` and `bun run start` instead.

Open [the local game](http://127.0.0.1:3030). The server binds to your machine only. To use another port, set PORT in the environment or in .env. Restart after changing code or configuration. The build creates dist/index.html, refreshes the portable **Gods-Settings-Menu.html** copy and writes dist/ui.mjs, used to build the server-side prompt.

## Turn on live AI for custom prayers

1. Copy .env.example to .env. The example already selects `google/gemini-3.1-flash-lite-free`, a promotional free model on the [OpenUI Gateway](https://www.openui.com/docs/getting-started). Add MODEL_API_KEY and keep it private. The OpenUI CLI can generate a Gateway key with `npx @openuidev/cli@latest generate-api-key`. For a different OpenAI-compatible Chat Completions provider, set MODEL_BASE_URL to its base URL ending in /v1, without /chat/completions, and set MODEL_NAME to a model that provider supports. A local provider that ignores authentication can use a placeholder key.
2. Run `npm start` again and open the local game through the server. The status bar should read **Live enabled**.
3. Click **New prayer** and enter something outside the built-in cases, such as “Could you make thunder use an indoor voice after 9 PM?” Click **Generate panel**. Inspect **View** and then **OpenUI source** to see the resulting program. Adjust a control, read the impact and deploy.
4. If the provider times out or sends a panel that fails validation, the game offers a retry or an explicit local template. Check the key, model access, endpoint and provider quota first. A provider may charge for requests. Free Gateway models are rate limited and request data may be used for training.

Only new custom prayers in live mode go to the configured provider. The key stays on the server. The initial inbox and written follow-ups stay the same in both modes. No submitted prayer or setting changes any external system. The log is fictional and stored in this browser. Leave .env and node_modules out of any public repository.

## How it works

- **src/openui.jsx** defines the React components Panel, Dial, Toggle and Pick through [OpenUI’s component library API](https://www.openui.com/docs/openui-lang/defining-components). Both local programs and model responses use the same Renderer. An OpenUI program chooses the illustration, three controls, their ranges or options, and consequence text.
- **src/model.mjs** builds the prompt from the same library on the server. The model returns one four-line OpenUI Lang program. We wait for validation of the whole program before showing the controls.
- **src/rules.mjs** contains the authored cases, impact text, follow-ups and the validator. It accepts only a Panel with three named references and three allowlisted controls with JSON arguments. Zod checks fields and bounds. No generated JavaScript, HTML, tool calls or network actions run.
- **src/game.mjs** owns the inbox, choices, patch history and undo. For generated cases the last changed field selects the consequence shown. All three final values go into the log. The two authored follow-ups use explicit rules. This is a small branching game, with no general physics simulation.
- **src/art.jsx** draws pixel sprites and the sky. **src/app.jsx** contains windows, audio, local saves and dialogs. **src/style.css** controls the desktop and narrow-screen layout.
- **server.mjs** serves the local game and the optional model route. It expects same-origin JSON requests. It is intended for local development and recording.
- **game.test.mjs** checks OpenUI rendering, validation, the inbox, rollback and a model response using a test double. A real provider call still needs a key and model.

## One-minute Wildcard demo

| Time | Show |
| --- | --- |
| 0–8 s | “I got a job in tech support. My only customer is Earth.” Open Ellie’s ticket. |
| 8–22 s | Drag the lifespan slider, watch the halo appear, and check Apply to all dogs. Pause on the squirrels’ objection. |
| 22–32 s | Deploy. Let the audience read Biscuit’s reply. |
| 32–52 s | Use New prayer with the live model enabled. Enter a fresh request, show the generated controls, and change one. |
| 52–60 s | Briefly reveal the OpenUI source and return to the game. End on the reply or the system log. |

Before recording, test a real model with a fresh prayer on your machine. Keep the live and preset segments clear. The [buildathon rules](https://www.burnthechat.com/) describe the video, repository link and public post requirements.

## Burn the Chat submission checklist

- **Track:** Playing with Fire (Wildcard)
- **One-line description:** A retro celestial operating system where prayers arrive as support tickets and OpenUI generates the control panels used to answer them.
- **Code link:** [github.com/drawmeanelephant/gods-settings](https://github.com/drawmeanelephant/gods-settings); keep .env private.
- **Demo video:** about one minute, following the script above. Show the model generating a fresh panel live.
- **Public post:** post the project link on X and tag `@openuidev`, or post on LinkedIn and tag OpenUI.
- **Submission:** enter the project name, track, one-line description, code link and demo link at [Burn the Chat](https://www.burnthechat.com/) before entries close.
