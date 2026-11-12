import { Link } from "react-router-dom";
import { SectionTitle } from "@/components/isct/Primitives";

export const RoadmapTable = ({ apps }) => (
  <section className="bg-v-paper" data-testid="roadmap-section">
    <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionTitle light eyebrow="Roadmap" title="From Prototype To Enterprise." />
      <div className="mt-12 overflow-x-auto rounded-2xl border border-v-linel bg-v-card">
        <table className="w-full min-w-[640px] text-left text-sm" data-testid="roadmap-table">
          <thead>
            <tr className="border-b border-v-linel">
              {["App", "Built today", "Next"].map((h) => (
                <th key={h} scope="col" className="eyebrow px-6 py-4 text-v-orange2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id} className="border-b border-v-linel last:border-0" data-testid={`roadmap-row-${a.slug}`}>
                <th scope="row" className="px-6 py-5 align-top">
                  <Link to={`/apps/${a.slug}`} className="font-bold text-v-dtext hover:text-v-orange2">{a.name}</Link>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[1.5px] text-v-dmute">{a.status}</p>
                </th>
                <td className="px-6 py-5 align-top text-v-dtext">{a.built_today || <span className="text-v-dmute">{a.status}</span>}</td>
                <td className="px-6 py-5 align-top text-v-dtext">{a.next || <span className="text-v-dmute">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
);
