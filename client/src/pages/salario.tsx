import { useMemo, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import { Icon, type IconName } from "@/components/acida/icons";
import { NextLink, ScreenHeader, StepBar, parseAmount, usd, useCountUp, usePersistentState } from "@/components/acida/ui";
import { calculateDeductions, calculateEstimatedGrossSalary } from "@/lib/calculations";
import figuras from "@/assets/figuras-abanico.png";

type Tipo = "empleado" | "independiente";
type Modo = "bruto" | "neto";

interface SalarioState {
  tipo: Tipo;
  dia: string;
  mes: string;
  anio: string;
  modo: Modo;
  monto: number;
}

const INICIAL: SalarioState = { tipo: "empleado", dia: "12", mes: "05", anio: "1990", modo: "bruto", monto: 1500 };

const TIPOS: { id: Tipo; label: string; sub: string; icon: IconName }[] = [
  { id: "empleado", label: "Estoy en planilla", sub: "CSS 9.75 %", icon: "planilla" },
  { id: "independiente", label: "Soy independiente", sub: "CSS 9.36 %", icon: "independiente" },
];

function fechaValida(s: SalarioState): Date | null {
  const d = parseInt(s.dia, 10);
  const m = parseInt(s.mes, 10);
  const y = parseInt(s.anio, 10);
  if (!d || !m || !y || y < 1900 || y > new Date().getFullYear()) return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

function calcular(s: SalarioState, fecha: Date) {
  const isIndependent = s.tipo === "independiente";
  if (s.modo === "bruto") {
    const r = calculateDeductions({ birthDate: fecha, monthlySalary: s.monto, isIndependent });
    return { ...r, bruto: s.monto };
  }
  const r = calculateEstimatedGrossSalary({ birthDate: fecha, targetNetSalary: s.monto, isIndependent });
  return { ...r, bruto: Math.max(0, r.estimatedGrossSalary) };
}

export default function SalarioPage() {
  const params = useParams<{ paso?: string }>();
  const [s, setS] = usePersistentState<SalarioState>("calculadora:salario", INICIAL);
  const fecha = fechaValida(s);
  const r = useMemo(() => (fecha ? calcular(s, fecha) : null), [s, fecha?.getTime()]);

  if (params.paso === "resultado") {
    if (!fecha || !r) return <PasoPerfil s={s} setS={setS} fechaOk={false} />;
    return <Resultado s={s} r={r} />;
  }
  if (params.paso === "2") return <PasoSalario s={s} setS={setS} r={r} />;
  return <PasoPerfil s={s} setS={setS} fechaOk={!!fecha} />;
}

type SetS = (fn: (s: SalarioState) => SalarioState) => void;

function Shell({ children, theme = "hueso" }: { children: ReactNode; theme?: string }) {
  return (
    <div data-theme={theme} className="page">
      <div className="page__inner page__inner--narrow">{children}</div>
    </div>
  );
}

function PasoPerfil({ s, setS, fechaOk }: { s: SalarioState; setS: SetS; fechaOk: boolean }) {
  const campo = (k: "dia" | "mes" | "anio", label: string, max: number) => (
    <label className="date-field">
      <span className="micro" style={{ textTransform: "uppercase" }}>
        {label}
      </span>
      <input
        inputMode="numeric"
        maxLength={max}
        value={s[k]}
        onChange={(e) => {
          const v = e.target.value.replace(/[^0-9]/g, "").slice(0, max);
          setS((p) => ({ ...p, [k]: v }));
        }}
        aria-label={`${label} de nacimiento`}
      />
    </label>
  );
  const anio = parseInt(s.anio, 10);
  return (
    <Shell>
      <section className="screen m-root" aria-labelledby="sal-1">
        <ScreenHeader back="/">Paso 1 / 2</ScreenHeader>
        <StepBar total={2} current={1} />
        <h1 id="sal-1" className="screen__title">¿Cómo trabajas?</h1>

        <div role="radiogroup" aria-label="Tipo de trabajo" className="tipo-grid">
          {TIPOS.map((t) => {
            const on = t.id === s.tipo;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`tipo${on ? " is-on" : ""}`}
                onClick={() => setS((p) => ({ ...p, tipo: t.id }))}
              >
                <Icon name={t.icon} size={52} strokeWidth={1.5} />
                <span className="tipo__label">{t.label}</span>
                <span className="ac-label tipo__sub">{t.sub}</span>
              </button>
            );
          })}
        </div>

        <p className="ac-label" style={{ margin: "36px 0 0", fontSize: 11 }} id="nacimiento">
          Fecha de nacimiento
        </p>
        <div className="date-grid" role="group" aria-labelledby="nacimiento">
          {campo("dia", "Día", 2)}
          {campo("mes", "Mes", 2)}
          {campo("anio", "Año", 4)}
        </div>
        <div className="info-line">
          <span className="ac-note ac-note--filled">i</span>
          <span>
            {!fechaOk
              ? "Revisa la fecha: no es válida."
              : anio < 1972
                ? "Naciste antes de 1972: no cotizas al CSS en este cálculo."
                : "Define si cotizas al CSS."}
          </span>
        </div>

        <div className="screen__cta">
          <NextLink href="/salario/2" disabled={!fechaOk}>
            Siguiente
          </NextLink>
        </div>
      </section>
    </Shell>
  );
}

function PasoSalario({ s, setS, r }: { s: SalarioState; setS: SetS; r: ReturnType<typeof calcular> | null }) {
  const modos: { id: Modo; label: string }[] = [
    { id: "bruto", label: "Sé mi bruto" },
    { id: "neto", label: "Sé mi neto" },
  ];
  const preview = !r
    ? "Completa tu fecha de nacimiento"
    : s.modo === "bruto"
      ? `≈ ${usd(Math.max(0, r.netSalary), 2)} neto`
      : `≈ ${usd(r.bruto, 2)} bruto`;
  return (
    <Shell>
      <section className="screen m-root" aria-labelledby="sal-2">
        <ScreenHeader back="/salario/1">Paso 2 / 2</ScreenHeader>
        <StepBar total={2} current={2} />
        <div className="icon-badge" data-theme="agua">
          <Icon name="tramites" size={52} strokeWidth={1.5} />
        </div>
        <h1 id="sal-2" className="screen__title" style={{ marginTop: 24 }}>
          ¿Cuál es tu salario mensual?
        </h1>

        <div role="group" aria-label="Qué monto conoces" className="segmented">
          {modos.map((m) => {
            const on = m.id === s.modo;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={on}
                className={`ac-label segmented__btn${on ? " is-on" : ""}`}
                onClick={() => setS((p) => ({ ...p, modo: m.id }))}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <label htmlFor="salario" className="ac-label" style={{ marginTop: 28, fontSize: 11 }}>
          {s.modo === "bruto" ? "Antes de descuentos" : "Lo que recibes"}
        </label>
        <div className="big-input">
          <span className="big-input__currency">$</span>
          <input
            id="salario"
            inputMode="numeric"
            value={s.monto ? s.monto.toLocaleString("en-US") : ""}
            onChange={(e) => setS((p) => ({ ...p, monto: parseAmount(e.target.value) }))}
            placeholder="0"
          />
        </div>
        <div style={{ marginTop: 14 }}>
          <span key={preview} className="ac-tag ac-tag--filled m-pop">
            {preview}
          </span>
        </div>

        <div className="screen__cta">
          <NextLink href="/salario/resultado" disabled={!r || !s.monto}>
            Ver desglose
          </NextLink>
        </div>
      </section>
    </Shell>
  );
}

function Resultado({ s, r }: { s: SalarioState; r: ReturnType<typeof calcular> }) {
  const neto = Math.max(0, r.netSalary);
  const animado = useCountUp(Math.floor(neto));
  const centavos = Math.round((neto - Math.floor(neto)) * 100)
    .toString()
    .padStart(2, "0");

  const filas: { icon: IconName; label: string; detalle: string; monto: number }[] = [
    {
      icon: "escudo",
      label: "Seguro social",
      detalle: r.isCSSEligible ? `CSS · ${r.cssRate} %` : "CSS · no aplica (antes de 1972)",
      monto: r.cssAmount,
    },
    {
      icon: "balanza",
      label: "Impuesto sobre la renta",
      detalle: r.incomeTaxRate ? `ISR · tramo ${r.incomeTaxRate} %` : "ISR · exento",
      monto: r.incomeTaxAmount,
    },
    { icon: "birrete", label: "Seguro educativo", detalle: `${r.educationRate} %`, monto: r.educationAmount },
  ];

  return (
    <Shell theme="agua">
      <section className="screen m-root" aria-labelledby="sal-res">
        <ScreenHeader back="/salario/2">[ Tu salario ]</ScreenHeader>

        <div className="result__hero" style={{ marginTop: 28, minHeight: 230 }}>
          <div className="m-sway result__figure result__figure--salario" aria-hidden="true">
            <img className="m-develop" src={figuras} alt="" />
          </div>
          <p id="sal-res" className="ac-label result__kicker">
            Recibes al mes
          </p>
          <p className="result__number result__number--salario">{usd(animado)}</p>
          <p className="result__unit">.{centavos} neto</p>
          <span className="ac-tag result__tag" style={{ marginTop: 24 }}>
            De {usd(r.bruto, 2)} bruto
          </span>
        </div>

        <hr className="ac-rule" style={{ marginTop: 16 }} />
        <p className="ac-label" style={{ margin: "20px 0 0", fontSize: 11 }}>
          Te descuentan {usd(r.totalDeductions, 2)}
        </p>

        <div className="deduction-list">
          {filas.map((f) => (
            <div key={f.label} className="deduction">
              <Icon name={f.icon} size={32} />
              <span className="deduction__text">
                <span className="deduction__label">{f.label}</span>
                <span className="micro" style={{ textTransform: "uppercase" }}>
                  {f.detalle}
                </span>
              </span>
              <span className="deduction__amount">{usd(f.monto, 2)}</span>
            </div>
          ))}
        </div>

        <div className="screen__cta result__actions">
          <Link href="/salario/2" className="ac-label btn-outline">
            Ajustar
          </Link>
          <Link href="/tarifa/1" className="ac-label btn-solid">
            Mi tarifa freelance
          </Link>
        </div>
      </section>
    </Shell>
  );
}
