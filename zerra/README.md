# Zerra landing page

The Zerra site in Next.js: a creator game with daily tasks, XP, streaks and a leaderboard.

```
npm install
npm run dev
```

- Words and links: `lib/content.ts`
- The medal that opens as you scroll: `components/medal-scene.tsx` (timing at the top of the file, sizes in `.scene` in `app/globals.css`)
- The sample day visitors can play (tasks, XP, players): `lib/game.ts`
- The app screens, drawn in code: `components/dashboard.tsx`, `components/product-ui.tsx`
