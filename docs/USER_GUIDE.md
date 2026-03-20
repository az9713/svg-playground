# SVG Playground — User Quick Start Guide

Welcome! This guide is written for anyone curious about SVG, regardless of technical background. You do not need to know how to code to get started. By the end of this guide you will have explored real SVG demos, edited live code, and understood why SVG is fundamentally different from ordinary image files.

---

## Table of Contents

1. [What is SVG Playground?](#1-what-is-svg-playground)
2. [Getting Started](#2-getting-started)
3. [Navigating the Playground](#3-navigating-the-playground)
4. [Inside a Demo](#4-inside-a-demo)
5. [Using the Code Editor](#5-using-the-code-editor)
6. [Using the SVG Inspector](#6-using-the-svg-inspector)
7. [Ten Quick Win Walkthroughs](#7-ten-quick-win-walkthroughs)
8. [Understanding Difficulty Levels](#8-understanding-difficulty-levels)
9. [Demo Category Guide](#9-demo-category-guide)
10. [Tips and Tricks](#10-tips-and-tricks)
11. [Glossary](#11-glossary)

---

## 1. What is SVG Playground?

SVG Playground is a collection of **46 interactive demos** that show you what makes SVG special compared to regular image files like PNG or JPG.

Most people think of images as photographs or exported graphics — fixed pictures that you cannot change without specialist software. SVG is different. An SVG image is actually **written in code**, a bit like a recipe that the browser reads and draws for you. Because it is code:

- You can **read it** — open any SVG file in a text editor and see human-readable instructions
- You can **edit it** — change a number and the image changes instantly
- You can **animate it** — elements can move, transform, and respond to interaction
- It **never gets blurry** — no matter how much you zoom in, the browser recalculates the shapes from scratch every time
- It **stays small** — a complex vector illustration is often a fraction of the size of an equivalent PNG

SVG Playground gives you a safe, hands-on space to discover all of this. Each demo isolates one SVG feature, shows you the live source code, and invites you to experiment. You cannot break anything permanently — a browser refresh always resets a demo to its original state.

---

## 2. Getting Started

You have two ways to access SVG Playground.

### Option A: Visit the Hosted Version

The easiest way — no installation required. Just open your browser and go to:

> **https://your-deployment-url-here.com** *(URL to be added when deployed)*

### Option B: Run It Locally on Your Computer

Running locally means the playground lives on your own machine. It is faster, works offline, and lets you dig into the files if you want to.

#### Step 1 — Install Node.js

Node.js is a free tool that lets your computer run JavaScript-powered projects. SVG Playground uses it to start a local web server.

1. Go to **https://nodejs.org**
2. Click the large download button (choose the "LTS" version — it says "Recommended For Most Users")
3. Run the installer and follow the prompts. Default settings are fine.

You only need to do this once.

#### Step 2 — Open a Terminal

A terminal is a text window where you type commands. Do not worry — you only need three short commands.

**On Windows:**
- Press the **Windows key**, type `cmd` or `PowerShell`, and press Enter
- A dark window opens. That is your terminal.

**On Mac:**
- Press **Command + Space**, type `Terminal`, and press Enter

**On Linux:**
- Search for "Terminal" in your applications menu

#### Step 3 — Navigate to the Project Folder

In the terminal, type the following command and press Enter. Replace the path with the actual location where you saved or unzipped SVG Playground:

```
cd C:\Users\YourName\Downloads\svg-playground
```

On Mac or Linux the path looks slightly different:

```
cd /Users/YourName/Downloads/svg-playground
```

The `cd` command means "change directory" — it moves you into that folder, just like double-clicking a folder in Windows Explorer.

#### Step 4 — Install Dependencies

Type this and press Enter:

```
npm install
```

This downloads the small set of tools the playground needs. It only needs to run once. You will see a progress indicator and some text scroll by — that is normal. Wait for it to finish (usually under a minute).

#### Step 5 — Start the Playground

Type this and press Enter:

```
npm run dev
```

Your default browser will open automatically at **http://localhost:5173** and the SVG Playground hub page will appear. You are ready to explore.

When you are finished for the day, go back to the terminal and press **Ctrl + C** to stop the server.

---

## 3. Navigating the Playground

When the playground opens you land on the **hub page** — a gallery of all 46 demos.

### The Demo Grid

Each demo is shown as a card containing:

- **Title** — the name of the demo
- **Description** — one sentence explaining what the demo shows
- **Difficulty dots** — one, two, or three filled dots (more on this in Section 8)
- **Category label** — which family of SVG features the demo belongs to

Click any card to open that demo.

### Search Bar

At the top of the hub there is a search bar. Type any word — a demo name, an SVG term, or a concept like "gradient" or "animation" — and the grid filters live as you type. Clear the search to show all demos again.

### Category Dropdown

Next to the search bar is a dropdown menu listing all 14 categories. Select a category to see only demos in that group. Combine with the search bar to narrow things down further.

### Theme Selector

The **theme selector** (sometimes labelled with the current skin name) lets you change the visual appearance of the entire playground. There are four built-in skins:

| Skin | Style |
|------|-------|
| **Midnight** | Dark navy background with cyan accent — easy on the eyes at night |
| **Minimal** | Light parchment background with blue accent — clean and readable |
| **Blueprint** | Technical drawing style with grid lines |
| **Neon** | High-contrast neon colours on black |

Switching skins is instant and applies everywhere — including inside whatever demo you are currently viewing. The playground remembers your choice during your session.

---

## 4. Inside a Demo

When you click a card, the demo loads in the main area of the screen. Here is what you will find:

### The Demo Area

The large central area shows the live, running demo. Depending on which demo you opened, you might see:

- An interactive graphic you can drag, click, or hover over
- Sliders and controls that change the SVG in real time
- A split-screen comparison between SVG and a raster image
- An animation playing on its own

Everything you see in the demo area is real SVG being rendered by your browser right now.

### Navigation Bar

At the top of the page:

- **Back button (← Gallery)** — returns you to the hub page
- **Title** — the name of the current demo
- **</> button** — opens and closes the code panel (covered in Section 5)
- **Inspect button (Inspect)** — turns on the SVG inspector (covered in Section 6)
- **Theme selector** — the same skin switcher from the hub, still works here

### Standalone Mode

Every demo is also a self-contained web page. If you want a cleaner view without the navigation bar, you can open a demo's HTML file directly. In a browser, use File > Open and navigate to:

```
demos/01-infinite-scaling/index.html
```

Replace `01-infinite-scaling` with any demo folder name. The demo works identically; the shell's editing and inspection tools just will not be available.

---

## 5. Using the Code Editor

This is one of the most powerful features of the playground. The code editor lets you read and modify the actual SVG source code of any demo — and see the result update live as you type.

### Opening the Code Panel

Click the **</>** button in the navigation bar. A panel slides in from the right showing the SVG source code with colour-highlighted syntax.

### Reading the Code

The code you see is the real SVG markup behind the demo. It looks something like this:

```xml
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <circle cx="200" cy="150" r="80" fill="steelblue" />
  <rect x="50" y="50" width="100" height="80" fill="coral" />
</svg>
```

Even if you have never seen SVG before, a lot of this is readable. You can see shapes (`circle`, `rect`), positions (`cx`, `cy`, `x`, `y`), sizes (`r`, `width`, `height`), and colours (`fill`).

### Editing the Code

Click anywhere in the code panel and start typing. The demo updates live as you make changes. Here are some easy experiments to try on any demo:

**Change a colour:**
Find the word `fill="` followed by a colour name or hex value, like `fill="steelblue"` or `fill="#3a7bd5"`. Change the colour value to something else — `fill="red"`, `fill="orange"`, `fill="#ff6b6b"`. Watch the shape change colour instantly.

**Change a size:**
Find a number after `r="` (radius of a circle), `width="`, or `height="`. Change it to a larger or smaller number.

**Change a position:**
Find `cx="` or `cy="` (centre of a circle), or `x="` and `y="` (position of a rectangle). Move elements around the canvas by changing these values.

### Nothing is Permanent

If you make a change you do not like, press **Ctrl + Z** (Windows/Linux) or **Command + Z** (Mac) to undo. If everything gets confused, just reload the browser tab — the demo resets to its original state completely.

The code panel is your playground within the playground. Be bold and experiment.

---

## 6. Using the SVG Inspector

The SVG Inspector is a tool that lets you click on any visible element in a demo and examine its properties — similar to the browser's built-in developer tools, but friendlier and purpose-built for SVG.

### Turning the Inspector On

Click the **Inspect** button in the navigation bar. The button highlights to show the inspector is active.

### Hovering Over Elements

Move your mouse over the demo area. As you hover over SVG elements, a **blue highlight box** appears showing the bounding rectangle of that element. This helps you understand where each element is and how large it is.

### Clicking an Element

Click on any highlighted element. Two things happen:

1. The highlight turns **red** to show the element is selected
2. The **inspector panel** opens showing detailed information about that element

### What the Inspector Panel Shows

- **Tag name** — what type of SVG element this is (e.g., `circle`, `rect`, `path`, `text`)
- **Attributes** — all the properties set on that element (position, size, colour, etc.)
- **Computed styles** — CSS styles that apply to the element

### Editing Values in the Inspector

You can modify attribute values directly in the inspector without touching the source code:

- **Text fields** — click on a value and type a new one, then press Enter to apply
- **Colour pickers** — attributes like `fill` and `stroke` show a colour swatch; click it to open a colour picker and choose visually
- **Sliders** — numeric values like `r`, `width`, `opacity` show a slider; drag it to adjust the value smoothly
- **Add button (+)** — click the + button to add a brand new attribute to the selected element

Changes made in the inspector apply immediately to the live demo.

### Deselecting

Press the **Escape** key to deselect the current element and close the inspector panel. Click the **Inspect** button again to turn inspection mode off entirely.

---

## 7. Ten Quick Win Walkthroughs

These step-by-step walkthroughs are designed to give you a satisfying "aha" moment in five minutes or less. Start here if you are new.

---

### Walkthrough 1 — "SVG Never Gets Blurry"

**Demo: #01 — Infinite Scaling**

This demo makes the core case for SVG in the most visual way possible.

1. Open the **Infinite Scaling** demo from the hub (it is the first card)
2. You will see two versions of the same image side by side — one SVG, one PNG
3. Find the zoom slider and drag it to the right, increasing the zoom level
4. Keep dragging until you reach 10x, 15x, 20x magnification
5. Look at the difference: the SVG image remains **perfectly sharp** at any zoom level. The PNG image turns into blurry blocks of colour

**Why this happens:** The PNG is stored as a fixed grid of coloured pixels. When you zoom in, the browser has to guess what goes between the pixels, causing the blur. The SVG is stored as mathematical instructions — "draw a circle here with this radius." At any zoom level, the browser recalculates those instructions from scratch, so the result is always perfect.

**The lesson:** SVG is math, not pixels.

---

### Walkthrough 2 — "Edit an Image Like a Document"

**Demo: #03 — View Source**

This demo reveals that an SVG file is just text you can read and change.

1. Open the **View Source** demo
2. You will see an SVG illustration on one side and its XML source code on the other
3. Find a `fill="` value in the code — for example `fill="royalblue"` — and click on it
4. Change the colour name to something else: `fill="tomato"` or `fill="limegreen"`
5. Watch the corresponding shape in the illustration change colour immediately

**Why this matters:** If someone sends you a PNG file and you want to change the colour of one element, you need Photoshop or a similar tool. If they send you an SVG, you can open it in any text editor — even Notepad — and change it yourself. SVG is a document, not a sealed picture.

**The lesson:** SVG is readable, editable text.

---

### Walkthrough 3 — "Draw Shapes with Sliders"

**Demo: #06 — Shape Primitives Lab**

This demo shows you the basic building blocks of SVG and how simple they are to understand.

1. Open the **Shape Primitives Lab** demo
2. You will see a shape in the centre and a set of sliders on the side
3. Try the **Width** and **Height** sliders — drag them and watch the shape stretch
4. Try the **Corner Radius** (rx/ry) slider on a rectangle — it rounds the corners
5. Switch between shape types at the top: `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`
6. Watch how the slider labels change to match the relevant attributes for each shape

**The code connection:** Open the code panel (</>) while adjusting sliders. Watch the numbers in the SVG source code update as you drag. The slider is just a visual way to change the same numbers you could type by hand.

**The lesson:** SVG shapes are defined by simple numbers.

---

### Walkthrough 4 — "Animate Without Writing Code"

**Demo: #22 — SMIL Animator**

Most people assume animation requires JavaScript. This demo proves otherwise.

1. Open the **SMIL Animator** demo
2. Watch the demo — elements are animating on their own: moving, changing colour, rotating
3. Now open the code panel (</>)
4. Look for tags like `<animate>`, `<animateTransform>`, or `<animateMotion>` inside the SVG
5. Find an attribute like `dur="2s"` and change it to `dur="0.3s"` — the animation speeds up
6. Find `repeatCount="indefinite"` and change it to `repeatCount="3"` — it plays only three times

**What SMIL means:** SMIL (Synchronized Multimedia Integration Language) is a set of tags built directly into SVG for declaring animations. You describe what you want to happen and the browser handles the timing automatically. No JavaScript, no libraries.

**The lesson:** SVG has native animation support baked in.

---

### Walkthrough 5 — "Paint with Gradients"

**Demo: #07 — Gradient Studio**

Gradients in SVG are precise and fully under your control.

1. Open the **Gradient Studio** demo
2. You will see a shape filled with a gradient and a set of controls
3. Click **Linear** or **Radial** to switch the gradient type
4. Find the colour stops — small squares along the gradient bar — and drag them left or right to change where each colour starts and ends
5. Click a colour stop to open a colour picker and choose a new colour
6. Apply the gradient to different shapes using the shape selector

**Open the code panel** and look for the `<linearGradient>` or `<radialGradient>` section. Each `<stop>` tag corresponds to one of the colour stops you see in the editor.

**The lesson:** SVG gradients are powerful, precise, and fully readable in code.

---

### Walkthrough 6 — "Make Text Follow a Curve"

**Demo: #11 — Text on Path**

In SVG, text does not have to travel in a straight line.

1. Open the **Text on Path** demo
2. You will see text flowing along a curved line
3. Find the offset slider and drag it — the text slides along the curve like beads on a wire
4. Try adjusting the curve controls to reshape the path — the text follows wherever the curve goes
5. If there is a text input field, change the words and watch your new text flow along the same curve

**The code behind it:** Open the code panel and look for `<textPath href="#curve-path">`. This is an SVG element that tells text to follow a path element. The path is defined elsewhere with a `d` attribute full of curve coordinates.

**The lesson:** SVG text is flexible and can follow any shape.

---

### Walkthrough 7 — "Build a Filter Chain"

**Demo: #17 — Filter Pipeline**

SVG has a filter system that rivals dedicated image editing software — and it is all built into the browser.

1. Open the **Filter Pipeline** demo
2. You will see filter primitives listed on one side and a shape/image being filtered on the other
3. Add a **Blur** (feGaussianBlur) primitive — a slider controls the blur radius
4. Add a **Color Matrix** (feColorMatrix) — adjust the sliders to shift colours or desaturate
5. Add **Turbulence** (feTurbulence) and **Displacement** (feDisplacementMap) — this warps the shape like heat shimmer
6. Chain multiple filters together — the output of one feeds into the input of the next

**The result:** Complex visual effects — drop shadows, glows, colour shifts, distortions, textures — all produced by combining small, simple filter primitives, all running in the browser with no image files.

**The lesson:** SVG has Photoshop-level effects built in, declared entirely in code.

---

### Walkthrough 8 — "Explore ViewBox"

**Demo: #14 — ViewBox Explorer**

The viewBox is one of SVG's most important concepts. Think of it as the camera that decides what you see.

1. Open the **ViewBox Explorer** demo
2. You will see the full SVG drawing and a highlighted rectangle — that rectangle is the viewBox window
3. Drag the viewBox window around the drawing — the rendered output changes to show only what is inside the window
4. Resize the window — zoom in on a detail or zoom out to see more
5. Find the **preserveAspectRatio** control and change it — this controls how SVG handles the case where the viewBox proportions do not match the space available on the page

**Think of it this way:** The SVG drawing is a large canvas. The viewBox is a camera pointed at that canvas. You can zoom in, zoom out, and pan to any part of the drawing without changing the drawing itself.

**The lesson:** viewBox is SVG's camera — it controls what you see and how it fills the space.

---

### Walkthrough 9 — "Generate Art with Code"

**Demo: #34 — Generative Art Engine**

When SVG meets mathematics, the creative possibilities are unlimited.

1. Open the **Generative Art Engine** demo
2. An algorithmic artwork fills the screen — spirals, geometric patterns, or a flow field
3. Find the parameter sliders: **Count**, **Radius**, **Rotation**, **Spacing**, **Randomness**, and so on
4. Adjust each slider and watch the artwork recalculate and redraw instantly
5. Try pushing sliders to their extremes — small changes can produce dramatically different results
6. Look for a **Regenerate** or **Reseed** button — it introduces new randomness while keeping your parameter settings

**Open the code panel** and you will see the SVG growing and shrinking as the parameter count changes. Every shape in the artwork is a calculated SVG element being created by a few lines of JavaScript math.

**The lesson:** SVG + math = infinite creative possibilities with a tiny amount of code.

---

### Walkthrough 10 — "Inspect Any Element"

**Feature: SVG Inspector (works in any demo)**

This walkthrough works in every single demo, so start with whichever one interests you most.

1. Open any demo from the hub
2. Click the **Inspect** button in the navigation bar
3. Move your mouse slowly across the demo area — a blue box highlights each element as you hover over it
4. Click on an element that interests you — the highlight turns red and the inspector panel opens
5. Look at the **tag name** — is it a `circle`? A `path`? A `rect`?
6. Look at the **attributes** — you can see every property that defines that element
7. Try editing an attribute value directly in the inspector — change a number, change a colour
8. Press Escape to deselect and try another element

**The deeper lesson:** Every visible piece of an SVG image is an element in the DOM — the same underlying structure as an HTML web page. You can inspect, select, modify, animate, and respond to events on any of them. SVG is transparent by design.

**The lesson:** SVG elements are transparent. You can always see inside.

---

## 8. Understanding Difficulty Levels

Every demo is rated with one, two, or three filled dots:

| Level | Dots | What it means |
|-------|------|---------------|
| **Beginner** | ● ○ ○ | Self-explanatory, no prior SVG knowledge needed. Just watch and interact. Great starting points. |
| **Intermediate** | ● ● ○ | More interactive and assumes you have played with a few demos already. Some SVG vocabulary helps but is not required. |
| **Advanced** | ● ● ● | Deep features, complex concepts, or powerful tools that reward time spent exploring. Highly satisfying once it clicks. |

**Recommended starting order:**

If you are completely new to SVG, try these Level 1 demos first to build intuition:
- **#01 Infinite Scaling** — the fundamental SVG advantage
- **#03 View Source** — SVG as editable text
- **#06 Shape Primitives Lab** — learn the basic elements
- **#10 CSS Restyler** — SVG and CSS working together
- **#30 Symbol Library** — reuse and composition

Then move on to Level 2 demos to go deeper into animation, filters, and interaction.

---

## 9. Demo Category Guide

The 46 demos are organised into 14 categories. Here is a guide to what each category covers and which demos are in it.

---

### Core Differentiators (Demos 1–4)

What makes SVG fundamentally different from JPEG and PNG files. Start here if you are asking "why should I care about SVG?"

| # | Demo |
|---|------|
| 01 | Infinite Scaling |
| 02 | File Size Showdown |
| 03 | View Source |
| 04 | Resolution Independence |

---

### Shapes & Paths (Demos 5–6)

The raw geometry of SVG — the lines, curves, and polygons that make up every illustration. Covers the `path` element (SVG's most powerful drawing tool) and all the basic shape primitives.

| # | Demo |
|---|------|
| 05 | Interactive Path Builder |
| 06 | Shape Primitives Lab |

---

### Paint & Style (Demos 7–10)

How SVG elements are coloured and styled. Gradients, repeating patterns, stroke styles, and CSS theming all live here.

| # | Demo |
|---|------|
| 07 | Gradient Studio |
| 08 | Pattern Creator |
| 09 | Stroke Explorer |
| 10 | CSS Restyler |

---

### Text (Demos 11–13)

SVG text is not a flat image of words — it is live, selectable, translatable text that can follow curves, animate letter by letter, and be styled with CSS.

| # | Demo |
|---|------|
| 11 | Text on Path |
| 12 | Living Text |
| 13 | Text Animation |

---

### Transforms & Coordinates (Demos 14–16)

SVG has its own internal coordinate system that can be zoomed, panned, rotated, and nested. These demos make that coordinate system visible and interactive.

| # | Demo |
|---|------|
| 14 | ViewBox Explorer |
| 15 | Transform Playground |
| 16 | Nested Worlds |

---

### Filters & Effects (Demos 17–21)

SVG's filter system lets you apply blur, colour shifts, lighting, distortion, texture, and blending modes entirely in code. These are the most visually dramatic demos in the collection.

| # | Demo |
|---|------|
| 17 | Filter Pipeline |
| 18 | Turbulence Lab |
| 19 | Lighting Studio |
| 20 | Blend Mode Gallery |
| 21 | Displacement Warper |

---

### Animation (Demos 22–25)

SVG can animate with no JavaScript at all (SMIL), with CSS keyframes, or with motion paths. These demos cover all three approaches and shape morphing.

| # | Demo |
|---|------|
| 22 | SMIL Animator |
| 23 | CSS Motion |
| 24 | Motion Path Rider |
| 25 | Shape Shifter |

---

### Interactivity (Demos 26–29)

Because SVG elements are part of the DOM, they can respond to mouse clicks, hover events, drag and drop, and keyboard input — exactly like HTML buttons and links.

| # | Demo |
|---|------|
| 26 | DOM Surgery |
| 27 | Event Playground |
| 28 | Drag & Drop Builder |
| 29 | HTML Inside SVG |

---

### Composability & Reuse (Demos 30–32)

SVG has a built-in component and masking system. Define a symbol once and reuse it hundreds of times. Clip content to any shape. Mask with soft gradients.

| # | Demo |
|---|------|
| 30 | Symbol Library |
| 31 | Clip Path Sculptor |
| 32 | Mask Workshop |

---

### Data-Driven (Demos 33–35)

SVG is an excellent target for data visualisation. These demos show charts generated from JSON data, algorithmic generative art, and an interactive geographic map.

| # | Demo |
|---|------|
| 33 | Data → Chart |
| 34 | Generative Art Engine |
| 35 | Interactive Map |

---

### Accessibility (Demos 36–37)

SVG graphics can be made fully accessible to users with screen readers and to users who prefer reduced motion. These demos show how.

| # | Demo |
|---|------|
| 36 | Screen Reader View |
| 37 | Motion Respect |

---

### Performance (Demos 38–39)

SVG can be optimised dramatically by removing unnecessary code. These tools show you how much redundancy typical SVG exports contain, and which elements are most expensive to render.

| # | Demo |
|---|------|
| 38 | SVG Optimizer |
| 39 | Complexity Profiler |

---

### Meta (Demo 40)

The playground skins are themselves SVG files. This demo lets you edit the skin live — you are editing the playground's own appearance using the playground.

| # | Demo |
|---|------|
| 40 | Skin Editor |

---

### Realism (Demos 41–46)

How far can SVG go toward photorealistic imagery? These advanced demos push layered gradients, filter chains, and mesh gradients to their limits, then challenge you to tell SVG from a real photograph.

| # | Demo |
|---|------|
| 41 | Gradient Painting |
| 42 | Path Stacking Depth |
| 43 | Filter Photorealism |
| 44 | Mesh Gradient Art |
| 45 | Hybrid Masterpiece |
| 46 | SVG vs Photo Challenge |

---

## 10. Tips and Tricks

**You cannot permanently break anything.**
Every demo reloads to its original state when you refresh the page. Be as experimental as you like. The only way to save changes is to copy the code manually.

**Use the code panel alongside sliders.**
Many demos have visual controls (sliders, colour pickers, buttons). Open the code panel at the same time and watch the SVG source update as you interact with the controls. This is the fastest way to learn what SVG attributes do.

**Try all four skins.**
The Midnight, Minimal, Blueprint, and Neon skins demonstrate something important: the same SVG demo looks completely different just by changing a few CSS custom property values. This is the power of CSS variables applied to SVG.

**Open a demo directly for a simpler view.**
If you want to focus on a demo without the navigation bar, open its HTML file directly in your browser using File > Open. For example, navigate to `demos/06-shape-primitives/index.html`. Every demo works standalone.

**Use the Category and Search filters together.**
Searching for "text" while the Animation category is selected narrows the grid to text animation demos specifically. Useful when you want to explore a specific intersection of topics.

**Browser DevTools go even deeper.**
Press **F12** in any browser to open the built-in developer tools. The Elements panel shows you the full DOM tree of the demo page. You can select SVG elements there too, edit their attributes, and see every CSS rule that applies to them. This is the professional version of the playground's own inspector.

**Escape is your friend.**
In the inspector, press **Escape** to deselect the current element. In the code panel, press **Escape** to dismiss any autocomplete suggestions.

**Work through the categories in order.**
The categories are roughly arranged from foundational to advanced. Core leads to Shapes, then Paint, then Text, then Transforms. Each builds on the last. If something in a later demo confuses you, try going back to an earlier category for the relevant concept.

**Share your experiments.**
If you make something you like by editing the code panel, select all the code (Ctrl + A inside the panel), copy it, and paste it into a new `.svg` file on your computer. Modern browsers open SVG files directly — you have just made your first SVG file.

---

## 11. Glossary

These are the key terms you will encounter in the playground. Every definition is written for someone who has never written code before.

---

**SVG** (Scalable Vector Graphics)
A file format for images that stores drawings as mathematical descriptions rather than pixels. An SVG file is plain text — you can open it in any text editor. The browser reads those instructions and draws the image at whatever size you need, always crisp.

**XML** (eXtensible Markup Language)
The family of text formats that SVG belongs to. XML uses tags with angle brackets, like `<circle>` and `</circle>`. HTML (the language of web pages) is also an XML-family language, which is why SVG fits so naturally inside web pages.

**Viewport**
The rectangular area on screen where the SVG drawing is displayed. Think of it as the window frame — it controls how big the drawing appears on the page.

**viewBox**
An SVG attribute that defines which part of the internal drawing coordinate system is visible in the viewport. If the viewport is the window frame, the viewBox is the camera behind the glass — you can pan it, zoom it, and rotate it to choose exactly what the viewer sees.

**Path**
The most versatile element in SVG. A `<path>` can draw straight lines, curves, arcs, and complex shapes all with a single element, using a compact series of letters and numbers in its `d` attribute. Almost every icon and illustration you see as SVG is built primarily from paths.

**Fill**
The colour (or gradient, or pattern) that fills the inside of a shape. Equivalent to the paint that covers the interior of a drawn shape. Set with the `fill` attribute or CSS property.

**Stroke**
The colour and style of the outline drawn around a shape. Equivalent to the ink that draws the border. Set with `stroke`, `stroke-width`, `stroke-dasharray`, and related attributes.

**Gradient**
A smooth transition between two or more colours. SVG supports `linearGradient` (colours transition in a straight line) and `radialGradient` (colours radiate outward from a centre point). Gradients are defined in a `<defs>` section and then referenced by other elements.

**Filter**
A visual effect applied to an SVG element or group, defined using the `<filter>` element. SVG filters are composed of "primitives" — small building blocks like blur (`feGaussianBlur`), colour shift (`feColorMatrix`), and lighting (`feDiffuseLighting`) — that can be chained together to produce complex effects.

**Transform**
An operation that moves, scales, rotates, or skews an element or group. Transforms are applied with the `transform` attribute and can be combined: for example, `transform="translate(100,50) rotate(45) scale(1.5)"` moves, then rotates, then scales an element.

**SMIL** (Synchronized Multimedia Integration Language)
A set of SVG animation elements — `<animate>`, `<animateTransform>`, `<animateMotion>`, `<set>` — that let you declare animations directly in SVG markup with no JavaScript. You describe what changes, when it starts, how long it lasts, and whether it repeats.

**DOM** (Document Object Model)
The internal representation of a web page or SVG document as a tree of objects that JavaScript can read and modify. Because SVG is part of the DOM, every circle, rectangle, and path is a JavaScript object you can select, move, style, and respond to events on — just like HTML elements.

**CSS Custom Properties**
Variables defined in CSS that can be reused throughout a stylesheet. They look like `--accent` or `--bg` and are set with syntax like `--accent: #00cfff`. SVG Playground uses them for theming — each skin file defines a set of custom properties, and every demo uses `var(--accent)` instead of a hard-coded colour. Change one property and the colour updates everywhere.

**Clip Path**
A shape used to mask another element, so only the parts of the element that fall inside the clip shape are visible. Defined with `<clipPath>` and referenced with the `clip-path` attribute. The clip shape itself is invisible — it is only used as a stencil.

**Mask**
Similar to a clip path but more subtle. A `<mask>` uses shades of grey to control visibility: white areas of the mask reveal the element fully, black areas hide it completely, and grey areas make it partially transparent. This enables soft edges and smooth fade effects.

**Symbol**
A reusable SVG template defined with `<symbol>` and referenced with `<use>`. Define a complex icon or component once in a `<defs>` section, then place copies of it anywhere in the drawing by writing `<use href="#symbol-id" />`. Each copy can be positioned and sized independently.

---

*This guide was written for SVG Playground. Reload any demo at any time to reset it, and remember: the best way to learn SVG is to break things and see what happens.*
