// src/components/Navbar.tsx
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import darkLogo from '../assets/dark-logo.png';
import { openAuthModal } from '../lib/authModal';
import { LOGO_URL } from '../constants';
import { navigate } from 'astro:transitions/client';
import IISPPRLogo from '../assets/IISPPR_logo.png';

const Navbar = () => {
    const navRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                navRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.8, ease: 'power2.out' },
            );
        }, navRef);

        return () => ctx.revert();
    }, []);

    const logoUrl = String(IISPPRLogo.src);

    return (
        <div className="flex justify-center px-4 sm:px-6" ref={navRef}>
            <div className="w-full max-w-299.75 shadow-[0_0_15px_0_rgb(16_45_25/0.05)] dark:border-border h-auto min-h-14 sm:h-17.5 rounded-full mt-6 sm:mt-8 md:mt-10 flex justify-between items-center bg-card z-10 px-4 sm:px-0">
                <div
                    className="w-auto h-14 sm:h-16 flex flex-row items-center justify-center sm:ml-6.25"
                    style={{ gap: '8px' }}
                >
                    <img
                        onClick={() => navigate('/')}
                        src={logoUrl}
                        draggable="false"
                        alt="Entablature by IISPPR"
                        className="object-contain block dark:hidden"
                        style={{
                            width: '48px',
                            height: '48px',
                            cursor: 'pointer',
                        }}
                    />

                    <div
                        onClick={() => navigate('/')}
                        className="flex flex-col items-end gap-0.5 cursor-pointer"
                    >
                        <span
                            className="signature-logo leading-none text-foreground"
                            style={{
                                fontFamily: "'Yellowtail', cursive",
                                fontWeight: 400,
                                fontSize: '22px',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            Entablature
                        </span>
                        <span className="font-sans font-medium leading-none whitespace-nowrap text-[9px] sm:text-[11px] text-muted-foreground dark:text-muted-foreground">
                            by{' '}
                            <span className="uppercase tracking-[0.08em] -mr-[0.08em]">
                                IISPPR
                            </span>
                        </span>
                    </div>
                </div>
                <div className="sm:mr-6">
                    <ul className="flex gap-3 sm:gap-5 md:gap-8 items-center">
                        <li
                            onClick={() => navigate('/')}
                            className="hidden md:block text-primary dark:text-primary font-medium text-sm lg:text-base cursor-pointer"
                        >
                            Home
                        </li>
                        <li
                            onClick={() => navigate('/about')}
                            className="hidden md:block text-foreground text-sm lg:text-base cursor-pointer hover:text-muted-foreground dark:hover:text-muted-foreground transition-colors"
                        >
                            About
                        </li>
                        <li
                            onClick={() => openAuthModal('signup')}
                            className="bg-brand-primary text-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-full text-xs sm:text-sm md:text-base whitespace-nowrap cursor-pointer"
                        >
                            Be a researcher
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
