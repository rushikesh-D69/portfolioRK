import SectionHeader from "./motion/SectionHeader";
import SkillGraph from "./skills/SkillGraph";

export default function Skills() {
  return (
    <section id="skills" className="section-padding border-t border-[rgba(255,255,255,0.06)]">
      <div className="max-w-content mx-auto px-6 md:px-10">
        <SectionHeader
          title={
            <>
              <span className="block">Skill</span>
              <span className="gradient-text block">Graph</span>
            </>
          }
          description="Every skill I use, mapped by discipline and rated honestly. Open a domain to see its skills and the specific systems behind each one."
        />

        <SkillGraph />
      </div>
    </section>
  );
}
