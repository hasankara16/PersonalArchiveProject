interface PageTitleProps {
  title: string;
  subtitle?: string;
}

export function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl text-text-primary">{title}</h1>
      <div className="w-12 h-px bg-accent-primary mt-2" />
      {subtitle && (
        <p className="text-text-secondary text-sm mt-3">{subtitle}</p>
      )}
    </div>
  );
}
