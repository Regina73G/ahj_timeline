import { validateCoordinates } from '../validateCoordinates.js';

const validCoords = [
  ['51.50851, -0.12572', { lat: '51.50851', lon: '-0.12572' }],
  ['51.50851,-0.12572', { lat: '51.50851', lon: '-0.12572' }],
  ['[51.50851, -0.12572]', { lat: '51.50851', lon: '-0.12572' }],
];

test.each(validCoords)('валидные координаты: "%s"', (input, expected) => {
  expect(validateCoordinates(input)).toEqual(expected);
});

const invalidCoords = [
  ['Москва', 'Введите координаты в формате: широта, долгота. Например: 89.50851325, -0.1256543'],
  ['192.655, -0.655', 'Широта должна быть от -90 до 90, долгота — от -180 до 180.'],
];

test.each(invalidCoords)('ошибка на вводе: "%s"', (input, errorMessage) => {
  expect(() => validateCoordinates(input)).toThrow(errorMessage);
});