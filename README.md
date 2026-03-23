# Dua By Names

Mobile-first Next.js app for browsing duas through the names of Allah.

## What it includes

- Fixed top search that finds themes and names
- Fixed bottom tabs for Home, Themes, and Favorites
- Dua of the day on the home screen
- Theme browsing with Arabic name pills
- Favorites saved in local storage
- Share action in the dua popup
- Mobile-first layout suitable for Vercel deployment

## Credits

- Sheikh Omar Suleiman
- Yaqeen Institute's course material for [The Name I Need](https://yaqeeninstitute.org/curriculum/discussion-guides/the-name-I-need)

This app's dua dataset and inspiration were organized from that course material.

## Run locally

```bash
npm install
npm run dev
```

## Regenerate app data

The app data is generated from:

`/Users/sultan/Downloads/Dua v2 (3).csv`

Run:

```bash
npm run generate:data
```

This writes the structured dataset to `data/duas.json`.

## Current features

- Theme-based browsing
- Search by Arabic, transliteration, meaning, and theme text
- Favorites stored in local storage
- Daily random dua
- Mobile-friendly detail modal
- Credit link to Yaqeen Institute's "The Name I Need"

## Push to GitHub

```bash
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin git@github.com:sultan-mahmood/DuaByAllahNames.git
git push -u origin main
```
