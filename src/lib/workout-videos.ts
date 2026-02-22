/**
 * Static config: exercise title → demo video.
 *
 * The video switches dynamically based on the current step title.
 * Uses keyword-based fuzzy matching (see `getExerciseVideo`) so that
 * variations like "Burpees (Final Round)" still match the "burpees" clip.
 *
 * All videos sourced from Pexels (free to use, attribution included).
 */

/* ─── Types ─── */

export interface VideoAttribution {
    sourceName: string;
    sourceUrl: string;
    author?: string;
    license?: string;
}

export interface DemoVideo {
    mp4Url: string;
    posterUrl?: string;
    attribution?: VideoAttribution;
}

/* ─── Per-exercise video registry ─── */

interface ExerciseVideoEntry {
    /** Keywords to match against the step title (lowercased) */
    keywords: string[];
    video: DemoVideo;
}

const EXERCISE_VIDEOS: ExerciseVideoEntry[] = [
    /* ── HIIT / Cardio ── */
    {
        keywords: ['jumping jack'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4764220/4764220-sd_360_640_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/video-of-woman-doing-jumping-jacks-4764220/', author: 'Gustavo Fring', license: 'Pexels License' },
        },
    },
    {
        keywords: ['burpee'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/8858142/8858142-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-doing-burpees-8858142/', author: 'Mart Production', license: 'Pexels License' },
        },
    },
    {
        keywords: ['high knee', 'sprinting in place'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/8026949/8026949-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-exercising-at-home-8026949/', author: 'Mart Production', license: 'Pexels License' },
        },
    },
    {
        keywords: ['mountain climber'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/6525469/6525469-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-mountain-climbers-exercise-6525469/', author: 'Polina Tankilevitch', license: 'Pexels License' },
        },
    },
    {
        keywords: ['jump squat'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4260553/4260553-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/jumping-sport-strong-fitness-4260553/', author: 'Michelangelo Buonarroti', license: 'Pexels License' },
        },
    },
    {
        keywords: ['skater jump', 'skater'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4761432/4761432-sd_506_960_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-doing-agility-ladder-exercises-9943226/', author: 'KOOLSHOOTERS', license: 'Pexels License' },
        },
    },
    {
        keywords: ['tuck jump'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4260553/4260553-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/jumping-sport-strong-fitness-4260553/', author: 'Michelangelo Buonarroti', license: 'Pexels License' },
        },
    },
    {
        keywords: ['plank jack'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/2376809/2376809-sd_640_360_24fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/dynamic-plank-exercise-in-modern-gym-setting-31035749/', author: 'Aliaksei Masiukevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['shadow box'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4761716/4761716-sd_506_960_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/man-shadow-boxing-7187515/', author: 'RDNE Stock project', license: 'Pexels License' },
        },
    },

    /* ── Strength ── */
    {
        keywords: ['push-up', 'push up', 'pushup', 'plyometric push'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4754030/4754030-sd_960_506_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-woman-doing-push-ups-on-a-boxing-ring-4754030/', author: 'cottonbro studio', license: 'Pexels License' },
        },
    },
    {
        keywords: ['squat', 'air squat', 'slow squat', 'goddess squat'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/9001924/9001924-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-woman-doing-squats-9001924/', author: 'olia danilevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['lunge', 'reverse lunge', 'alternating lunge'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4488004/4488004-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-leg-lunges-4488004/', author: 'olia danilevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['glute bridge'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/6525487/6525487-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-glute-bridge-exercise-6525487/', author: 'Pavel Danilyuk', license: 'Pexels License' },
        },
    },
    {
        keywords: ['wall sit'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/8401270/8401270-sd_640_360_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-and-woman-doing-squat-exercise-with-a-medicine-ball-4866848/', author: 'Ketut Subiyanto', license: 'Pexels License' },
        },
    },
    {
        keywords: ['calf raise'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/11760174/11760174-sd_506_960_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/intense-calf-workout-in-gym-setting-32115656/', author: 'Gaurav Kumar', license: 'Pexels License' },
        },
    },
    {
        keywords: ['tricep dip'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4964658/4964658-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-working-out-4964658/', author: 'olia danilevich', license: 'Pexels License' },
        },
    },

    /* ── Core ── */
    {
        keywords: ['plank', 'side plank'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/4117854/4117854-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-one-legged-man-planking-on-the-gym-floor-4117854/', author: 'ShotPot', license: 'Pexels License' },
        },
    },
    {
        keywords: ['dead bug', 'bear crawl', 'boat pose'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/2376809/2376809-sd_640_360_24fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/dynamic-plank-exercise-in-modern-gym-setting-31035749/', author: 'Aliaksei Masiukevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['v-up', 'v up'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/8233945/8233945-sd_960_506_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-abs-6525494/', author: 'Polina Tankilevitch', license: 'Pexels License' },
        },
    },

    /* ── Yoga / Recovery ── */
    {
        keywords: ['warrior', 'tree pose', 'chair pose', 'yoga'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/5041578/5041578-sd_640_360_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/man-doing-a-yoga-pose-6697785/', author: 'Kampus Production', license: 'Pexels License' },
        },
    },
    {
        keywords: ['superman', 'cooldown', 'stretch', 'breathing', 'warm-up', 'warm up', 'dynamic warm', 'mobility', 'shavasana', 'march'],
        video: {
            mp4Url: 'https://videos.pexels.com/video-files/3760968/3760968-sd_640_360_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-stretching-3760968/', author: 'Alexy Almond', license: 'Pexels License' },
        },
    },
];

/* ─── Fallback video for REST steps ── */
const REST_VIDEO: DemoVideo = {
    mp4Url: 'https://videos.pexels.com/video-files/3760968/3760968-sd_640_360_25fps.mp4',
    attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-stretching-3760968/', author: 'Alexy Almond', license: 'Pexels License' },
};

/* ─── Lookup ─── */

/**
 * Find the best-matching exercise video for a given step title.
 * Matching strategy:
 *  1. Lowercase the title.
 *  2. Check each entry's keywords — first keyword match wins.
 *  3. More-specific keywords come first in the array (e.g. "plank jack"
 *     is listed before "plank") so the right clip is chosen for variants.
 *
 * Returns undefined only if truly nothing matches (shouldn't happen
 * for any exercise in the current seed data).
 */
export function getExerciseVideo(stepTitle: string, stepType?: string): DemoVideo | undefined {
    if (stepType === 'REST') return REST_VIDEO;

    const lower = stepTitle.toLowerCase();
    for (const entry of EXERCISE_VIDEOS) {
        if (entry.keywords.some((kw) => lower.includes(kw))) {
            return entry.video;
        }
    }
    return undefined;
}

/* ─── Legacy per-workout lookup (kept for backward compat) ─── */
export function getDemoVideo(slug: string): DemoVideo | undefined {
    // Still used by page.tsx as a fallback if needed
    const WORKOUT_VIDEOS: Record<string, DemoVideo> = {
        'the-walking-dead': EXERCISE_VIDEOS.find(e => e.keywords.includes('jumping jack'))!.video,
        'cult-classic': EXERCISE_VIDEOS.find(e => e.keywords.includes('push-up'))!.video,
        'no-mercy-7': EXERCISE_VIDEOS.find(e => e.keywords.includes('burpee'))!.video,
        'apartment-assassin': EXERCISE_VIDEOS.find(e => e.keywords.includes('squat'))!.video,
        'urban-athlete': EXERCISE_VIDEOS.find(e => e.keywords.includes('mountain climber'))!.video,
        'midnight-marauder': EXERCISE_VIDEOS.find(e => e.keywords.includes('shadow box'))!.video,
        'zen-fire': EXERCISE_VIDEOS.find(e => e.keywords.includes('warrior'))!.video,
    };
    return WORKOUT_VIDEOS[slug];
}
