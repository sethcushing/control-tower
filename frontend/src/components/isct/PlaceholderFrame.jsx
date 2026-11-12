export const PlaceholderFrame = ({ name, testId }) => (
  <div
    data-testid={testId}
    role="img"
    aria-label={`${name}: screenshots coming soon`}
    className="relative overflow-hidden rounded-2xl border border-v-line bg-v-surface"
  >
    <div className="flex items-center gap-1.5 border-b border-v-line px-4 py-3">
      <span className="h-2.5 w-2.5 rounded-full bg-v-line" />
      <span className="h-2.5 w-2.5 rounded-full bg-v-line" />
      <span className="h-2.5 w-2.5 rounded-full bg-v-orange/70" />
    </div>
    <div className="grid-texture relative flex aspect-[16/10] flex-col justify-end p-6 sm:p-8">
      <div className="absolute right-6 top-6 h-24 w-24 rounded-full bg-v-ember blur-3xl" />
      <p className="eyebrow text-v-orange">Screenshots coming soon</p>
      <p className="heading mt-3 text-2xl text-v-text sm:text-3xl">{name}.</p>
    </div>
  </div>
);
