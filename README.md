# Pamasko Wheel

A customizable draw wheel for names, numbers, and words. Every entry appears on the wheel. The draw selects randomly from the entries checked in **Menu**, giving each checked entry an equal chance.

## Run locally

From this project folder, install the locked dependencies and start the development server. The project was verified with Node.js 22.16 and npm 10.9.

```sh
npm ci
npm run dev
```

Open the address Next.js prints in the terminal, usually [localhost:3000](http://localhost:3000).

## Use the wheel

1. **Add** names, numbers, or words in the Entries panel. Use **Edit** or **Remove** to manage them.
2. Open **Menu** and check the entries that can win. New entries start unchecked.
3. Select **Done**, then **Spin wheel**. The button becomes available once at least one entry is eligible. The pointer stops on the winning entry before the result appears.

Entries and eligibility selections are saved in the browser's Local Storage for the current site address. **Reset wheel** clears them after confirmation.

## How the code fits together

The app uses the Next.js App Router, React, and TypeScript. Tailwind CSS and the global stylesheet style the interface. SVG draws the segments, and a CSS transform spins the wheel.

| File | Responsibility |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Renders the app at `/`. |
| [src/components/roulette-app.tsx](src/components/roulette-app.tsx) | Owns entry state, the spin lifecycle, and the result. |
| [src/components/entry-editor.tsx](src/components/entry-editor.tsx) | Handles the add, edit, and remove controls. |
| [src/components/eligibility-menu.tsx](src/components/eligibility-menu.tsx) | Lets you choose which entries can win. |
| [src/components/wheel.tsx](src/components/wheel.tsx) | Renders the SVG wheel and its rotation. |
| [src/lib/wheel.ts](src/lib/wheel.ts) | Selects an eligible winner and calculates the stopping angle. |
| [src/lib/storage.ts](src/lib/storage.ts) | Reads, validates, and saves settings. |

## Check and build

```sh
npm run lint
npm test
npm run build
```

The tests cover eligibility, random selection, pointer alignment, and saved settings. After a successful build, run `npm start` to serve the production build.
