# Notes for Claude

## Testing in the browser
- Expect a dev server to be running already (usually port 5173). Don't test against it or stop it.
- Start your own, in the background: `node_modules/.bin/vite --port 5199 --strictPort --bypass-lock`. The app is at `http://localhost:5199/maze-crawler/`.
- Stop only your own server when you're done.
