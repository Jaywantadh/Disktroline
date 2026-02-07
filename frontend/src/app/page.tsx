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

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Disktroline",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "description": "Free P2P file transfer directly between browsers. No servers, no storage, just speed.",
    "author": {
      "@type": "Person",
      "name": "Jaywant Adhau",
      "url": "https://jaywant.vercel.app/"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex flex-col items-center w-full">
        {/* Hero Section with GIF Background */}
        <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
          {/* GIF Background */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img
              src="/hero-animation.gif"
              alt="Animated Database"
              className="w-full h-[120%] object-cover object-bottom scale-110"
              style={{ objectPosition: 'center 80%' }}
            />
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-obsidian/60" />
            {/* Gradient Overlay - stronger at top to hide any static area */}
            <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-transparent to-obsidian/80" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl">
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/40 bg-obsidian/60 backdrop-blur-md text-primary text-xs font-bold uppercase tracking-widest mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="size-2 rounded-full bg-primary animate-pulse" />
              v2.4.0 Stable Release
            </motion.div>

            <motion.h1
              className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white mb-6 leading-[0.9] drop-shadow-2xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              Engineering the{" "}
              <span className="text-primary text-glow">Mesh</span>
            </motion.h1>

            <motion.div
              className="text-lg md:text-xl text-white/80 max-w-2xl mb-10 leading-relaxed drop-shadow-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <p className="text-2xl md:text-3xl font-black text-white mb-4 uppercase tracking-wider">
                F*CK DATA COMPANIES!
              </p>
              <p>
                We don&apos;t believe in collecting shit, We make shit happen.
                We believe in a web where data serves the user, not the server.
              </p>
            </motion.div>

            <motion.div
              className="flex flex-wrap gap-4 justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Link href="/transfer">
                <motion.button
                  className="flex items-center justify-center rounded-lg h-14 px-10 bg-primary text-obsidian text-base font-bold hover:shadow-[0_0_40px_rgba(39,191,241,0.6)] transition-all gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="material-symbols-outlined text-[22px]">swap_horiz</span>
                  Start Transfer
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>


        {/* How It Works - Fun Visual Section */}
        <section className="w-full py-20 bg-deep-space">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                How This Magic Works
              </h2>
              <p className="text-lg text-muted max-w-xl mx-auto">
                No PhD required. Here&apos;s how we move your files without Big Tech snooping.
              </p>
            </motion.div>

            {/* Feature 1: Direct Connection */}
            <motion.div
              className="relative mb-24"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <div className="flex flex-col lg:flex-row items-center gap-12">
                {/* Visual */}
                <div className="flex-1 flex justify-center">
                  <div className="relative w-80 h-60">
                    {/* Your Device */}
                    <motion.div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-24 h-32 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 border-2 border-primary flex flex-col items-center justify-center gap-2"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <span className="material-symbols-outlined text-4xl text-primary">smartphone</span>
                      <span className="text-xs text-primary font-bold">YOU</span>
                    </motion.div>

                    {/* Direct Line */}
                    <div className="absolute left-28 top-1/2 w-24 h-1 bg-gradient-to-r from-primary via-white to-primary overflow-hidden">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent"
                        animate={{ x: [-100, 100] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    </div>
                    <motion.span
                      className="absolute left-32 top-1/2 -translate-y-8 text-2xl"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      ⚡
                    </motion.span>

                    {/* Friend's Device */}
                    <motion.div
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-24 h-32 rounded-xl bg-gradient-to-br from-green-500/30 to-green-500/10 border-2 border-green-500 flex flex-col items-center justify-center gap-2"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                    >
                      <span className="material-symbols-outlined text-4xl text-green-500">laptop_mac</span>
                      <span className="text-xs text-green-500 font-bold">FRIEND</span>
                    </motion.div>

                    {/* No Cloud X */}
                    <motion.div
                      className="absolute left-1/2 -translate-x-1/2 -top-4 flex flex-col items-center"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                    >
                      <div className="relative">
                        <span className="material-symbols-outlined text-4xl text-red-400/50">cloud</span>
                        <span className="absolute inset-0 flex items-center justify-center text-4xl text-red-500 font-black">✕</span>
                      </div>
                      <span className="text-xs text-red-400 mt-1">No middleman!</span>
                    </motion.div>
                  </div>
                </div>

                {/* Text */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-bold mb-4">
                    <span className="material-symbols-outlined text-[18px]">link</span>
                    DIRECT CONNECTION
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-4">
                    Your Device → Their Device
                  </h3>
                  <p className="text-muted text-lg leading-relaxed">
                    <strong className="text-white">No cloud. No server. No storage.</strong> Your file travels directly
                    from your device to theirs. Like handing someone a USB stick, but over the internet.
                    Google can&apos;t see it. Amazon can&apos;t see it. <span className="text-primary">Nobody</span> can see it.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Feature 2: File Slicing */}
            <motion.div
              className="relative mb-24"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <div className="flex flex-col lg:flex-row-reverse items-center gap-12">
                {/* Visual - File Slicing Animation */}
                <div className="flex-1 flex justify-center">
                  <div className="relative w-80 h-64">
                    {/* Original File */}
                    <motion.div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-20 rounded-lg bg-gradient-to-br from-yellow-500/30 to-yellow-500/10 border-2 border-yellow-500 flex items-center justify-center"
                      animate={{ x: [0, 20, 0] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      <span className="material-symbols-outlined text-3xl text-yellow-500">folder_zip</span>
                    </motion.div>

                    {/* Slicing Arrow */}
                    <motion.span
                      className="absolute left-20 top-1/2 -translate-y-1/2 material-symbols-outlined text-primary text-3xl"
                      animate={{ x: [0, 10, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      arrow_forward
                    </motion.span>

                    {/* Sliced Pieces */}
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={i}
                        className="absolute w-8 h-10 rounded bg-gradient-to-br from-primary/40 to-primary/20 border border-primary flex items-center justify-center text-xs text-primary font-bold"
                        style={{
                          left: `${120 + (i % 3) * 40}px`,
                          top: `${60 + Math.floor(i / 3) * 50}px`
                        }}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        animate={{
                          y: [0, -3, 0],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.1 * i }}
                      >
                        #{i + 1}
                      </motion.div>
                    ))}

                    {/* Pizza Emoji for fun */}
                    <div className="absolute right-0 bottom-0 text-4xl opacity-50">🍕</div>
                    <span className="absolute right-0 bottom-12 text-xs text-muted italic">Like slicing a pizza!</span>
                  </div>
                </div>

                {/* Text */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-sm font-bold mb-4">
                    <span className="material-symbols-outlined text-[18px]">content_cut</span>
                    SMART SLICING
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-4">
                    Big Files? We Slice &apos;Em!
                  </h3>
                  <p className="text-muted text-lg leading-relaxed">
                    Sending a 10GB video? We cut it into <strong className="text-white">tiny pieces</strong> and
                    send them all at once through different routes. Think of it like ordering 5 pizzas
                    from 5 different delivery guys – <span className="text-yellow-400">way faster</span> than waiting for one slow dude.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Feature 3: Encryption */}
            <motion.div
              className="relative mb-24"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <div className="flex flex-col lg:flex-row items-center gap-12">
                {/* Visual - Lock Animation */}
                <div className="flex-1 flex justify-center">
                  <div className="relative w-80 h-60">
                    {/* Envelope going in */}
                    <motion.div
                      className="absolute left-0 top-1/2 -translate-y-1/2"
                      animate={{ x: [0, 60, 60, 0], opacity: [1, 1, 0, 0, 1] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      <span className="text-5xl">📄</span>
                    </motion.div>

                    {/* Lock Box */}
                    <motion.div
                      className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-24 h-28 rounded-xl bg-gradient-to-br from-purple-500/30 to-purple-500/10 border-2 border-purple-500 flex flex-col items-center justify-center overflow-hidden"
                      animate={{ boxShadow: ["0 0 0px #a855f7", "0 0 30px #a855f7", "0 0 0px #a855f7"] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <motion.span
                        className="material-symbols-outlined text-5xl text-purple-500"
                        animate={{ rotateY: [0, 180, 360] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        lock
                      </motion.span>
                    </motion.div>

                    {/* Encrypted coming out */}
                    <motion.div
                      className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1"
                      animate={{ x: [60, 0, 0, 60], opacity: [0, 0, 1, 1, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      <span className="text-3xl">🔐</span>
                      <div className="font-mono text-xs text-purple-400 bg-purple-500/20 px-2 py-1 rounded">
                        a7x#9...
                      </div>
                    </motion.div>

                    {/* Hacker getting rejected */}
                    <motion.div
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <span className="text-3xl">🦹</span>
                      <span className="text-xs text-red-400">hackers say: 😭</span>
                    </motion.div>
                  </div>
                </div>

                {/* Text */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-sm font-bold mb-4">
                    <span className="material-symbols-outlined text-[18px]">encrypted</span>
                    FORT KNOX MODE
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-4">
                    Locked Tighter Than Your Ex&apos;s DMs
                  </h3>
                  <p className="text-muted text-lg leading-relaxed">
                    Every file gets <strong className="text-white">scrambled into gibberish</strong> before it leaves your device.
                    Even if a hacker intercepts it, all they see is <span className="text-purple-400 font-mono">a7x#9$Kp...</span>
                    Only your friend has the key to unscramble it. Military-grade encryption, but <em>actually fun!</em>
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Feature 4: Speed */}
            <motion.div
              className="relative"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <div className="flex flex-col lg:flex-row-reverse items-center gap-12">
                {/* Visual - Speed Comparison */}
                <div className="flex-1 flex justify-center">
                  <div className="relative w-80 h-64">
                    {/* Cloud Way - Slow */}
                    <div className="absolute top-4 left-0 right-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-red-400 w-24">☁️ Cloud way</span>
                        <div className="flex-1 h-3 bg-red-500/20 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-red-500 rounded-full"
                            initial={{ width: "10%" }}
                            animate={{ width: "40%" }}
                            transition={{ duration: 5, repeat: Infinity }}
                          />
                        </div>
                        <span className="text-xs text-red-400">😴</span>
                      </div>
                      <span className="text-xs text-muted ml-24">Upload → Server → Download... zzz</span>
                    </div>

                    {/* Direct Way - Fast */}
                    <div className="absolute top-20 left-0 right-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-green-400 w-24">⚡ Our way</span>
                        <div className="flex-1 h-3 bg-green-500/20 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-green-500 rounded-full"
                            initial={{ width: "10%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          />
                        </div>
                        <span className="text-xs text-green-400">🚀</span>
                      </div>
                      <span className="text-xs text-green-400 ml-24">Direct transfer = ZOOOOM!</span>
                    </div>

                    {/* Fun stats */}
                    <motion.div
                      className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <div className="text-5xl font-black text-primary">3X</div>
                      <div className="text-sm text-muted">faster on average</div>
                    </motion.div>
                  </div>
                </div>

                {/* Text */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm font-bold mb-4">
                    <span className="material-symbols-outlined text-[18px]">bolt</span>
                    STUPID FAST
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-4">
                    Why Wait? Life&apos;s Too Short
                  </h3>
                  <p className="text-muted text-lg leading-relaxed">
                    Traditional file sharing: Upload to cloud → Wait → Download from cloud.
                    <strong className="text-white"> That&apos;s 2x the data transfer for no reason!</strong> We skip the middleman
                    entirely. Your file goes <span className="text-green-400">straight to your friend</span> at maximum speed.
                    No upload. No wait. Just send.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>


        {/* About the Architect Section */}
        <section className="w-full py-24 bg-surface-dark/30 border-y border-white/5 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/3 pointer-events-none" />

          <div className="max-w-6xl mx-auto px-6 relative z-10">
            <div className="flex flex-col lg:flex-row gap-16 items-start">

              {/* Left Column: Photo & Identity */}
              <motion.div
                className="flex-shrink-0 w-full lg:w-1/3 flex flex-col gap-6"
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="relative group mx-auto lg:mx-0 w-full max-w-sm">
                  <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50"></div>
                  <img
                    src="/jaywant.jpg"
                    alt="Jaywant Adhau"
                    className="relative w-full aspect-[3/4] object-cover rounded-2xl border border-white/10 shadow-2xl grayscale hover:grayscale-0 transition-all duration-500"
                  />

                </div>

                <div className="text-center lg:text-left">
                  <p className="text-red-500/90 font-mono text-[10px] md:text-xs font-black uppercase tracking-widest mb-1 animate-pulse">
                    The Motherf*cker broke ass loner who built this system
                  </p>
                  <h2 className="text-4xl font-black text-white mb-2">Jaywant Adhau</h2>
                  <p className="text-primary font-bold tracking-wide uppercase text-sm mb-6">Architect & Founder</p>

                  {/* Comical Status Box */}
                  <div className="mb-6 p-4 bg-obsidian/80 border border-white/10 rounded-xl relative overflow-hidden group hover:border-pink-500/50 transition-all shadow-lg mx-auto lg:mx-0 max-w-sm">
                    <div className="flex items-start gap-4 text-left">
                      <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">🥀</span>
                      <div>
                        <h4 className="text-white text-xs font-bold uppercase mb-1 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                          Critical System Alert
                        </h4>
                        <p className="text-sm text-gray-400 leading-snug">
                          This architect is <strong className="text-white">Single</strong> and urgently needs:
                          <ul className="list-disc list-inside mt-2 text-xs font-mono space-y-1">
                            <li className="text-green-400">A Job (Server bills &gt; Bank balance)</li>
                            <li className="text-pink-400">A Love Partner (I need a life)</li>
                            <li className="text-white font-bold italic opacity-60">...Accepting Both immediately.</li>
                          </ul>
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-muted leading-relaxed text-sm">
                    I craft products, web solutions, & technology that matters.
                    Founder of <span className="text-white font-semibold">Disktros Technologies & Solutions</span>.
                  </p>

                  <div className="mt-8">
                    <a href="https://jaywant.vercel.app/" target="_blank" rel="noopener noreferrer">
                      <motion.button
                        className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-primary to-blue-600 p-[1px] shadow-[0_0_20px_rgba(39,191,241,0.3)] hover:shadow-[0_0_40px_rgba(39,191,241,0.6)] transition-all duration-300"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
                        <div className="relative flex items-center justify-center gap-2 h-full bg-obsidian rounded-xl px-6 py-3 hover:bg-obsidian/90 transition-colors">
                          <span className="text-white font-bold group-hover:text-primary transition-colors">View Portfolio</span>
                          <span className="material-symbols-outlined text-white group-hover:translate-x-1 group-hover:text-primary transition-all">arrow_forward</span>
                        </div>
                      </motion.button>
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* Right Column: Bio & Projects */}
              <motion.div
                className="flex-1"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                <div className="prose prose-invert max-w-none text-lg text-muted/90 mb-16">
                  <p className="mb-6">
                    Where others see complexity, I see opportunity. Where others build features, I architect systems that scale.
                    My journey started with a simple curiosity about how systems communicate and evolved into a relentless pursuit
                    of building technology that pushes boundaries. Every product I create carries a piece of that original wonder,
                    the belief that <span className="text-primary/90">elegant code can solve impossible problems.</span>
                  </p>
                  <p>
                    When I'm not architecting distributed systems or debugging network protocols, you'll find me exploring
                    the intersection of performance and simplicity. Because the best solutions are the ones that feel inevitable in hindsight.
                  </p>
                </div>

                <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                  <span className="w-8 h-1 bg-primary rounded-full"></span>
                  Other Explorations
                </h3>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Project 1: DisktroByte */}
                  <a href="https://github.com/Jaywantadh/DisktroByte" target="_blank" rel="noopener noreferrer" className="group">
                    <motion.div
                      className="h-full glass-card p-6 rounded-xl border border-white/5 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
                      whileHover={{ backgroundColor: "rgba(39, 191, 241, 0.05)" }}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span className="material-symbols-outlined text-4xl text-primary group-hover:scale-110 transition-transform">enhanced_encryption</span>
                        <span className="material-symbols-outlined text-white/20 -rotate-45 group-hover:text-primary group-hover:rotate-0 transition-all">arrow_outward</span>
                      </div>
                      <h4 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">DisktroByte</h4>
                      <p className="text-sm text-muted mb-4 line-clamp-3">
                        Lightweight, high-performance, enterprise-ready P2P distributed file system.
                        Secure, fast, compressed and decentralized file sharing.
                      </p>
                      <div className="flex gap-2 text-xs font-mono text-primary/60">
                        <span className="px-2 py-1 bg-primary/10 rounded">P2P</span>
                        <span className="px-2 py-1 bg-primary/10 rounded">Distributed</span>
                      </div>
                    </motion.div>
                  </a>

                  {/* Project 2: Disktronet */}
                  <a href="https://disktronet-documentation.vercel.app/" target="_blank" rel="noopener noreferrer" className="group">
                    <motion.div
                      className="h-full glass-card p-6 rounded-xl border border-white/5 hover:border-green-400/50 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
                      whileHover={{ backgroundColor: "rgba(74, 222, 128, 0.05)" }}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span className="material-symbols-outlined text-4xl text-green-400 group-hover:scale-110 transition-transform">hub</span>
                        <span className="material-symbols-outlined text-white/20 -rotate-45 group-hover:text-green-400 group-hover:rotate-0 transition-all">arrow_outward</span>
                      </div>
                      <h4 className="text-xl font-bold text-white mb-2 group-hover:text-green-400 transition-colors">Disktronet</h4>
                      <p className="text-sm text-muted mb-4 line-clamp-3">
                        Modular P2P connectivity toolkit. Provides identity, discovery, transport orchestration,
                        NAT traversal, and relay capabilities.
                      </p>
                      <div className="flex gap-2 text-xs font-mono text-green-400/60">
                        <span className="px-2 py-1 bg-green-400/10 rounded">Toolkit</span>
                        <span className="px-2 py-1 bg-green-400/10 rounded">Protocol</span>
                      </div>
                    </motion.div>
                  </a>
                </div>

              </motion.div>
            </div>
          </div>
        </section>

        {/* Simple CTA before footer */}
        <section className="w-full py-20">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
                Ready to Try?
              </h2>
              <p className="text-lg text-muted mb-8">
                No sign up needed for basic transfers. Just click and go.
              </p>
              <Link href="/transfer">
                <motion.button
                  className="inline-flex items-center gap-3 px-10 py-5 bg-primary text-obsidian text-xl font-bold rounded-xl hover:shadow-[0_0_50px_rgba(39,191,241,0.5)] transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="material-symbols-outlined text-[28px]">rocket_launch</span>
                  Start Your First Transfer
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>


        <Footer />
      </main >
    </>
  );
}
