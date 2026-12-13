import { lazy, Suspense, type ComponentProps } from "react";
const MapCanvas = lazy(() => import("../features/LeafletMap"));
export default function MapPreview(props: ComponentProps<typeof MapCanvas>) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-4 text-sage">
          Memuat peta…
        </p>
      }
    >
      <MapCanvas {...props} />
    </Suspense>
  );
}
