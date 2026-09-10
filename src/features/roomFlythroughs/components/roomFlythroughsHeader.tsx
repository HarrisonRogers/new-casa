export function RoomFlythroughsHeader() {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Visualise in motion
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Create flythrough
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Turn a finished design into a slow, cinematic camera move through the
          room while keeping its layout, furniture, and atmosphere intact.
          Finished flythroughs are saved with their room in My Designs.
        </p>
      </div>
    </header>
  );
}
