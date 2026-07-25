"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const navItems = [
    { label: "Home", href: "/" },
    // { label: "Generate", href: "/generate" },
    // { label: "Dashboard", href: "/dashboard" },
    // { label: "Settings", href: "/settings" },
  ];

  return (
    <nav>
      <h1 style={{ fontSize: "1.5rem", fontWeight: "700" }}>LexiSmithAI</h1>
      <div>
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <span
              style={{
                marginLeft: "1rem",
                fontWeight: pathname === item.href ? "700" : "500",
                borderBottom: pathname === item.href ? "2px solid #4cd137" : "none",
              }}
            >
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
