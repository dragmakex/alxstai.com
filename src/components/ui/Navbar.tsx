import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Rotator from "./Rotator";
import navigation from "../../data/navigation.json";
import { BsFillMoonStarsFill, BsFillSunFill, BsCameraVideoOffFill, BsCameraVideoFill } from 'react-icons/bs';

const SunIcon = BsFillSunFill as unknown as React.ComponentType<{ size?: number; className?: string }>;
const MoonIcon = BsFillMoonStarsFill as unknown as React.ComponentType<{ size?: number; className?: string }>;
const VideoOffIcon = BsCameraVideoOffFill as unknown as React.ComponentType<{ size?: number; className?: string }>;
const VideoOnIcon = BsCameraVideoFill as unknown as React.ComponentType<{ size?: number; className?: string }>;

const pageLink = "font-tisa flex h-8 items-center justify-center rounded-full hover:bg-gradient-to-r active:bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-400 dark:from-purple-400 dark:via-pink-400 dark:to-indigo-500 active:text-white duration-200";

// One spring for everything the capsule does, so growing, swapping and opening feel like the same material.
const morph = { type: "spring", duration: 0.45, bounce: 0.22 } as const;

// Swaps an icon in place: the old one shrinks out while the new one grows in.
function IconSwap({ id, children }: { id: string; children: React.ReactNode }) {
    return (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
                key={id}
                className="block"
                initial={{ opacity: 0, scale: 0.4, rotate: -45 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.4, rotate: 45 }}
                transition={morph}
            >
                {children}
            </motion.span>
        </AnimatePresence>
    );
}

interface NavbarProps {
    videoOff: boolean;
    darkMode: boolean;
    toggleDarkMode: () => void;
    toggleVideo: () => void;
}

function Navbar(props: NavbarProps) {

    const [loaded, setLoaded] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const controls = useRef<HTMLDivElement>(null);
    const tapped = useRef(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoaded(true);
        }, 300);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!menuOpen) return;
        const outside = (event: PointerEvent) => {
            if (!controls.current!.contains(event.target as Node)) setMenuOpen(false);
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);
        return () => {
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", escape);
        };
    }, [menuOpen]);

    // Each pill fades in by itself: glass loses its backdrop while an ancestor is translucent.
    const entrance = `transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`;

    return (
        <div className="">
            <nav className="py-6 mb-8 md:py-10 md:mb-2 2xl:mb-10 2xl:py-18 flex flex-wrap items-center justify-between gap-y-3">
                <div className={entrance}>
                    <Link href="/" className='text-3xl font-tisa font-bold dark:text-gray-400 hover:text-white active:text-white dark:hover:text-white dark:active:text-white duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-300 dark:focus-visible:ring-offset-black rounded'>
                        alxstai
                    </Link>
                </div>
                <div
                    ref={controls}
                    className="relative"
                    onPointerLeave={event => {
                        if (event.pointerType === "mouse") setMenuOpen(false);
                    }}
                >
                    <ul className={`glass flex h-12 items-center rounded-full px-1.5 ${entrance}`}>
                        <AnimatePresence initial={false}>
                            {props.videoOff && (
                                // The slot's width animates with its icon, so the capsule grows and shrinks around it.
                                <motion.li
                                    key="theme"
                                    className='flex justify-center'
                                    initial={{ width: 0, opacity: 0, scale: 0.4 }}
                                    animate={{ width: "auto", opacity: 1, scale: 1 }}
                                    exit={{ width: 0, opacity: 0, scale: 0.4 }}
                                    transition={morph}
                                >
                                    <button
                                        onClick={props.toggleDarkMode}
                                        aria-label={props.darkMode ? "Switch to light mode" : "Switch to dark mode"}
                                        className='relative mx-1 shrink-0 cursor-pointer text-2xl dark:text-gray-400 active:text-white hover:text-white duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-300 dark:focus-visible:ring-offset-black rounded'
                                    >
                                        <IconSwap id={props.darkMode ? "sun" : "moon"}>
                                            {props.darkMode ? <SunIcon size={25} /> : <MoonIcon size={23} />}
                                        </IconSwap>
                                    </button>
                                </motion.li>
                            )}
                        </AnimatePresence>
                        <li className='flex px-1'>
                            <button
                                onClick={props.toggleVideo}
                                aria-label={props.videoOff ? 'Enable background video' : 'Disable background video'}
                                className='relative cursor-pointer text-2xl 2xl:text-4xl text-black dark:text-gray-400 active:text-white hover:text-white dark:hover:text-white duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-300 dark:focus-visible:ring-offset-black rounded'
                            >
                                <IconSwap id={props.videoOff ? "video-on" : "video-off"}>
                                    {props.videoOff ? <VideoOnIcon size={25} /> : <VideoOffIcon size={25} />}
                                </IconSwap>
                            </button>
                        </li>
                        {/* The wheel shows one page at a time; hovering it lists them all. Touch has no hover,
                            so the first tap opens the list instead of following a link about to rotate away. */}
                        <li
                            className='ml-1 text-black dark:text-gray-400'
                            onPointerEnter={event => {
                                if (event.pointerType === "mouse") setMenuOpen(true);
                            }}
                            onPointerDown={event => {
                                tapped.current = event.pointerType !== "mouse";
                            }}
                            onClickCapture={event => {
                                if (tapped.current && !menuOpen) {
                                    event.preventDefault();
                                    setMenuOpen(true);
                                }
                                tapped.current = false;
                            }}
                        >
                            <Rotator label="Pages" className="h-11 w-[4.5rem] [mask-image:linear-gradient(transparent,black_10%,black_90%,transparent)]">
                                {navigation.map(item => (
                                    <div key={item.path} className="flex h-full items-center">
                                        <Link href={item.path} className={`${pageLink} mx-1 w-full`}>
                                            {item.tab}
                                        </Link>
                                    </div>
                                ))}
                            </Rotator>
                        </li>
                    </ul>
                    <AnimatePresence>
                        {menuOpen && (
                            // A sibling of the capsule, not a child: glass inside glass cannot blur the page behind it.
                            // The ::before strip bridges the gap so the pointer can travel from the wheel into the list.
                            <motion.ul
                                aria-label="All pages"
                                className="glass glass-dense absolute right-0 top-full z-20 mt-2 w-28 rounded-3xl p-1.5 text-black dark:text-gray-400 before:absolute before:inset-x-0 before:bottom-full before:h-2 before:content-['']"
                                style={{ transformOrigin: "top right" }}
                                initial={{ opacity: 0, y: -10, scale: 0.85 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10, scale: 0.85 }}
                                transition={morph}
                            >
                                {navigation.map(item => (
                                    <li key={item.path}>
                                        <Link href={item.path} onClick={() => setMenuOpen(false)} className={`${pageLink} pointer-coarse:h-11`}>
                                            {item.tab}
                                        </Link>
                                    </li>
                                ))}
                            </motion.ul>
                        )}
                    </AnimatePresence>
                </div>
            </nav>
        </div>
    )
}

export default Navbar;
