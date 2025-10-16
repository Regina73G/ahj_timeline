export function validateCoordinates(value) {
    const cleaned = value.trim().replace(/^\[|\]$/g, '');
    const coordPattern = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

    const match = cleaned.match(coordPattern);
    if (!match) {
      throw new Error('Введите координаты в формате: широта, долгота. Например: 89.50851325, -0.1256543');
    }

    const lat = parseFloat(match[1]);
    const lon = parseFloat(match[2]);

    const isLatValid = lat >= -90 && lat <= 90;
    const isLonValid = lon >= -180 && lon <= 180;

    if (!isLatValid || !isLonValid) {
      throw new Error('Широта должна быть от -90 до 90, долгота — от -180 до 180.');
    }

    return {
      lat: lat.toFixed(5),
      lon: lon.toFixed(5)
    };
  }