
import { Image } from "lucide-react";
import "../styles/Header.css";

function Header() {
    return (
        <header className="header">
            <div className="header-inner">
                <a href="/" className="brand">
                    <div className="brand-icon">
                        <Image size={21} />
                    </div>

                    <span>
                        niyo<span className="brand-highlight">.</span>
                    </span>
                </a>

                <div className="header-label">
                    Image Optimizer
                </div>
            </div>
        </header>
    );
}

export default Header;
