/* Phone photos are often larger than what the server accepts, so big ones are
   resized in the browser before they are uploaded. */
const MAX_SIDE_PX = 1920;
const RESIZE_ABOVE_BYTES = 1.5 * 1024 * 1024;
const JPEG_QUALITY = 0.85;

const isSameFile = (a, b) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * Add newly chosen files to the list, skipping non-images and files already chosen.
 * @param {Array<File|object>} current  saved images and files chosen earlier
 * @param {File[]} files
 * @returns {Array<File|object>}
 */
export function addImageFiles(current, files) {
  return files
    .filter((file) => file.type.startsWith("image/"))
    .reduce(
      (list, file) =>
        list.some((item) => item instanceof File && isSameFile(item, file)) ? list : [...list, file],
      current
    );
}

/**
 * Copy of the list with the image at `from` moved to `to`.
 * @template T
 * @param {T[]} list
 * @param {number} from
 * @param {number} to
 * @returns {T[]}
 */
export function moveImage(list, from, to) {
  const rest = list.filter((_, index) => index !== from);
  return [...rest.slice(0, to), list[from], ...rest.slice(to)];
}

/**
 * Return a smaller JPEG copy of a large photo. Small files, and files the
 * browser cannot decode, are returned untouched.
 * @param {File} file
 * @returns {Promise<File>}
 */
export async function shrinkImage(file) {
  if (file.size <= RESIZE_ABOVE_BYTES) return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file; // unknown format: let the server decide
  }

  const scale = Math.min(1, MAX_SIDE_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF"; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}
