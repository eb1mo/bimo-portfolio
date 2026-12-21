# Bimochan Poudel

A static Astro portfolio with locally hosted images and fonts. Built and tested with Node.js 24.

## Development

Run `npm ci` and `npm run dev`. Astro prints the local URL. Run `npm run build:static` (or `npm run build`) to generate the deployable static site in `dist/`. Upload the contents of `dist/` to any static web host, or connect the repository to a host that supports Astro and use `npm run build:static` as its build command with `dist` as the publish directory. The canonical domain is configured in `astro.config.mjs`.

With Chrome installed and the site running at http://127.0.0.1:4321, run `npm test`. Set `TEST_URL` to test another local port. The tests check responsive layouts, image loading, navigation, project views, disclosure controls, the clock and the copy button. Screenshots go to `.test-output/`.

## Editing

- `src/content.ts` contains project links, images, job history and contact details.
- `src/pages/index.astro` contains the introduction, biography, metadata and browser interactions.
- `src/style.css` defines the typography, palette and responsive layouts.
- `astro.config.mjs` sets the canonical domain to match the existing www site.

## Sources and attribution

- [Existing portfolio](https://www.bimochanpoudel.com.np/) for prior roles, studies, personal projects and contact links.
- [Neutrotex team](https://neutrotex.com/about-us) for the current role and portrait.
- [Neutrotex portfolio](https://neutrotex.com/portfolio) for team project previews and case studies. Cards link to the company's reports. Confirm personal involvement and permission to publish the images before deploying.
- [Illustration and generation prompt](notes/artwork.md).

LinkedIn is included as a profile link. The work history is selective. The existing PDF résumé predates the CTO role and is excluded from the build.
