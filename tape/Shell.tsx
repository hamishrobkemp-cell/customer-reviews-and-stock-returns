import React from "react";
import { JIN_PAPER } from "./model";
export default function Shell({
  tab,
  open,
  nav: NAV,
  children,
}: {
  tab: number;
  open: (n: number) => void;
  nav: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="tt">
      <header>
        <div className="bound bar">
          <button
            className="brand"
            onClick={() => open(0)}
            aria-label="Research home"
          >
            <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M3 13h14v13l-6 9H5l5-9H3zm19-8h14v16l-6 9h-6l5-9h-7z"
              />
              <path
                d="M10 8v9M29 1v8"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>{" "}
            Customer Reviews &amp; Stock Returns
          </button>
          <nav>
            {NAV.map((k, i) => (
              <button
                key={k}
                aria-current={i === tab ? "page" : undefined}
                onClick={() => open(i)}
              >
                {k}
              </button>
            ))}
          </nav>
          <div className="name">Hamish Kemp</div>
        </div>
      </header>
      <main key={tab} className="bound">
        {children}
      </main>
      <footer className="bound">
        <span>Hamish Kemp · Northeastern University</span>
        <a href={JIN_PAPER} target="_blank" rel="noopener noreferrer">
          Jin’s original study (2023) ↗
        </a>
      </footer>
    </div>
  );
}
