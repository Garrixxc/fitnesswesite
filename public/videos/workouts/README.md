# Workout Demo Videos

Place short, looping demo clips here for each workout.

## Rules

1. **Licensing** — Only use videos you have the rights to.
   - Free-to-use sources: [Pexels](https://www.pexels.com/videos/), [Pixabay](https://pixabay.com/videos/).
   - If using third-party video, fill in the `attribution` object in `src/lib/workout-videos.ts`.

2. **File naming** — Use the workout slug as the filename:
   - `<slug>.mp4` → e.g. `the-walking-dead.mp4`
   - Poster images go in `posters/<slug>.jpg`

3. **Size & duration**
   - Keep clips **10–30 seconds** so they loop smoothly.
   - Target **< 5 MB** per clip (10 MB absolute max).
   - Compress with H.264 (mp4). 720p is plenty for a background loop.

4. **Adding a new video**
   1. Drop the `.mp4` here and the poster `.jpg` in `posters/`.
   2. Add or update the entry in `src/lib/workout-videos.ts`.
   3. If attribution is required, populate the `attribution` field.
