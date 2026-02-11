import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Expert Training Plans for Runners, Cyclists & Triathletes",
    description: "Stop guessing. Start training with purpose. Discover expert-designed programs for every distance—from your first 5K to a full Ironman.",
    alternates: {
        canonical: '/training',
    },
};

export default function TrainingLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
