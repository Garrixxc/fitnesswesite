/**
 * Static config: slug → demo video metadata.
 *
 * This is the single source of truth for workout demo videos.
 * To swap a video, update the URL here. To add attribution
 * (e.g. Pexels/Pixabay), fill in the `attribution` object.
 *
 * Video guidelines:
 *  - Keep clips short (10–30 s) so they loop smoothly.
 *  - Target < 5 MB per clip (10 MB absolute max).
 *  - mp4 / H.264 is the only format needed for now.
 *  - Poster images are optional JPEG stills shown before playback.
 */

/* ─── Types ─── */

export interface VideoAttribution {
    /** e.g. "Pexels" or "Pixabay" */
    sourceName: string;
    /** Direct link to the video page */
    sourceUrl: string;
    /** Videographer / photographer name */
    author?: string;
    /** e.g. "Pexels License", "Pixabay License" */
    license?: string;
}

export interface DemoVideo {
    mp4Url: string;
    posterUrl?: string;
    attribution?: VideoAttribution;
}

/* ─── Config ─── */

export const WORKOUT_VIDEOS: Record<string, DemoVideo> = {
    'the-walking-dead': {
        mp4Url: '/videos/workouts/the-walking-dead.mp4',
        posterUrl: '/videos/workouts/posters/the-walking-dead.jpg',
    },
    'cult-classic': {
        mp4Url: '/videos/workouts/cult-classic.mp4',
        posterUrl: '/videos/workouts/posters/cult-classic.jpg',
    },
    'no-mercy-7': {
        mp4Url: '/videos/workouts/no-mercy-7.mp4',
        posterUrl: '/videos/workouts/posters/no-mercy-7.jpg',
    },
    'apartment-assassin': {
        mp4Url: '/videos/workouts/apartment-assassin.mp4',
        posterUrl: '/videos/workouts/posters/apartment-assassin.jpg',
    },
    'urban-athlete': {
        mp4Url: '/videos/workouts/urban-athlete.mp4',
        posterUrl: '/videos/workouts/posters/urban-athlete.jpg',
    },
    'midnight-marauder': {
        mp4Url: '/videos/workouts/midnight-marauder.mp4',
        posterUrl: '/videos/workouts/posters/midnight-marauder.jpg',
    },
    'zen-fire': {
        mp4Url: '/videos/workouts/zen-fire.mp4',
        posterUrl: '/videos/workouts/posters/zen-fire.jpg',
    },
};

/**
 * Look up the demo video config for a given workout slug.
 * Returns undefined if no video is configured.
 */
export function getDemoVideo(slug: string): DemoVideo | undefined {
    return WORKOUT_VIDEOS[slug];
}
