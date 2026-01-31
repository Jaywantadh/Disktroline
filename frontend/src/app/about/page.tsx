"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Footer from "@/components/layout/Footer";

const features = [
    {
        icon: "share",
        decorIcon: "dns",
        title: "Decentralized Authority",
        description:
            "No single point of failure. Authority is distributed via a consensus mechanism that validates node integrity in real-time.",
    },
    {
        icon: "fingerprint",
        decorIcon: "verified_user",
        title: "Immutable Ledger",
        description:
            "Every chunk is cryptographically signed. Data integrity is guaranteed mathematically, not by trust.",
    },
    {
        icon: "rocket_launch",
        decorIcon: "bolt",
        title: "Edge Acceleration",
        description:
            "Intelligent caching at the edge reduces latency by up to 60%. Hot files are automatically replicated to high-demand zones.",
    },
];

export default function AboutPage() {
    return (
        <>
            <main className="flex flex-col items-center w-full pt-20">
                {/* Hero Section */}
                <section className="w-full max-w-7xl px-6 lg:px-12 py-20 flex flex-col items-center text-center">
                    <motion.div
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        v2.4.0 Stable Release
                    </motion.div>

                    <motion.h1
                        className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-6 max-w-4xl leading-tight"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        Engineering the <span className="text-primary">Mesh</span>
                    </motion.h1>

                    <motion.p
                        className="text-lg md:text-xl text-muted max-w-2xl mb-10 leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        We believe in a web where data serves the user, not the server. Our
                        architecture eliminates central points of failure through
                        cryptographic guarantees.
                    </motion.p>

                    <motion.div
                        className="flex flex-wrap gap-4 justify-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <motion.button
                            className="flex items-center justify-center rounded-lg h-12 px-8 bg-primary text-obsidian text-base font-bold hover:bg-opacity-90 transition-all"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            Read Whitepaper
                        </motion.button>
                        <motion.button
                            className="flex items-center justify-center rounded-lg h-12 px-8 bg-surface-dark text-white border border-border-highlight text-base font-bold hover:bg-border transition-all gap-2"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <span className="material-symbols-outlined text-[20px]">code</span>
                            View on GitHub
                        </motion.button>
                    </motion.div>
                </section>

                {/* Mission Grid */}
                <section className="w-full max-w-7xl px-6 lg:px-12 py-12">
                    <div className="border-t border-border w-full mb-12" />

                    <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-6">
                        <h2 className="text-3xl font-bold text-white tracking-tight">
                            Distributed Systems
                            <br />
                            <span className="text-muted">Philosophy</span>
                        </h2>
                        <p className="text-muted max-w-lg text-sm leading-relaxed">
                            Disktros is built on the principle of zero-knowledge architecture
                            and redundant availability. We don&apos;t just move files; we ensure
                            their survival across network partitions.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                className="group relative overflow-hidden rounded-xl bg-terminal-bg border border-border p-8 hover:border-primary/50 transition-colors"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * index }}
                            >
                                {/* Decorative Icon */}
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <span className="material-symbols-outlined text-6xl text-primary">
                                        {feature.decorIcon}
                                    </span>
                                </div>

                                {/* Icon Box */}
                                <div className="mb-6 size-12 rounded-lg bg-terminal-header flex items-center justify-center text-primary border border-border-highlight">
                                    <span className="material-symbols-outlined">
                                        {feature.icon}
                                    </span>
                                </div>

                                <h3 className="text-xl font-bold text-white mb-3">
                                    {feature.title}
                                </h3>
                                <p className="text-muted text-sm leading-relaxed">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Technical Specs Section */}
                <section className="w-full bg-deep-space border-y border-border py-20">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="flex items-center gap-3 mb-12">
                            <span className="material-symbols-outlined text-primary">
                                terminal
                            </span>
                            <h2 className="text-2xl font-bold text-white">
                                Technical Specifications
                            </h2>
                        </div>

                        {/* Parallel Sharding */}
                        <div className="flex flex-col lg:flex-row gap-12 mb-24">
                            <div className="flex-1 flex flex-col justify-center">
                                <div className="inline-block px-3 py-1 rounded bg-blue-900/30 border border-blue-800 text-blue-400 text-xs font-mono mb-4 w-fit">
                                    CORE PROTOCOL
                                </div>
                                <h3 className="text-3xl font-bold text-white mb-4">
                                    Parallel Sharding
                                </h3>
                                <p className="text-muted mb-6 leading-relaxed">
                                    Disktros splits files into 4MB chunks, hashed individually.
                                    These shards are distributed across the mesh using a modified
                                    Kademlia DHT. This ensures that even if 40% of nodes go
                                    offline, the file remains reconstructible via erasure coding.
                                </p>

                                {/* Math Formula Box */}
                                <div className="bg-terminal-bg p-6 rounded-lg border border-border relative overflow-hidden">
                                    <div className="absolute -right-10 -bottom-10 opacity-5">
                                        <span className="material-symbols-outlined text-9xl">
                                            functions
                                        </span>
                                    </div>
                                    <h4 className="text-sm font-bold text-muted mb-4 uppercase tracking-wider">
                                        Distribution Logic
                                    </h4>
                                    <div className="font-mono text-sm text-white bg-deep-space p-4 rounded border border-border">
                                        <span className="text-muted">
                      // Shard Target Node Calculation
                                        </span>
                                        <br />
                                        <span className="text-purple-400">Target_ID</span> ={" "}
                                        <span className="text-yellow-400">SHA256</span>(File_ID ⊕
                                        Chunk_Index){" "}
                                        <span className="text-primary">%</span> Network_Size
                                        <br />
                                        <br />
                                        <span className="text-muted">
                      // Erasure Coding Redundancy
                                        </span>
                                        <br />
                                        <span className="text-purple-400">Min_Shards</span> ={" "}
                                        <span className="text-green-400">⌈</span> Total_Shards / (1
                                        + Parity_Rate) <span className="text-green-400">⌉</span>
                                    </div>
                                </div>
                            </div>

                            {/* Terminal Window */}
                            <div className="flex-1 w-full lg:max-w-xl">
                                <div className="rounded-xl overflow-hidden bg-terminal-bg border border-border shadow-2xl">
                                    <div className="bg-terminal-header px-4 py-2 flex items-center justify-between border-b border-border">
                                        <div className="flex gap-2">
                                            <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                            <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                        </div>
                                        <div className="text-xs text-muted font-mono">
                                            shard_distributor.rs
                                        </div>
                                    </div>
                                    <div className="p-6 overflow-x-auto terminal-scroll font-mono text-xs sm:text-sm leading-relaxed">
                                        <pre>
                                            <code>
                                                <span className="syntax-keyword">pub fn</span>{" "}
                                                <span className="syntax-func">distribute_shards</span>
                                                (file: &amp;File, nodes: &amp;Vec&lt;Node&gt;) -&gt;{" "}
                                                <span className="syntax-keyword">Result</span>
                                                &lt;(), Error&gt; {"{"}
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-comment">
                          // Initialize Kademlia routing table
                                                </span>
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">let</span> dht =
                                                Kademlia::new(nodes);{"\n"}
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">for</span> (idx, chunk){" "}
                                                <span className="syntax-keyword">in</span> file.chunks.
                                                <span className="syntax-func">iter</span>().
                                                <span className="syntax-func">enumerate</span>() {"{"}
                                                {"\n"}
                                                {"        "}
                                                <span className="syntax-keyword">let</span> hash =
                                                crypto::<span className="syntax-func">blake3</span>
                                                (chunk);{"\n"}
                                                {"\n"}
                                                {"        "}
                                                <span className="syntax-comment">
                          // Find k-nearest nodes to chunk hash
                                                </span>
                                                {"\n"}
                                                {"        "}
                                                <span className="syntax-keyword">let</span> targets =
                                                dht.<span className="syntax-func">find_closest</span>
                                                (hash, <span className="syntax-num">20</span>);{"\n"}
                                                {"\n"}
                                                {"        "}
                                                <span className="syntax-keyword">match</span> net::
                                                <span className="syntax-func">multicast_shard</span>
                                                (chunk, targets).
                                                <span className="syntax-keyword">await</span> {"{"}
                                                {"\n"}
                                                {"            "}
                                                <span className="syntax-keyword">Ok</span>(_) =&gt;
                                                log::<span className="syntax-func">info</span>(
                                                <span className="syntax-string">
                                                    &quot;Shard { } deployed&quot;
                                                </span>
                                                , idx),{"\n"}
                                                {"            "}
                                                <span className="syntax-keyword">Err</span>(e) =&gt;{" "}
                                                <span className="syntax-keyword">return</span>{" "}
                                                <span className="syntax-keyword">Err</span>(e),{"\n"}
                                                {"        "}
                                                {"}"}
                                                {"\n"}
                                                {"    "}
                                                {"}"}
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">Ok</span>(())
                                                {"\n"}
                                                {"}"}
                                            </code>
                                        </pre>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Smart Squeeze */}
                        <div className="flex flex-col lg:flex-row-reverse gap-12">
                            <div className="flex-1 flex flex-col justify-center">
                                <div className="inline-block px-3 py-1 rounded bg-purple-900/30 border border-purple-800 text-purple-400 text-xs font-mono mb-4 w-fit">
                                    OPTIMIZATION
                                </div>
                                <h3 className="text-3xl font-bold text-white mb-4">
                                    Smart Squeeze™
                                </h3>
                                <p className="text-muted mb-6 leading-relaxed">
                                    Before transmission, data undergoes context-aware compression.
                                    Our algorithm identifies data types (JSON, Media, Binary) and
                                    applies the optimal compression dictionary, achieving up to
                                    40% smaller payloads than standard GZIP.
                                </p>

                                <ul className="space-y-4">
                                    <li className="flex items-start gap-3">
                                        <span className="material-symbols-outlined text-primary mt-0.5">
                                            check_circle
                                        </span>
                                        <div>
                                            <strong className="text-white block text-sm">
                                                Context Awareness
                                            </strong>
                                            <span className="text-muted text-sm">
                                                Detects mime-types at the byte level header.
                                            </span>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <span className="material-symbols-outlined text-primary mt-0.5">
                                            check_circle
                                        </span>
                                        <div>
                                            <strong className="text-white block text-sm">
                                                Zero-Copy Pipeline
                                            </strong>
                                            <span className="text-muted text-sm">
                                                Compression happens in-memory without disk I/O overhead.
                                            </span>
                                        </div>
                                    </li>
                                </ul>
                            </div>

                            {/* Terminal Window 2 */}
                            <div className="flex-1 w-full lg:max-w-xl">
                                <div className="rounded-xl overflow-hidden bg-terminal-bg border border-border shadow-2xl">
                                    <div className="bg-terminal-header px-4 py-2 flex items-center justify-between border-b border-border">
                                        <div className="flex gap-2">
                                            <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                            <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                        </div>
                                        <div className="text-xs text-muted font-mono">
                                            compression_worker.js
                                        </div>
                                    </div>
                                    <div className="p-6 overflow-x-auto terminal-scroll font-mono text-xs sm:text-sm leading-relaxed">
                                        <pre>
                                            <code>
                                                <span className="syntax-keyword">const</span>{" "}
                                                <span className="syntax-func">processStream</span> ={" "}
                                                <span className="syntax-keyword">async</span> (stream)
                                                =&gt; {"{"}
                                                {"\n"}
                                                {"  "}
                                                <span className="syntax-keyword">const</span> reader =
                                                stream.getReader();{"\n"}
                                                {"  "}
                                                <span className="syntax-keyword">const</span> context ={" "}
                                                <span className="syntax-keyword">new</span>{" "}
                                                CompressionContext();{"\n"}
                                                {"\n"}
                                                {"  "}
                                                <span className="syntax-keyword">while</span> (
                                                <span className="syntax-keyword">true</span>) {"{"}
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">const</span> {"{"}{" "}
                                                done, value {"}"} ={" "}
                                                <span className="syntax-keyword">await</span>{" "}
                                                reader.read();{"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">if</span> (done){" "}
                                                <span className="syntax-keyword">break</span>;{"\n"}
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-comment">
                          // Detect pattern frequency
                                                </span>
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">const</span> entropy =
                                                context.<span className="syntax-func">analyze</span>
                                                (value);{"\n"}
                                                {"\n"}
                                                {"    "}
                                                <span className="syntax-keyword">if</span> (entropy
                                                &lt; <span className="syntax-num">0.4</span>) {"{"}
                                                {"\n"}
                                                {"      "}
                                                <span className="syntax-comment">
                          // High redundancy, use dictionary encoding
                                                </span>
                                                {"\n"}
                                                {"      "}
                                                <span className="syntax-keyword">yield</span> context.
                                                <span className="syntax-func">squeezeDict</span>(value);
                                                {"\n"}
                                                {"    "}
                                                {"}"}{" "}
                                                <span className="syntax-keyword">else</span> {"{"}
                                                {"\n"}
                                                {"      "}
                                                <span className="syntax-comment">
                          // High entropy, fallback to Zstd
                                                </span>
                                                {"\n"}
                                                {"      "}
                                                <span className="syntax-keyword">yield</span> zstd.
                                                <span className="syntax-func">compress</span>(value,{" "}
                                                <span className="syntax-num">9</span>);{"\n"}
                                                {"    "}
                                                {"}"}
                                                {"\n"}
                                                {"  "}
                                                {"}"}
                                                {"\n"}
                                                {"}"};
                                            </code>
                                        </pre>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contributors Ticker */}
                <section className="w-full py-12 border-b border-border overflow-hidden">
                    <div className="text-center mb-8">
                        <p className="text-sm font-bold text-muted uppercase tracking-widest">
                            Built by engineers from
                        </p>
                    </div>
                    <div className="flex justify-center gap-12 md:gap-24 opacity-40 grayscale flex-wrap px-6">
                        <div className="text-xl font-black font-display text-white">
                            CRYPTO<span className="font-light">LABS</span>
                        </div>
                        <div className="text-xl font-bold font-mono text-white">0xAuth</div>
                        <div className="text-xl font-black italic text-white">
                            NET<span className="text-primary">MESH</span>
                        </div>
                        <div className="text-xl font-bold text-white tracking-widest">
                            SOLIDITY
                        </div>
                        <div className="text-xl font-bold text-white font-mono">
                            {"{"}RUST_FOUNDATION{"}"}
                        </div>
                    </div>
                </section>

                <Footer />
            </main>
        </>
    );
}
