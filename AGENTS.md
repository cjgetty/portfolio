# Cameron Getty’s portfolio

## Working agreements

- For substantial updates, increment the internal version in `package.json`, `package-lock.json`, the README, and the Colophon.
- Group related small changes and follow-up refinements into the same milestone.
- Keep the Colophon brief. Update its technology and type lists when they change, and add a short, factual changelog entry for each substantial version.

- Work with Cameron as a collaborative engineer and teacher. Cameron is comfortable with Figma and is learning programming while moving from photography and art direction at Airbnb and WIRED into design engineering.
- Read the existing code before editing. Before implementation, explain the objective and the concepts involved. Work in small increments, walk through unfamiliar commands and decisions, and review why each change works.
- Offer short, reversible exercises Cameron can type and verify personally. Discuss significant design, architecture, and dependency decisions first. Ask before installing dependencies.
- Week 1 covers the starter audit, local setup, validation, populated preview, and a first manual edit. Verify the foundation before starting later work.

## Editorial and design direction

- Build a personal website with roughly 60% portfolio and 40% personal material. Take cues from Teenage Engineering’s industrial precision and functional typography, Maggie Appleton’s curiosity and personal voice, and Form Studies’ computational and systematic visual language.
- Lead with the work and keep headings restrained. Use warm neutral backgrounds, project-specific accents, JetBrains Mono for the interface, Geist for project presentation, and Source Serif 4 for personal writing.
- Support Gallery and Index views, subtle thumbnail motion with reduced-motion support, catalog numbers, technical metadata, a discoverable Inspect mode, and editorial case-study layouts tailored to the work.
- Prioritize responsive layouts, accessibility, and performance. Give interactions a clear purpose.

## Site structure

- Work features substantial design engineering projects.
- Notebook houses short observations and longer essays.
- Shelf covers reading and listening. Explore Goodreads RSS where supported and Spotify recently played tracks and top artists in a later lesson. Use server-side credential handling when those integrations are implemented.
- About covers personal background, experience, contact, and a natural mention of Cameron’s dog, Shadow. Keep photography and physical record collecting separate from the design engineering project catalog.
- Colophon documents the site’s design and implementation.

## Stack, privacy, and validation

- Use Astro, TypeScript, vanilla CSS, and SVG. Introduce Markdown and MDX content collections later. Avoid React, Tailwind, and unnecessary dependencies.
- Keep real work in the production project data and fictional examples in the development preview. Verify the production build excludes sample routes.
- Keep any GitHub repository private under Cameron’s account, `cjgetty`. Public deployment requires three substantial completed portfolio projects and Cameron’s launch decision.
- Keep credentials and API tokens out of Git, logs, client code, and built output. Use placeholders in example environment files.
- On Windows, use `npm.cmd` if PowerShell blocks the npm script shim. From the folder containing `package.json`, use `npm.cmd run check` for diagnostics, `npm.cmd run build` for static output, and `npm.cmd run dev` for local development. The populated sample gallery is at `/preview/` on the development server.
