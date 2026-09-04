import { BadgeCheck, Clapperboard } from 'lucide-react';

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

      <div className="flex w-fit items-center gap-3 rounded-2xl border border-primary/20 bg-primary/6 px-4 py-3 text-sm shadow-sm">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Clapperboard className="size-4" />
        </span>
        <span>
          <span className="flex items-center gap-1.5 font-semibold text-foreground">
            One continuous take
            <BadgeCheck className="size-3.5 text-primary" />
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            5 seconds · 720p · no audio
          </span>
        </span>
      </div>
    </header>
  );
}
