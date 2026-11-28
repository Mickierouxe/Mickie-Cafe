# The Mickie Café

The café keeps inventory, grocery lists, recipes and inspiration in your browser.

## Run locally

From this app directory, run npm install, then npm run dev. Run npm run lint and npm run build before a release. Use npm run preview to test the production build and browser installation on localhost.

## Prepare a release

Serve the contents of dist at the root of an HTTPS origin. Configure the host to return index.html for app routes such as /menu/new and to revalidate HTML and service-worker.js. Open the café once while online to cache the app. After a release, close open app tabs and reopen the app to let the updated worker take over.

Local data stays with the current browser profile and origin. Moving to a different port, hostname, or browser profile starts with its own local data.

Recipe import reads JSON-LD from sites that allow browser access. For other sites, start a manual draft. For a Pinterest pin, open the original recipe website and use its URL.
