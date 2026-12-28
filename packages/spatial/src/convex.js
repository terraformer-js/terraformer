import { pointsEqual } from '@terraformer/common';

import {
  closedPolygon,
  coordinateConvexHull,
  turn
} from './util';

export const convexHull = (geojson) => {
  let coordinates = []; let i; let j;
  if (geojson.type === 'Point') {
    return null;
  } else if (geojson.type === 'LineString' || geojson.type === 'MultiPoint') {
    if (geojson.coordinates && geojson.coordinates.length >= 3) {
      coordinates = geojson.coordinates;
    } else {
      return null;
    }
  } else if (geojson.type === 'Polygon' || geojson.type === 'MultiLineString') {
    if (geojson.coordinates && geojson.coordinates.length > 0) {
      for (i = 0; i < geojson.coordinates.length; i++) {
        coordinates = coordinates.concat(geojson.coordinates[i]);
      }
      if (coordinates.length < 3) {
        return null;
      }
    } else {
      return null;
    }
  } else if (geojson.type === 'MultiPolygon') {
    if (geojson.coordinates && geojson.coordinates.length > 0) {
      for (i = 0; i < geojson.coordinates.length; i++) {
        for (j = 0; j < geojson.coordinates[i].length; j++) {
          coordinates = coordinates.concat(geojson.coordinates[i][j]);
        }
      }
      if (coordinates.length < 3) {
        return null;
      }
    } else {
      return null;
    }
  } else if (geojson.type === 'Feature') {
    return convexHull(geojson.geometry);
  }

  return {
    type: 'Polygon',
    coordinates: closedPolygon([coordinateConvexHull(coordinates)])
  };
};

export const isConvex = (geojson) => {
  if (Array.isArray(geojson)) {
    return isConvexRing(geojson);
  } else if (geojson.type === 'Feature' && geojson.geometry) {
    return isConvex(geojson.geometry);
  }

  // a hole always leaves a gap in the shape
  return geojson.type === 'Polygon' && geojson.coordinates.length === 1 && isConvexRing(geojson.coordinates[0]);
};

/*
Internal: a ring is convex when all of its corners turn in the same direction
*/
const isConvexRing = (ring) => {
  // drop repeated positions, including the one that closes the ring
  const points = ring.filter((point, i) => !pointsEqual(point, ring[(i + 1) % ring.length]));
  let direction = 0;

  for (let i = 0; i < points.length; i++) {
    const corner = turn(points[i], points[(i + 1) % points.length], points[(i + 2) % points.length]);

    // a straight corner has no direction
    if (corner !== 0) {
      if (corner === -direction) {
        return false;
      }
      direction = corner;
    }
  }

  return true;
};
