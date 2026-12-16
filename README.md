# PremathoNIKU — V10 Final

Seven sections: Hero, Our Story carousel, Charlotte, Reception date, Venue, Dress Code, RSVP.

## Existing GitHub repository (recommended)
Use the separate V10 GitHub Update ZIP. Upload the two files in src to the existing src directory and the two files in public/assets to the existing public/assets directory. Replace matching files. Keep package.json, package-lock.json, vite.config.js, and the current .github/workflows deployment intact. Do not delete other existing files.

Upload four actual JPEG photos to public/assets with exact lowercase names:
- wedding-1.jpg
- wedding-2.jpg
- wedding-3.jpg
- wedding-4.jpg

Portrait photographs are recommended. They are displayed with object-fit: contain and no AI edits. Missing photographs show placeholders. The first photo appears on refresh; arrows, horizontal touch/drag, horizontal trackpad gestures, keyboard arrows and dots support cyclic navigation. Vertical gestures scroll the page normally. No autoplay.

The gallery-background.webp contains the approved static artwork and empty frame only; live photos and controls are separate. The reception invitation artwork no longer repeats the wedding date.

## Local development
npm install
npm run dev

## Production build
npm run build
npm run preview

A workflow is included for a fresh repository only; an existing working GitHub Pages workflow should be kept. The Vite configuration uses relative base paths. GitHub Pages source should be GitHub Actions.

## Verification
Source JSX was syntax-transpiled and checked; cyclic index behaviour was checked. npm install/build could not run in the creation environment because registry.npmjs.org was unreachable. No live RSVP submission was made. Existing RSVP integration was retained; its legacy no-cors fallback does not provide confirmation that the server saved a response. Verify a test submission in your sheet after deployment.
