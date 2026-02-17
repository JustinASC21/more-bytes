'use client';

import { useRef } from 'react';
import { Autocomplete, useLoadScript } from '@react-google-maps/api';

type DiningLocation = {
  name: string;
  street: string;
  zipcode: string;
  state: string;
};

export default function PlaceSearch({
  onSelect,
}: {
  onSelect: (data: DiningLocation) => void;
}) {
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY!,
    libraries: ['places'],
  });

  if (!isLoaded) return null;

  function onLoad(ac: google.maps.places.Autocomplete) {
    autocompleteRef.current = ac;

    // Bias results near Stevens
    ac.setBounds(
      new google.maps.LatLngBounds(
        { lat: 40.73, lng: -74.05 },
        { lat: 40.76, lng: -74.00 }
      )
    );
  }

  function onPlaceChanged() {
    const place = autocompleteRef.current?.getPlace();
    if (!place || !place.address_components) return;

    const get = (type: string, short = false) =>
        place.address_components?.find(c => c.types.includes(type))?.[
            short ? 'short_name' : 'long_name'
        ] || '';

    const streetNumber = get('street_number');
    const route = get('route');

    const data: DiningLocation = {
      name: place.name || '',
      street: `${streetNumber} ${route}`.trim(),
      zipcode: get('postal_code'),
      state: get('administrative_area_level_1', true),
    };

    onSelect(data);
  }

  return (
    <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
      <input
        type="text"
        placeholder="Search dining near Stevens..."
        className="w-full rounded-xl border p-3 text-black bg-[#DAD7CD] shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </Autocomplete>
  );
}
