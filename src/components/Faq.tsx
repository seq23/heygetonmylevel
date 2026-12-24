// A page's visible questions and answers, and the one FAQPage that marks up exactly those words.
import type { Faqs } from "@/content/faqs.mjs";

export const faqSchema = (items: Faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
});

interface Props {
  title: string;
  items: Faqs;
  className?: string;
  titleClass?: string;
}

const Faq = ({ title, items, className, titleClass }: Props) => (
  <section className={className}>
    <h2 className={titleClass}>{title}</h2>
    {items.map(([question, answer]) => (
      <div key={question}>
        <h3 className="font-semibold mt-3">{question}</h3>
        <p>{answer}</p>
      </div>
    ))}
  </section>
);

export default Faq;
