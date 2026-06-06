# Be Creator

Be Creator is a Chrome Extension MVP for creation proof before consumption. It blocks protected social feeds, asks the user to create something small, saves that creation locally, then unlocks the page.

## MVP Scope

- Chrome Manifest V3 extension for desktop web.
- Protected surfaces: YouTube, X, LinkedIn, and Threads.
- Creation missions that progress from an idea to a rough draft.
- Local mission history with per-entry delete and clear-all controls.
- Extension-origin mission UI so host pages cannot read draft text.

## Not This

Be Creator is not a mindful-pause extension, generic website blocker, feed hider, mobile blocker, OS-level app blocker, or social media scheduler. The differentiator is creation proof: the unlock condition is saved creation material.

## Development

Build the extension:

```bash
npm run build
```

Build with local fixture host permissions for browser tests:

```bash
npm run build:test
```

Run tests:

```bash
npm test
```

The e2e tests are scaffolded for Playwright. Set `RUN_E2E=1` after Playwright is installed to run browser-level tests.
The browser tests launch Chromium with the unpacked extension, so they require a local browser environment:

```bash
RUN_E2E=1 npm run test:e2e
```

## Loading in Chrome

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Choose "Load unpacked".
5. Select the `dist/` directory.

## Privacy

Mission text stays in local extension storage. The content script blocks the host page, but mission input happens in an extension-origin UI so protected sites cannot read draft text through their page DOM.
