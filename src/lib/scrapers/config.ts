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
    /**
     * If true, events from this scraper are eligible for the "Smart Publish"
     * flow — auto-selected for bulk publish when they pass all validation gates
     * plus additional trust criteria (date range, S3 cover image).
     */
    autoPublishEligible: boolean;
}

// ─── Config map ───────────────────────────────────────────────────────────────

export const SCRAPER_CONFIG: Record<ScraperKey, ScraperConfig> = {
    indiarunning: {
        graceRuns:            2,
        sanityMinRatio:       0.5,
        sourcePriority:       20,
        enabled:              true,
        autoPublishEligible:  false,
    },
    procam: {
        graceRuns:            2,
        sanityMinRatio:       0.4,
        sourcePriority:       10,   // organizer-direct → wins in future dedup
        enabled:              true,
        autoPublishEligible:  true,  // high-trust organizer-direct source
    },
    runizen: {
        graceRuns:            3,
        sanityMinRatio:       0.5,
        sourcePriority:       25,
        enabled:              true,
        autoPublishEligible:  false,
    },
    bookmymarathon: {
        graceRuns:            3,
        sanityMinRatio:       0.5,
        sourcePriority:       30,
        enabled:              true,
        autoPublishEligible:  false,
    },
    bsfindia: {
        graceRuns:            3,
        sanityMinRatio:       0.4,
        sourcePriority:       15,
        enabled:              true,
        autoPublishEligible:  false,
    },
    triathlonbharath: {
        graceRuns:            3,
        sanityMinRatio:       0.4,
        sourcePriority:       25,
        enabled:              true,
        autoPublishEligible:  false,
    },
};
