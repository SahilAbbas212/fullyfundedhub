export default function ApplicationTutorial({ tutorial }) {
  if (!tutorial) return null;
  return (
    <section className="glass-card rounded-2xl p-6 mb-8">
      <h2 className="font-heading text-xl font-bold">{tutorial.title}</h2>
      <a className="inline-block my-4 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground" href={tutorial.video} target="_blank" rel="noopener noreferrer">
        ▶ Watch step by step on YouTube ↗
      </a>
      <p className="text-sm text-muted-foreground">{tutorial.note}</p>
      <ol className="list-decimal pl-5 space-y-2 my-4">
        {tutorial.steps.map(step => <li key={step}>{step}</li>)}
      </ol>
      <a className="text-primary underline" href={tutorial.pdf}>Open the official application guide (PDF)</a>
    </section>
  );
}
