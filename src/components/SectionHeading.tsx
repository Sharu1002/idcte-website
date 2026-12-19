export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <div
      className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}
    >
      {eyebrow && (
        <p
          className={`mb-3 text-sm font-semibold uppercase tracking-wider ${
            light ? "text-brand-200" : "text-brand-600"
          }`}
        >
          {eyebrow}
        </p>
      )}
      {/* Tamil words are longer and its vowel signs need taller lines than Anton. */}
      <h2
        className={`font-display text-4xl uppercase leading-[0.95] sm:text-5xl [html[lang=ta]_&]:text-3xl [html[lang=ta]_&]:leading-snug sm:[html[lang=ta]_&]:text-4xl ${
          light ? "text-white" : "text-brand-900"
        }`}
      >
        {title}
      </h2>
      <div
        className={`mt-5 h-1 w-16 bg-brand-500 ${
          align === "center" ? "mx-auto" : ""
        }`}
      />
      {subtitle && (
        <p
          className={`mt-6 text-lg leading-relaxed ${
            light ? "text-white/80" : "text-slate-600"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
