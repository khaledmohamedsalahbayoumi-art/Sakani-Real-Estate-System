import { useEffect, useState } from "react";
import { getSubmissionImage } from "../../services/submissionService";
import { t } from "../../i18n";

function SubmissionPhoto({ submissionId, index }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = "";
    getSubmissionImage(submissionId, index)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((error) => {
        console.error(error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [submissionId, index]);

  if (!url) {
    return (
      <div className="aspect-[4/3] rounded-2xl bg-zinc-100 flex items-center justify-center text-sm text-zinc-500">
        {failed ? t("تعذر تحميل الصورة") : t("جاري التحميل...")}
      </div>
    );
  }
  return <img src={url} alt={`${t("صورة")} ${index + 1}`} className="w-full aspect-[4/3] rounded-2xl object-cover border" />;
}

export default SubmissionPhoto;
