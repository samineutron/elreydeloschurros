export interface ItemPedidoDTO {
  productoId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
}

export interface PedidoAnticipadoDTO {
  carroId: string;
  carroNombre: string;
  carroWhatsapp: string;
  clienteNombre: string;
  horaRetiro: string;
  items: ItemPedidoDTO[];
}

export interface CotizacionEventoDTO {
  tipoEvento: 'cumpleanos' | 'matrimonio' | 'corporativo' | 'otro';
  fecha: string;
  comuna: string;
  invitados: number;
  contactoNombre: string;
  contactoTelefono: string;
}
