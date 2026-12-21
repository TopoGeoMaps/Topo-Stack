import { KOATUU_BASE, OSRM_BASE, TILE_SERVER_BASE } from './config';
import type { ServiceId } from './types';

export interface ApiParam {
  name: string;
  type: string;
  required?: boolean;
  description: string;
}

export interface ApiEndpoint {
  method: 'GET';
  path: string;
  summary: string;
  params?: ApiParam[];
  example: string;
}

export interface ApiGroup {
  service: ServiceId;
  name: string;
  baseUrl: string;
  endpoints: ApiEndpoint[];
}

export const API_GROUPS: ApiGroup[] = [
  {
    service: 'tileServer',
    name: 'Tile-Server',
    baseUrl: TILE_SERVER_BASE,
    endpoints: [
      {
        method: 'GET',
        path: '/health',
        summary: 'Стан сервера',
        example: 'OK',
      },
      {
        method: 'GET',
        path: '/styles/{styleId}/style.json',
        summary: 'MapLibre style JSON для вказаного стилю',
        params: [
          {
            name: 'styleId',
            type: 'string',
            required: true,
            description:
              'osm-preview, basic-preview, dark-preview, grayscale-preview, openstreetmap, versatiles-colorful',
          },
        ],
        example: '{ "version": 8, "name": "OSM preview", "layers": [...] }',
      },
      {
        method: 'GET',
        path: '/styles/{styleId}/{z}/{x}/{y}.png',
        summary: 'Растровий тайл для стилю у вказаних координатах',
        params: [
          { name: 'styleId', type: 'string', required: true, description: 'Ідентифікатор стилю' },
          { name: 'z', type: 'int', required: true, description: 'Рівень зуму' },
          { name: 'x', type: 'int', required: true, description: 'Номер тайла по X' },
          { name: 'y', type: 'int', required: true, description: 'Номер тайла по Y' },
        ],
        example: '<binary image/png>',
      },
    ],
  },
  {
    service: 'koatuu',
    name: 'KOATUU',
    baseUrl: KOATUU_BASE,
    endpoints: [
      {
        method: 'GET',
        path: '/api/koatuu',
        summary:
          'Пошук населених пунктів за назвою (поточною чи історичною) або за назвою області/району. ' +
          'Запит розбивається на слова - порядок не важливий, відмінкові закінчення ігноруються ' +
          '("вінницької області" = "вінницька область"), часткові слова підбирають будь-яку назву, що з них починається.',
        params: [
          {
            name: 'query',
            type: 'string',
            required: true,
            description: 'Текст пошуку, напр. "Кальник вінницької області"',
          },
          { name: 'page', type: 'int', description: 'Номер сторінки, за замовчуванням 1' },
          { name: 'pageSize', type: 'int', description: 'Розмір сторінки, за замовчуванням 50' },
        ],
        example: `{
  "page": 1,
  "pageSize": 50,
  "total": 1,
  "items": [
    {
      "id": 1331,
      "code": "0510100000",
      "typeLabel": "місто",
      "name": "Вінниця",
      "districtName": "Вінниця",
      "regionName": "Вінницька Область",
      "lon": 28.4749969919762,
      "lat": 49.2318666158276
    }
  ]
}`,
      },
      {
        method: 'GET',
        path: '/api/koatuu/nearest',
        summary:
          'Найближчий населений пункт до вказаної точки: назва, код, тип, координати, ' +
          'відстань (км) і напрямок (8 сторін світу) від цього пункту до заданої точки',
        params: [
          { name: 'lat', type: 'double', required: true, description: 'Широта точки' },
          { name: 'lon', type: 'double', required: true, description: 'Довгота точки' },
        ],
        example: `{
  "id": 39364,
  "code": "8000000000",
  "typeLabel": "місто",
  "name": "М.КИЇВ/Київ",
  "districtName": null,
  "regionName": "М.КИЇВ/Київ",
  "lon": 30.5474754456417,
  "lat": 50.4502119054694,
  "distanceKm": 1.945,
  "bearingDegrees": 269.3,
  "direction": "захід"
}`,
      },
      {
        method: 'GET',
        path: '/api/koatuu/nearest/text',
        summary: 'Те саме, що /api/koatuu/nearest, але одним готовим рядком тексту',
        params: [
          { name: 'lat', type: 'double', required: true, description: 'Широта точки' },
          { name: 'lon', type: 'double', required: true, description: 'Довгота точки' },
        ],
        example: '1.9 км на захід від міста М.КИЇВ/Київ',
      },
    ],
  },
  {
    service: 'osrm',
    name: 'OSRM',
    baseUrl: OSRM_BASE,
    endpoints: [
      {
        method: 'GET',
        path: '/route/v1/driving/{coordinates}',
        summary: 'Побудова автомобільного маршруту через одну чи більше точок',
        params: [
          {
            name: 'coordinates',
            type: 'string',
            required: true,
            description: 'lon,lat;lon,lat;... (мінімум 2 точки)',
          },
          { name: 'overview', type: 'string', description: 'full / simplified / false' },
          { name: 'geometries', type: 'string', description: 'geojson / polyline / polyline6' },
        ],
        example: `{
  "code": "Ok",
  "routes": [
    {
      "distance": 2915.5,
      "duration": 430.6,
      "geometry": { "type": "LineString", "coordinates": [[30.4995, 50.4502], ...] }
    }
  ]
}`,
      },
    ],
  },
];
