import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Icon, type IconName } from "./icons";

export const usd = (n: number, decimals = 0) =>
  "$" +
  (Number.isFinite(n) ? n : 0).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const parseAmount = (raw: string) => {
  const n = parseInt(String(raw).replace(/[^0-9]/g, ""), 10);
  return Number.isNaN(n) ? 0 : n;
};

/** Encabezado de cada pantalla: volver + etiqueta en mono. */
export function ScreenHeader({ back, children }: { back?: string; children: ReactNode }) {
  return (
    <div className="ac-header screen-header">
      {back ? (
        <Link href={back} aria-label="Volver" className="back-link">
          <Icon name="back" size={26} strokeWidth={1.8} />
        </Link>
      ) : (
        <span />
      )}
      <span>{children}</span>
    </div>
  );
}

/** Barra de pasos: un trazo por paso, el actual se llena. */
export function StepBar({ total, current }: { total: number; current: number }) {
  return (
    <div className="step-bar" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i + 1 === current ? "m-fill is-done" : i + 1 < current ? "is-done" : ""} />
      ))}
    </div>
  );
}

/** Botón principal oscuro a todo lo ancho, con flecha. */
export function NextLink({
  href,
  children,
  tone = "ink",
  disabled = false,
}: {
  href: string;
  children: ReactNode;
  tone?: "ink" | "oliva";
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <span className={`ac-label next-btn next-btn--${tone} is-disabled`} aria-disabled="true">
        {children}
        <Icon name="arrow" size={26} strokeWidth={1.8} />
      </span>
    );
  }
  return (
    <Link href={href} className={`ac-label next-btn next-btn--${tone}`}>
      {children}
      <Icon name="arrow" size={26} strokeWidth={1.8} />
    </Link>
  );
}

/** Fila de gasto: ícono, nombre y monto editable. */
export function AmountRow({
  icon,
  label,
  value,
  onChange,
}: {
  icon: IconName;
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="row amount-row">
      <Icon name={icon} size={36} />
      <span className="amount-row__label">{label}</span>
      <span className="amount-row__currency">$</span>
      <input
        inputMode="numeric"
        aria-label={`${label} al mes`}
        value={value ? String(value) : ""}
        onChange={(e) => onChange(parseAmount(e.target.value))}
        placeholder="0"
        className="amount-row__input"
      />
    </label>
  );
}

/** Número que cuenta hacia arriba al aparecer (respeta prefers-reduced-motion). */
export function useCountUp(target: number, duration = 1500, delay = 300) {
  const still =
    typeof window !== "undefined" &&
    !!window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [p, setP] = useState(still ? 1 : 0);

  useEffect(() => {
    if (still) return;
    setP(0);
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const next = Math.max(0, Math.min(1, (now - t0) / duration));
      setP(next);
      if (next < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay, still]);

  const eased = 1 - Math.pow(1 - p, 3);
  return target * eased;
}

/** Estado guardado en sessionStorage: sobrevive recargas, se borra al cerrar la pestaña. */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* almacenamiento no disponible: el estado vive solo en memoria */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
