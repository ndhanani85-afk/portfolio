"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronDown, Calendar } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageManager";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { trackPostHogClick } from "@/lib/posthog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/animate-ui/components/radix/dropdown-menu";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const serviceSubpages = [
    { label: t(translations.header.allServices), href: "/services" },
    { label: t(translations.header.parentingCoaching), href: "/services/parenting-coaching" },
    { label: t(translations.header.relationshipRepair), href: "/services/relationship-repair" },
    { label: t(translations.header.counsellingLifeCoaching), href: "/services/counselling-life-coaching" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 max-w-full ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-md py-3 border-b border-[#0B3C2D]/10"
          : "bg-[#F8F4EE] py-4 border-b border-[#0B3C2D]/10"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex items-center justify-between gap-4 lg:gap-6 xl:gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 xl:gap-3 group shrink-0">
            <div className="relative w-9 h-9 xl:w-11 xl:h-11 rounded-full overflow-hidden bg-white border border-[#0B3C2D]/15 shadow-sm flex items-center justify-center p-0.5 shrink-0 group-hover:scale-105 transition-transform duration-200">
              <Image
                src="/logo.png"
                alt="Nikunj Dhanani Logo"
                width={44}
                height={44}
                className="w-full h-full object-contain rounded-full"
                priority
              />
            </div>
            <div>
              <span className="text-base xl:text-xl font-bold tracking-tight text-[#0B3C2D] font-serif-display block whitespace-nowrap">
                NIKUNJ DHANANI
              </span>
              <span className="block text-[9px] xl:text-[10px] font-bold text-ink-muted uppercase tracking-wider -mt-0.5 font-sans whitespace-nowrap">
                {t(translations.header.subTitle)}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-5 2xl:gap-7">
            <Link
              href="/"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.home)}
            </Link>

            {/* Services Dropdown */}
            <DropdownMenu hoverOpen open={isServicesOpen} onOpenChange={setIsServicesOpen}>
              <Link
                href="/services"
                onClick={() => setIsServicesOpen(false)}
                className="inline-flex items-center text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors py-2 whitespace-nowrap"
              >
                {t(translations.header.services)}
                <ChevronDown
                  className={`w-3.5 h-3.5 ml-1 text-ink-muted transition-transform duration-200 ${
                    isServicesOpen ? "rotate-180 text-[#0B3C2D]" : ""
                  }`}
                />
              </Link>

              <DropdownMenuContent align="start" sideOffset={4} className="w-64 p-2">
                {serviceSubpages.map((sub) => (
                  <DropdownMenuItem
                    key={sub.href}
                    className="p-0"
                    onSelect={() => setIsServicesOpen(false)}
                  >
                    <Link
                      href={sub.href}
                      className="block w-full px-3 py-2 text-xs font-semibold text-deep-ink hover:text-[#0B3C2D]"
                    >
                      {sub.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href="/about"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.about)}
            </Link>

            <Link
              href="/speaking"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.speaking)}
            </Link>

            <Link
              href="/resources"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.resources)}
            </Link>

            <Link
              href="/blog"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.blog)}
            </Link>

            <Link
              href="/faq"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.faq)}
            </Link>

            <Link
              href="/review-generator"
              className="text-[13px] xl:text-sm font-medium text-deep-ink hover:text-[#0B3C2D] transition-colors whitespace-nowrap"
            >
              {t(translations.header.reviews)}
            </Link>
          </nav>

          {/* Primary CTA & Language Selector */}
          <div className="hidden lg:flex items-center gap-2.5 xl:gap-4 shrink-0">
            <LanguageSelector />
            <Link
              href="/contact#booking"
              onClick={() =>
                trackPostHogClick("header_book_session_click", "conversion", {
                  location: "desktop_nav",
                })
              }
              className="inline-flex items-center px-3.5 py-2 xl:px-5 xl:py-2.5 rounded-full bg-[#0B3C2D] hover:bg-[#07291f] text-white text-[13px] xl:text-sm font-semibold transition-all duration-200 shadow-md hover-lift whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 mr-1.5 xl:mr-2 text-[#D98A2B] shrink-0" />
              {t(translations.header.bookSession)}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-[#0B3C2D] hover:bg-[#8CA899]/20 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer & Overlay */}
      {isMobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 bg-[#13221C]/50 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="lg:hidden absolute top-full left-0 right-0 py-6 px-6 border-b-2 border-[#0B3C2D]/10 shadow-2xl animate-fade-in bg-white z-50 max-h-[85vh] overflow-y-auto">
            <nav className="flex flex-col space-y-4">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.home)}
              </Link>

              <div className="pl-3 border-l-2 border-[#D98A2B] space-y-2.5 my-1">
                <span className="text-xs font-bold text-[#D98A2B] uppercase tracking-wider block">
                  {t(translations.header.services)}
                </span>
                {serviceSubpages.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-sm font-medium text-deep-ink hover:text-[#0B3C2D]"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>

              <Link
                href="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.aboutMe)}
              </Link>
              <Link
                href="/speaking"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.speaking)}
              </Link>
              <Link
                href="/resources"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.resources)}
              </Link>
              <Link
                href="/blog"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.blog)}
              </Link>
              <Link
                href="/faq"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.faq)}
              </Link>
              <Link
                href="/review-generator"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-base font-bold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                {t(translations.header.reviews)}
              </Link>
              {/* Mobile Language Selector */}
              <LanguageSelector isMobile />

              <Link
                href="/contact#booking"
                onClick={() => {
                  trackPostHogClick("mobile_header_book_session_click", "conversion", {
                    location: "mobile_menu_drawer",
                  });
                  setIsMobileMenuOpen(false);
                }}
                className="inline-flex items-center justify-center px-5 py-3.5 rounded-full bg-[#0B3C2D] hover:bg-[#07291f] text-white text-base font-bold shadow-md mt-2"
              >
                <Calendar className="w-4 h-4 mr-2 text-[#D98A2B]" />
                {t(translations.header.bookSession)}
              </Link>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
