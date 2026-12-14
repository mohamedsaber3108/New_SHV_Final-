import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SectionHeader from "./SectionHeader";

export interface FaqItem {
  q: string;
  a: string;
}

const FaqSection = ({ title, items }: { title: string; items: FaqItem[] }) => (
  <section className="relative z-10 py-16 md:py-24" aria-labelledby="faq-title">
    <div className="container mx-auto max-w-3xl px-6">
      <SectionHeader title={<span id="faq-title">{title}</span>} />
      <Accordion type="single" collapsible className="mt-8 space-y-3">
        {items.map((f, i) => (
          <AccordionItem key={f.q} value={`faq-${i}`} className="rounded-xl border border-border bg-card px-5">
            <AccordionTrigger className="py-5 text-start font-body text-sm text-foreground hover:no-underline">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 font-body text-sm leading-relaxed text-text-secondary">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default FaqSection;
