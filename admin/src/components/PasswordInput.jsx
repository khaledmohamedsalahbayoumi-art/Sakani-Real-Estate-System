import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { t } from "../i18n";

/** Password field with an eye button. `children` can hold a leading icon. */
function PasswordInput({ className = "", children, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input {...inputProps} type={visible ? "text" : "password"} className={className} />
      {children}
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t("إخفاء كلمة المرور") : t("إظهار كلمة المرور")}
        className="absolute inset-y-0 end-0 px-4 flex items-center text-zinc-500 hover:text-zinc-700 transition"
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default PasswordInput;
