import { ArrowDown, ArrowRight } from "lucide-react";
import { Callout, SectionTitle } from "@/components/isct/Primitives";

const STEPS = [
  { tag: "CORE IT", title: "System of record.", text: "Oracle EBS, PD Cloud, BOM Convergence, ERP. Transactions live here.", tone: "orange" },
  { tag: "01", title: "Read", text: "Pull live data from core systems." },
  { tag: "02", title: "Enrich", text: "Add the process around it: tier boards, RAID, staging, docks, field progress." },
  { tag: "03", title: "Support", text: "Catch errors before they reach a transaction." },
  { tag: "BACK IN CORE IT", title: "Accurate transactions.", text: "Accurate transactions, entered by their owners, in the systems that own them.", tone: "outline" },
];

const toneClass = {
  orange: "bg-v-orange text-v-ink border-v-orange",
  outline: "border-v-orange/70 bg-transparent text-v-text",
  default: "border-v-line bg-v-surface text-v-text",
};

const StepCard = ({ step }) => {
  const orange = step.tone === "orange";
  return (
    <div className={`flex h-full flex-col rounded-2xl border p-6 ${toneClass[step.tone || "default"]}`}>
      <span className={`eyebrow ${orange ? "text-v-ink" : "text-v-orange"}`}>{step.tag}</span>
      <p className="heading mt-5 text-2xl" style={{ letterSpacing: "-1px" }}>{step.title}</p>
      <p className={`mt-3 text-sm leading-relaxed ${orange ? "text-v-ink" : "text-v-mute"}`}>{step.text}</p>
    </div>
  );
};

export const CoreItFlow = () => (
  <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32" data-testid="core-it-section">
    <SectionTitle eyebrow="How ISCT works" title="Built Beside Core IT, Not Inside It." />
    <ol className="mt-14 flex flex-col items-stretch gap-3 lg:flex-row">
      {STEPS.map((step, i) => (
        <li key={step.tag} className="flex flex-col items-center gap-3 lg:flex-1 lg:flex-row" data-testid={`core-it-step-${i}`}>
          <div className="w-full lg:h-full"><StepCard step={step} /></div>
          {i < STEPS.length - 1 && (
            <span aria-hidden="true" className="text-v-orange">
              <ArrowRight className="hidden lg:block" size={20} />
              <ArrowDown className="lg:hidden" size={20} />
            </span>
          )}
        </li>
      ))}
    </ol>
    <div className="mt-10 max-w-3xl">
      <Callout label="Takeaway" testId="core-it-takeaway">
        No ISCT app posts transactions to core IT. Orders, receipts, BOMs and financials stay in the systems that own them.
      </Callout>
    </div>
  </section>
);
