import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addOrIncrementItem,
  getHorarioWarning,
  getPedidoTotalClp,
  removeItem,
  updateItemQuantity,
  validatePedidoAnticipado,
} from '../src/features/pedidos-eventos/logic/pedidoCartLogic.ts';
import {
  buildEventoWhatsappMessage,
  buildPedidoWhatsappMessage,
  normalizeChileWhatsapp,
} from '../src/features/pedidos-eventos/logic/whatsappFormatter.ts';

const OPEN_CARRO = {
  id: 'carro-providencia',
  nombre: 'Carro Rey Providencia',
  comuna: 'Providencia',
  direccion: 'Av. Providencia 1998',
  referencia: 'Metro Pedro de Valdivia',
  lat: -33.4258,
  lng: -70.6146,
  horario: '12:00 - 21:30',
  estado: 'abierto',
  whatsappPhone: '56911112222',
};

test('cart item operations increment, update, remove, and sum totals', () => {
  let items = addOrIncrementItem([], {
    productoId: 'relleno-nutella--colores',
    nombre: 'Relleno Nutella · Chispitas de colores',
    precioUnitario: 2500,
  });
  items = addOrIncrementItem(items, {
    productoId: 'relleno-nutella--colores',
    nombre: 'Relleno Nutella · Chispitas de colores',
    precioUnitario: 2500,
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].cantidad, 2);
  assert.equal(getPedidoTotalClp(items), 5000);

  items = updateItemQuantity(items, 'relleno-nutella--colores', -1);
  assert.equal(items[0].cantidad, 1);
  items = removeItem(items, 'relleno-nutella--colores');
  assert.equal(items.length, 0);
});

test('getHorarioWarning detects times outside carro schedule', () => {
  assert.equal(getHorarioWarning('14:30', '12:00 - 21:30'), null);
  assert.equal(getHorarioWarning('10:00', '12:00 - 21:30'), 'Fuera del horario del carro (12:00 - 21:30).');
  assert.equal(getHorarioWarning('01:00', '20:00 - 02:00'), null);
});

test('validatePedidoAnticipado rejects invalid fields and closed carros', () => {
  const closed = { ...OPEN_CARRO, estado: 'cerrado' };
  const invalid = validatePedidoAnticipado({
    items: [],
    carro: closed,
    clienteNombre: 'A',
    horaRetiro: '99:99',
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.length, 4);
});

test('whatsapp formatters normalize phones and include short product names', () => {
  assert.equal(normalizeChileWhatsapp('912345678'), '56912345678');
  assert.equal(normalizeChileWhatsapp('+56 9 1234 5678'), '56912345678');
  assert.equal(normalizeChileWhatsapp('12345'), null);

  const msg = buildPedidoWhatsappMessage({
    carroId: OPEN_CARRO.id,
    carroNombre: OPEN_CARRO.nombre,
    carroWhatsapp: OPEN_CARRO.whatsappPhone,
    clienteNombre: 'Camila Rojas',
    horaRetiro: '16:30',
    items: [
      {
        productoId: 'espanoles-media-docena',
        nombre: 'Españoles 1/2 docena (6un)',
        precioUnitario: 3000,
        cantidad: 2,
      },
    ],
  });
  assert.match(msg, /2x Españoles 1\/2 docena \(6un\) \(\$6\.000\)/);
  assert.match(msg, /\*Total estimado:\* \$6\.000/);

  const eventMsg = buildEventoWhatsappMessage({
    tipoEvento: 'cumpleanos',
    fecha: '2026-12-20',
    comuna: 'Ñuñoa',
    invitados: 60,
    contactoNombre: 'Luis',
    contactoTelefono: '56911112222',
  });
  assert.match(eventMsg, /Cumpleaños/);
});
