/**
 * Per-scraper configuration for the reconciliation pipeline.
 *
 * Each scraper key maps to tuning parameters that control sanity checks,
 * grace periods, and (future) cross-source deduplication priority.
 *
 * To disable a scraper without deploying, set `enabled: false`.
 * The cron route checks this flag before invoking the scraper.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type ScraperKey =
    | 'indiarunning'
    | 'procam'
    | 'runizen'
    | 'bookmymarathon'
    | 'bsfindia'
    | 'triathlonbharath';

export interface ScraperConfig {
    /** Number of consecutive missed runs before a stale event is archived. */
    graceRuns: number;
    /** Abort run if scraped count < this fraction of last SUCCESS baseline. */
    sanityMinRatio: number;
    /**
     * Lower number = higher priority when the same real-world event appears
     * in multiple sources. NOT yet acted on — Milestone 4 will handle
     * cross-source dedup. Recorded here for forward-compatibility.
     */
    sourcePriority: number;
    /** Set to false to skip this scraper in the cron run without deploying. */
    enabled: boolean;
}

// ─── Config map ───────────────────────────────────────────────────────────────

export const SCRAPER_CONFIG: Record<ScraperKey, ScraperConfig> = {
    indiarunning: {
        graceRuns:      2,
        sanityMinRatio: 0.5,
        sourcePriority: 20,
        enabled:        true,
    },
    procam: {
        graceRuns:      2,
        sanityMinRatio: 0.4,
        sourcePriority: 10,   // organizer-direct → wins in future dedup
        enabled:        true,
    },
    runizen: {
        graceRuns:      3,
        sanityMinRatio: 0.5,
        sourcePriority: 25,
        enabled:        true,
    },
    bookmymarathon: {
        graceRuns:      3,
        sanityMinRatio: 0.5,
        sourcePriority: 30,
        enabled:        true,
    },
    bsfindia: {
        graceRuns:      3,
        sanityMinRatio: 0.4,
        sourcePriority: 15,
        enabled:        true,
    },
    triathlonbharath: {
        graceRuns:      3,
        sanityMinRatio: 0.4,
        sourcePriority: 25,
        enabled:        true,
    },
};
