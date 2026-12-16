"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export interface SlideTabItem {
  label: string;
  href: string;
  active?: boolean;
}

interface CursorPosition {
  left: number;
  width: number;
  opacity: number;
}

export function SlideTabs({ items }: { items: SlideTabItem[] }) {
  const [position, setPosition] = useState<CursorPosition>({
    left: 0,
    width: 0,
    opacity: 0,
  });
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  return (
    <ul
      onMouseLeave={() => {
        setPosition(pv => ({ ...pv, opacity: 0 }));
        setHoveredHref(null);
      }}
      className="relative mx-auto flex w-fit items-center rounded-full bg-transparent p-1"
    >
      {items.map(item => (
        <Tab
          key={item.href}
          href={item.href}
          active={item.active}
          hovered={hoveredHref === item.href}
          setHoveredHref={setHoveredHref}
          setPosition={setPosition}
        >
          {item.label}
        </Tab>
      ))}
      <Cursor position={position} />
    </ul>
  );
}

function Tab({
  children,
  href,
  active,
  hovered,
  setHoveredHref,
  setPosition,
}: {
  children: React.ReactNode;
  href: string;
  active?: boolean;
  hovered: boolean;
  setHoveredHref: (href: string | null) => void;
  setPosition: React.Dispatch<React.SetStateAction<CursorPosition>>;
}) {
  const ref = useRef<HTMLLIElement>(null);

  return (
    <li
      ref={ref}
      onMouseEnter={() => {
        if (!ref.current) return;
        const { width } = ref.current.getBoundingClientRect();
        setHoveredHref(href);
        setPosition({
          left: ref.current.offsetLeft,
          width,
          opacity: 1,
        });
      }}
      className="relative z-10 block cursor-pointer"
    >
      <Link
        href={href}
        className={`relative block px-4 py-1.5 text-sm font-bold tracking-tight transition-colors duration-200 md:px-5 md:py-2 md:text-[15px] ${
          hovered ? "text-[#fffbef]" : "text-[#251477]"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}

function Cursor({ position }: { position: CursorPosition }) {
  return (
    <motion.li
      aria-hidden="true"
      animate={{ ...position }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="pointer-events-none absolute z-0 h-8 rounded-full bg-[#251477] md:h-9"
    />
  );
}
