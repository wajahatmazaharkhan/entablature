// src/components/AboutPage.tsx
//
// Static content for the /about route. No client JS is required — Astro
// renders React to plain HTML at build time when no `client:*` directive
// is used, so this ships as zero extra JS, in keeping with the "no feeds,
// no noise" positioning of the product itself.
import React from 'react';
import worldMap from '../assets/world-map.png';
import {
    Globe2,
    ShieldCheck,
    BookOpenCheck,
    Users,
    PenLine,
    EyeOff,
    ChevronDown,
} from 'lucide-react';

const VALUES = [
    {
        icon: ShieldCheck,
        title: 'Inclusivity',
        body: 'We work toward a nation where no one is left behind, promoting quality education and gender equality so that research and learning reach everyone.',
    },
    {
        icon: Globe2,
        title: 'Sustainability',
        body: 'We advocate for the SDGs, treating sustainability as development that meets the needs of the present without compromising future needs.',
    },
    {
        icon: BookOpenCheck,
        title: 'Capacity building',
        body: 'The institute prioritises capacity building: training researchers and professionals, with 6,173 researchers trained in 2024-25.',
    },
    {
        icon: EyeOff,
        title: 'Knowledge sharing',
        body: 'Baseline studies, findings and publications are shared openly, so that knowledge is used by others rather than kept in one place.',
    },
    {
        icon: PenLine,
        title: 'Collaboration',
        body: 'We work with governments, NGOs and other stakeholders, fostering partnerships that build a network of change agents for sustainable development.',
    },
    {
        icon: Users,
        title: 'Quality',
        body: 'Work is assessed against a consistent standard, drawing on the combined knowledge and experience of IISPPR’s experts.',
    },
];

const STEPS = [
    {
        title: 'Write',
        body: 'A researcher drafts their submission directly on the platform — no separate manuscript formatting, no email threads.',
    },
    {
        title: 'Review',
        body: 'An editor reads it for rigor, clarity, and whether it says something worth saying, and sends focused feedback back.',
    },
    {
        title: 'Revise',
        body: 'The researcher can revise and resubmit as many times as it takes to get the work ready — the process stays open, not one-shot.',
    },
    {
        title: 'Publish',
        body: 'Once approved, the work goes live on Entablature by IISPPR, discoverable to readers anywhere, with no distribution gatekeeping.',
    },
];

const FAQS = [
    {
        q: 'Who can publish on Entablature by IISPPR?',
        a: 'Anyone doing serious research — independent researchers, students, and academics alike. There is no institutional affiliation requirement; submissions are judged on the work itself.',
    },
    {
        q: 'How does editorial review actually work?',
        a: 'Every submission is read by an editor before publication. Editors evaluate for rigor, clarity, and whether the work has something genuine to contribute, and can send it back for revision rather than a flat rejection.',
    },
    {
        q: 'What kind of research do you accept?',
        a: "We're deliberately broad on subject matter and narrow on quality: original research, structured analysis, and well-argued findings across fields. What we don't accept is unreviewed opinion dressed up as research.",
    },
    {
        q: 'Is it free to read and publish?',
        a: "Reading on Entablature by IISPPR is free, with no paywall between you and published research. There's no cost to submit work for editorial review.",
    },
    {
        q: 'How is this different from a blog or a journal?',
        a: "It sits between the two on purpose. Like a blog, it's fast to publish to and open to independent writers. Like a journal, nothing goes live without an editor reading it first. Unlike either, there's no feed, no comments, and no engagement metrics attached to the work.",
    },
    {
        q: 'What is IISPPR?',
        a: 'The International Institute of SDGs and Public Policy Research (IISPPR) specialises in research and development, including baseline studies of education and development, and promotes quality education, gender equality and sustainability. Its experts include researchers, policy analysts, educationists and other professionals, and the institute states an affiliation with the NITI Aayog NGO Darpan portal.',
    },
    {
        q: 'How do I contact IISPPR?',
        a: 'Write to hr@iisppr.in. Please note that the institute asks people not to send résumés for internships.',
    },
];

const AboutPage = () => {
    return (
        <div className="w-full flex flex-col items-center">
            {/* Hero */}
            <section className="w-full max-w-3xl mx-auto px-4 pt-16 sm:pt-24 lg:pt-28 text-center">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.15] text-foreground">
                    Entablature{' '}
                    <span className="font-normal italic font-literata">
                        by IISPPR
                    </span>
                </h1>
                <p className="mt-6 text-sm sm:text-base text-muted-foreground dark:text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                    Entablature by IISPPR is the publishing platform of the
                    International Institute of SDGs and Public Policy Research
                    (IISPPR), carrying its mission — Democratizing Public Policy
                    Education, Advocating for the SDGs — and its motto: Edify,
                    Execute, Effectuate.
                </p>
            </section>

            {/* Global reach */}
            <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 mt-20 sm:mt-28">
                <div className="relative rounded-3xl border border-border bg-muted/60 dark:bg-brand-dark/40 overflow-hidden">
                    <div className="px-6 sm:px-12 pt-12 sm:pt-16 text-center max-w-xl mx-auto">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                            A research community built around the SDGs
                        </h2>
                        <p className="mt-3 text-sm sm:text-base text-muted-foreground dark:text-muted-foreground">
                            IISPPR’s experts include researchers, policy
                            analysts, educationists and professionals from
                            varied backgrounds. The institute specialises in
                            research and development, including baseline studies
                            of education and development, and promotes quality
                            education, gender equality and sustainability. In
                            2024-25 it trained 6,173 researchers — 87% women,
                            94% satisfaction, 91% engaged in grassroots problems
                            and 8% international candidates.
                        </p>
                    </div>
                    <div className="mt-8 sm:mt-10 flex justify-center px-4 pb-4">
                        <img
                            className="w-full max-w-2xl h-auto opacity-90 dark:opacity-80 dark:invert-0"
                            src={worldMap.src}
                            alt="World map"
                        />
                    </div>
                </div>
            </section>

            {/* Mission statement */}
            <section className="w-full max-w-3xl mx-auto px-4 sm:px-6 mt-24 sm:mt-32 text-center">
                <p className="text-2xl sm:text-3xl md:text-[34px] leading-snug font-semibold text-foreground">
                    We work toward one aim:{' '}
                    <span className="italic font-literata font-normal">
                        a nation where no one is left behind
                    </span>{' '}
                    — through evidence-based recommendations to governments,
                    NGOs and other stakeholders, and a network of change agents
                    for sustainable development. Our work spans Education,
                    Health, Research, Ethnography, Mentorship and Impact
                    Evaluation.
                </p>
            </section>

            {/* Values */}
            <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 mt-24 sm:mt-32">
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                        What we stand for
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-muted-foreground dark:text-muted-foreground">
                        Inclusivity, sustainability, capacity building,
                        knowledge sharing, collaboration and quality — the
                        values IISPPR works by, in research and in publishing.
                    </p>
                </div>

                <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
                    {VALUES.map(({ icon: Icon, title, body }) => (
                        <div
                            key={title}
                            className="flex flex-col items-start gap-3"
                        >
                            <div className="w-10 h-10 rounded-full bg-brand-primary/10 dark:bg-brand-primary/15 flex items-center justify-center text-brand-primary">
                                <Icon className="w-5 h-5" strokeWidth={1.75} />
                            </div>
                            <h3 className="font-semibold text-foreground text-[15px]">
                                {title}
                            </h3>
                            <p className="text-sm leading-relaxed text-muted-foreground dark:text-muted-foreground">
                                {body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* How it works */}
            <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 mt-24 sm:mt-32">
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                        From draft to published
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-muted-foreground dark:text-muted-foreground">
                        The same four steps, every time — no shortcuts, no
                        exceptions.
                    </p>
                </div>

                <ol className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {STEPS.map((step, i) => (
                        <li key={step.title} className="flex flex-col gap-3">
                            <span className="text-sm font-semibold text-brand-primary tabular-nums">
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <h3 className="font-semibold text-foreground text-[15px]">
                                {step.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-muted-foreground dark:text-muted-foreground">
                                {step.body}
                            </p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Community */}
            <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 mt-24 sm:mt-32 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                    Who it's for
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground dark:text-muted-foreground max-w-2xl mx-auto">
                    Entablature by IISPPR is for researchers, students and
                    professionals interested in the SDGs and public policy. Its
                    pages carry the work of IISPPR’s researchers, policy
                    analysts, educationists and other professionals, give
                    students a place to publish their first serious work, and
                    give readers evidence-based writing without a feed to wade
                    through to find it.
                </p>
            </section>

            {/* FAQ */}
            <section className="w-full max-w-3xl mx-auto px-4 sm:px-6 mt-24 sm:mt-32 pb-4">
                <div className="text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                        Common questions
                    </h2>
                </div>

                <div className="mt-12 divide-y divide-neutral-200 dark:divide-neutral-800">
                    {FAQS.map(({ q, a }) => (
                        <details key={q} className="group py-5">
                            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-medium text-foreground text-[15px] sm:text-base [&::-webkit-details-marker]:hidden">
                                {q}
                                <ChevronDown
                                    className="w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                                    strokeWidth={1.75}
                                />
                            </summary>
                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground dark:text-muted-foreground pr-8">
                                {a}
                            </p>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default AboutPage;
