import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSheetsPayload } from '../src/features/radar-carros/logic/carrosParsing.ts';
import {
  normalizeEstado,
  normalizeWhatsappPhone,
  validateCarroRow,
  validateCarrosList,
} from '../src/features/radar-carros/logic/carrosValidator.ts';

test('normalizeWhatsappPhone and normalizeEstado handle variations safely', () => {
  assert.equal(normalizeWhatsappPhone('987654321'), '56987654321');
  assert.equal(normalizeWhatsappPhone('56 9 8765 4321'), '56987654321');
  assert.equal(normalizeWhatsappPhone('invalid'), null);

  assert.equal(normalizeEstado('Atendiendo'), 'abierto');
  assert.equal(normalizeEstado('En preparación'), 'preparacion');
  assert.equal(normalizeEstado('Inactivo'), 'cerrado');
});

test('parseSheetsPayload maps Spanish column aliases', () => {
  const csv = 'id,nombre,comuna,Ubicación,Horarios,estado,Celular,lat,lng\ncarro-x,Local X,Maipú,Av 1,12:00 - 20:00,abierto,912345678,-33.5,-70.7';
  const rows = parseSheetsPayload(csv);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].direccion, 'Av 1');
  assert.equal(rows[0].horario, '12:00 - 20:00');
  assert.equal(rows[0].whatsappPhone, '912345678');
});

test('validateCarroRow sanitizes input and parses comma coordinates', () => {
  const row = validateCarroRow({
    id: 'carro-1',
    nombre: '<b>Carro Centro</b>',
    comuna: 'Santiago',
    direccion: 'Ahumada 100',
    lat: '-33,4489',
    lng: '-70,6693',
    whatsapp: '911112222',
    estado: 'abierto',
  });

  assert.ok(row);
  assert.equal(row.nombre, 'Carro Centro');
  assert.equal(row.lat, -33.4489);
  assert.equal(row.whatsappPhone, '56911112222');

  const sheetsLocaleRow = validateCarroRow({
    id: 'carro-maipu',
    nombre: 'Carro esq. Construmart',
    comuna: 'Maipú',
    direccion: 'Cmo. a Melipilla 17150',
    lat: '-335.452',
    lng: '-707.827',
    whatsappPhone: '56973024594',
    estado: 'abierto',
  });
  assert.ok(sheetsLocaleRow);
  assert.equal(sheetsLocaleRow.lat, -33.5452);
  assert.equal(sheetsLocaleRow.lng, -70.7827);
  assert.equal(sheetsLocaleRow.whatsappPhone, '56973024594');
});

test('validateCarrosList never mixes fallback phones across different carro IDs', () => {
  const fallback = [
    {
      id: 'carro-old',
      nombre: 'Old',
      comuna: 'Providencia',
      direccion: 'Dir 1',
      referencia: '',
      lat: -33.4,
      lng: -70.6,
      horario: '12:00 - 21:00',
      estado: 'abierto',
      whatsappPhone: '56911112222',
    },
  ];
  const valid = validateCarrosList(
    [{ id: 'carro-new', nombre: 'New', comuna: 'Maipú', direccion: 'Dir 2', lat: -33.5, lng: -70.7 }],
    fallback
  );
  assert.equal(valid.length, 0);

  const updated = validateCarrosList(
    [{ id: 'carro-old', nombre: 'Old Updated', whatsappPhone: '988887777' }],
    fallback
  );
  assert.equal(updated.length, 1);
  assert.equal(updated[0].whatsappPhone, '56988887777');
});
