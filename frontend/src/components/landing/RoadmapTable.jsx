import { Link } from "react-router-dom";
import { Callout, SectionTitle } from "@/components/isct/Primitives";

export const RoadmapTable = ({ apps }) => (
  <section className="bg-v-paper" data-testid="roadmap-section">
    <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionTitle light eyebrow="Roadmap" title="From Prototype To Enterprise." />
      <div className="mt-12 overflow-x-auto rounded-2xl border border-v-linel bg-v-card">
        <table className="w-full min-w-[640px] text-left text-sm" data-testid="roadmap-table">
          <thead>
            <tr className="border-b border-v-linel">
              {["App", "Status", "Next"].map((h) => (
                <th key={h} scope="col" className="eyebrow px-6 py-4 text-v-orange2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id} className="border-b border-v-linel last:border-0" data-testid={`roadmap-row-${a.slug}`}>
                <th scope="row" className="px-6 py-5 align-top">
                  <Link to={`/apps/${a.slug}`} className="font-bold text-v-dtext hover:text-v-orange2">{a.name}</Link>
                </th>
                <td className="px-6 py-5 align-top text-v-dtext">
                  <span className="font-semibold">{a.status}</span>
                  {a.status_detail && <span className="text-v-dmute"> · {a.status_detail}</span>}
                </td>
                <td className="px-6 py-5 align-top text-v-dtext">{a.next || <span className="text-v-dmute">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-8 max-w-3xl">
        <Callout light label="Takeaway" testId="roadmap-takeaway">Every ISCT app connects to source systems read-only.</Callout>
      </div>
    </div>
  </section>
);
