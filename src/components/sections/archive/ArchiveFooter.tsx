const ArchiveFooter = () => {
  return (
    <div className="pointer-events-none fixed bottom-0 left-0 z-50 flex w-full flex-col items-center justify-between gap-2 px-4 py-4 uppercase mix-blend-difference md:flex-row md:items-center md:gap-0 md:px-6 lg:items-end lg:mix-blend-normal">
      <p className="max-w-100 text-center text-xs select-none lg:text-left lg:text-sm">
        Scroll to experience the collection of past works and visual
        explorations. These works document Shivamm’s journey.
      </p>

      <h1 className="font-anton scale-y-110 text-4xl md:text-7xl">Archive</h1>
    </div>
  );
};

export default ArchiveFooter;
