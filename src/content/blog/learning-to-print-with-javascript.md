---
title: Learning to print with JavaScript
description: Building Color Baths taught me how to turn a photographic judgment about exposure, color, and paper into a few lines of code.
date: "2026-12-02T18:00:00-05:00"
draft: false
---

The white border was what gave it away. I was working on Color Baths, a browser darkroom for making abstract color prints, and I kept looking at the strip around the image. The warm paper setting made that strip look yellow. I could live with a strange red or an improbable blue inside the picture. I knew what I expected an unexposed piece of paper to look like.

![An abstract Color Baths print with soft transitions between color fields](/color-baths-print.png)

Coming from photography and art direction, I’m comfortable making that call by eye. I’m newer to figuring out where a judgment like that belongs in software. In this case it belonged in the renderer. Inside the image area, each exposure adds dye density. In the margin, the renderer skips that step. The paper base and its fine grain still appear in both places. That gave me a useful reference white every time I changed the color balance.

## What happens where two colors meet?

I wanted to make a picture without putting an object in front of a lens. In Color Baths, the starting material is a field of numbers. A JavaScript function gives each point on the sheet an exposure based on its distance from a bent ribbon, a broad veil, or the center of a bloom. The edges can taper gradually. Each pass contributes a different proportion of cyan, magenta, and yellow.

I can follow one pixel through the exposure here. Each pass supplies an amount at that point and three dye weights from the palette. The running totals remember every pass. On the margin the loop never runs, so all three totals stay at zero.

```js
let cyan=0, magenta=0, yellow=0;
if (x>=border && y>=border && x<width-border && y<height-border) {
  for (const layer of layers) {
    const amount = field(layer,px,py,diffusion);
    const dye = palette[layer.dye];
    cyan += amount*dye[0]; magenta += amount*dye[1]; yellow += amount*dye[2];
  }
}
```

This is the line in the renderer that finally made sense to me as a photographer:

```js
const r = Math.exp(-cyan), g = Math.exp(-magenta), b = Math.exp(-yellow);
```

Cyan density determines how much red comes back from the simulated sheet. At zero density, the red value is 1. At a density of 1, it’s about 0.37. If a second pass contributes another unit, that drops to about 0.14. An overlap can turn into the deepest part of the image without my ever choosing a dark swatch. JavaScript calculates those values for each pixel, and Canvas 2D displays the resulting image. It’s a deliberately small model of a print. The stock settings give me room to decide how deep the final shadows should feel.

## Finding the edge of a ribbon

I knew how I wanted a ribbon to feel before I knew how to describe one in JavaScript. If I run a finger along the middle of the band, the color should hold for a while. If I move sideways across it, the exposure should fall away much faster. That gave me two measurements to work with.

The renderer takes each pixel on the sheet and measures it relative to the center of the gesture. It rotates those measurements so that one number runs along the ribbon and the other runs across it. That was a small revelation for me. Once I measure from the ribbon’s point of view, a diagonal ribbon is as easy to describe as a horizontal one. Two sine waves bend its centerline. A broad wave gives it a sweep, and a smaller wave puts a little hesitation into that sweep.

These are the last two lines of the field calculation:

```js
const t = Math.max(0, Math.min(1, 0.5 + distance / softness));
return layer.strength * t*t*(3-2*t);
```

Here, distance is signed. Its sign tells me which side of the edge I’m on. Right at the edge it’s zero, so the first line gives me 0.5. The second line takes that halfway value and gives me exactly half the layer’s strength. Farther out, the curve eases gently to zero. Increasing softness means I have to travel farther across the paper to get from almost nothing to full exposure. The midpoint stays put. That’s the detail I was missing when I thought of softness as something I could add to the finished picture.

## Keeping a print long enough to learn from it

One early frustration was getting an interesting composition, changing a setting, and feeling like I’d lost the picture. I wanted the equivalent of making a second test print. So I separated **Randomize** from **Generate Print**. I can let the studio choose the settings, or generate using the settings I’ve chosen. To compare treatments of one exact composition, I can return to its bookmarked recipe.

![The Color Baths browser studio with its print preview and generation controls](/color-baths-studio.png)

Underneath that workflow is a seed, an integer that starts a repeatable sequence of numbers. The recipe consumes those numbers in order to choose a gesture, its angle, width, bend, and position. Given the same seed and recipe version, those decisions repeat. That distinction matters to me. I can stumble onto something by chance and still investigate what happened.

My favorite test is to bookmark a ribbon, keep it still, and increase diffusion. Both edges soften. Then I reopen the original and increase travel instead. The renderer samples the gesture at successive positions and divides its exposure among them. Where the positions bunch up, color pools. Where they spread apart, the ribbon leaves a tail. Two prints can both look soft, yet only one tells me which way the light moved.

Here is the motion test in code. With travel set to 32, the first gesture gets five positions. Each receives one fifth of its original strength. The speed increases as the loop advances, so the first few exposures sit closer together. That spacing produces the pool at the slow end.

```js
function movingGesture(layer, travel) {
  if (!travel) return [layer];
  const count = 1 + Math.ceil(travel / 8);
  const poses = [];
  let x = layer.x, y = layer.y;
  for (let i = 0; i < count; i++) {
    poses.push({...layer, x, y, strength: layer.strength / count});
    const t = i / (count - 1);
    const speed = (0.15 + 1.7 * t) * travel / (200 * (count - 1));
    const angle = layer.phase + 1.6*Math.sin(4*x + 2*y + layer.phase);
    x += speed * Math.cos(angle);
    y += speed * Math.sin(angle);
  }
  return poses;
}
```

## What I have to save to make the same print tomorrow

A seed starts the generator, but the number alone can’t describe a finished print. The recipe starts with a 32-bit integer. Each time it needs a choice, it advances that integer using fixed multiplication and addition, then scales the result to a fraction. One draw picks a dominant gesture. Later draws decide angles, widths, and positions. Giving several layers a chance to repeat the dominant gesture lets a sheet develop a rhythm. Sometimes a different gesture cuts across it. Sometimes the recipe drops all the supporting layers and leaves one exposure alone on the page.

This is the first part of the recipe. The unsigned shift keeps the state in the range of a 32-bit unsigned integer. Dividing by 2³² turns it into a fraction below one. When I multiply that fraction by three and round down, I get a valid index into the three gestures. The six warm-up draws are part of the recipe too.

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
const count = 3 + Math.floor(random() * 3);
```

There’s a catch I hadn’t appreciated. If I insert a new random draw near the beginning, every decision downstream can shift. Yesterday’s ribbon might become a bloom even though I wrote down the same seed. That gives me a reason to keep a version with each recipe. Version two introduces travel and the chance of a single-gesture composition. Earlier recipes can still use the old sequence. To revisit a particular print I also need the settings I chose after generation, including the paper and exposure.

That makes the question of authorship feel quite practical. Deciding that a sheet can occasionally carry just one gesture is a compositional choice I make once in code. Deciding that this particular sparse sheet is worth keeping happens later, with the image in front of me. I like working at both scales.

## Judging a stock by its shadows

The border helped me judge paper white. For the opposite end of the scale I look at a dense overlap. In the Velvet response, the renderer sets the shadow floor to 17 on an eight-bit output scale. For Maxima it uses 4. These are my model’s approximations of how the papers feel. I haven’t measured either paper with a profiling instrument.

If an exposure absorbs nearly all the red light, the red channel approaches that stock’s floor before grain is added. Moving the floor from 4 toward 17 opens up the deepest shadow. In the unexposed margin the calculation still lands back at paper white. I can change how much weight the bottom of the print carries while keeping that small white reference around it.

Grain gave me a different problem. How big is a fleck when I can see the same print as a thumbnail or export it several thousand pixels across? The renderer assigns the short edge of the paper a reference length of 2,400 units. It samples fine seeded noise in those coordinates and samples again on a coarser grid for the tooth. Neighboring pixels can share some variation and still have their own fine differences. When the export dimensions change, the texture stays tied to the sheet. A small proof can miss fine detail, so I’d open the PNG at full size before deciding to turn up the grain.

I can see the two texture scales in these three lines. The fine sample can change at every paper coordinate. The coarse sample shares one value across each eight-by-four cell. Switching to lustre increases the weight of that coarse texture. The grain slider scales the combined result.

```js
const paperX=Math.floor(x*2400/shortest), paperY=Math.floor(y*2400/shortest);
const tooth=noise(Math.floor(paperX/8),Math.floor(paperY/4),seed);
const grain=(noise(paperX,paperY,seed)*8 + tooth*(lustre?5:2))*settings.grain/65;
```

## From one pixel to a file I can keep

Canvas 2D gives me a flat array with four entries per pixel, one each for red, green, blue, and alpha. The renderer fills a strip of rows, and the studio places the finished strip on the canvas at its vertical offset. I find that division helpful when I’m learning where to look in the code. An unexpected hue sends me to the density equations in `print.js`. A correctly colored strip appearing halfway down the wrong part of the page would send me to the drawing code in `studio.js`.

For a large export the renderer can run the exposure again at the requested dimensions. Enlarging a preview would enlarge the samples I already had. Rendering again gives the program new points to sample along the same ribbon and across the same sheet. That’s a distinction I care about coming from photography. The small proof helps me decide which image to keep. The export is where I can finally inspect the edge that made me keep it.

That’s the part of creative technology I’m learning to enjoy. A familiar question from printing — what should I hold steady for the next exposure? — helped me decide how a button should behave, what a bookmark needed to remember, and which two images were worth comparing.

[Try Color Baths](https://cjgetty.github.io/color-baths/) · [Read the renderer](https://github.com/cjgetty/color-baths/blob/main/print.js)
