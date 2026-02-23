/**
 * Static config: exercise title → demo video or image.
 *
 * The media switches dynamically based on the current step title.
 * Uses keyword-based fuzzy matching (see `getExerciseVideo`) so that
 * variations like "Burpees (Final Round)" still match the "burpees" clip.
 *
 * All media sourced from Pexels (free to use, attribution included).
 */

/* ─── Types ─── */

export interface VideoAttribution {
    sourceName: string;
    sourceUrl: string;
    author?: string;
    license?: string;
}

export interface DemoVideo {
    /** MP4 video URL — set to empty string if using imageUrl instead */
    mp4Url?: string;
    /** Static image URL — used instead of video for exercises like yoga poses */
    imageUrl?: string;
    posterUrl?: string;
    attribution?: VideoAttribution;
}

/* ─── Per-exercise media registry ─── */

interface ExerciseEntry {
    /** Keywords to match against the step title (lowercased). Order matters — first match wins. */
    keywords: string[];
    media: DemoVideo;
}

const EXERCISE_MEDIA: ExerciseEntry[] = [
    /* ── HIIT / Cardio ── */
    {
        keywords: ['jumping jack'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4764220/4764220-sd_360_640_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/video-of-woman-doing-jumping-jacks-4764220/', author: 'Gustavo Fring', license: 'Pexels License' },
        },
    },
    {
        keywords: ['burpee'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/8858142/8858142-uhd_2560_1440_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-doing-burpees-8858142/', author: 'Pavel Danilyuk', license: 'Pexels License' },
        },
    },
    {
        keywords: ['high knee', 'sprinting in place'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/8691726/8691726-uhd_2160_3840_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/women-stationary-jogging-with-high-knees-8691726/', author: 'Maksim Goncharenok', license: 'Pexels License' },
        },
    },
    {
        keywords: ['mountain climber'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/6525467/6525467-uhd_2160_3840_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-mountain-climbers-exercise-6525467/', author: 'Polina Tankilevitch', license: 'Pexels License' },
        },
    },
    {
        keywords: ['jump squat'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/8858442/8858442-uhd_2560_1440_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-and-a-woman-doing-exercise-8858442/', author: 'Mart Production', license: 'Pexels License' },
        },
    },
    {
        keywords: ['skater jump', 'skater'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4761432/4761432-sd_506_960_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-doing-agility-ladder-exercises-9943226/', author: 'KOOLSHOOTERS', license: 'Pexels License' },
        },
    },
    {
        keywords: ['tuck jump'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4761426/4761426-uhd_2160_4096_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/two-men-using-jump-ropes-in-exercising-4761426/', author: 'cottonbro studio', license: 'Pexels License' },
        },
    },
    {
        keywords: ['plank jack'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/6525493/6525493-uhd_2160_3840_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-exercising-with-an-online-class-6525493/', author: 'Polina Tankilevitch', license: 'Pexels License' },
        },
    },
    {
        keywords: ['sprinting in place', 'sprint'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/8544782/8544782-uhd_2160_3840_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/person-doing-work-out-8544782/', author: 'Aleksey Leonenko', license: 'Pexels License' },
        },
    },
    {
        keywords: ['shadow box'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/5752065/5752065-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-showing-his-boxing-skills-4761763/', author: 'cottonbro studio', license: 'Pexels License' },
        },
    },

    /* ── Strength ── */
    {
        keywords: ['push-up', 'push up', 'pushup', 'plyometric push', 'hand-release push'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4754030/4754030-sd_960_506_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-woman-doing-push-ups-on-a-boxing-ring-4754030/', author: 'cottonbro studio', license: 'Pexels License' },
        },
    },
    {
        keywords: ['squat', 'air squat', 'slow squat', 'goddess squat'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/9001924/9001924-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-woman-doing-squats-9001924/', author: 'olia danilevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['lunge', 'reverse lunge', 'alternating lunge', 'reverse lunges to knee drive'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4488004/4488004-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-leg-lunges-4488004/', author: 'olia danilevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['glute bridge'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/6525487/6525487-uhd_2160_3840_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-glute-bridge-exercise-6525487/', author: 'Pavel Danilyuk', license: 'Pexels License' },
        },
    },
    {
        keywords: ['wall sit'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/8401270/8401270-sd_640_360_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-and-woman-doing-squat-exercise-with-a-medicine-ball-4866848/', author: 'Ketut Subiyanto', license: 'Pexels License' },
        },
    },
    {
        keywords: ['calf raise'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/18084154/18084154-sd_640_360_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/intense-calf-workout-in-gym-setting-32115656/', author: 'Gaurav Kumar', license: 'Pexels License' },
        },
    },
    {
        keywords: ['tricep dip'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4964658/4964658-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-man-working-out-4964658/', author: 'olia danilevich', license: 'Pexels License' },
        },
    },

    /* ── Core ── */
    {
        keywords: ['plank', 'side plank'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/4117854/4117854-sd_360_640_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-one-legged-man-planking-on-the-gym-floor-4117854/', author: 'ShotPot', license: 'Pexels License' },
        },
    },
    {
        keywords: ['dead bug'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/30911560/13223282_640_360_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/dynamic-plank-workout-for-core-strength-31035752/', author: 'Aliaksei Masiukevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['bear crawl', 'bear crawl (forward/back)'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/7339134/7339134-uhd_3840_2160_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/people-working-out-on-the-court-7339134/', author: 'Allan Mas', license: 'Pexels License' },
        },
    },
    {
        keywords: ['commando', 'plank to push-up'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/31035751/13265271_1920_1080_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-performing-plank-exercise-in-gym-31035751/', author: 'Aliaksei Masiukevich', license: 'Pexels License' },
        },
    },
    {
        keywords: ['v-up', 'v up'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/8233945/8233945-sd_960_506_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-abs-6525494/', author: 'Polina Tankilevitch', license: 'Pexels License' },
        },
    },
    {
        keywords: ['boat pose'],
        media: {
            imageUrl: 'https://images.pexels.com/photos/13849307/pexels-photo-13849307.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/photo/13849307/', license: 'Pexels License' },
        },
    },
    {
        keywords: ['superman'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/31035756/13265287_1080_1920_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-exercising-in-fitness-studio-doing-floor-workout-31035756/', author: 'Aliaksei Masiukevich', license: 'Pexels License' },
        },
    },

    /* ── Yoga / Recovery (images) ── */
    {
        keywords: ['warrior'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/6739133/6739133-hd_1080_1920_30fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-in-warrior-pose-6739133/', author: 'Polina Tankilevitch', license: 'Pexels License' },
        },
    },
    {
        keywords: ['tree pose'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/3760967/3760967-uhd_2560_1440_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-in-pink-jacket-doing-yoga-3760967/', author: 'Alexy Almond', license: 'Pexels License' },
        },
    },
    {
        keywords: ['chair pose'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/3761095/3761095-uhd_1440_2560_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/a-woman-doing-exercise-movements-over-a-mat-on-the-bedroom-floor-3761095/', author: 'Alexy Almond', license: 'Pexels License' },
        },
    },
    {
        keywords: ['cooldown', 'stretch', 'breathing', 'warm-up', 'warm up', 'dynamic warm', 'mobility', 'shavasana', 'march', 'zen', 'dynamic warmup'],
        media: {
            mp4Url: 'https://videos.pexels.com/video-files/5310754/5310754-uhd_2560_1440_25fps.mp4',
            attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/video/woman-doing-stretching-5310754/', author: 'cottonbro studio', license: 'Pexels License' },
        },
    },
];

/* ─── Fallback for REST steps ── */
const REST_MEDIA: DemoVideo = {
    imageUrl: 'https://images.pexels.com/photos/374694/pexels-photo-374694.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500',
    attribution: { sourceName: 'Pexels', sourceUrl: 'https://www.pexels.com/photo/374694/', license: 'Pexels License' },
};

/* ─── Lookup ─── */

/**
 * Find the best-matching exercise media for a given step title.
 * More-specific keywords come first in the array (e.g. "plank jack"
 * before "plank") so the right clip is chosen for variants.
 */
export function getExerciseVideo(stepTitle: string, stepType?: string): DemoVideo | undefined {
    if (stepType === 'REST') return REST_MEDIA;

    const lower = stepTitle.toLowerCase();
    for (const entry of EXERCISE_MEDIA) {
        if (entry.keywords.some((kw) => lower.includes(kw))) {
            return entry.media;
        }
    }
    return undefined;
}

/* ─── Legacy per-workout lookup ─── */
export function getDemoVideo(slug: string): DemoVideo | undefined {
    const WORKOUT_VIDEOS: Record<string, DemoVideo> = {
        'the-walking-dead': EXERCISE_MEDIA.find(e => e.keywords.includes('jumping jack'))!.media,
        'cult-classic': EXERCISE_MEDIA.find(e => e.keywords.includes('push-up'))!.media,
        'no-mercy-7': EXERCISE_MEDIA.find(e => e.keywords.includes('burpee'))!.media,
        'apartment-assassin': EXERCISE_MEDIA.find(e => e.keywords.includes('squat'))!.media,
        'urban-athlete': EXERCISE_MEDIA.find(e => e.keywords.includes('mountain climber'))!.media,
        'midnight-marauder': EXERCISE_MEDIA.find(e => e.keywords.includes('shadow box'))!.media,
        'zen-fire': EXERCISE_MEDIA.find(e => e.keywords.includes('warrior'))!.media,
    };
    return WORKOUT_VIDEOS[slug];
}
