import Image from "next/image";
import type { AboutPhoto } from "@/lib/content";
import type { Locale } from "@/lib/i18n";

/**
 * An endless row of photos. The set is rendered twice and the track moves by
 * exactly one set, so the loop has no visible seam. See globals.css.
 */
export default function PhotoMarquee({ photos, locale }: { photos: AboutPhoto[]; locale: Locale }) {
  return (
    <div className="photo-marquee">
      <div className="photo-marquee-track">
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined} className="flex shrink-0 gap-3 pr-3 sm:gap-4 sm:pr-4">
            {photos.map((photo) => (
              <li
                key={photo.src}
                className="relative h-60 w-80 shrink-0 overflow-hidden bg-slate-100 sm:h-[22.5rem] sm:w-[30rem]"
              >
                {/* Eager: lazy images clipped by the row would slide in blank. */}
                <Image
                  src={photo.src}
                  alt={copy ? "" : locale === "ta" ? photo.altTa : photo.alt}
                  fill
                  loading="eager"
                  sizes="(min-width: 640px) 480px, 320px"
                  style={{ objectPosition: photo.focus ?? "center" }}
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
