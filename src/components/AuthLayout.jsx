import ThemeToggle from './ThemeToggle';
import React from "react";
import { GraduationCap, Globe2, Sparkles, ShieldCheck } from "lucide-react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer = null, children }) {
  return (
    <div className="relative min-h-screen w-full flex bg-background overflow-hidden">

      <div className="absolute top-3 right-4 z-20"><ThemeToggle /></div>
      {/* ================= LEFT: VISUAL PANEL (lg and up only) ================= */}
      <div className="auth-panel hidden lg:flex relative w-1/2 xl:w-[45%] flex-col justify-between overflow-hidden p-12 xl:p-16 border-r border-white/5">
        <img className="auth-globe" src="/atlas.svg" alt="" />
        {/* brand mark */}
        <div
          className="relative z-10 flex items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
            <GraduationCap className="w-5 h-5 text-primary-foreground" aria-hidden="true" />
          </div>
          <span className="font-heading text-lg font-bold text-foreground">FullyFundedHub</span>
        </div>

        {/* headline block */}
        <div
          className="relative z-10 max-w-md"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card mb-6">
            <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            <span className="text-xs font-medium text-muted-foreground">International student workspace</span>
          </div>
          <h2 className="font-heading text-4xl xl:text-[2.75rem] leading-[1.1] font-bold text-foreground mb-4">
            Your next step
            <br />
            <span className="gradient-text">starts here</span>
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed">
            Keep a shortlist, compare funding and track your application deadlines.
          </p>
        </div>

        {/* trust stats */}
        <div
          className="relative z-10 flex items-center gap-8"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg glass-card flex items-center justify-center">
              <Globe2 className="w-4 h-4 text-primary" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">Global</div>
              <div className="text-xs text-muted-foreground">Opportunities</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg glass-card flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">Saved</div>
              <div className="text-xs text-muted-foreground">Listings</div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= RIGHT: FORM PANEL ================= */}
      <div className="relative flex-1 flex items-center justify-center px-4 sm:px-6 py-12 overflow-hidden">
        <div
          className="relative w-full max-w-md"
        >
          {/* mobile brand mark (hidden on lg, since left panel has it there) */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
              <GraduationCap className="w-5 h-5 text-primary-foreground" aria-hidden="true" />
            </div>
            <span className="font-heading text-lg font-bold text-foreground">FullyFundedHub</span>
          </div>

          <div className="text-center mb-8">
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30 mb-4"
            >
              <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
          </div>

          <div className="glass-card-hover relative glass-card rounded-2xl p-8 border border-white/10">
            <div className="card-spotlight" />
            <div className="relative z-10">{children}</div>
          </div>

          {footer && (
            <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
          )}
        </div>
      </div>
    </div>
  );
}
