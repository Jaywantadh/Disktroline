import Link from "next/link";

const footerLinks = {
    product: [
        { href: "/transfer", label: "Features" },
        { href: "/pricing", label: "Pricing" },
        { href: "#", label: "API" },
    ],
    company: [
        { href: "/about", label: "About" },
        { href: "#", label: "Blog" },
        { href: "#", label: "Careers" },
    ],
    legal: [
        { href: "#", label: "Privacy" },
        { href: "#", label: "Terms" },
        { href: "#", label: "Status" },
    ],
};

export default function Footer() {
    return (
        <footer className="border-t border-border bg-obsidian py-12 px-8">
            <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-start gap-8">
                {/* Brand */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-white">
                        <span className="material-symbols-outlined text-primary">hub</span>
                        <h2 className="text-lg font-bold">Disktroline</h2>
                    </div>
                    <p className="text-muted text-sm max-w-[240px]">
                        High-performance P2P file sharing for the modern web.
                    </p>
                </div>

                {/* Links */}
                <div className="flex gap-16 flex-wrap">
                    <div className="flex flex-col gap-3">
                        <h4 className="text-white font-bold text-sm">Product</h4>
                        {footerLinks.product.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className="text-muted text-sm hover:text-primary transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3">
                        <h4 className="text-white font-bold text-sm">Company</h4>
                        {footerLinks.company.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className="text-muted text-sm hover:text-primary transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3">
                        <h4 className="text-white font-bold text-sm">Legal</h4>
                        {footerLinks.legal.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className="text-muted text-sm hover:text-primary transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Copyright */}
            <div className="max-w-[1200px] mx-auto mt-12 pt-8 border-t border-border text-center md:text-left text-xs text-muted">
                © {new Date().getFullYear()} Disktros Inc. All rights reserved.
            </div>
        </footer>
    );
}
