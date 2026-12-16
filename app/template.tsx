"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const ROUTE_ORDER = ["/", "/flavours", "/story", "/delivery", "/contact", "/checkout"];

function getOrder(path: string) {
  if (path.startsWith("/flavours/")) return 1.5;
  const idx = ROUTE_ORDER.indexOf(path);
  return idx === -1 ? 99 : idx;
}

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const dir =
    prevPathRef.current !== null && getOrder(pathname) < getOrder(prevPathRef.current)
      ? "left"
      : "right";

  useEffect(() => {
    prevPathRef.current = pathname;
  }, [pathname]);

  return (
    <div key={pathname} className={dir === "left" ? "page-slide-left" : "page-slide-right"}>
      {children}
    </div>
  );
}
