import { useEffect, useMemo, useState } from 'react'
import { InteractiveGlobe, type GlobeMarker } from '../analytics/interactive-globe'

// Neutral land and no borders: the map takes no side and the city dots stay readable.
const palette = () => ({
  water: 'var(--raised)', land: 'var(--line)', border: 'var(--line)', highlight: 'var(--line)',
  outline: 'var(--line)', graticule: 'var(--muted)', marker: 'var(--id21-blue)',
})

type Props = { markers: GlobeMarker[]; selected: string | null; onSelect: (id: string | null) => void; onHover: (id: string | null) => void; label: string }

export default function CampusGlobe({ markers, selected, onSelect, onHover, label }: Props) {
  // The canvas reads the tokens when `colors` changes, so follow the theme switch.
  const [colors, setColors] = useState(palette)
  useEffect(() => {
    const observer = new MutationObserver(() => setColors(palette()))
    observer.observe(document.documentElement, { attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  const chosen = markers.find(m => m.id === selected)
  const view = useMemo(() => (chosen ? { lat: chosen.lat, lng: chosen.lng, zoom: 5 } : { lat: 44, lng: 64, zoom: 2 }), [chosen?.lat, chosen?.lng])
  return <InteractiveGlobe label={label} markers={markers} initialView={{ lat: 20, lng: 30 }} onMarkerHover={onHover} zoomTo={view}
    selectedId={selected} onMarkerSelect={marker => onSelect(marker?.id ?? null)} colors={colors} className="h-80 lg:h-full lg:min-h-[32rem]" />
}
