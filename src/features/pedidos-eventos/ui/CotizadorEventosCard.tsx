import { useState } from 'preact/hooks';
import { Calendar, Loader2, PartyPopper, Send, Users } from 'lucide-preact';
import {
  getTodayIsoDate,
  validateCotizacionEvento,
  type EventoFormDraft,
} from '../logic/eventosValidation';
import {
  buildEventoWhatsappMessage,
  buildWhatsappUrl,
  formatWhatsappDisplay,
} from '../logic/whatsappFormatter';
import EventoTypeSelector from './EventoTypeSelector';
import FormFeedbackBanner from './FormFeedbackBanner';

interface Props {
  whatsappEventos: string;
}

const INITIAL_DRAFT: EventoFormDraft = {
  tipoEvento: 'cumpleanos',
  fecha: '',
  comuna: '',
  invitados: '50',
  contactoNombre: '',
  contactoTelefono: '',
};

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-sm text-ink placeholder:text-ink/50';

export default function CotizadorEventosCard({ whatsappEventos }: Props) {
  const [draft, setDraft] = useState<EventoFormDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [lastUrl, setLastUrl] = useState<string | null>(null);

  const updateField = <K extends keyof EventoFormDraft>(key: K, value: EventoFormDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: Event) => {
    event.preventDefault();
    setLastUrl(null);
    const check = validateCotizacionEvento(draft);
    if (!check.valid || !check.dto) {
      setErrors(check.errors);
      return;
    }

    const url = buildWhatsappUrl(whatsappEventos, buildEventoWhatsappMessage(check.dto));
    if (!url) {
      setErrors(['No pudimos construir el enlace de WhatsApp para eventos.']);
      return;
    }

    setErrors([]);
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setLastUrl(url);
      window.open(url, '_blank', 'noopener,noreferrer');
    }, 320);
  };

  return (
    <article id="cotizador-eventos" class="nb-card flex w-full min-w-0 flex-col gap-5 p-4 sm:p-6">
      <div class="space-y-1">
        <span class="inline-flex items-center gap-1.5 rounded-full border-2 border-border-strong bg-accent-secondary px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-on-secondary">
          <PartyPopper size={12} aria-hidden="true" />
          Flujo B · Carros y catering en vivo
        </span>
        <h3 class="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Cotizador de Eventos y Cumpleaños
        </h3>
        <p class="text-sm text-ink/85">
          Cotiza directo con coordinación central ({formatWhatsappDisplay(whatsappEventos)}).
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate class="space-y-4">
        <EventoTypeSelector
          value={draft.tipoEvento}
          onChange={(tipo) => updateField('tipoEvento', tipo)}
        />

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="min-w-0 space-y-1.5 text-xs font-bold text-ink">
            <span class="inline-flex items-center gap-1 font-mono uppercase text-accent">
              <Calendar size={12} aria-hidden="true" /> Fecha estimada *
            </span>
            <input type="date" required min={getTodayIsoDate()} value={draft.fecha} onInput={(e) => updateField('fecha', (e.target as HTMLInputElement).value)} class={`${INPUT_CLASS} font-mono`} />
          </label>
          <label class="space-y-1.5 text-xs font-bold text-ink">
            <span class="inline-flex items-center gap-1 font-mono uppercase text-accent">
              <Users size={12} aria-hidden="true" /> Invitados aprox. *
            </span>
            <input type="number" required min={10} max={5000} value={draft.invitados} onInput={(e) => updateField('invitados', (e.target as HTMLInputElement).value)} class={`${INPUT_CLASS} font-mono font-bold tabular-nums`} />
          </label>
        </div>

        <label class="block space-y-1.5 text-xs font-bold text-ink">
          <span class="font-mono uppercase text-accent">Comuna del evento *</span>
          <input type="text" required maxLength={60} value={draft.comuna} onInput={(e) => updateField('comuna', (e.target as HTMLInputElement).value)} placeholder="Ej: Ñuñoa, Maipú, Las Condes..." class={INPUT_CLASS} />
        </label>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="min-w-0 space-y-1.5 text-xs font-bold text-ink">
            <span class="font-mono uppercase text-accent">Nombre de contacto *</span>
            <input type="text" required maxLength={80} value={draft.contactoNombre} onInput={(e) => updateField('contactoNombre', (e.target as HTMLInputElement).value)} placeholder="Tu nombre" class={INPUT_CLASS} />
          </label>
          <label class="space-y-1.5 text-xs font-bold text-ink">
            <span class="font-mono uppercase text-accent">WhatsApp / Teléfono *</span>
            <input type="tel" required maxLength={25} value={draft.contactoTelefono} onInput={(e) => updateField('contactoTelefono', (e.target as HTMLInputElement).value)} placeholder="+56 9 1234 5678" class={`${INPUT_CLASS} font-mono`} />
          </label>
        </div>

        <FormFeedbackBanner errors={errors} successUrl={lastUrl} successMessage="Cotización lista para enviar." />

        <button type="submit" disabled={sending} class="nb-btn w-full bg-accent-secondary text-sm text-on-secondary">
          {sending ? <Loader2 size={16} class="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          {sending ? 'Preparando cotización...' : 'Cotizar evento por WhatsApp'}
        </button>
      </form>
    </article>
  );
}
