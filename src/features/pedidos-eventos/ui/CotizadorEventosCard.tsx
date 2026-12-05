import { useRef, useState } from 'preact/hooks';
import { Calendar, Send, Users } from 'lucide-preact';
import {
  getTodayIsoDate,
  validateCotizacionEvento,
  type EventoFieldErrors,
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
  'min-h-[44px] w-full rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-sm text-ink placeholder:text-ink/70';

export default function CotizadorEventosCard({ whatsappEventos }: Props) {
  const [draft, setDraft] = useState<EventoFormDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<EventoFieldErrors>({});
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const updateField = <K extends keyof EventoFormDraft>(key: K, value: EventoFormDraft[K]) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (fieldErrors[key]) {
      const check = validateCotizacionEvento(next);
      setFieldErrors((prev) => ({ ...prev, [key]: check.fieldErrors[key] }));
    }
  };

  const handleBlur = (key: keyof EventoFormDraft) => {
    const check = validateCotizacionEvento(draft);
    setFieldErrors((prev) => ({ ...prev, [key]: check.fieldErrors[key] }));
  };

  const handleSubmit = (event: Event) => {
    event.preventDefault();
    setLastUrl(null);
    const check = validateCotizacionEvento(draft);
    if (!check.valid || !check.dto) {
      setErrors(check.errors);
      setFieldErrors(check.fieldErrors);
      queueMicrotask(() => errorRef.current?.focus());
      return;
    }
    const url = buildWhatsappUrl(whatsappEventos, buildEventoWhatsappMessage(check.dto));
    if (!url) {
      setErrors(['No pudimos construir el enlace de WhatsApp para eventos.']);
      queueMicrotask(() => errorRef.current?.focus());
      return;
    }
    setErrors([]);
    setFieldErrors({});
    setLastUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <article id="cotizador-eventos" class="nb-card flex w-full min-w-0 flex-col gap-5 p-4 sm:p-6">
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1">
          <h3 class="font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Cotizador de Eventos y Cumpleaños
          </h3>
          <p class="text-sm text-ink/85">
            Coordinación central: {formatWhatsappDisplay(whatsappEventos)}
          </p>
        </div>
        <img
          src="/images/brand/rey-personaje.webp"
          alt="El Rey de los Churros para eventos"
          width="440"
          height="627"
          loading="lazy"
          decoding="async"
          class="hidden h-16 w-auto shrink-0 object-contain sm:block"
        />
      </div>

      <form onSubmit={handleSubmit} noValidate class="space-y-4">
        <EventoTypeSelector value={draft.tipoEvento} onChange={(tipo) => updateField('tipoEvento', tipo)} />

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="min-w-0 space-y-1.5">
            <label for="ev-fecha" class="inline-flex items-center gap-1 text-xs font-bold text-ink">
              <Calendar size={13} aria-hidden="true" /> Fecha estimada *
            </label>
            <input id="ev-fecha" type="date" required min={getTodayIsoDate()} value={draft.fecha} aria-invalid={fieldErrors.fecha ? 'true' : undefined} aria-describedby={fieldErrors.fecha ? 'ev-fecha-err' : undefined} onBlur={() => handleBlur('fecha')} onInput={(e) => updateField('fecha', (e.target as HTMLInputElement).value)} class={`${INPUT_CLASS} font-mono`} />
            {fieldErrors.fecha && <p id="ev-fecha-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">{fieldErrors.fecha}</p>}
          </div>
          <div class="min-w-0 space-y-1.5">
            <label for="ev-invitados" class="inline-flex items-center gap-1 text-xs font-bold text-ink">
              <Users size={13} aria-hidden="true" /> Invitados aprox. *
            </label>
            <input id="ev-invitados" type="number" required min={10} max={5000} value={draft.invitados} aria-invalid={fieldErrors.invitados ? 'true' : undefined} aria-describedby={fieldErrors.invitados ? 'ev-inv-err' : undefined} onBlur={() => handleBlur('invitados')} onInput={(e) => updateField('invitados', (e.target as HTMLInputElement).value)} class={`${INPUT_CLASS} font-mono font-bold tabular-nums`} />
            {fieldErrors.invitados && <p id="ev-inv-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">{fieldErrors.invitados}</p>}
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="ev-comuna" class="block text-xs font-bold text-ink">Comuna del evento *</label>
          <input id="ev-comuna" type="text" required maxLength={60} value={draft.comuna} aria-invalid={fieldErrors.comuna ? 'true' : undefined} aria-describedby={fieldErrors.comuna ? 'ev-comuna-err' : undefined} onBlur={() => handleBlur('comuna')} onInput={(e) => updateField('comuna', (e.target as HTMLInputElement).value)} placeholder="Ej: Ñuñoa, Maipú, Las Condes..." class={INPUT_CLASS} />
          {fieldErrors.comuna && <p id="ev-comuna-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">{fieldErrors.comuna}</p>}
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="min-w-0 space-y-1.5">
            <label for="ev-nombre" class="block text-xs font-bold text-ink">Nombre de contacto *</label>
            <input id="ev-nombre" type="text" required autoComplete="name" maxLength={80} value={draft.contactoNombre} aria-invalid={fieldErrors.contactoNombre ? 'true' : undefined} aria-describedby={fieldErrors.contactoNombre ? 'ev-nombre-err' : undefined} onBlur={() => handleBlur('contactoNombre')} onInput={(e) => updateField('contactoNombre', (e.target as HTMLInputElement).value)} placeholder="Tu nombre" class={INPUT_CLASS} />
            {fieldErrors.contactoNombre && <p id="ev-nombre-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">{fieldErrors.contactoNombre}</p>}
          </div>
          <div class="min-w-0 space-y-1.5">
            <label for="ev-tel" class="block text-xs font-bold text-ink">WhatsApp / Teléfono *</label>
            <input id="ev-tel" type="tel" required autoComplete="tel" maxLength={25} value={draft.contactoTelefono} aria-invalid={fieldErrors.contactoTelefono ? 'true' : undefined} aria-describedby={fieldErrors.contactoTelefono ? 'ev-tel-err' : undefined} onBlur={() => handleBlur('contactoTelefono')} onInput={(e) => updateField('contactoTelefono', (e.target as HTMLInputElement).value)} placeholder="+56 9 1234 5678" class={`${INPUT_CLASS} font-mono`} />
            {fieldErrors.contactoTelefono && <p id="ev-tel-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">{fieldErrors.contactoTelefono}</p>}
          </div>
        </div>

        <FormFeedbackBanner errors={errors} errorRef={errorRef} successUrl={lastUrl} successMessage="Cotización lista para enviar." />

        <button type="submit" class="nb-btn w-full bg-accent-secondary text-sm text-on-secondary">
          <Send size={16} aria-hidden="true" />
          Cotizar evento por WhatsApp
        </button>
      </form>
    </article>
  );
}
