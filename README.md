# Mantine Dot Map

<img alt="Mantine Dot Map" src="https://mantine-extensions.vercel.app/images/mantine-dot-map.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-dot-map?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-dot-map)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-dot-map?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-dot-map)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-dot-map?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-dot-map)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-dot-map?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-dot-map.svg" width="880" alt="mantine-dot-map at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Dot Map](https://gfazioli.github.io/mantine-dot-map/) draws the world in dots and puts your data on it: routes between cities, values by country, places. The land, about 12 KB compressed, is part of the package, so there are no tiles to load and no API key.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-dot-map/) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Features

- 🌍 **Values by country**: `DotMap.Region` takes an ISO code and a value, which sets the color and the size of the dots, with a legend
- ✈️ **Routes**: `DotMap.Arc` draws itself, then a light travels along it and a ring opens where it lands. It crosses the date line when that is the shorter way
- 📍 **Places**: `DotMap.Marker` with a label, a pulse, a click or a component of your own in place of the dot
- 🔎 **Every country is there**: one that no dot falls on takes the nearest
- 🏷️ **Labels that never overlap**: each finds a free side, or leaves its name to the tooltip
- 🗺️ **The world, a continent or a box of your own**, in two projections and at any density
- 🎨 **Theme colors**, in both color schemes, that read on the page
- 📐 **Responsive**: `dotSize`, `markerSize` and `arcWidth` as CSS media queries, with no re-render
- 🎮 **A controller**: `useDotMap` with `play`, `pause`, `replay` and `highlight`
- ♿ **Accessible**: one tab stop, arrows, Home, End and Escape, a full name for every country and place, forced colors
- 🐢 **Reduced motion**: the arcs are complete and nothing moves
- 💤 **Nothing at rest**: the motion is CSS, and it stops when the map leaves the screen
- 🧩 **Styles API** and **TypeScript** support, like every Mantine component

## Video tutorial

[![Add a dotted world map to your page | Mantine Extensions Tutorial 33](https://i.ytimg.com/vi/fiFuft4PUhE/maxresdefault.jpg)](https://www.youtube.com/watch?v=fiFuft4PUhE)

**Add a dotted world map to your page** (2:07): install Dot Map, put it above a table of orders, color a country by its value, read its name under the pointer, bring in Malta, a country that no dot falls on, join two cities with an arc that draws itself, then make one region for each row of your data and light a country from its row with useDotMap. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Installation

```sh
npm install @gfazioli/mantine-dot-map
```
or 

```sh
yarn add @gfazioli/mantine-dot-map
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-dot-map/styles.css';
```

## Usage

```tsx
import { DotMap } from '@gfazioli/mantine-dot-map';

const milan = { lat: 45.46, lng: 9.19 };
const tokyo = { lat: 35.68, lng: 139.69 };

function Demo() {
  return (
    <DotMap domain={[0, 100]}>
      <DotMap.Region code="BR" value={80} />
      <DotMap.Region code="IT" value={45} />
      <DotMap.Arc from={milan} to={tokyo} animated />
      <DotMap.Marker {...milan} label="Milan" withLabel pulse />
      <DotMap.Marker {...tokyo} label="Tokyo" withLabel />
    </DotMap>
  );
}
```

## Map data

The land comes from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Countries answer to their ISO 3166-1 alpha-2 code: Crimea belongs to Ukraine, Western Sahara is `EH`, and Kosovo, which has no code there, answers to `XK`. The [documentation](https://gfazioli.github.io/mantine-dot-map/) has the whole list of choices.

## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
