'use client';

import { useSiteContent } from '@/content/SiteContentContext';

export function Gallery() {
  const { images } = useSiteContent();

  if (images.length === 0) return null;

  return (
    <section id="gallery">
      <div className="wrap">
        <div className="head rv">
          <h2>Photos from our work</h2>
          <p>Live images shared from the staff portal.</p>
        </div>

        <div className="gallery rv">
          {images.map((image) => (
            <figure key={image.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.src} alt={image.name} />
              <figcaption>{image.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
