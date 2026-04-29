import { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://athletecult.com';

/**
 * robots.txt — explicitly allow public content, disallow auth/admin/api,
 * and point at the dynamic sitemap. Without an accurate sitemap pointer,
 * Google relies on link discovery alone, which is glacial for a new domain.
 */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: [
                    '/',
                    '/events',
                    '/events/',
                    '/clubs',
                    '/clubs/',
                    '/train',
                    '/training/',
                    '/workouts/',
                    '/experts',
                    '/sport/',
                    '/calculators',
                    '/about',
                    '/contact',
                ],
                disallow: [
                    '/admin/',
                    '/api/',
                    '/manage/',
                    '/profile',
                    '/signin',
                    '/register',
                    '/private/',
                    // Drafts and edit/admin sub-routes shouldn't leak
                    '/events/*/edit',
                    '/events/*/participants',
                    '/events/create',
                ],
            },
            // Block AI scraper bots that don't bring traffic.
            // Comment out if you actively want AI training/citations.
            { userAgent: 'GPTBot',           disallow: '/' },
            { userAgent: 'CCBot',            disallow: '/' },
            { userAgent: 'anthropic-ai',     disallow: '/' },
            { userAgent: 'ClaudeBot',        disallow: '/' },
            { userAgent: 'Google-Extended',  disallow: '/' },
        ],
        sitemap: `${BASE_URL}/sitemap.xml`,
        host: BASE_URL,
    };
}
