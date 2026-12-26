import Swal from "sweetalert2";
import { t } from "../i18n";

export const confirmDelete = async (itemName = t("العنصر")) => {
  const result = await Swal.fire({
    title: t("هل أنت متأكد؟"),
    text: t("سيتم حذف {name} نهائياً", { name: itemName }),
    icon: "warning",

    showCancelButton: true,

    confirmButtonText: t("نعم، احذف"),
    cancelButtonText: t("إلغاء"),

    reverseButtons: true,

    confirmButtonColor: "#DC2626",
    cancelButtonColor: "#A67C52",

    background: "#fff",
    color: "#17191C",

    customClass: {
      popup: "rounded-3xl",
      confirmButton: "px-5 py-2 rounded-xl",
      cancelButton: "px-5 py-2 rounded-xl",
    },
  });

  return result.isConfirmed;
};