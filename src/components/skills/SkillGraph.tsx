"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  levelDescriptions,
  levelLabels,
  skillDomains,
  type Evidence,
  type Skill,
  type SkillDomain,
  type SkillLevel,
} from "@/data/skills";
import { allProjects } from "@/data/projects";
import { EASE_OUT } from "@/lib/motion";

// ── Geometry ────────────────────────────────────────────────────────────────
// Overview:  center → domains → skills (labelled outward)
// Drill-in:  domain (center) → its skills → their tools (labelled outward)
const VIEW = 485;
const LABEL_GAP = 12;

const OVERVIEW = { domain: 112, skill: 240, gap: 2 };
const DRILL = { skill: 170, tool: 270, gap: 1 };

/** Split a long label into two balanced lines at the space nearest the middle. */
function splitLabel(s: string): string[] {
  if (s.length <= 16) return [s];
  const mid = s.length / 2;
  let best = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
}

const polar = (r: number, a: number) => ({ x: r * Math.cos(a), y: r * Math.sin(a) });
const TOP = -Math.PI / 2;

interface Node {
  key: string;
  angle: number;
  x: number;
  y: number;
}
interface SkillNode extends Node {
  skill: Skill;
  domain: SkillDomain;
}
interface DomainNode extends Node {
  domain: SkillDomain;
}
interface ToolNode extends Node {
  name: string;
  parent: SkillNode;
}

const skillKey = (d: SkillDomain, s: Skill) => `${d.id}:${s.name}`;

function overviewLayout() {
  const total =
    skillDomains.reduce((n, d) => n + d.skills.length, 0) + OVERVIEW.gap * skillDomains.length;
  const step = (Math.PI * 2) / total;
  let slot = OVERVIEW.gap / 2;
  const skills: SkillNode[] = [];
  const domains: DomainNode[] = [];
  for (const domain of skillDomains) {
    const first = slot;
    for (const skill of domain.skills) {
      const angle = TOP + slot * step;
      skills.push({ key: skillKey(domain, skill), skill, domain, angle, ...polar(OVERVIEW.skill, angle) });
      slot += 1;
    }
    const angle = TOP + ((first + slot - 1) / 2) * step;
    domains.push({ key: domain.id, domain, angle, ...polar(OVERVIEW.domain, angle) });
    slot += OVERVIEW.gap;
  }
  return { skills, domains };
}

function drillLayout(domain: SkillDomain) {
  const total = domain.skills.reduce((n, s) => n + s.tools.length, 0) + DRILL.gap * domain.skills.length;
  const step = (Math.PI * 2) / total;
  let slot = DRILL.gap / 2;
  const skills: SkillNode[] = [];
  const tools: ToolNode[] = [];
  for (const skill of domain.skills) {
    const first = slot;
    const angle = TOP + (first + (skill.tools.length - 1) / 2) * step;
    const node: SkillNode = { key: skillKey(domain, skill), skill, domain, angle, ...polar(DRILL.skill, angle) };
    skills.push(node);
    for (const name of skill.tools) {
      const a = TOP + slot * step;
      tools.push({ key: `${node.key}:${name}`, name, parent: node, angle: a, ...polar(DRILL.tool, a) });
      slot += 1;
    }
    slot += DRILL.gap;
  }
  return { skills, tools };
}

/** Explicit evidence (e.g. GitHub repos) first, then projects matched by tag. */
function projectsFor(skill: Skill): Evidence[] {
  const wanted = new Set((skill.projectTags ?? []).map((t) => t.toLowerCase()));
  const tagged = allProjects
    .filter((p) => p.tags.some((t) => wanted.has(t.toLowerCase())))
    .map((p) => ({ title: p.title, href: p.github ?? undefined }));
  const seen = new Set<string>();
  return [...(skill.evidence ?? []), ...tagged].filter((e) => !seen.has(e.title) && seen.add(e.title));
}

const nodeRadius = (level: SkillLevel) => 3 + level * 1.3;

/** Text placed at radius r along angle a, rotated to read outward (or inward). */
function RadialLabel({
  r,
  angle,
  inward = false,
  wrap = false,
  children,
  ...text
}: {
  r: number;
  angle: number;
  inward?: boolean;
  wrap?: boolean;
  children: string;
} & Omit<React.SVGProps<SVGTextElement>, "children">) {
  const p = polar(r, angle);
  const deg = (angle * 180) / Math.PI;
  const left = Math.cos(angle) < 0;
  // outward labels grow away from the center; inward labels grow toward it
  const anchor = left !== inward ? "end" : "start";
  const lines = wrap ? splitLabel(children) : [children];
  if (lines.length > 1) {
    return (
      <text
        x={p.x}
        y={p.y}
        transform={`rotate(${left ? deg + 180 : deg} ${p.x} ${p.y})`}
        textAnchor={anchor}
        className="font-inter"
        {...text}
      >
        <tspan x={p.x} dy="-0.25em">
          {lines[0]}
        </tspan>
        <tspan x={p.x} dy="1.15em">
          {lines[1]}
        </tspan>
      </text>
    );
  }
  return (
    <text
      x={p.x}
      y={p.y}
      transform={`rotate(${left ? deg + 180 : deg} ${p.x} ${p.y})`}
      textAnchor={anchor}
      dominantBaseline="central"
      className="font-inter"
      {...text}
    >
      {children}
    </text>
  );
}

// ── Small pieces ────────────────────────────────────────────────────────────
function LevelDots({ level, color }: { level: SkillLevel; color: string }) {
  return (
    <span className="inline-flex gap-1" aria-label={`${level} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full"
          style={{ background: i <= level ? color : "rgba(255,255,255,0.12)" }}
        />
      ))}
    </span>
  );
}

function Chip({
  active,
  onClick,
  children,
  color,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex-shrink-0 whitespace-nowrap text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
        active
          ? "border-white/30 bg-white/10 text-white"
          : "border-white/10 text-text-2 hover:text-white hover:border-white/20"
      }`}
    >
      {color && (
        <span className="inline-block w-2 h-2 rounded-full mr-2 align-middle" style={{ background: color }} />
      )}
      {children}
    </button>
  );
}

function AppliedIn({ skill, color }: { skill: Skill; color: string }) {
  const items = projectsFor(skill);
  if (!items.length) return <p className="text-text-3 text-sm">Coursework, labs and internships.</p>;
  return (
    <ul className="space-y-2">
      {items.map((p) => (
        <li key={p.title} className="text-sm text-text-1 flex gap-2">
          <span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
          {p.href ? (
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline decoration-white/20 underline-offset-4 hover:decoration-white/60"
            >
              {p.title}
            </a>
          ) : (
            <span>{p.title}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Phone layout: domain → skill → systems as an expandable list (the radial graph is unreadable at 390px). */
function SkillList({ domains, minLevel }: { domains: SkillDomain[]; minLevel: SkillLevel }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="md:hidden space-y-8">
      {domains.map((d) => {
        const skills = d.skills.filter((s) => s.level >= minLevel).sort((a, b) => b.level - a.level);
        if (!skills.length) return null;
        return (
          <section key={d.id} aria-labelledby={`sl-${d.id}`}>
            <h3 id={`sl-${d.id}`} className="flex items-center gap-2 text-white font-bold text-base mb-1">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} aria-hidden />
              {d.name}
            </h3>
            <p className="text-text-3 text-sm mb-3">{d.description}</p>
            <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
              {skills.map((s) => {
                const key = skillKey(d, s);
                const isOpen = open === key;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : key)}
                      className="w-full flex items-center justify-between gap-3 py-3.5 text-left"
                    >
                      <span className="text-sm text-text-1 font-medium">{s.name}</span>
                      <span className="flex items-center gap-3 flex-shrink-0">
                        <LevelDots level={s.level} color={d.color} />
                        <span
                          aria-hidden
                          className={`text-text-3 text-xs transition-transform duration-200 ease-premium ${isOpen ? "rotate-180" : ""}`}
                        >
                          <i className="fas fa-chevron-down" />
                        </span>
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="details"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT }}
                          style={{ overflow: "hidden" }}
                        >
                          <div className="pb-5 space-y-4">
                            <p className="text-text-2 text-sm font-light">
                              {s.summary} <span className="text-text-3">· Lv {s.level} {levelLabels[s.level]}</span>
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {s.tools.map((t) => (
                                <span key={t} className="tech-tag">
                                  {t}
                                </span>
                              ))}
                            </div>
                            <AppliedIn skill={s} color={d.color} />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const keyActivate =(fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

// ── Main component ──────────────────────────────────────────────────────────
export default function SkillGraph() {
  const overview = useMemo(overviewLayout, []);
  const [focusDomain, setFocusDomain] = useState<string | null>(null);
  const [minLevel, setMinLevel] = useState<SkillLevel>(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { once: true, margin: "-80px" });

  const focused = skillDomains.find((d) => d.id === focusDomain) ?? null;
  const drill = useMemo(() => (focused ? drillLayout(focused) : null), [focused]);

  const allSkillNodes = overview.skills;
  const selectedNode = allSkillNodes.find((s) => s.key === selected) ?? null;
  const highlight = hovered ?? selected;
  const isActive = (s: Skill) => s.level >= minLevel;

  const openDomain = (id: string | null) => {
    setFocusDomain(id);
    setSelected(null);
    setHovered(null);
  };
  const toggleSkill = (key: string) => setSelected((cur) => (cur === key ? null : key));

  const skillOpacity = (n: SkillNode) =>
    !isActive(n.skill) ? 0.12 : highlight && highlight !== n.key ? 0.4 : 1;

  return (
    <div className="surface-elevated rounded-2xl p-5 md:p-8">
      {/* Controls */}
      <div className="space-y-4 mb-6">
        {/* Domain filter: one scrollable row on phones, wraps on wider screens */}
        <div className="-mx-5 px-5 md:mx-0 md:px-0 flex flex-nowrap md:flex-wrap gap-2 overflow-x-auto scrollbar-hide">
          <Chip active={!focusDomain} onClick={() => openDomain(null)}>
            All domains
          </Chip>
          {skillDomains.map((d) => (
            <Chip key={d.id} color={d.color} active={focusDomain === d.id} onClick={() => openDomain(d.id)}>
              {d.name}
            </Chip>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span id="level-filter" className="text-text-3 text-xs">
            Show level
          </span>
          <div
            role="group"
            aria-labelledby="level-filter"
            className="inline-flex rounded-full border border-white/10 p-0.5"
          >
            {([1, 2, 3, 4, 5] as SkillLevel[]).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={minLevel === l}
                title={l === 1 ? "All levels" : `${levelLabels[l]} and above`}
                onClick={() => setMinLevel(l)}
                className={`text-xs font-medium px-3 py-1 rounded-full transition-colors tabular-nums ${
                  minLevel === l ? "bg-white/10 text-white" : "text-text-2 hover:text-white"
                }`}
              >
                {l === 1 ? "All" : `${l}+`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phones: the same hierarchy as an expandable list */}
      <SkillList domains={focused ? [focused] : skillDomains} minLevel={minLevel} />

      <div className="hidden md:grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 lg:gap-8">
        {/* Visualization */}
        <div className="min-w-0">
          <svg
            ref={svgRef}
            viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
            className="w-full h-auto max-h-[900px] select-none"
            role="img"
            aria-label={focused ? `${focused.name} skills and tools` : "Radial skill graph"}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
          >
            <defs>
              <linearGradient id="skill-center" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>

            <AnimatePresence mode="wait">
              {!focused || !drill ? (
                /* ── Overview: center → domains → skills ─────────────────── */
                <motion.g
                  key="overview"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={inView ? { opacity: 1, scale: 1 } : {}}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                >
                  <circle r={OVERVIEW.domain} fill="none" stroke="rgba(255,255,255,0.05)" />
                  <circle r={OVERVIEW.skill} fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="2 6" />

                  {overview.domains.map((d) => (
                    <line key={d.key} x1={0} y1={0} x2={d.x} y2={d.y} stroke={d.domain.color} strokeWidth={1.5} opacity={0.5} />
                  ))}

                  {overview.skills.map((s) => {
                    const d = overview.domains.find((p) => p.domain.id === s.domain.id)!;
                    const c = polar(OVERVIEW.domain + 70, s.angle);
                    const lit = highlight === s.key;
                    return (
                      <path
                        key={s.key}
                        d={`M ${d.x} ${d.y} Q ${c.x} ${c.y} ${s.x} ${s.y}`}
                        fill="none"
                        stroke={s.domain.color}
                        strokeWidth={lit ? 1.6 : 0.8}
                        opacity={!isActive(s.skill) ? 0.05 : lit ? 0.9 : 0.28}
                        style={{ transition: "opacity .25s" }}
                      />
                    );
                  })}

                  {overview.skills.map((s) => {
                    const active = isActive(s.skill);
                    const lit = highlight === s.key;
                    return (
                      <g
                        key={s.key}
                        role="button"
                        tabIndex={active ? 0 : -1}
                        aria-label={`${s.skill.name}, ${levelLabels[s.skill.level]}. Open ${s.domain.name}`}
                        className="cursor-pointer outline-none"
                        opacity={skillOpacity(s)}
                        style={{ transition: "opacity .25s" }}
                        onMouseEnter={() => active && setHovered(s.key)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => {
                          if (!active) return;
                          openDomain(s.domain.id);
                          setSelected(s.key);
                        }}
                        onKeyDown={keyActivate(() => {
                          openDomain(s.domain.id);
                          setSelected(s.key);
                        })}
                      >
                        <circle cx={s.x} cy={s.y} r={12} fill="transparent" />
                        <circle cx={s.x} cy={s.y} r={nodeRadius(s.skill.level)} fill={s.domain.color} />
                        <RadialLabel
                          r={OVERVIEW.skill + LABEL_GAP}
                          angle={s.angle}
                          fontSize={lit ? 13.5 : 12.5}
                          fontWeight={lit ? 700 : 500}
                          fill={lit ? "#fff" : "#9CA3AF"}
                        >
                          {s.skill.name}
                        </RadialLabel>
                      </g>
                    );
                  })}

                  {overview.domains.map((d) => (
                    <g
                      key={d.key}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open ${d.domain.name}`}
                      className="cursor-pointer outline-none"
                      onClick={() => openDomain(d.domain.id)}
                      onKeyDown={keyActivate(() => openDomain(d.domain.id))}
                    >
                      <circle cx={d.x} cy={d.y} r={11} fill={d.domain.color} stroke="#050505" strokeWidth={3} />
                      <text
                        x={d.x}
                        y={d.y + (d.y < 0 ? -20 : 24)}
                        textAnchor="middle"
                        fontSize={13}
                        fontWeight={800}
                        fill="#fff"
                        stroke="#0d0d0d"
                        strokeWidth={4}
                        paintOrder="stroke"
                        className="font-inter"
                      >
                        {d.domain.short}
                      </text>
                    </g>
                  ))}

                  <circle r={30} fill="#0a0a0a" stroke="url(#skill-center)" strokeWidth={2} />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={800} fill="#fff" className="font-inter">
                    RK
                  </text>
                </motion.g>
              ) : (
                /* ── Drill-in: domain → skills → tools ───────────────────── */
                <motion.g
                  key={focused.id}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                >
                  <circle r={DRILL.skill} fill="none" stroke="rgba(255,255,255,0.05)" />
                  <circle r={DRILL.tool} fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="2 6" />

                  {/* center → skill */}
                  {drill.skills.map((s) => (
                    <line
                      key={s.key}
                      x1={0}
                      y1={0}
                      x2={s.x}
                      y2={s.y}
                      stroke={focused.color}
                      strokeWidth={highlight === s.key ? 1.8 : 1}
                      opacity={!isActive(s.skill) ? 0.06 : highlight === s.key ? 0.8 : 0.25}
                      style={{ transition: "opacity .25s" }}
                    />
                  ))}

                  {/* skill → tool */}
                  {drill.tools.map((t) => {
                    const c = polar(DRILL.skill + 55, t.angle);
                    const lit = highlight === t.parent.key;
                    return (
                      <path
                        key={t.key}
                        d={`M ${t.parent.x} ${t.parent.y} Q ${c.x} ${c.y} ${t.x} ${t.y}`}
                        fill="none"
                        stroke={focused.color}
                        strokeWidth={lit ? 1.4 : 0.8}
                        opacity={!isActive(t.parent.skill) ? 0.05 : lit ? 0.85 : highlight ? 0.1 : 0.3}
                        style={{ transition: "opacity .25s" }}
                      />
                    );
                  })}

                  {/* tools (outer ring) */}
                  {drill.tools.map((t) => {
                    const active = isActive(t.parent.skill);
                    const lit = highlight === t.parent.key;
                    return (
                      <g
                        key={t.key}
                        className={active ? "cursor-pointer" : ""}
                        opacity={!active ? 0.12 : highlight && !lit ? 0.35 : 1}
                        style={{ transition: "opacity .25s" }}
                        onMouseEnter={() => active && setHovered(t.parent.key)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => active && toggleSkill(t.parent.key)}
                      >
                        <circle cx={t.x} cy={t.y} r={10} fill="transparent" />
                        <circle cx={t.x} cy={t.y} r={3.5} fill="#0d0d0d" stroke={focused.color} strokeWidth={1.5} />
                        <RadialLabel
                          r={DRILL.tool + LABEL_GAP - 2}
                          angle={t.angle}
                          fontSize={12.5}
                          fontWeight={lit ? 600 : 400}
                          fill={lit ? "#fff" : "#9CA3AF"}
                        >
                          {t.name}
                        </RadialLabel>
                      </g>
                    );
                  })}

                  {/* skills (inner ring, labels run inward toward the center) */}
                  {drill.skills.map((s) => {
                    const active = isActive(s.skill);
                    const lit = highlight === s.key;
                    return (
                      <g
                        key={s.key}
                        role="button"
                        tabIndex={active ? 0 : -1}
                        aria-label={`${s.skill.name}, ${levelLabels[s.skill.level]}`}
                        className="cursor-pointer outline-none"
                        opacity={skillOpacity(s)}
                        style={{ transition: "opacity .25s" }}
                        onMouseEnter={() => active && setHovered(s.key)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => active && toggleSkill(s.key)}
                        onKeyDown={keyActivate(() => active && toggleSkill(s.key))}
                      >
                        <circle cx={s.x} cy={s.y} r={14} fill="transparent" />
                        {selected === s.key && (
                          <circle cx={s.x} cy={s.y} r={nodeRadius(s.skill.level) + 5} fill="none" stroke={focused.color} strokeWidth={1.5} />
                        )}
                        <circle cx={s.x} cy={s.y} r={nodeRadius(s.skill.level)} fill={focused.color} stroke="#0d0d0d" strokeWidth={2} />
                        <RadialLabel
                          r={DRILL.skill - LABEL_GAP - 2}
                          angle={s.angle}
                          inward
                          wrap
                          fontSize={lit ? 12.5 : 11.5}
                          fontWeight={700}
                          fill={lit ? "#fff" : "#E5E7EB"}
                          stroke="#0d0d0d"
                          strokeWidth={4}
                          paintOrder="stroke"
                        >
                          {s.skill.name}
                        </RadialLabel>
                      </g>
                    );
                  })}

                  {/* center = domain; click to go back */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Back to all domains"
                    className="cursor-pointer outline-none"
                    onClick={() => openDomain(null)}
                    onKeyDown={keyActivate(() => openDomain(null))}
                  >
                    <circle r={30} fill="#0a0a0a" stroke={focused.color} strokeWidth={2} />
                    <text textAnchor="middle" y={-3} fontSize={10.5} fontWeight={800} fill="#fff" className="font-inter">
                      {focused.short}
                    </text>
                    <text textAnchor="middle" y={11} fontSize={8} fill="#9CA3AF" className="font-inter">
                      ← back
                    </text>
                  </g>
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
          <p className="text-text-3 text-xs text-center mt-2">
            {focused
              ? "Inner ring: skills · Outer ring: the systems and software used for each. Click the center to go back."
              : "Click a domain to open its skills and the specific systems behind them."}
          </p>
        </div>

        {/* Details panel */}
        <aside className="surface-clean rounded-xl p-6 h-fit lg:sticky lg:top-24">
          <AnimatePresence mode="wait">
            {selectedNode ? (
              <motion.div
                key={selectedNode.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs uppercase tracking-wider mb-2" style={{ color: selectedNode.domain.color }}>
                  {selectedNode.domain.name}
                </p>
                <h3 className="text-white font-extrabold text-2xl tracking-[-0.03em] mb-2">{selectedNode.skill.name}</h3>
                <p className="text-text-2 text-sm font-light mb-4">{selectedNode.skill.summary}</p>
                <div className="flex items-center gap-3 mb-1">
                  <LevelDots level={selectedNode.skill.level} color={selectedNode.domain.color} />
                  <span className="text-sm text-white font-semibold">
                    Lv {selectedNode.skill.level} · {levelLabels[selectedNode.skill.level]}
                  </span>
                </div>
                <p className="text-text-3 text-xs mb-6">{levelDescriptions[selectedNode.skill.level]}</p>

                <p className="text-text-3 text-xs uppercase tracking-wider mb-3">Systems & software</p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {selectedNode.skill.tools.map((t) => (
                    <span key={t} className="tech-tag">
                      {t}
                    </span>
                  ))}
                </div>

                <p className="text-text-3 text-xs uppercase tracking-wider mb-3">Applied in</p>
                <AppliedIn skill={selectedNode.skill} color={selectedNode.domain.color} />
              </motion.div>
            ) : focused ? (
              <motion.div
                key={focused.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-xs uppercase tracking-wider mb-2" style={{ color: focused.color }}>
                  Domain
                </p>
                <h3 className="text-white font-extrabold text-2xl tracking-[-0.03em] mb-3">{focused.name}</h3>
                <p className="text-text-2 text-sm font-light mb-6">{focused.description}</p>
                <ul className="space-y-2">
                  {[...focused.skills]
                    .sort((a, b) => b.level - a.level)
                    .map((s) => (
                      <li key={s.name} className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          className="text-sm text-text-1 hover:text-white text-left"
                          onClick={() => setSelected(skillKey(focused, s))}
                        >
                          {s.name}
                        </button>
                        <LevelDots level={s.level} color={focused.color} />
                      </li>
                    ))}
                </ul>
              </motion.div>
            ) : (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="text-white font-extrabold text-xl tracking-[-0.03em] mb-2">Open a domain</h3>
                <p className="text-text-2 text-sm font-light mb-6">
                  {skillDomains.length} domains → {allSkillNodes.length} skills →{" "}
                  {skillDomains.reduce((n, d) => n + d.skills.reduce((m, s) => m + s.tools.length, 0), 0)} specific
                  systems and tools. Node size shows how deep I go.
                </p>
                <p className="text-text-3 text-xs uppercase tracking-wider mb-3">Levels</p>
                <ul className="space-y-2">
                  {([5, 4, 3, 2, 1] as SkillLevel[]).map((l) => (
                    <li key={l} className="flex items-center justify-between text-sm">
                      <span className="text-text-1">
                        Lv {l} · {levelLabels[l]}
                      </span>
                      <span className="text-text-3 tabular-nums">
                        {allSkillNodes.filter((s) => s.skill.level === l).length}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}
