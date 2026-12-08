---
title: Before the Shutter
description: Film cameras, Myspace, and the photography tool I want to learn how to build.
draft: true
date: 2026-12-02
---

I picked up a film camera when I was thirteen. Around the same time, I was figuring out HTML and CSS so I could customize my Myspace page. I liked that I could change something on the page and see what it did right away. With film, I had to wait to find out what I’d done. Both were fun enough to keep me messing around.

I still get excited about making a photograph. There’s the strange fact that the moment in it is already gone by the time anyone else gets to see it. Then there’s everything I get to decide about how they see it. I can leave something just outside the frame, wait for someone to turn toward the light, or step back and give the room as much space as the person in it. I like deciding what to show and leaving the rest up to whoever’s looking.

![Me in a cap and plaid flannel beside a large-format camera on a tripod in the woods.](../../assets/cameron-large-format.jpeg)

I worked as an assistant photo editor at WIRED and as a contract photo art director at Airbnb. Those jobs gave me different ways to think about pictures. In photo editing, I could spend time with the images and think about what they brought to the story. In art direction, I often started with a picture in my head and had to find a way to talk about it with other people. You can say you want the light to feel soft and still have several different pictures in everyone’s head.

That’s where I keep getting stuck on an idea. I want a tool that lets me work through a shoot before paying to put it on. I’d like to be able to set a camera angle, move a light around a model, adjust the pose, and figure out how much of the set needs to be built. Then I’d want to try the color and grain I have in mind. It would be nice to do that in one place and show someone two versions of the same setup while there’s still time to change the plan.

I’m comfortable in Figma, where I can sketch out what that might look like. I’m much newer to writing code. Building this site has given me a place to get my hands on it again. One of the first things I did was change a sentence in an Astro component, save the file, and watch it update in two places. I knew what a shared component was in Figma. It was satisfying to see the same idea work in a page I could actually open in my browser.

I chose Astro partly because I wanted to be able to follow one piece of writing all the way to the screen. This essay lives in a Markdown file. Above the first sentence are three fields I can edit by hand. Here’s what they look like as I write this draft.

```yaml
title: Before the Shutter
description: Film cameras, Myspace, and the photography tool I want to learn how to build.
draft: true
```

That last field does a surprising amount of work for four letters. When Astro builds the site, the Notebook template asks for the entries it should turn into pages. My local preview includes drafts, so I can see how the photograph sits between two paragraphs while I’m still moving sentences around. The production build skips this entry altogether. For an essay, I like that division of labor. My computer can do the work of turning the file into HTML once. Whoever opens the page gets the finished paragraphs.

I got fussier about the data when I wrote two entries on the same day. A date looked perfectly sensible next to each title and told the homepage almost nothing about which one came first. The Notebook now sorts by publication time, down to the time of day. I can go back into an older piece to fix a name without making it the newest thing I’ve written.

The part I brought over from art direction was deciding what deserved a reader’s attention. I want the color you remember from a project page to belong to the project. The background across the site is a warm off-white, `#f5f4f0`. JetBrains Mono is for the little things you scan, like dates and catalog numbers. I like the way the digits take up equal space down a list. Geist gives the work a plainspoken title. For a paragraph this long I want the quieter rhythm of Source Serif 4. Once those jobs are assigned, I can lay out a new page without auditioning three faces every time I add a caption.

One of my favorite lines in the stylesheet is the one that sets the page margin.

```css
--gutter: clamp(18px, 4vw, 56px);
```

In Figma I’d probably draw a phone frame and a desktop frame and give each one a margin that looked right. Here I have to say what happens *between* them. At 390 pixels wide, four percent is only 15.6 pixels, so the gutter holds at 18. At 1,000 pixels it gets 40. At 1,400 it reaches 56 and stops growing. I can drag the edge of the browser through all three sizes and decide whether I like the rule I just wrote.

That’s also how I’d like to start on the photography tool. Give me one face, one light, and a fixed camera. Let me save two setups with the light at the same height and distance, one 30 degrees off the camera axis and the other 60. I want to flip between them and look at the shadow under the nose. If I can show someone those two pictures and we can agree how far we want the shadow to reach across the cheek, I’ll have something worth taking to a shoot.
