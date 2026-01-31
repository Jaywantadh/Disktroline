"use client";

import { motion } from "framer-motion";
import Footer from "@/components/layout/Footer";

const freeTierFeatures = [
    { text: "50GB Transfer Limit", included: true },
    { text: "Ad-supported experience", included: true },
    { text: "Standard Single-path Relay", included: true },
    { text: "Single-thread uploads", included: true },
    { text: "Priority Support", included: false },
];

const proTierFeatures = [
    { text: "Unlimited Transfer", included: true, highlight: false },
    { text: "Zero Ads (Ad-free)", included: true, highlight: false },
    { text: "Priority Multi-path Relay", included: true, highlight: true },
    { text: "Parallel threading (5x Faster)", included: true, highlight: false },
    { text: "24/7 Priority Support", included: true, highlight: false },
];

export default function PricingPage() {
    return (
        <>
            {/* Main Content */}
            <main className="relative pt-20">
                {/* Background Effects */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern opacity-[0.07]" />
                    <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary opacity-[0.03] blur-[120px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600 opacity-[0.05] blur-[100px]" />
                </div>

                {/* Hero Section */}
                <section className="relative z-10 px-4 md:px-8 pt-20 pb-16 flex flex-col items-center justify-center text-center min-h-[60vh]">
                    <div className="max-w-4xl mx-auto flex flex-col items-center gap-6">
                        <motion.div
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-2"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <span className="w-2 h-2 rounded-full bg-primary" />
                            New P2P Engine v2.4 Live
                        </motion.div>

                        <motion.h1
                            className="text-5xl md:text-7xl font-black leading-[0.9] tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-muted"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            Maximum Velocity.
                            <br />
                            Zero Limits.
                        </motion.h1>

                        <motion.p
                            className="text-lg md:text-xl text-muted max-w-2xl mx-auto font-light"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            Experience Disktroline as it was meant to be. Break free from
                            transfer caps and unlock the full potential of our mesh network.
                        </motion.p>

                        <motion.div
                            className="flex flex-wrap gap-4 mt-6 justify-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <motion.button
                                className="group relative flex items-center gap-2 h-12 px-8 bg-primary text-obsidian text-base font-bold rounded-lg overflow-hidden transition-all shadow-[0_0_20px_rgba(39,191,241,0.4)]"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                <span className="material-symbols-outlined text-[20px]">
                                    rocket_launch
                                </span>
                                <span className="relative">Upgrade to Pro Line</span>
                            </motion.button>
                            <motion.button
                                className="flex items-center gap-2 h-12 px-8 bg-border-highlight hover:bg-border text-white text-base font-bold rounded-lg transition-all border border-border"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Learn More
                            </motion.button>
                        </motion.div>
                    </div>
                </section>

                {/* Pricing Cards */}
                <section className="relative z-10 px-4 md:px-8 py-20 max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Choose Your Velocity
                        </h2>
                        <p className="text-muted">
                            Simple pricing. No hidden caps. Cancel anytime.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
                        {/* Free Tier */}
                        <motion.div
                            className="glass-card rounded-2xl p-8 flex flex-col h-full hover:border-muted transition-colors duration-300"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <div className="mb-6">
                                <h3 className="text-xl font-bold text-muted mb-2">Free Line</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-black text-white">$0</span>
                                    <span className="text-muted font-medium">/forever</span>
                                </div>
                                <p className="text-sm text-muted mt-2">
                                    Good for casual sharing.
                                </p>
                            </div>

                            <div className="flex-grow flex flex-col gap-4 mb-8">
                                {freeTierFeatures.map((feature) => (
                                    <div
                                        key={feature.text}
                                        className={`flex items-center gap-3 text-sm ${feature.included ? "text-muted" : "text-muted/50 line-through"
                                            }`}
                                    >
                                        <span
                                            className={`material-symbols-outlined text-[20px] ${feature.included ? "text-muted" : "text-muted/30"
                                                }`}
                                        >
                                            {feature.included ? "check_circle" : "cancel"}
                                        </span>
                                        {feature.text}
                                    </div>
                                ))}
                            </div>

                            <motion.button
                                className="w-full h-12 rounded-lg bg-border-highlight hover:bg-border text-white font-bold text-sm transition-colors border border-border"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Stay on Free
                            </motion.button>
                        </motion.div>

                        {/* Pro Tier */}
                        <motion.div
                            className="relative group"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <div className="absolute -inset-[2px] rounded-2xl bg-gradient-to-b from-primary to-blue-600 opacity-50 blur-sm group-hover:opacity-75 transition-opacity duration-500" />
                            <div className="glass-card-highlight relative rounded-2xl p-8 flex flex-col h-full">
                                <div className="absolute top-0 right-0 -mt-3 -mr-3">
                                    <span className="bg-primary text-obsidian text-xs font-bold px-3 py-1 rounded-full shadow-lg uppercase tracking-wide">
                                        Most Popular
                                    </span>
                                </div>

                                <div className="mb-6">
                                    <h3 className="text-xl font-bold text-primary mb-2 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[24px]">
                                            bolt
                                        </span>
                                        Pro Line
                                    </h3>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-5xl font-black text-white">$9</span>
                                        <span className="text-muted font-medium">/month</span>
                                    </div>
                                    <p className="text-sm text-primary/80 mt-2">
                                        Maximum speed & privacy.
                                    </p>
                                </div>

                                <div className="flex-grow flex flex-col gap-4 mb-8">
                                    {proTierFeatures.map((feature) => (
                                        <div
                                            key={feature.text}
                                            className={`flex items-center gap-3 text-sm text-white font-medium ${feature.highlight ? "text-primary font-bold" : ""
                                                }`}
                                        >
                                            <span className="material-symbols-outlined text-primary text-[20px]">
                                                check_circle
                                            </span>
                                            {feature.text}
                                        </div>
                                    ))}
                                </div>

                                <motion.button
                                    className="w-full h-12 rounded-lg bg-primary hover:brightness-110 text-obsidian font-bold text-sm transition-all shadow-[0_0_20px_rgba(39,191,241,0.3)] hover:shadow-[0_0_30px_rgba(39,191,241,0.5)]"
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    Start 14-Day Free Trial
                                </motion.button>
                                <p className="text-center text-xs text-muted mt-3">
                                    No credit card required for trial.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Multi-path Relaying Explanation */}
                <section className="relative z-10 py-24 bg-deep-space border-t border-border">
                    <div className="max-w-6xl mx-auto px-4 md:px-8">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div className="flex flex-col gap-8 order-2 lg:order-1">
                                <div>
                                    <div className="inline-block px-3 py-1 rounded bg-border-highlight text-muted text-xs font-bold uppercase tracking-wider mb-4 border border-border">
                                        Disktroline Architecture
                                    </div>
                                    <h2 className="text-3xl md:text-4xl font-bold mb-6 leading-tight">
                                        Why Pro is Faster:
                                        <br />
                                        <span className="text-primary">Multi-path Relaying</span>
                                    </h2>
                                    <p className="text-muted text-lg leading-relaxed">
                                        Standard connections route your data linearly through a
                                        single node, creating bottlenecks during peak hours.
                                    </p>
                                    <p className="text-muted text-lg leading-relaxed mt-4">
                                        <strong className="text-white">Pro Line</strong> utilizes
                                        our proprietary mesh network to split files into chunks.
                                        These chunks are routed through the fastest available paths
                                        simultaneously and reassembled at the destination, bypassing
                                        congestion entirely.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl bg-terminal-bg border border-border flex flex-col gap-3">
                                        <span className="material-symbols-outlined text-primary text-[28px]">
                                            share
                                        </span>
                                        <div>
                                            <h4 className="font-bold text-white mb-1">
                                                Parallel Routing
                                            </h4>
                                            <p className="text-sm text-muted">
                                                Data takes multiple routes to avoid network jams.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-terminal-bg border border-border flex flex-col gap-3">
                                        <span className="material-symbols-outlined text-primary text-[28px]">
                                            speed
                                        </span>
                                        <div>
                                            <h4 className="font-bold text-white mb-1">Low Latency</h4>
                                            <p className="text-sm text-muted">
                                                Access premium, priority-only relay nodes.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Multi-path Diagram */}
                            <div className="order-1 lg:order-2 relative">
                                <div className="relative w-full aspect-square max-w-[500px] mx-auto bg-terminal-bg rounded-2xl border border-border p-6 shadow-2xl flex items-center justify-center overflow-hidden">
                                    <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                                    <div className="relative w-full h-full flex items-center justify-between px-4">
                                        {/* Source Node */}
                                        <div className="z-20 flex flex-col items-center gap-2">
                                            <div className="w-12 h-12 rounded-full bg-white text-obsidian flex items-center justify-center font-bold shadow-lg ring-4 ring-white/10">
                                                A
                                            </div>
                                            <span className="text-xs text-muted font-mono">
                                                SOURCE
                                            </span>
                                        </div>

                                        {/* Connection Lines */}
                                        <div className="flex-1 px-8 relative h-32 flex flex-col justify-center gap-4">
                                            <div className="h-[2px] w-full bg-gradient-to-r from-muted via-muted to-muted opacity-30 relative" />
                                            <motion.div
                                                className="h-[2px] w-full bg-gradient-to-r from-primary/20 via-primary to-primary/20 relative shadow-[0_0_10px_rgba(39,191,241,0.5)]"
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{ duration: 1, delay: 0.5 }}
                                            />
                                            <motion.div
                                                className="h-[2px] w-full bg-gradient-to-r from-primary/20 via-primary to-primary/20 relative shadow-[0_0_10px_rgba(39,191,241,0.5)]"
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{ duration: 1, delay: 0.7 }}
                                            />
                                            <div className="h-[2px] w-full bg-gradient-to-r from-muted via-muted to-muted opacity-30 relative" />
                                        </div>

                                        {/* Destination Node */}
                                        <div className="z-20 flex flex-col items-center gap-2">
                                            <motion.div
                                                className="w-12 h-12 rounded-full bg-primary text-obsidian flex items-center justify-center font-bold shadow-[0_0_20px_rgba(39,191,241,0.6)]"
                                                animate={{ scale: [1, 1.05, 1] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                            >
                                                B
                                            </motion.div>
                                            <span className="text-xs text-primary font-mono">
                                                DEST
                                            </span>
                                        </div>
                                    </div>

                                    {/* Decorative Nodes */}
                                    <div className="absolute top-10 left-1/3 w-2 h-2 rounded-full bg-muted" />
                                    <div className="absolute bottom-12 right-1/3 w-2 h-2 rounded-full bg-muted" />
                                </div>
                                <div className="text-center mt-4 text-sm text-muted font-mono">
                                    Figure 1.0: Multi-path chunk distribution
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Trust Section */}
                <section className="py-16 px-4 border-t border-border bg-gradient-to-b from-background to-obsidian">
                    <div className="max-w-4xl mx-auto text-center">
                        <h3 className="text-white font-bold mb-10 text-xl">
                            Trusted by data-heavy teams worldwide
                        </h3>
                        <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                            <div className="flex items-center gap-2 text-white">
                                <span className="material-symbols-outlined text-[32px]">
                                    security
                                </span>
                                <span className="font-bold text-lg">SecureShare</span>
                            </div>
                            <div className="flex items-center gap-2 text-white">
                                <span className="material-symbols-outlined text-[32px]">
                                    cloud_sync
                                </span>
                                <span className="font-bold text-lg">CloudOps</span>
                            </div>
                            <div className="flex items-center gap-2 text-white">
                                <span className="material-symbols-outlined text-[32px]">
                                    encrypted
                                </span>
                                <span className="font-bold text-lg">LockBox</span>
                            </div>
                            <div className="flex items-center gap-2 text-white">
                                <span className="material-symbols-outlined text-[32px]">
                                    folder_zip
                                </span>
                                <span className="font-bold text-lg">ZipStream</span>
                            </div>
                        </div>
                    </div>
                </section>

                <Footer />

                {/* Mobile CTA */}
                <div className="md:hidden fixed bottom-0 left-0 w-full p-4 bg-terminal-bg border-t border-border z-50">
                    <button className="w-full h-12 rounded-lg bg-primary text-obsidian font-bold text-base shadow-lg">
                        Upgrade to Pro - $9/mo
                    </button>
                </div>
            </main>
        </>
    );
}
