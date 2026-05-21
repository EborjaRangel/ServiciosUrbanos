/**
 * Estilo tipo “planos limpios” cercano en tonos al mapa callejero habitual de Google
 * para la zona (beige/gris cálidos, zonas verdes suaves).
 * Fuente raster libre OSM+CARTO; no es reproducción literal de los estilos de Google.
 */

export const MAPA_TILES_URL_ROAD_CLEAN =
  "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png";

export const MAPA_TILES_ATTRIBUTION_ROAD_CLEAN =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://carto.com/attributions/">CARTO</a>';

/** Contorno/relleno de colonias coherente con base clara roadmap (tipo Google/OSM voyager). */
export const GEOJSON_COLONIAS_ROAD_CLEAN = {
  color: "#6b695e",
  weight: 1,
  opacity: 0.65,
  fillColor: "#9aa089",
  fillOpacity: 0.1,
};
