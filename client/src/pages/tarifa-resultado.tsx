import { Link } from "wouter";
import { Icon } from "@/components/acida/icons";
import { ScreenHeader, usd, useCountUp } from "@/components/acida/ui";
import { useToast } from "@/hooks/use-toast";
import { TASA_CSS, TASA_SE, TRABAJO_ITEMS, VIDA_ITEMS } from "@/lib/tarifa";
import type { TarifaResumen, TarifaState } from "@/lib/tarifa";
import figuras from "@/assets/figuras-abanico.png";

export default function TarifaResultado({ state, resumen }: { state: TarifaState; resumen: TarifaResumen }) {
  const { toast } = useToast();
  const c = resumen.calc;
  const rate = useCountUp(c.hourlyRate);
  const pc = resumen.porCien;
  const horas = Math.round(Math.max(0, c.billableHours));

  const partes = [
    { color: "var(--oliva)", label: "Vida", v: pc.vida },
    { color: "var(--naranja)", label: "Ahorro", v: pc.ahorro },
    { color: "var(--azul)", label: "Impuestos", v: pc.impuestos, taxes: true },
    { color: "var(--rosa)", label: "Trabajo", v: pc.trabajo, outline: true },
  ];
  const resumenTexto = `Mi tarifa freelance en Panamá: ${usd(c.hourlyRate, 2)} por hora (${usd(c.grossAnnualIncome / 12)} al mes, ${horas.toLocaleString("en-US")} h al año).`;

  const compartir = async () => {
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Calculadora freelance", text: resumenTexto, url });
        return;
      }
      await navigator.clipboard.writeText(`${resumenTexto} ${url}`);
      toast({ title: "Copiado", description: "Tu tarifa quedó en el portapapeles." });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        toast({ title: "No se pudo compartir", description: resumenTexto });
      }
    }
  };

  const descargarCsv = () => {
    const fila = (a: string, b: string | number) => `"${a}","${b}"`;
    const lineas = [
      "Calculadora freelance - Panamá",
      `Fecha,${new Date().toLocaleDateString("es-PA")}`,
      "",
      "Gastos personales (mensual),Monto",
      ...VIDA_ITEMS.map((it) => fila(it.label, usd(state.vida[it.id], 2))),
      fila("Ahorro", `${state.ahorroPct} %`),
      "",
      "Gastos de trabajo (mensual),Monto",
      ...TRABAJO_ITEMS.map((it) => fila(it.label, usd(state.trabajo[it.id], 2))),
      "",
      "Tiempo,Valor",
      fila("Horas por semana", state.horas),
      fila("Semanas al año", state.semanas),
      fila("Días de vacaciones", state.vacaciones),
      "",
      "Resultado,Monto",
      fila("Tarifa por hora", usd(c.hourlyRate, 2)),
      fila("Ingreso bruto anual", usd(c.grossAnnualIncome, 2)),
      fila("Gastos de trabajo anuales", usd(c.annualExpenses, 2)),
      fila("ISR anual", usd(c.annualIncomeTax, 2)),
      fila(`CSS anual (${TASA_CSS} %)`, usd(c.annualSocialSecurity, 2)),
      fila(`Seguro educativo anual (${TASA_SE} %)`, usd(c.annualEducationInsurance, 2)),
      fila("Total impuestos y deducciones", usd(c.annualTaxes, 2)),
      fila("Ingreso neto anual", usd(c.netAnnualIncome, 2)),
      fila("Horas facturables al año", horas),
    ];
    const blob = new Blob(["﻿" + lineas.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tarifa-freelance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div data-theme="limon" className="page page--result">
      <div className="page__inner result m-root">
        <ScreenHeader back="/tarifa/4">[ Tu tarifa ]</ScreenHeader>

        <div className="result__grid">
          <div className="result__hero">
            <div className="m-sway result__figure" aria-hidden="true">
              <img className="m-develop" src={figuras} alt="" />
            </div>
            <p className="ac-label result__kicker">Cobra al menos</p>
            <p className="result__number">{usd(rate, 2)}</p>
            <p className="result__unit">por hora</p>
            <span className="ac-tag result__tag">
              {usd(c.grossAnnualIncome / 12)} al mes · {horas.toLocaleString("en-US")} h al año
            </span>
          </div>

          <div className="result__detail">
            <hr className="ac-rule desk-hide" />
            <p className="ac-label result__kicker" style={{ marginTop: 18 }}>
              De cada $100 que cobras
            </p>
            <div
              className="m-bar stack-bar"
              style={{ marginTop: 10, height: 24 }}
              role="img"
              aria-label={partes.map((p) => `${Math.round(p.v)} ${p.label.toLowerCase()}`).join(", ")}
            >
              {partes.map((p) => (
                <span key={p.label} style={{ width: `${Math.max(0, p.v)}%`, background: p.color }} />
              ))}
            </div>
            <div className="legend legend--lg">
              {partes.map((p) => (
                <div key={p.label} className="legend__row">
                  <span className={`legend__swatch${p.outline ? " legend__swatch--outline" : ""}`} style={{ background: p.color }} />
                  <span style={{ flex: 1 }}>{p.label}</span>
                  {p.taxes && (
                    <a href="#desglose-anual" className="micro adj-link">
                      ISR · CSS · SE
                    </a>
                  )}
                  <span>{usd(p.v)}</span>
                </div>
              ))}
            </div>

            <section id="desglose-anual" aria-labelledby="desglose-titulo" className="annual">
              <h2 id="desglose-titulo" className="ac-label result__kicker">
                Desglose anual
              </h2>
              <dl className="annual__list">
                <div className="annual__row">
                  <dt>Ingreso bruto</dt>
                  <dd>{usd(c.grossAnnualIncome, 2)}</dd>
                </div>
                <div className="annual__row">
                  <dt>Gastos de trabajo</dt>
                  <dd>−{usd(c.annualExpenses, 2)}</dd>
                </div>
                <div className="annual__row">
                  <dt>
                    ISR <span className="micro annual__rate">Tramos 15 % y 25 %</span>
                  </dt>
                  <dd>−{usd(c.annualIncomeTax, 2)}</dd>
                </div>
                <div className="annual__row">
                  <dt>
                    CSS <span className="micro annual__rate">{TASA_CSS} %</span>
                  </dt>
                  <dd>−{usd(c.annualSocialSecurity, 2)}</dd>
                </div>
                <div className="annual__row">
                  <dt>
                    Seguro educativo <span className="micro annual__rate">{TASA_SE} %</span>
                  </dt>
                  <dd>−{usd(c.annualEducationInsurance, 2)}</dd>
                </div>
                <div className="annual__row annual__row--total">
                  <dt>Ingreso neto</dt>
                  <dd>{usd(c.netAnnualIncome, 2)}</dd>
                </div>
              </dl>
            </section>

            <div className="result__actions">
              <Link href="/tarifa/1" className="ac-label btn-outline">
                Ajustar
              </Link>
              <button type="button" onClick={compartir} className="ac-label btn-solid">
                Compartir
                <Icon name="share" size={22} strokeWidth={1.8} />
              </button>
            </div>
            <button type="button" onClick={descargarCsv} className="micro text-btn">
              Descargar cálculo (CSV)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
