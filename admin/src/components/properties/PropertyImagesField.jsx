import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Star, X } from "lucide-react";
import { t } from "../../i18n";
import { optimizeImage } from "../../utils/helpers";

/** Thumbnail of a file that is chosen but not uploaded yet. */
function FileThumb({ file, alt }) {
  const imgRef = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    imgRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <img ref={imgRef} alt={alt} className="w-full h-full object-cover" />;
}

const moveButtonClass =
  "w-8 h-8 rounded-full flex items-center justify-center bg-white/90 text-zinc-800 transition hover:bg-white disabled:opacity-40 focus-visible:ring-4 focus-visible:ring-teal-400";

const imageKey = (image) =>
  image instanceof File ? `${image.name}-${image.size}-${image.lastModified}` : `saved-${image.id}`;

/**
 * Pick several property images, in one go or in several, remove any of them, and
 * put them in order. The first one is the main photo.
 * @param {{
 *   images: Array<File | { id: number, image_url: string }>,
 *   onAdd: (files: File[]) => void,
 *   onRemove: (image: File | { id: number, image_url: string }) => void,
 *   onMove: (from: number, to: number) => void,
 * }} props
 */
function PropertyImagesField({ images, onAdd, onRemove, onMove }) {
  const [dragging, setDragging] = useState(false);

  const handleChoose = (e) => {
    onAdd(Array.from(e.target.files));
    e.target.value = ""; // so the same file can be chosen again after removing it
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    onAdd(Array.from(e.dataTransfer.files));
  };

  return (
    <div>
      <label
        className="block rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition hover:bg-white focus-within:ring-4 focus-within:ring-teal-700/30"
        style={{
          borderColor: dragging ? "#0F766E" : "#E4E4E7",
          background: dragging ? "rgba(15,118,110,0.18)" : "rgba(15,118,110,0.07)",
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input type="file" accept="image/*" multiple onChange={handleChoose} className="sr-only" />
        <span className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-teal-700">
          <ImagePlus size={22} className="text-white" />
        </span>
        <span className="block font-bold text-zinc-800">
          {images.length > 0 ? t("إضافة صور تانية") : t("صور العقار")}
        </span>
        <span className="block text-sm mt-1 text-zinc-500">
          {t("اسحب الصور هنا أو اضغط للاختيار (يمكن اختيار أكثر من صورة)")}
        </span>
      </label>

      {images.length > 0 && (
        <>
          <p className="mt-4 mb-2 text-sm font-bold text-zinc-600">
            {t("عدد الصور: {n}", { n: images.length })}
          </p>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {images.map((image, index) => {
              const alt = `${t("صورة")} ${index + 1}`;
              return (
                <li
                  key={imageKey(image)}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100"
                >
                  {image instanceof File ? (
                    <FileThumb file={image} alt={alt} />
                  ) : (
                    <img src={optimizeImage(image.image_url, 200)} alt={alt} className="w-full h-full object-cover" />
                  )}
                  {index === 0 && (
                    <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full text-xs font-bold bg-teal-700 text-white">
                      {t("الصورة الرئيسية")}
                    </span>
                  )}
                  {images.length > 1 && (
                    <div className="absolute bottom-0 inset-x-0 flex items-center justify-between p-2 bg-gradient-to-t from-black/70 to-transparent">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMove(index, index - 1)}
                        aria-label={t("قدّم الصورة {n}", { n: index + 1 })}
                        className={moveButtonClass}
                      >
                        <ChevronRight size={18} className="ltr:-scale-x-100" />
                      </button>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => onMove(index, 0)}
                          aria-label={t("خلي الصورة {n} الرئيسية", { n: index + 1 })}
                          title={t("خليها الرئيسية")}
                          className={moveButtonClass}
                        >
                          <Star size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={index === images.length - 1}
                        onClick={() => onMove(index, index + 1)}
                        aria-label={t("أخّر الصورة {n}", { n: index + 1 })}
                        className={moveButtonClass}
                      >
                        <ChevronLeft size={18} className="ltr:-scale-x-100" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemove(image)}
                    aria-label={t("حذف الصورة {n}", { n: index + 1 })}
                    className="absolute top-2 end-2 w-8 h-8 rounded-full flex items-center justify-center bg-black/60 text-white transition hover:bg-red-600 focus-visible:ring-4 focus-visible:ring-white"
                  >
                    <X size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export default PropertyImagesField;
