"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { BagIcon, BurgerIcon, CloseIcon } from "./icons";
import Logo from "./Logo";
import { useCart } from "@/lib/cart-context";
import type { NavCategory } from "@/lib/types";

export default function SiteChrome({ categories }: { categories: NavCategory[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { count } = useCart();
  const burger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const drawer = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    // React 18 does not pass the `inert` attribute through, so set it by hand: keeps the closed drawer out of tab order
    drawer.current?.toggleAttribute("inert", !open);
  }, [open]);
  useEffect(() => {
    if (open) {
      closeBtn.current?.focus();
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
    if (wasOpen.current) burger.current?.focus();
  }, [open]);
  useEffect(() => {
    wasOpen.current = open;
  }, [open]);

  const isOn = (href: string) => pathname === href;

  return (
    <>
      <div className="note">אתר פרפר סגול · גרסה בבדיקות</div>

      <header className="site">
        <div className="wrap mheader">
          <Link className="mlogo" href="/">
            <Logo height={52} />
          </Link>
          <nav className="topnav" aria-label="ראשי">
            {categories.map((c) => (
              <div className="tn-item" key={c.id}>
                <Link href={`/c/${c.id}`} className={isOn(`/c/${c.id}`) ? "on" : ""}>
                  {c.name}
                </Link>
                {c.subs.length > 0 && (
                  <div className="tn-drop">
                    {c.subs.map((sub) =>
                      sub.children?.length ? (
                        <div className="tn-sub" key={sub.id}>
                          <Link href={`/c/${c.id}/${sub.id}`}>
                            {sub.name} <span aria-hidden="true">‹</span>
                          </Link>
                          <div className="tn-fly">
                            {sub.children.map((x) => (
                              <Link key={x.id} href={`/c/${c.id}/${x.id}`}>
                                {x.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <Link key={sub.id} href={`/c/${c.id}/${sub.id}`}>
                          {sub.name}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
            <div className="tn-item">
              <Link href="/size-guide" className={isOn("/size-guide") ? "on" : ""}>מדריך מידות</Link>
            </div>
            <div className="tn-item">
              <Link href="/guides" className={isOn("/guides") ? "on" : ""}>מדריכים</Link>
            </div>
            <div className="tn-item">
              <Link href="/about" className={isOn("/about") ? "on" : ""}>עלינו</Link>
            </div>
            <div className="tn-item">
              <Link href="/c/sale" className="tn-sale">מבצעים</Link>
            </div>
          </nav>
          <div className="mtools">
            <Link className="micon" href="/cart" aria-label="סל קניות">
              <BagIcon />
              {count > 0 && <span className="bagn">{count}</span>}
            </Link>
            <button
              ref={burger}
              className="micon burger"
              aria-label="תפריט"
              aria-expanded={open}
              aria-controls="site-drawer"
              onClick={() => setOpen((o) => !o)}
            >
              <BurgerIcon />
            </button>
          </div>
        </div>
      </header>

      <div className={`drawer-backdrop ${open ? "show" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside id="site-drawer" className={`drawer ${open ? "show" : ""}`} aria-label="תפריט" ref={drawer}>
        <div className="drawer-head">
          <Link className="mlogo" href="/" onClick={() => setOpen(false)}>
            <Logo height={40} />
          </Link>
          <button ref={closeBtn} className="micon" aria-label="סגירה" onClick={() => setOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <nav className="drawer-nav" aria-label="ראשי (מובייל)">
          <Link className={`dn-link ${isOn("/") ? "on" : ""}`} href="/" onClick={() => setOpen(false)}>
            דף הבית
          </Link>
          {categories.map((c) => (
            <details key={c.id} className="dn-cat">
              <summary>
                <Link
                  href={`/c/${c.id}`}
                  className={isOn(`/c/${c.id}`) ? "on" : ""}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(false);
                  }}
                >
                  {c.name}
                </Link>
              </summary>
              <div className="dn-subs">
                {c.subs.map((s) => (
                  <Fragment key={s.id}>
                    <Link href={`/c/${c.id}/${s.id}`} onClick={() => setOpen(false)}>
                      {s.name}
                    </Link>
                    {s.children?.map((x) => (
                      <Link key={x.id} className="dn-child" href={`/c/${c.id}/${x.id}`} onClick={() => setOpen(false)}>
                        ‹ {x.name}
                      </Link>
                    ))}
                  </Fragment>
                ))}
              </div>
            </details>
          ))}
          <Link className={`dn-link ${isOn("/quiz") ? "on" : ""}`} href="/quiz" onClick={() => setOpen(false)}>
            שאלון התאמת חזייה
          </Link>
          <Link className={`dn-link ${isOn("/size-guide") ? "on" : ""}`} href="/size-guide" onClick={() => setOpen(false)}>
            מדריך מידות
          </Link>
          <Link className={`dn-link ${isOn("/guides") ? "on" : ""}`} href="/guides" onClick={() => setOpen(false)}>
            מדריכים
          </Link>
          <Link className={`dn-link ${isOn("/about") ? "on" : ""}`} href="/about" onClick={() => setOpen(false)}>
            עלינו
          </Link>
          <Link className={`dn-link ${isOn("/c/sale") ? "on" : ""}`} href="/c/sale" onClick={() => setOpen(false)}>
            מבצעים
          </Link>
          <div className="dn-foot">
            <Link className="dn-link" href="/cart" onClick={() => setOpen(false)}>
              סל קניות{count ? ` (${count})` : ""}
            </Link>
          </div>
        </nav>
      </aside>
    </>
  );
}
