import { type CategoryProject } from "@/sanity/lib/queries";

export const MIN_GALLERY_PHOTOS = 20;
export const MAX_COLUMNS = 4;
export const MIN_PHOTOS_PER_STRIP = 5;

const LINE_HEIGHT_PX = 16;
const MAX_WHEEL_DELTA_PX = 400;

const normalizeStripPhotos = (photos: CategoryProject[]): CategoryProject[] => {
  if (photos.length === 0) return [];

  return Array.from(
    { length: Math.max(MIN_PHOTOS_PER_STRIP, photos.length) },
    (_, index) => photos[index % photos.length],
  );
};

export const buildColumnPhotos = (
  projects: CategoryProject[],
): CategoryProject[][] => {
  if (projects.length === 0) return [];

  const displayPhotos =
    projects.length >= MIN_GALLERY_PHOTOS
      ? projects
      : Array.from(
          { length: MIN_GALLERY_PHOTOS },
          (_, index) => projects[index % projects.length],
        );

  const columnCount = Math.min(MAX_COLUMNS, Math.max(1, displayPhotos.length));

  return Array.from({ length: columnCount }, (_, colIndex) =>
    normalizeStripPhotos(
      displayPhotos.filter(
        (_, photoIndex) => photoIndex % columnCount === colIndex,
      ),
    ),
  );
};

export const wrapRange = (value: number, min: number, max: number): number => {
  const span = max - min;
  if (span <= 0) return min;
  return ((((value - min) % span) + span) % span) + min;
};

export const wrapUnit = (value: number): number => ((value % 1) + 1) % 1;

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const normalizeWheelDelta = (
  delta: number,
  deltaMode: number,
  pageSize: number,
): number => {
  let pixels = delta;

  if (deltaMode === 1) {
    pixels *= LINE_HEIGHT_PX;
  } else if (deltaMode === 2) {
    pixels *= pageSize;
  }

  return clamp(pixels, -MAX_WHEEL_DELTA_PX, MAX_WHEEL_DELTA_PX);
};
