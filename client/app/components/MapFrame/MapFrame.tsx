'use client';

interface MapFrameProps {
  mode: 'place' | 'view' | 'directions' | 'search';
  query?: string;
  center?: string; // "lat,lng"
  zoom?: number;
}

export default function MapFrame({
  mode,
  query,
  center,
  zoom = 14,
}: MapFrameProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY;

  const params = new URLSearchParams({
    key: apiKey ?? '',
    ...(query && { q: query }),
    ...(center && { center }),
    zoom: zoom.toString(),
  });

  return (
    <div className="overflow-hidden rounded-xl shadow-lg border border-gray-200">
      <iframe
        className="h-[650px] w-[450px] md:w-[600px]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps/embed/v1/${mode}?${params.toString()}`}
        allowFullScreen
      />
    </div>
  );
}
