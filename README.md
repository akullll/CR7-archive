# CR7 — The Ronaldo Archive

A standalone fan site with an interactive career timeline, a 3D goal globe, match stories, honours, Real Madrid countdowns and a poster studio. All artwork, fonts, map geometry and match data are included. You can run the site without an account, an API key, a database or a package install.

![Cristiano Ronaldo in Madrid white](public/assets/madrid.webp)

## Run it on Windows

1. Extract the ZIP completely and open the folder containing this README.
2. Double-click `Start-Windows.cmd`. It uses Node.js if available, with Python 3 as a fallback. If you need a runtime, install [Node.js LTS](https://nodejs.org/) and reopen the launcher.
3. The launcher opens your browser and prints the local URL. Keep the terminal open while using the site. Press Ctrl+C to stop it.

The default URL is [http://127.0.0.1:3000](http://127.0.0.1:3000). If another app is using that port, follow the URL printed in the terminal. Opening the HTML file directly can prevent the browser from loading the scripts and globe data.

## Run from a terminal

Use a current Node.js LTS release. Open the repository folder and run

```sh
npm start
```

You can also run `python3 scripts/preview.py` with Python 3.8 or later. Both launchers listen on your own computer only.

## Put the site online with GitHub and Vercel

1. [Create an empty GitHub repository](https://github.com/new). A name like `cr7-archive` works. Leave the initial README unchecked since this project already has one.
2. Choose **uploading an existing file** on the empty repo page. Drag in the **contents of the extracted folder**. Keep the `public` and `scripts` folders intact. You should see `vercel.json`, `package.json` and `README.md` at the top level. Commit the upload.
3. Open [Vercel New Project](https://vercel.com/new), connect GitHub, select the repository and choose **Import**.
4. Keep the project root at the repository root. The included `vercel.json` specifies the settings below. Select **Deploy**.
5. Open your production URL in a private browser window. Check the goal globe, a poster download and the fixtures before sharing. If the page asks visitors to sign in, check your project's deployment protection settings.

| Vercel setting | Value |
| --- | --- |
| Framework preset | Other |
| Root directory | Repository root |
| Output directory | `public` |
| Build command | Empty |
| Install command | Empty |
| Environment variables | None |

If you see a 404, check that `public/index.html` sits directly under the configured root. If GitHub shows only a ZIP, extract it on your computer and upload the contents. If you uploaded the outer folder, select that folder as Vercel’s root and redeploy.

[GitHub upload guide](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Vercel Git deployments](https://vercel.com/docs/git) · [Build settings](https://vercel.com/docs/builds/configure-a-build)

## Use another static host

Publish the contents of `public/` as your web root. Keep the relative paths intact. The host should serve JavaScript modules with a JavaScript MIME type. The local launchers and tests stay outside the public website.

## Edit the site

| File | What it controls |
| --- | --- |
| `public/index.html` | Page structure, hero stats, source links and credits |
| `public/style.css` | Colours, typography, animations and responsive layouts |
| `public/main.js` | Timeline, match stories, awards and countdown logic |
| `public/fixtures.js` | Real Madrid matches in date order |
| `public/globe.js` | Map interaction, search and team filters |
| `public/assets/goals.json` | Scoring matches and city coordinates |
| `public/poster.js` | Poster layout, local image import and PNG export |
| `public/assets/` | Images, web fonts, map shapes, map code and licences |

### Updating the records

The site ships with 992 senior goals through 23 December 2026 and a fixture snapshot checked on 27 December 2026. The countdown ticks in the browser. Goals and fixtures need manual updates.

- Add fixtures as `[date, time, matchup, competition]` in `fixtures.js`. Use Madrid local time in 24-hour format or `null` for unconfirmed times. The included confirmed fixtures are in winter 2027. When adding summer kickoffs or another season, update the offset, year and time-zone label in `main.js`.
- Each entry in `matches` has the form `[date, team, opponent, scoringMinutes, city, firstGoalNumber]`. Dates use YYYY-MM-DD. Scoring minutes are strings such as `"45+2"`. Every city maps to `[country, longitude, latitude]` in `cities`.
- After adding goals, update the matching total and cutoff dates in `index.html`. Run `npm test` to check local file delivery, map references, goal numbering and fixture data.

### Artwork and credits

The site is an independent tribute. The built-in portraits and match illustrations were created with AI. The poster studio renders desktop PNGs at 3840 × 2160, phone PNGs at 2160 × 3840 and A3-sized PNGs at 3508 × 4961. Image detail depends on the source. Use the plus button to select your own high-resolution photo. The studio processes it in your browser.

Keep the source credits in the site footer and the included licence files for [fonts](public/assets/fonts.txt) and [map components](public/assets/geography-licenses.txt).
