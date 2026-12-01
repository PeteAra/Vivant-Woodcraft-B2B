"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/site";
import { Button } from "@/components/ui/Button";

export function Header() {
  const pathname = usePathname();
  const overlay = pathname !== "/contact";
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const solid = !overlay || scrolled || open;
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    x: number;
    y: number;
    locked: "h" | "v" | null;
    lastX: number;
    lastT: number;
    velocity: number;
  } | null>(null);
  const ignoreClick = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return;
    }
    const id = window.setTimeout(() => {
      document.body.style.overflow = "";
    }, 320);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const closeMenu = () => setOpenPath(null);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (!open) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      locked: null,
      lastX: event.clientX,
      lastT: event.timeStamp,
      velocity: 0,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      current.locked = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
    }
    if (current.locked !== "h") return;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const dt = event.timeStamp - current.lastT;
    if (dt > 0) current.velocity = (event.clientX - current.lastX) / dt;
    current.lastX = event.clientX;
    current.lastT = event.timeStamp;
    setDragging(true);
    setOffset(Math.max(0, dx));
  };

  const onPointerUp = () => {
    const current = drag.current;
    drag.current = null;
    if (!current || current.locked !== "h") {
      setDragging(false);
      setOffset(0);
      return;
    }
    const distance = Math.max(0, current.lastX - current.x);
    ignoreClick.current = distance > 8;
    if (ignoreClick.current) {
      window.setTimeout(() => {
        ignoreClick.current = false;
      }, 350);
    }
    setDragging(false);
    setOffset(0);
    if (distance > 72 || current.velocity > 0.45) closeMenu();
  };

  const onMenuClick = (event: React.MouseEvent) => {
    if (!ignoreClick.current) return;
    event.preventDefault();
    event.stopPropagation();
    ignoreClick.current = false;
  };

  const brand = solid ? "text-ink" : "text-bg-elevated";
  const link = solid
    ? "text-ink-muted hover:text-ink"
    : "text-bg-elevated/80 hover:text-bg-elevated";

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid ? "border-b border-border bg-bg/95 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="relative z-10 mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:h-20 lg:px-8">
        <Link
          href="/"
          className="relative inline-flex h-14 w-[6.3rem] shrink-0 items-center md:h-[4.5rem] md:w-[8.1rem]"
          aria-label={siteConfig.name}
          onClick={() => setOpenPath(null)}
        >
          <Image
            src="/images/logo.png"
            alt=""
            fill
            priority
            sizes="130px"
            className={`object-contain object-left transition-opacity duration-300 ${
              solid ? "opacity-100" : "opacity-0"
            }`}
          />
          <Image
            src="/images/logo-mark-white.png"
            alt=""
            fill
            priority
            sizes="130px"
            className={`object-contain object-left transition-opacity duration-300 ${
              solid ? "opacity-0" : "opacity-100"
            }`}
          />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {siteConfig.nav.map((item) => {
            const active =
              item.href === "/portfolio"
                ? pathname.startsWith("/portfolio")
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative text-sm tracking-wide transition-colors ${link}`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-2 left-0 h-px w-full origin-left bg-wood transition-transform duration-300 motion-reduce:transition-none ${
                    active
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100! group-focus-visible:scale-x-100!"
                  }`}
                />
              </Link>
            );
          })}
          <Button
            href="/contact"
            variant={solid ? "primary" : "light"}
            className="!px-5 !py-2.5 text-xs uppercase tracking-[0.16em]"
          >
            Discuss a Project
          </Button>
        </nav>

        <button
          type="button"
          className={`inline-flex size-11 items-center justify-center transition-colors duration-300 lg:hidden ${brand}`}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpenPath(open ? null : pathname)}
        >
          <span className="relative block h-[14px] w-5" aria-hidden="true">
            <span
              className={`absolute left-0 top-0 h-[1.5px] w-5 rounded-full bg-current transition duration-300 motion-reduce:transition-none ${
                open ? "translate-y-[6.25px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[6.25px] h-[1.5px] w-5 rounded-full bg-current transition duration-300 motion-reduce:transition-none ${
                open ? "scale-x-0 opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[12.5px] h-[1.5px] w-5 rounded-full bg-current transition duration-300 motion-reduce:transition-none ${
                open ? "-translate-y-[6.25px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>
    </header>

      <nav
        id="mobile-nav"
        aria-label="Mobile"
        aria-hidden={!open}
        inert={!open}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onMenuClick}
        className={`fixed inset-x-0 top-16 bottom-0 z-40 touch-pan-y bg-bg px-6 pb-10 pt-6 shadow-[-24px_0_40px_rgba(28,25,23,0.12)] lg:hidden md:top-20 ${
          dragging
            ? ""
            : "transition-transform duration-300 ease-out motion-reduce:transition-none"
        } ${open ? "" : "pointer-events-none"}`}
        style={{
          transform: open ? `translateX(${offset}px)` : "translateX(100%)",
        }}
      >
        <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
          {[{ label: "Home", href: "/" }, ...siteConfig.nav].map((item) => {
            const active =
              item.href === "/portfolio"
                ? pathname.startsWith("/portfolio")
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`w-fit py-2 font-display text-4xl underline decoration-1 underline-offset-8 transition-colors hover:text-walnut hover:decoration-walnut focus-visible:text-walnut focus-visible:decoration-walnut ${
                  active ? "text-walnut decoration-walnut" : "text-ink decoration-transparent"
                }`}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            );
          })}
          <Button href="/contact" className="mt-6" onClick={closeMenu}>
            Discuss a Project
          </Button>
        </div>
      </nav>
    </>
  );
}
