// A page's visible questions and answers, and the one FAQPage that marks up exactly those words.
import { answerText, type Faqs } from "@/content/faqs.mjs";

export const faqSchema = (items: Faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(([name, answer]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: answerText(answer) } })),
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
        {typeof answer === "string" ? (
          <p>{answer}</p>
        ) : (
          <>
            <ol className="list-decimal pl-5">
              {answer.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <p>{answer.note}</p>
          </>
        )}
      </div>
    ))}
  </section>
);

export default Faq;
