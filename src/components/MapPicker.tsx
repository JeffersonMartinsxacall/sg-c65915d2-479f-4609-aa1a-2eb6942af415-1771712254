import { useState, useCallback, useRef } from "react";
import { GoogleMap, LoadScript, Marker, Autocomplete, DirectionsRenderer } from "@react-google-maps/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, Navigation, Locate } from "lucide-react";

const libraries: ("places" | "geometry")[] = ["places", "geometry"];

const mapContainerStyle = {
  width: "100%",
  height: "400px",
  borderRadius: "24px",
};

const defaultCenter = {
  lat: -23.5505,
  lng: -46.6333, // São Paulo
};

interface MapPickerProps {
  onOriginSelect: (address: string, lat: number, lng: number) => void;
  onDestinationSelect: (address: string, lat: number, lng: number) => void;
  onRouteCalculated: (distance: number, duration: number, price: number) => void;
}

export function MapPicker({ onOriginSelect, onDestinationSelect, onRouteCalculated }: MapPickerProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [destination, setDestination] = useState<{ lat: number; lng: number } | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [originAddress, setOriginAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");

  const originAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const destinationAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onOriginLoad = (autocomplete: google.maps.places.Autocomplete) => {
    originAutocompleteRef.current = autocomplete;
  };

  const onDestinationLoad = (autocomplete: google.maps.places.Autocomplete) => {
    destinationAutocompleteRef.current = autocomplete;
  };

  const onOriginPlaceChanged = () => {
    if (originAutocompleteRef.current) {
      const place = originAutocompleteRef.current.getPlace();
      if (place.geometry?.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        const address = place.formatted_address || "";
        
        setOrigin({ lat, lng });
        setOriginAddress(address);
        onOriginSelect(address, lat, lng);

        if (map) {
          map.panTo({ lat, lng });
        }

        if (destination) {
          calculateRoute({ lat, lng }, destination);
        }
      }
    }
  };

  const onDestinationPlaceChanged = () => {
    if (destinationAutocompleteRef.current) {
      const place = destinationAutocompleteRef.current.getPlace();
      if (place.geometry?.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        const address = place.formatted_address || "";
        
        setDestination({ lat, lng });
        setDestinationAddress(address);
        onDestinationSelect(address, lat, lng);

        if (map) {
          map.panTo({ lat, lng });
        }

        if (origin) {
          calculateRoute(origin, { lat, lng });
        }
      }
    }
  };

  const calculateRoute = (from: { lat: number; lng: number }, to: { lat: number; lng: number }) => {
    const directionsService = new google.maps.DirectionsService();

    directionsService.route(
      {
        origin: from,
        destination: to,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirections(result);

          const route = result.routes[0];
          if (route.legs[0]) {
            const distanceInKm = route.legs[0].distance?.value ? route.legs[0].distance.value / 1000 : 0;
            const durationInMin = route.legs[0].duration?.value ? route.legs[0].duration.value / 60 : 0;
            
            // Cálculo de preço: R$ 5 base + R$ 2.50 por km
            const basePrice = 5;
            const pricePerKm = 2.5;
            const calculatedPrice = basePrice + (distanceInKm * pricePerKm);

            onRouteCalculated(distanceInKm, durationInMin, calculatedPrice);
          }
        }
      }
    );
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          setOrigin({ lat, lng });

          // Reverse geocoding para obter endereço
          const geocoder = new google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === "OK" && results?.[0]) {
              const address = results[0].formatted_address;
              setOriginAddress(address);
              onOriginSelect(address, lat, lng);
            }
          });

          if (map) {
            map.panTo({ lat, lng });
            map.setZoom(15);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  if (!apiKey) {
    return (
      <Card className="rounded-3xl p-8 text-center">
        <p className="text-slate-600">
          ⚠️ Google Maps API Key não configurada. Adicione NEXT_PUBLIC_GOOGLE_MAPS_API_KEY no .env.local
        </p>
      </Card>
    );
  }

  return (
    <LoadScript googleMapsApiKey={apiKey} libraries={libraries}>
      <div className="space-y-4">
        {/* Origin Input */}
        <div className="relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600 z-10" />
          <Autocomplete onLoad={onOriginLoad} onPlaceChanged={onOriginPlaceChanged}>
            <Input
              placeholder="De onde você está saindo?"
              value={originAddress}
              onChange={(e) => setOriginAddress(e.target.value)}
              className="pl-12 h-14 rounded-2xl border-2 text-base"
            />
          </Autocomplete>
          <Button
            type="button"
            size="icon"
            onClick={getCurrentLocation}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-blue-600 hover:bg-blue-700"
          >
            <Locate className="w-5 h-5" />
          </Button>
        </div>

        {/* Destination Input */}
        <div className="relative">
          <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-600 z-10" />
          <Autocomplete onLoad={onDestinationLoad} onPlaceChanged={onDestinationPlaceChanged}>
            <Input
              placeholder="Para onde você vai?"
              value={destinationAddress}
              onChange={(e) => setDestinationAddress(e.target.value)}
              className="pl-12 h-14 rounded-2xl border-2 text-base"
            />
          </Autocomplete>
        </div>

        {/* Map */}
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={origin || destination || defaultCenter}
          zoom={13}
          onLoad={onLoad}
          options={{
            disableDefaultUI: false,
            zoomControl: true,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
          }}
        >
          {origin && <Marker position={origin} icon={{ url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png" }} />}
          {destination && <Marker position={destination} icon={{ url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png" }} />}
          {directions && <DirectionsRenderer directions={directions} />}
        </GoogleMap>
      </div>
    </LoadScript>
  );
}