interface TabHeaderProps {
  path: string;
  title: string;
  subtitle?: string;
}

export function TabHeader({ path, title, subtitle }: TabHeaderProps) {
  return (
    <header className="mb-8">
      <p className="mb-2 font-mono text-xs tracking-widest text-accent">
        ~/{path}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
    </header>
  );
}
