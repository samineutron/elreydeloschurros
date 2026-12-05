import { Clock } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { getHorarioWarning, type PedidoFieldErrors } from '../logic/pedidoCartLogic';

interface Props {
  clienteNombre: string;
  horaRetiro: string;
  selectedCarro: CarroDTO | null;
  fieldErrors: PedidoFieldErrors;
  onChangeNombre: (value: string) => void;
  onChangeHora: (value: string) => void;
  onBlurField: (field: 'clienteNombre' | 'horaRetiro') => void;
}

export default function PedidoClienteFields({
  clienteNombre,
  horaRetiro,
  selectedCarro,
  fieldErrors,
  onChangeNombre,
  onChangeHora,
  onBlurField,
}: Props) {
  const horarioWarning = selectedCarro
    ? getHorarioWarning(horaRetiro, selectedCarro.horario)
    : null;

  return (
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div class="min-w-0 space-y-1.5">
        <label for="pedido-nombre" class="block text-xs font-bold text-ink">
          2. Tu nombre *
        </label>
        <input
          id="pedido-nombre"
          type="text"
          required
          autoComplete="name"
          maxLength={80}
          value={clienteNombre}
          aria-invalid={fieldErrors.clienteNombre ? 'true' : undefined}
          aria-describedby={fieldErrors.clienteNombre ? 'pedido-nombre-err' : undefined}
          onBlur={() => onBlurField('clienteNombre')}
          onInput={(e) => onChangeNombre((e.target as HTMLInputElement).value)}
          placeholder="Ej: Camila Rojas"
          class="min-h-[44px] w-full rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-sm font-medium text-ink placeholder:text-ink/70"
        />
        {fieldErrors.clienteNombre && (
          <p id="pedido-nombre-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">
            {fieldErrors.clienteNombre}
          </p>
        )}
      </div>

      <div class="min-w-0 space-y-1.5">
        <label for="pedido-hora" class="inline-flex items-center gap-1 text-xs font-bold text-ink">
          <Clock size={13} aria-hidden="true" /> 3. Hora estimada retiro *
        </label>
        <input
          id="pedido-hora"
          type="time"
          required
          value={horaRetiro}
          aria-invalid={fieldErrors.horaRetiro ? 'true' : undefined}
          aria-describedby={fieldErrors.horaRetiro ? 'pedido-hora-err' : undefined}
          onBlur={() => onBlurField('horaRetiro')}
          onInput={(e) => onChangeHora((e.target as HTMLInputElement).value)}
          class="min-h-[44px] w-full rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 font-mono text-sm font-bold text-ink"
        />
        {fieldErrors.horaRetiro && (
          <p id="pedido-hora-err" class="text-xs font-bold text-[var(--feedback-error-ink)]">
            {fieldErrors.horaRetiro}
          </p>
        )}
        {selectedCarro && (
          <span
            class={`block font-mono text-xs ${
              horarioWarning
                ? 'rounded border border-[var(--feedback-warn-border)] bg-[var(--feedback-warn-bg)] px-2 py-1 font-bold text-ink'
                : 'text-ink/80'
            }`}
          >
            {horarioWarning ?? `Horario carro: ${selectedCarro.horario}`}
          </span>
        )}
      </div>
    </div>
  );
}
