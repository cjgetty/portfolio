---
title: Color Baths
description: A generative color darkroom built in JavaScript. Make a print by chance, then return to the same exposure to study what changes.
date: 2026-12-02
demoURL: https://cjgetty.github.io/color-baths/
repoURL: https://github.com/cjgetty/color-baths
---

Color Baths is a browser darkroom for making abstract prints without a camera. A visitor can generate an image in one click, keep an exposure, and compare how the same patch of color develops on five simulated paper stocks.

**My role.** I conceived the project, art-directed the prints, and designed the generation and proofing workflows. I built and tested the studio with AI-assisted development, using vanilla JavaScript, Canvas 2D, HTML, and CSS. The studio runs locally in the browser and is published as a static site on GitHub Pages.

![Color Baths studio showing a landscape print with orange, burgundy, and violet exposures and a white paper margin.](/color-baths-case-studio.webp)

*Study 1994377037, Carmine on simulated Velvet. The pale margin gave me a reference for judging the warmth of the paper against the orange exposure.* [Open this exact print](https://cjgetty.github.io/color-baths/#version=2&seed=1994377037&format=landscape&stock=velvet&palette=Carmine&response=layered&dose=124&magenta=3&yellow=-10&travel=72&softness=40&grain=42)

## The decision that shaped the studio

I wanted the surprise of a first exposure and the control of making a second test print. Early on, generating another image also changed the printing settings. If I liked the palette but wanted a different arrangement, I lost the thing I meant to keep.

That led to two controls. **Surprise me** chooses a composition and a set of printing conditions. **New composition** changes the seed while keeping the current palette, exposure, and paper. To study the same composition, I leave the seed alone and vary a single control. The contact sheet keeps up to six proofs for that session. A shareable recipe preserves the version, seed, and settings so the print can be reopened later.

I wanted someone to send a study to another person and still be able to change its exposure. A flattened image would preserve the appearance but lose the decisions that produced it. I chose a shareable seed and versioned recipe so the browser can reconstruct the gestures, then apply the saved printing conditions. Each recipe starts its own number sequence. The first draw for a gesture type uses the same sequence every time the studio opens that version of the recipe. That makes it possible to revisit the study pictured above after closing the browser.

```js
let state = seed >>> 0;
const random = () => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
// Mix nearby seed values before choosing large-scale composition.
for (let i = 0; i < 6; i++) random();
const modes = ['veil','bloom','ribbon'];
const dominant = modes[Math.floor(random() * modes.length)];
```

## Turning a gesture into an exposure

I chose Canvas 2D because I wanted to decide how much color reaches each pixel. In JavaScript, a seeded number generator chooses the position, angle, and width of each gesture. At any point on the sheet, the renderer adds the cyan, magenta, and yellow dye densities contributed by all the gestures. It then converts those totals into red, green, and blue intensities. That is how two bright passages can meet in a dark overlap. The paper model sets the shadow floor and adds surface texture, including grain in the unexposed margin.

The overlap had to tell me something about both exposures. Painting one translucent color over another would make the result depend on which layer I drew last. Adding dye densities gives me the same overlap in either order, so I can judge it as accumulated exposure. This is the accumulation step for one point on the sheet. The field supplies the strength of the exposure at that point. The palette supplies the proportions of the three dyes. A second gesture crossing the first adds to the density already there.

```js
for (const layer of layers) {
  const amount = field(layer,px,py,diffusion);
  const dye = palette[layer.dye];
  cyan += amount*dye[0]; magenta += amount*dye[1]; yellow += amount*dye[2];
}
```

One small implementation choice changed the character of the work. To simulate moving light, the renderer samples the first gesture at several positions along a curved path. Each position gets a fraction of the original exposure. Where those positions cluster, the color gathers into a pool. Farther along, it thins into a tail. I can change the travel without accidentally giving the whole gesture several times its original dose. [Read the renderer](https://github.com/cjgetty/color-baths/blob/main/print.js)

```js
poses.push({...layer, x, y, strength: layer.strength / count});
const t = i / (count - 1);
const speed = (0.15 + 1.7 * t) * travel / (200 * (count - 1));
const angle = layer.phase + 1.6*Math.sin(4*x + 2*y + layer.phase);
x += speed * Math.cos(angle);
y += speed * Math.sin(angle);
```

The constraint I set was to hold total exposure steady as the light moved. Giving every sampled position the full dose would make longer travel add more exposure, changing two things in one test. Dividing the dose lets me study just how its distribution changes. In the pictured study, travel is 72 and the renderer takes ten samples. Each gets one tenth of the gesture’s strength. As the step size grows, the samples spread apart, so the same exposure leaves a lighter trail.

### Giving paper a black point

To judge Velvet against Maxima, I look at two places in the print: the deepest overlap and the unexposed margin. I wanted the shadow to open up on Velvet while the margin kept its reference white. That gave me two endpoints for the calculation. These values are artistic choices for the simulation.

```js
const matte = settings.stock === 'velvet';
const floor = matte ? 17 : 4;
const response = matte ? 0.95 : 1.09;
pixels[i]=floor+(248-floor)*r**response+grain;
pixels[i+1]=floor+(248-floor)*g**response+grain;
pixels[i+2]=floor+(247-floor)*b**response+grain;
```

Take the red channel. At zero exposure its incoming value is 1, so both stocks produce 248 before grain. As that value approaches 0 in a dense overlap, the output approaches 17 for Velvet or 4 for Maxima. The exponent shapes the tones between those endpoints. This lets me adjust the weight of a shadow without tinting the entire sheet.

## Designing a comparison you can trust

A whole-sheet thumbnail helps me judge composition. It makes a poor tool for judging grain. I added a detail view that samples the same 128 × 128-pixel patch from each simulated stock at export resolution. The outline on the main print shows exactly where the sample comes from. A visitor can move it from a dense overlap to a quiet wash, then select a proof to apply that treatment to the whole sheet.

![A square on the Carmine print marks the selected area. The proof panel compares that area on Glossy, Lustre, Silk, Maxima, and Velvet.](/color-baths-case-proofs.webp)

*The outlined patch crosses a transition from gold into shadow. Holding that location steady makes the differences between paper treatments easier to inspect.*

```js
function renderDetail(canvas, recipe) {
  const {width, height, side, x, y} = detailRegion(recipe);
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext('2d');
  const patch = ctx.createImageData(side, side);
  ColorBath.renderer(recipe.seed, recipe, width, height)(patch.data,
    y, side, x, side);
  ctx.putImageData(patch, 0, 0);
}
```

Enlarging the preview would also enlarge its coarse grain samples. Rendering five complete exports would resolve the grain, but most of those pixels would sit outside the selected patch. I chose to calculate only the requested rectangle, using its original position on the full sheet so the texture lines up. Here, width and height describe the entire export. Only the square patch gets a pixel buffer. Moving the outline changes the coordinates passed to the renderer, so I can inspect grain at print resolution without rendering five full sheets.

The preview, proof patches, and full-sheet export share one renderer and one paper coordinate system. The full sheet is 2400 × 3000 pixels in portrait, enough for an 8 × 10-inch print at 300 pixels per inch. I added regression checks for two promises a visitor depends on: a saved recipe reproduces the reference image for its version, and the pixels in a proof patch match the corresponding pixels in the larger render. A separate browser check follows a second recipe link in the same tab and verifies that the controls and study label follow it. [See the regression checks](https://github.com/cjgetty/color-baths/tree/main/tests)

### Checking the proof against the sheet

A proof could look convincing even if its coordinates were off by a pixel. I wanted a check that would catch that mistake in the renderer. This test takes a seven-pixel-wide patch from an 80-pixel-wide reference sheet and compares the four color and alpha bytes per pixel, one row at a time.

```js
const patch = new Uint8ClampedArray(7 * 9 * 4);
render(patch, 12, 9, 21, 7);
for (let row = 0; row < 9; row++) {
  const start = ((row + 12) * 80 + 21) * 4;
  assert.deepEqual(patch.slice(row * 28, (row + 1) * 28), sheet.slice(start, start + 28));
}
```

The offset advances by a whole sheet row on one side and by just 28 bytes on the other. That difference is what the test exercises. If the renderer uses the patch width to locate a grain sample on the full sheet, the equality check can catch it.

## Keeping the export tied to the print on screen

An 8 × 10 export contains 7.2 million pixels. I wanted the visitor to be able to change a crop or try another exposure while a PNG was being prepared. The export captures the current revision number and renders 40 rows at a time.

```js
for(let y=0;y<h;y+=40) {
  if (request !== revision) return;
  const rows=Math.min(40,h-y), strip=ctx.createImageData(w,rows);
  render(strip.data,y,rows);
  ctx.putImageData(strip,0,y);
  await new Promise(resolve=>setTimeout(resolve,0));
}
```

Between strips, the timer gives the browser a chance to handle input. Editing the print advances the revision, so the old job can stop before the next strip. I check the revision again after PNG encoding because a visitor can change the print during that wait too. The download button appears only when the prepared file still matches the current choices.

## About the work

<p>I came to art through photography. As a photo student, I learned to put two prints side by side and look for the small thing that made me choose one. Later, as a photo editor at WIRED and a photo art director at Airbnb, I spent much of my time choosing images and finding the words to explain those choices to someone else. Learning to program has brought me back to the pleasure of making a test print to see what happens.</p>
<p>Two works helped me picture what a browser darkroom could be. In Albarrán Cabrera’s <a href="https://marshallgallery.art/artworks/11665-albarran-cabrera-the-mouth-of-krishna-1010-2024/"><em>The Mouth of Krishna #1010</em></a>, gold leaf sits beneath the gampi paper. It made me think about how much of a color belongs to the surface carrying it. In Lea Colombo’s <a href="https://leacolombo.com/comb-book/"><em>Colours of My Body</em></a>, I’m drawn to the places where a body becomes hard to distinguish from a gesture made with light. That led me to wonder what a moving exposure might leave on an otherwise empty sheet.</p>
<p>Color Baths is where I work through those questions in JavaScript. I can give a ribbon of light a direction and a duration, then let the program decide where it falls. Sometimes the part I want to keep is a narrow band of color where two exposures happen to cross. I save that print, change the paper, and look at the two together. It’s a familiar way of working with a tool I’m still learning to use.</p>
