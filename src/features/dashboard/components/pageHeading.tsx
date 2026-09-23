type PageHeadingProps = {
  eyebrow: string;
  title: string;
};

export function PageHeading({ eyebrow, title }: PageHeadingProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
        {eyebrow}
      </p>
      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
    </div>
  );
}
