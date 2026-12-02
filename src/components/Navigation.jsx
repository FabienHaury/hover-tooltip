
import { useState } from "react";
import { Menu, X, Zap } from "lucide-react";

const links = [
    { id: "introduction", label: "Introduction" },
    { id: "bigPicture", label: "Big Picture" },
    { id: "fossil", label: "Fossil Energy" },
    { id: "nuclear", label: "Nuclear Energy" },
    { id: "renewable", label: "Renewables" },
    { id: "world-map", label: "World Map" },
];

export default function Navigation() {
    const [open, setOpen] = useState(false);

    const navigate = (id) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
        });

        setOpen(false);
    };

    return (
        <nav className="navigation">
            <div className="nav-inner">
                <button
                    className="brand"
                    onClick={() => navigate("introduction")}
                >
                    <Zap size={21} />
                    ENERGY<span>TODAY</span>
                </button>

                <div className={`nav-links ${open ? "nav-open" : ""}`}>
                    {links.map((link) => (
                        <button
                            key={link.id}
                            onClick={() => navigate(link.id)}
                        >
                            {link.label}
                        </button>
                    ))}
                </div>

                <button
                    className="mobile-menu"
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle navigation"
                    aria-expanded={open}
                >
                    {open ? <X /> : <Menu />}
                </button>
            </div>
        </nav>
    );
}
