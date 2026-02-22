/**
 * Static config: slug → demo video metadata.
 *
 * This is the single source of truth for workout demo videos.
 * Videos are sourced from Pexels (free to use, attribution included).
 *
 * To swap a video:
 *  1. Find a free video on Pexels/Pixabay.
 *  2. Update the mp4Url to the CDN link (or a local /videos/workouts/<slug>.mp4 path).
 *  3. Fill in the attribution object.
 *
 * Video guidelines:
 *  - Keep clips short (10–30 s) so they loop smoothly.
 *  - For self-hosted files, target < 5 MB per clip (10 MB max).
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
        mp4Url: 'https://videos.pexels.com/video-files/1596860/1596860-sd_640_360_30fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/people-doing-exercises-on-a-treadmill-1596860/',
            author: 'Adailton Batista',
            license: 'Pexels License',
        },
    },
    'cult-classic': {
        mp4Url: 'https://videos.pexels.com/video-files/3125982/3125982-sd_960_540_25fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/a-woman-doing-push-up-exercise-on-the-floor-3125982/',
            author: 'Pressmaster',
            license: 'Pexels License',
        },
    },
    'no-mercy-7': {
        mp4Url: 'https://videos.pexels.com/video-files/4117854/4117854-sd_360_640_25fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/a-one-legged-man-planking-on-the-gym-floor-4117854/',
            author: 'Tima Miroshnichenko',
            license: 'Pexels License',
        },
    },
    'apartment-assassin': {
        mp4Url: 'https://videos.pexels.com/video-files/4859226/4859226-sd_640_360_25fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/couple-doing-exercise-together-4859226/',
            author: 'Ketut Subiyanto',
            license: 'Pexels License',
        },
    },
    'urban-athlete': {
        mp4Url: 'https://videos.pexels.com/video-files/6390166/6390166-sd_640_360_25fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/man-doing-battle-ropes-6390166/',
            author: 'Tima Miroshnichenko',
            license: 'Pexels License',
        },
    },
    'midnight-marauder': {
        mp4Url: 'https://videos.pexels.com/video-files/4754030/4754030-sd_960_506_25fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/a-woman-doing-push-ups-on-a-boxing-ring-4754030/',
            author: 'Tima Miroshnichenko',
            license: 'Pexels License',
        },
    },
    'zen-fire': {
        mp4Url: 'https://videos.pexels.com/video-files/3760968/3760968-sd_640_360_25fps.mp4',
        attribution: {
            sourceName: 'Pexels',
            sourceUrl: 'https://www.pexels.com/video/woman-stretching-3760968/',
            author: 'Alexy Almond',
            license: 'Pexels License',
        },
    },
};

/**
 * Look up the demo video config for a given workout slug.
 * Returns undefined if no video is configured.
 */
export function getDemoVideo(slug: string): DemoVideo | undefined {
    return WORKOUT_VIDEOS[slug];
}
