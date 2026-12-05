import { useRef, useState } from 'preact/hooks';
import { Send } from 'lucide-preact';
import type { ItemPedidoDTO } from '../../../contracts/pedidos-eventos.contract';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { OpcionChispitas, ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { validatePedidoAnticipado, type PedidoFieldErrors } from '../logic/pedidoCartLogic';
import {
  buildPedidoWhatsappMessage,
  buildWhatsappUrl,
  formatWhatsappDisplay,
} from '../logic/whatsappFormatter';
import CarroSelector from './CarroSelector';
import FormFeedbackBanner from './FormFeedbackBanner';
import PedidoClienteFields from './PedidoClienteFields';
import PedidoItemsList from './PedidoItemsList';
import QuickAddEmptyState from './QuickAddEmptyState';

interface Props {
  items: ItemPedidoDTO[];
  carros: CarroDTO[];
  selectedCarroId: string | null;
  clienteNombre: string;
  horaRetiro: string;
  productosRapidos: ProductoChurroDTO[];
  highlighted: boolean;
  onSelectCarro: (carroId: string) => void;
  onChangeNombre: (value: string) => void;
  onChangeHora: (value: string) => void;
  onQuickAdd: (producto: ProductoChurroDTO, chispitas?: OpcionChispitas) => void;
  onAdjustQty: (productoId: string, delta: number) => void;
  onRemoveItem: (productoId: string) => void;
  onClearItems: () => void;
}

export default function PedidoAnticipadoCard(props: Props) {
  const { items, carros, selectedCarroId, clienteNombre, horaRetiro } = props;
  const [errors, setErrors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<PedidoFieldErrors>({});
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const [sentCarroName, setSentCarroName] = useState<string>('');
  const errorRef = useRef<HTMLDivElement>(null);

  const selectedCarro = carros.find((c) => c.id === selectedCarroId) ?? null;

  const revalidate = (field: keyof PedidoFieldErrors, nextNombre = clienteNombre, nextHora = horaRetiro) => {
    const check = validatePedidoAnticipado({
      items,
      carro: selectedCarro,
      clienteNombre: nextNombre,
      horaRetiro: nextHora,
    });
    setFieldErrors((prev) => ({ ...prev, [field]: check.fieldErrors[field] }));
  };

  const handleSubmit = (event: Event) => {
    event.preventDefault();
    setLastUrl(null);
    const check = validatePedidoAnticipado({ items, carro: selectedCarro, clienteNombre, horaRetiro });
    if (!check.valid || !check.dto) {
      setErrors(check.errors);
      setFieldErrors(check.fieldErrors);
      queueMicrotask(() => errorRef.current?.focus());
      return;
    }

    const url = buildWhatsappUrl(check.dto.carroWhatsapp, buildPedidoWhatsappMessage(check.dto));
    if (!url) {
      setErrors(['No pudimos construir el enlace de WhatsApp para este carro.']);
      queueMicrotask(() => errorRef.current?.focus());
      return;
    }

    setErrors([]);
    setFieldErrors({});
    setSentCarroName(check.dto.carroNombre);
    setLastUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      id="pedido-anticipado"
      class={`nb-card flex w-full min-w-0 flex-col gap-5 p-4 sm:p-6 ${props.highlighted ? 'ring-4 ring-accent-secondary' : ''}`}
    >
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-1">
          <h3 class="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Pedido Anticipado por Carro
          </h3>
          <p class="text-sm text-ink/85">
            Retira caliente directo en tu carro.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={props.onClearItems}
            class="min-h-[44px] cursor-pointer rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-xs font-bold text-ink hover:bg-surface-alt"
          >
            Vaciar
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <QuickAddEmptyState productosRapidos={props.productosRapidos} error={fieldErrors.items} onQuickAdd={props.onQuickAdd} />
      ) : (
        <PedidoItemsList items={items} onAdjustQty={props.onAdjustQty} onRemoveItem={props.onRemoveItem} />
      )}

      <form onSubmit={handleSubmit} noValidate class="min-w-0 space-y-4">
        <CarroSelector carros={carros} selectedCarroId={selectedCarroId} error={fieldErrors.carro} onSelectCarro={props.onSelectCarro} />

        <PedidoClienteFields
          clienteNombre={clienteNombre}
          horaRetiro={horaRetiro}
          selectedCarro={selectedCarro}
          fieldErrors={fieldErrors}
          onBlurField={(field) => revalidate(field)}
          onChangeNombre={(v) => {
            props.onChangeNombre(v);
            if (fieldErrors.clienteNombre) revalidate('clienteNombre', v, horaRetiro);
          }}
          onChangeHora={(v) => {
            props.onChangeHora(v);
            if (fieldErrors.horaRetiro) revalidate('horaRetiro', clienteNombre, v);
          }}
        />

        <FormFeedbackBanner errors={errors} errorRef={errorRef} successUrl={lastUrl} successMessage={`Pedido listo para ${sentCarroName}.`} />

        <button type="submit" class="nb-btn w-full bg-accent text-sm text-on-accent">
          <Send size={16} aria-hidden="true" />
          {selectedCarro
            ? `Enviar a ${selectedCarro.nombre} (${formatWhatsappDisplay(selectedCarro.whatsappPhone)})`
            : 'Enviar pedido por WhatsApp del carro'}
        </button>
      </form>
    </article>
  );
}
