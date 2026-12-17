export default function CatalogError({ retry, label = 'opportunities' }) {
  return (
    <div role="alert" className="glass-card rounded-2xl px-4 py-10 text-center">
      <p>We couldn’t load {label}. Please try again.</p>
      <button type="button" onClick={() => retry()} className="mt-4 text-primary hover:underline">Retry</button>
    </div>
  );
}
