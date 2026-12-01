import { useMemo } from "react";
import { Link, useParams } from "wouter";
import { Icon } from "@/components/acida/icons";
import { AmountRow, NextLink, ScreenHeader, StepBar, usd, usePersistentState } from "@/components/acida/ui";
import { AHORRO_OPCIONES, TARIFA_INICIAL, TIEMPO_ITEMS, TRABAJO_ITEMS, VIDA_ITEMS, resumirTarifa } from "@/lib/tarifa";
import type { TarifaResumen, TarifaState } from "@/lib/tarifa";
import TarifaResultado from "./tarifa-resultado";
import trazoAve from "@/assets/trazo-ave.png";
import figuras from "@/assets/figuras-abanico.png";

const PASOS = [
  { n: 1, nombre: "Vida" },
  { n: 2, nombre: "Vivir bien" },
  { n: 3, nombre: "Trabajo" },
  { n: 4, nombre: "Tiempo" },
] as const;

type Setter = (fn: (s: TarifaState) => TarifaState) => void;

export default function TarifaPage() {
  const params = useParams<{ paso?: string }>();
  const [state, setState] = usePersistentState<TarifaState>("calculadora:tarifa", TARIFA_INICIAL);
  const resumen = useMemo(() => resumirTarifa(state), [state]);
  const set: Setter = (fn) => setState((s) => fn(s));

  if (params.paso === "resultado") return <TarifaResultado state={state} resumen={resumen} />;

  const paso = Math.min(4, Math.max(1, parseInt(params.paso ?? "1", 10) || 1));
  const actual = PASOS[paso - 1];
  const atras = paso === 1 ? "/" : `/tarifa/${paso - 1}`;

  return (
    <div data-theme="hueso" className="page">
      <div className="page__inner">
        <div className="desk-only">
          <div className="ac-header">
            <Link href="/" className="desk-home-link">
              <Icon name="back" size={22} strokeWidth={1.8} />
              Calculadora freelance
            </Link>
            <span>[ Tarifa por hora ]</span>
          </div>
          <hr className="ac-rule" style={{ marginTop: 8 }} />
        </div>

        <div className="wizard-grid">
          <nav aria-label="Pasos" className="desk-only wizard-steps">
            <ol className="ac-index">
              {PASOS.map((p) => (
                <li key={p.n}>
                  <Link href={`/tarifa/${p.n}`} className="wizard-steps__link" aria-current={p.n === paso ? "step" : undefined}>
                    <span className={`ac-note${p.n === paso ? " ac-note--solid" : ""}`}>{p.n}</span>
                    <span style={{ opacity: p.n === paso ? 1 : 0.55 }}>{p.nombre}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          <section key={paso} className="screen m-root" aria-labelledby="paso-titulo">
            <ScreenHeader back={atras}>
              Paso {paso} / 4 · {actual.nombre}
            </ScreenHeader>
            <StepBar total={4} current={paso} />
            {paso === 1 && <PasoVida state={state} set={set} resumen={resumen} />}
            {paso === 2 && <PasoAhorro state={state} set={set} resumen={resumen} />}
            {paso === 3 && <PasoTrabajo state={state} set={set} resumen={resumen} />}
            {paso === 4 && <PasoTiempo state={state} set={set} resumen={resumen} />}
            <div className="screen__cta">
              {paso < 4 ? (
                <NextLink href={`/tarifa/${paso + 1}`}>Siguiente</NextLink>
              ) : (
                <NextLink href="/tarifa/resultado" tone="oliva">
                  Ver mi tarifa
                </NextLink>
              )}
            </div>
          </section>

          <TarifaEnVivo state={state} resumen={resumen} />
        </div>
      </div>
    </div>
  );
}

type PasoProps = { state: TarifaState; set: Setter; resumen: TarifaResumen };

function PasoVida({ state, set, resumen }: PasoProps) {
  return (
    <>
      <h1 id="paso-titulo" className="screen__title">¿Cuánto te cuesta vivir al mes?</h1>
      <p className="ac-label screen__hint">Tus gastos personales</p>
      <div className="amount-list">
        {VIDA_ITEMS.map((it) => (
          <AmountRow
            key={it.id}
            icon={it.icon}
            label={it.label}
            value={state.vida[it.id]}
            onChange={(n) => set((s) => ({ ...s, vida: { ...s.vida, [it.id]: n } }))}
          />
        ))}
      </div>
      <div className="total-row">
        <span className="ac-label">Vivir te cuesta</span>
        <span key={resumen.vidaMes} className="m-pop total-row__value">
          {usd(resumen.vidaMes)}
        </span>
      </div>
    </>
  );
}

function PasoAhorro({ state, set, resumen }: PasoProps) {
  const pct = state.ahorroPct;
  return (
    <>
      <div className="ahorro-head">
        <div
          className="m-float ahorro-head__bird"
          style={{ transform: `translateY(${Math.round(24 - pct * 1.6)}px) rotate(${Math.round(6 - pct * 0.4)}deg)` }}
          aria-hidden="true"
        >
          <img className="m-develop" src={trazoAve} alt="" />
        </div>
        <h1 id="paso-titulo" className="screen__title" style={{ maxWidth: "8.5em", position: "relative" }}>
          ¿Cuánto quieres guardar encima?
        </h1>
        <p className="ac-label screen__hint" style={{ position: "relative" }}>
          Ahorro, imprevistos y gustos
        </p>
      </div>

      <div role="radiogroup" aria-label="Ahorro" className="option-list">
        {AHORRO_OPCIONES.map((o) => {
          const on = o.pct === pct;
          return (
            <button
              key={o.pct}
              type="button"
              role="radio"
              aria-checked={on}
              className={`option${on ? " is-on" : ""}`}
              onClick={() => set((s) => ({ ...s, ahorroPct: o.pct }))}
            >
              <span className="option__label">{o.label}</span>
              <span className="ac-label option__pct">+{o.pct} %</span>
            </button>
          );
        })}
      </div>

      <div className="sum-block">
        <div className="sum-block__row">
          <span>Vivir</span>
          <span>{usd(resumen.vidaMes)}</span>
        </div>
        <div className="sum-block__row">
          <span>Guardar</span>
          <span key={resumen.ahorroMes} className="m-pop">
            {usd(resumen.ahorroMes)}
          </span>
        </div>
        <div className="total-row total-row--ruled">
          <span className="ac-label">Necesitas, ya limpio</span>
          <span key={resumen.netoMes} className="m-pop total-row__value">
            {usd(resumen.netoMes)}
            <span style={{ fontSize: 16 }}> /mes</span>
          </span>
        </div>
      </div>
    </>
  );
}

function PasoTrabajo({ state, set, resumen }: PasoProps) {
  return (
    <>
      <h1 id="paso-titulo" className="screen__title">¿Qué necesitas para trabajar?</h1>
      <div style={{ marginTop: 12 }}>
        <span className="ac-tag ac-tag--filled" style={{ fontSize: 11 }}>
          Estos bajan tus impuestos
        </span>
      </div>
      <div className="amount-list">
        {TRABAJO_ITEMS.map((it) => (
          <AmountRow
            key={it.id}
            icon={it.icon}
            label={it.label}
            value={state.trabajo[it.id]}
            onChange={(n) => set((s) => ({ ...s, trabajo: { ...s.trabajo, [it.id]: n } }))}
          />
        ))}
      </div>
      <div className="total-row">
        <span className="ac-label">Trabajar te cuesta</span>
        <span key={resumen.trabajoMes} className="m-pop total-row__value">
          {usd(resumen.trabajoMes)}
        </span>
      </div>
    </>
  );
}

function PasoTiempo({ state, set, resumen }: PasoProps) {
  return (
    <>
      <h1 id="paso-titulo" className="screen__title">¿Cuánto tiempo quieres trabajar?</h1>
      <div className="stepper-list">
        {TIEMPO_ITEMS.map((it) => {
          const v = state[it.id];
          const label = it.label.toLowerCase();
          return (
            <div key={it.id} className="stepper">
              <Icon name={it.icon} size={40} />
              <div className="stepper__text">
                <span className="ac-label" style={{ fontSize: 11, lineHeight: "14px" }}>
                  {it.label}
                </span>
                <span key={v} className="m-pop stepper__value" aria-live="polite">
                  {v}
                </span>
              </div>
              <button
                type="button"
                className="step"
                aria-label={`Menos ${label}`}
                disabled={v <= it.min}
                onClick={() => set((s) => ({ ...s, [it.id]: Math.max(it.min, s[it.id] - 1) }))}
              >
                <Icon name="minus" size={22} strokeWidth={2} />
              </button>
              <button
                type="button"
                className="step"
                aria-label={`Más ${label}`}
                disabled={v >= it.max}
                onClick={() => set((s) => ({ ...s, [it.id]: Math.min(it.max, s[it.id] + 1) }))}
              >
                <Icon name="plus" size={22} strokeWidth={2} />
              </button>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 24 }}>
        <span key={resumen.calc.billableHours} className="ac-tag ac-tag--filled m-pop">
          {Math.round(Math.max(0, resumen.calc.billableHours)).toLocaleString("en-US")} horas al año
        </span>
      </div>
    </>
  );
}

/** Panel de escritorio: la tarifa se recalcula mientras escribes. */
function TarifaEnVivo({ state, resumen }: { state: TarifaState; resumen: TarifaResumen }) {
  const pc = resumen.porCien;
  const pct = (n: number) => `${Math.max(0, n).toFixed(1)}%`;
  const partes = [
    { color: "var(--oliva)", label: "Vida", mes: resumen.partes.vida / 12, w: pc.vida },
    { color: "var(--naranja)", label: `Ahorro ${state.ahorroPct} %`, mes: resumen.partes.ahorro / 12, w: pc.ahorro },
    { color: "var(--azul)", label: "Impuestos", mes: resumen.partes.impuestos / 12, w: pc.impuestos },
    { color: "var(--rosa)", label: "Trabajo", mes: resumen.partes.trabajo / 12, w: pc.trabajo, outline: true },
  ];
  const rate = resumen.calc.hourlyRate;
  return (
    <aside data-theme="limon" aria-live="polite" className="desk-only live-panel">
      <div className="m-sway live-panel__figure" aria-hidden="true">
        <img className="m-develop" src={figuras} alt="" />
      </div>
      <p className="ac-label" style={{ margin: 0, position: "relative" }}>
        Tu tarifa, en vivo
      </p>
      <p className="live-panel__rate">
        <span key={rate.toFixed(2)} className="m-pop">
          {usd(rate, 2)}
        </span>
      </p>
      <p className="live-panel__unit">por hora</p>
      <div
        className="m-bar-live stack-bar"
        role="img"
        aria-label={partes.map((p) => `${p.label} ${pct(p.w)}`).join(", ")}
        style={{ marginTop: 32, height: 20, maxWidth: 220 }}
      >
        {partes.map((p) => (
          <span key={p.label} style={{ width: pct(p.w), background: p.color }} />
        ))}
      </div>
      <div className="legend" style={{ maxWidth: 220 }}>
        {partes.map((p) => (
          <div key={p.label} className="legend__row">
            <span className={`legend__swatch${p.outline ? " legend__swatch--outline" : ""}`} style={{ background: p.color }} />
            <span style={{ flex: 1 }}>{p.label}</span>
            <span>{usd(p.mes)}</span>
          </div>
        ))}
        <span className="micro" style={{ textTransform: "uppercase", marginTop: 4 }}>
          Al mes
        </span>
      </div>
    </aside>
  );
}
