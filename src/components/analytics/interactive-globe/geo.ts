import type { GeoPermissibleObjects } from "d3-geo";
import { BORDERS, COUNTRIES, Q } from "./countries-data";

export type LonLat = [number, number];

function line(a: number[]): LonLat[] {
  const out: LonLat[] = new Array(a.length / 2);
  let x = 0;
  let y = 0;
  for (let i = 0; i < a.length; i += 2) {
    x += a[i];
    y += a[i + 1];
    out[i / 2] = [x / Q, y / Q];
  }
  return out;
}

// Rounding can collapse tiny islands; d3 needs at least 4 points per ring.
const decodePolys = (polys: number[][][]): LonLat[][][] =>
  polys.map((p) => p.map((r) => line(r)).filter((r) => r.length >= 4)).filter((p) => p.length > 0);

type World = { land: { type: "MultiPolygon"; coordinates: LonLat[][][] }; borders: { type: "MultiLineString"; coordinates: LonLat[][] } };
let cache: World | null = null;

/** Decodes the bundled Natural Earth 1:110m countries once per page. */
export function worldGeo() {
  return (cache ??= {
    land: { type: "MultiPolygon", coordinates: COUNTRIES.flatMap(([, , polys]) => decodePolys(polys)) },
    borders: { type: "MultiLineString", coordinates: BORDERS.map(line) },
  });
}

export type Geometry = GeoPermissibleObjects;
