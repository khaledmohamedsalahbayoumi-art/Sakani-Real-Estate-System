import { useEffect } from "react";
import { t } from "../i18n";

const SITE = () => t("سكني");

/** Find or create <meta>/<link> in <head>, keyed by one attribute. */
function headTag(tag, keyAttr, keyValue) {
  let el = document.head.querySelector(`${tag}[${keyAttr}="${keyValue}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(keyAttr, keyValue);
    document.head.appendChild(el);
  }
  return el;
}

/**
 * Per-page title, description, canonical URL, Open Graph / Twitter tags and
 * optional JSON-LD. Restores the previous title/description on unmount so
 * leaving a page does not leave its tags behind.
 * @param {{ title?: string, description?: string, image?: string, jsonLd?: object|null }} seo
 */
function useSeo({ title, description, image, jsonLd } = {}) {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE()}` : document.title;
    const url = window.location.origin + window.location.pathname;
    const descEl = headTag("meta", "name", "description");
    const previous = { title: document.title, description: descEl.getAttribute("content") };

    document.title = fullTitle;
    if (description) descEl.setAttribute("content", description);
    headTag("link", "rel", "canonical").setAttribute("href", url);

    const og = {
      "og:type": jsonLd ? "product" : "website",
      "og:site_name": SITE(),
      "og:title": fullTitle,
      "og:description": description || previous.description || "",
      "og:url": url,
      ...(image ? { "og:image": image } : {}),
    };
    Object.entries(og).forEach(([k, v]) => headTag("meta", "property", k).setAttribute("content", v));
    headTag("meta", "name", "twitter:card").setAttribute("content", image ? "summary_large_image" : "summary");

    let script = null;
    if (jsonLdText) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = jsonLdText;
      document.head.appendChild(script);
    }

    return () => {
      document.title = previous.title;
      if (previous.description) descEl.setAttribute("content", previous.description);
      script?.remove();
    };
  }, [title, description, image, jsonLdText, jsonLd]);
}

export default useSeo;
