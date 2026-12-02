import { useState } from 'preact/hooks';
import { Clock, Loader2, Send } from 'lucide-preact';
import type { ItemPedidoDTO } from '../../../contracts/pedidos-eventos.contract';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { OpcionChispitas, ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { getHorarioWarning, validatePedidoAnticipado } from '../logic/pedidoCartLogic';
import { buildPedidoWhatsappMessage, buildWhatsappUrl, formatWhatsappDisplay } from '../logic/whatsappFormatter';
import CarroSelector from './CarroSelector';
import FormFeedbackBanner from './FormFeedbackBanner';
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
  const [sending, setSending] = useState(false);
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const [sentCarroName, setSentCarroName] = useState<string>('');

  const selectedCarro = carros.find((c) => c.id === selectedCarroId) ?? null;
  const horarioWarning = selectedCarro ? getHorarioWarning(horaRetiro, selectedCarro.horario) : null;

  const handleSubmit = (event: Event) => {
    event.preventDefault();
    setLastUrl(null);
    const check = validatePedidoAnticipado({ items, carro: selectedCarro, clienteNombre, horaRetiro });
    if (!check.valid || !check.dto) {
      setErrors(check.errors);
      return;
    }

    const url = buildWhatsappUrl(check.dto.carroWhatsapp, buildPedidoWhatsappMessage(check.dto));
    if (!url) {
      setErrors(['No pudimos construir el enlace de WhatsApp para este carro.']);
      return;
    }

    setErrors([]);
    setSending(true);
    setSentCarroName(check.dto.carroNombre);
    window.setTimeout(() => {
      setSending(false);
      setLastUrl(url);
      window.open(url, '_blank', 'noopener,noreferrer');
    }, 320);
  };

  return (
    <article
      id="pedido-anticipado"
      class={`nb-card flex w-full min-w-0 flex-col gap-5 p-4 sm:p-6 ${props.highlighted ? 'ring-4 ring-accent' : ''}`}
    >
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-1">
          <span class="inline-flex rounded-full border-2 border-border-strong bg-accent px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-on-accent">
            Flujo A · Retiro sin fila
          </span>
          <h3 class="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Pedido Anticipado por Carro
          </h3>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={props.onClearItems}
            class="min-h-[44px] rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 font-mono text-xs font-bold text-ink"
          >
            Vaciar
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <QuickAddEmptyState productosRapidos={props.productosRapidos} onQuickAdd={props.onQuickAdd} />
      ) : (
        <PedidoItemsList items={items} onAdjustQty={props.onAdjustQty} onRemoveItem={props.onRemoveItem} />
      )}

      <form onSubmit={handleSubmit} noValidate class="min-w-0 space-y-4">
        <CarroSelector carros={carros} selectedCarroId={selectedCarroId} onSelectCarro={props.onSelectCarro} />

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="min-w-0 space-y-1.5 text-xs font-bold text-ink">
            <span class="font-mono uppercase text-accent">2. Tu nombre *</span>
            <input
              type="text"
              required
              maxLength={80}
              value={clienteNombre}
              onInput={(e) => props.onChangeNombre((e.target as HTMLInputElement).value)}
              placeholder="Ej: Camila Rojas"
              class="min-h-[44px] w-full rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-sm font-medium text-ink placeholder:text-ink/50"
            />
          </label>
          <label class="min-w-0 space-y-1.5 text-xs font-bold text-ink">
            <span class="inline-flex items-center gap-1 font-mono uppercase text-accent">
              <Clock size={12} aria-hidden="true" /> 3. Hora estimada retiro *
            </span>
            <input
              type="time"
              required
              value={horaRetiro}
              onInput={(e) => props.onChangeHora((e.target as HTMLInputElement).value)}
              class="min-h-[44px] w-full rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 font-mono text-sm font-bold text-ink"
            />
            {selectedCarro && (
              <span class={`block font-mono text-[11px] ${horarioWarning ? 'rounded bg-accent-secondary/35 px-2 py-1 text-ink' : 'text-ink/75'}`}>
                {horarioWarning ?? `Horario carro: ${selectedCarro.horario}`}
              </span>
            )}
          </label>
        </div>

        <FormFeedbackBanner
          errors={errors}
          successUrl={lastUrl}
          successMessage={`Pedido listo para ${sentCarroName}.`}
        />

        <button type="submit" disabled={sending} class="nb-btn w-full bg-accent text-sm text-on-accent">
          {sending ? <Loader2 size={16} class="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          {sending
            ? 'Preparando WhatsApp...'
            : selectedCarro
              ? `Enviar a ${selectedCarro.comuna} (${formatWhatsappDisplay(selectedCarro.whatsappPhone)})`
              : 'Enviar pedido por WhatsApp del carro'}
        </button>
      </form>
    </article>
  );
}
