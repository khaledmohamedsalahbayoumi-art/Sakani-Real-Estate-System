import { Languages } from "lucide-react";
import { t } from "../i18n";

/**
 * Optional English version of a text field. Always typed left-to-right.
 * When left empty the public site falls back to the Arabic value.
 *
 * @param {{
 *   label: string,
 *   value: string,
 *   onChange: (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>) => void,
 *   name?: string,
 *   placeholder?: string,
 *   multiline?: boolean,
 *   rows?: number,
 *   className?: string,
 *   labelClassName?: string,
 * }} props
 */
function EnglishField({
  label,
  value,
  onChange,
  name,
  placeholder,
  multiline = false,
  rows = 4,
  className = "w-full border rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-teal-200",
  labelClassName = "flex items-center gap-2 mb-3 font-bold text-zinc-700",
}) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div>
      <label className={labelClassName}>
        <Languages size={16} className="shrink-0 text-zinc-500" />
        {label}
        <span className="text-xs font-semibold text-zinc-500">({t("بالإنجليزي - اختياري")})</span>
      </label>
      <Tag
        {...(multiline ? { rows } : { type: "text" })}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        dir="ltr"
        lang="en"
        className={`${className} text-start`}
      />
    </div>
  );
}

export default EnglishField;
