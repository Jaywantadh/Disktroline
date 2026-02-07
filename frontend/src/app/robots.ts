import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://disktroline.vercel.app';

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: '/private/', // Example of blocking private routes if any
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
