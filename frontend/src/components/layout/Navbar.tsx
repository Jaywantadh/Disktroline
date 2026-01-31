"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const navLinks = [
    { href: "/", label: "Home" },
    { href: "/transfer", label: "Transfer" },
    { href: "/pricing", label: "Pricing" },
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-obsidian/90 backdrop-blur-xl border-b border-border">
            <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <motion.div
                        className="text-primary"
                        whileHover={{ scale: 1.1, rotate: 180 }}
                        transition={{ duration: 0.3 }}
                    >
                        <span className="material-symbols-outlined text-[32px]">hub</span>
                    </motion.div>
                    <h1 className="text-xl font-bold tracking-tight group-hover:text-primary transition-colors">
                        Disktroline
                    </h1>
                </Link>

                {/* Navigation Links */}
                <nav className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`text-sm font-medium transition-colors relative ${pathname === link.href
                                ? "text-white"
                                : "text-muted hover:text-primary"
                                }`}
                        >
                            {link.label}
                            {pathname === link.href && (
                                <motion.div
                                    layoutId="navbar-indicator"
                                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary"
                                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <button className="hidden md:flex px-4 py-2 text-sm font-bold text-white hover:text-primary transition-colors">
                        Log In
                    </button>
                    <motion.button
                        className="flex items-center justify-center rounded-lg h-9 px-5 bg-primary text-obsidian text-sm font-bold hover:bg-opacity-90 transition-all shadow-[0_0_15px_rgba(39,191,241,0.4)]"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        Go Pro
                    </motion.button>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden text-white p-2">
                        <span className="material-symbols-outlined">menu</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
