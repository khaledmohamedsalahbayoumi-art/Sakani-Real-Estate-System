import { isEn, t } from "../i18n";
import { errorToast } from "./toast";
import { todayIso } from "./dates";

const DEFAULT_WIDTH = 18;

/**
 * Download rows as a real .xlsx file. The library loads only when it is needed.
 * @param {string} name  file name without date or extension
 * @param {Array<{ title: string, value: (row: object) => string|number|null|undefined, width?: number }>} columns
 * @param {object[]} rows
 */
export async function exportExcel(name, columns, rows) {
  if (rows.length === 0) {
    errorToast(t("مفيش بيانات تتصدّر"));
    return;
  }

  try {
    const { default: writeExcelFile } = await import("write-excel-file/browser");
    const header = columns.map(({ title }) => ({ value: title, type: String, fontWeight: "bold" }));
    // Customers' text is always written as text, so Excel never runs it as a formula.
    const cell = (value) => {
      if (value === null || value === undefined || value === "") return null;
      return typeof value === "number" ? { value, type: Number } : { value: String(value), type: String };
    };

    await writeExcelFile([header, ...rows.map((row) => columns.map(({ value }) => cell(value(row))))], {
      columns: columns.map(({ width = DEFAULT_WIDTH }) => ({ width })),
      rightToLeft: !isEn,
      stickyRowsCount: 1,
    }).toFile(`${name}-${todayIso()}.xlsx`);
  } catch (error) {
    console.error(error);
    errorToast(t("تعذر تصدير الملف"));
  }
}
