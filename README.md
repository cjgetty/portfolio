# Cameron Getty Portfolio

Personal portfolio for Cameron Getty, built with Astro, TypeScript, vanilla CSS, and Tailwind.

## Development

From the project directory:

```powershell
npm.cmd install
npm.cmd run dev
```

The local site is available at `http://127.0.0.1:4321/`.

## Validation

```powershell
npm.cmd run check
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

`npm.cmd run build` performs Astro diagnostics before generating the static output in `dist/`.

## Content

- Projects: `src/content/projects/`
- Journal posts: `src/content/blog/`
- Work history: `src/content/work/`

Draft content collections can be excluded in frontmatter with `draft: true`.

## Version

Current internal version: `0.11.0`.
