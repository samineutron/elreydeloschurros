import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizePublicSheetUrl } from '../src/features/radar-carros/logic/sheetsUrlNormalizer.ts';
import {
  getTodayIsoDate,
  validateCotizacionEvento,
} from '../src/features/pedidos-eventos/logic/eventosValidation.ts';
import { appStore } from '../src/shared/app-store.ts';
import { eventBus } from '../src/shared/event-bus.ts';
import { formatCarroDisplayName } from '../src/shared/domain/carros.ts';

test('normalizePublicSheetUrl converts edit and published Google Sheets URLs to CSV', () => {
  const pubUrl =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestSheetId/pubhtml?gid=12345&single=true';
  assert.equal(
    normalizePublicSheetUrl(pubUrl),
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTestSheetId/pub?output=csv&gid=12345&single=true'
  );

  const editUrl =
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz12345/edit#gid=0';
  assert.equal(
    normalizePublicSheetUrl(editUrl),
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz12345/gviz/tq?tqx=out:csv&gid=0'
  );

  assert.equal(normalizePublicSheetUrl('   '), '');
});

test('validateCotizacionEvento reports fieldErrors for invalid draft and passes valid draft', () => {
  const invalid = validateCotizacionEvento({
    tipoEvento: 'cumpleanos',
    fecha: '2020-01-01',
    comuna: 'A',
    invitados: '5',
    contactoNombre: 'X',
    contactoTelefono: '123',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.fieldErrors.fecha);
  assert.ok(invalid.fieldErrors.comuna);
  assert.ok(invalid.fieldErrors.invitados);
  assert.ok(invalid.fieldErrors.contactoNombre);
  assert.ok(invalid.fieldErrors.contactoTelefono);

  const valid = validateCotizacionEvento({
    tipoEvento: 'matrimonio',
    fecha: getTodayIsoDate(),
    comuna: 'Maipú',
    invitados: '80',
    contactoNombre: 'Valentina Pérez',
    contactoTelefono: '9 8765 4321',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.dto?.contactoTelefono, '+56987654321');
});

test('appStore synchronizes carros, selection, items, and eventBus snapshots', () => {
  const carros = [
    {
      id: 'carro-1',
      nombre: 'Carro esq. Construmart',
      comuna: 'Maipú',
      direccion: 'Cmo. a Melipilla 17150',
      referencia: 'Construmart',
      lat: -33.5452,
      lng: -70.7827,
      horario: '17:00 - 21:30',
      estado: 'abierto',
      whatsappPhone: '56973024594',
    },
    {
      id: 'carro-2',
      nombre: 'Carro Rey Plaza Ñuñoa',
      comuna: 'Ñuñoa',
      direccion: 'Irarrázaval 3550',
      referencia: 'Plaza Ñuñoa',
      lat: -33.4544,
      lng: -70.5925,
      horario: '13:00 - 22:00',
      estado: 'abierto',
      whatsappPhone: '56933334444',
    },
  ];

  appStore.setCarros(carros, 'sheets');
  assert.equal(appStore.getState().selectedCarroId, 'carro-1');
  assert.equal(eventBus.getLast('carros:listaActualizada')?.source, 'sheets');

  appStore.selectCarro('carro-2', true);
  assert.equal(appStore.getState().selectedCarroId, 'carro-2');
  assert.equal(eventBus.getLast('carros:carroSeleccionado')?.whatsappPhone, '56933334444');

  appStore.clearItems();
  appStore.addItem({
    productoId: 'relleno-manjar--colores',
    nombre: 'Relleno Manjar · Chispitas de colores',
    precioUnitario: 2000,
    cantidad: 2,
  });
  assert.equal(appStore.getState().items[0].cantidad, 2);
  appStore.updateItemQty('relleno-manjar--colores', -1);
  assert.equal(appStore.getState().items[0].cantidad, 1);
  appStore.clearItems();
  assert.equal(appStore.getState().items.length, 0);

  assert.equal(formatCarroDisplayName(carros[0]), 'Carro esq. Construmart (Maipú)');
  assert.equal(formatCarroDisplayName(carros[1]), 'Carro Rey Plaza Ñuñoa');
});
