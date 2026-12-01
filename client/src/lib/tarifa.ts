import { calculateFreelanceRate, type FreelanceCalculationResults } from "./calculations";
import type { IconName } from "@/components/acida/icons";

export const VIDA_ITEMS = [
  { id: "vivienda", label: "Vivienda", icon: "vivienda" },
  { id: "comida", label: "Comida", icon: "comida" },
  { id: "transporte", label: "Transporte", icon: "transporte" },
  { id: "salud", label: "Salud", icon: "salud" },
  { id: "familia", label: "Familia y deudas", icon: "familia" },
  { id: "otros", label: "Otros", icon: "otros" },
] as const satisfies readonly { id: string; label: string; icon: IconName }[];

export const TRABAJO_ITEMS = [
  { id: "oficina", label: "Oficina o cowork", icon: "oficina" },
  { id: "equipo", label: "Equipos y software", icon: "equipo" },
  { id: "marketing", label: "Marketing", icon: "marketing" },
  { id: "cursos", label: "Cursos y libros", icon: "cursos" },
  { id: "tramites", label: "Contador y trámites", icon: "tramites" },
  { id: "otros", label: "Otros", icon: "otros" },
] as const satisfies readonly { id: string; label: string; icon: IconName }[];

export const AHORRO_OPCIONES = [
  { pct: 0, label: "Cubrir lo justo" },
  { pct: 10, label: "Un colchón" },
  { pct: 20, label: "Vivir bien" },
  { pct: 30, label: "Construir a futuro" },
] as const;

export const TIEMPO_ITEMS = [
  { id: "horas", label: "Horas por semana", icon: "reloj", min: 1, max: 80 },
  { id: "semanas", label: "Semanas al año", icon: "calendario", min: 1, max: 52 },
  { id: "vacaciones", label: "Días de vacaciones", icon: "sol", min: 0, max: 60 },
] as const satisfies readonly { id: string; label: string; icon: IconName; min: number; max: number }[];

export type VidaId = (typeof VIDA_ITEMS)[number]["id"];
export type TrabajoId = (typeof TRABAJO_ITEMS)[number]["id"];
export type TiempoId = (typeof TIEMPO_ITEMS)[number]["id"];

export interface TarifaState {
  vida: Record<VidaId, number>;
  ahorroPct: number;
  trabajo: Record<TrabajoId, number>;
  horas: number;
  semanas: number;
  vacaciones: number;
}

export const TARIFA_INICIAL: TarifaState = {
  vida: { vivienda: 650, comida: 350, transporte: 150, salud: 120, familia: 200, otros: 130 },
  ahorroPct: 20,
  trabajo: { oficina: 100, equipo: 120, marketing: 40, cursos: 20, tramites: 0, otros: 0 },
  horas: 40,
  semanas: 48,
  vacaciones: 10,
};

// Tasas para independientes (Ley 462 de 2025): ISR progresivo, CSS IVM 9.36 %, seguro educativo 1.25 %.
export const TASA_CSS = 9.36;
export const TASA_SE = 1.25;

const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + (b || 0), 0);

export interface TarifaResumen {
  vidaMes: number;
  ahorroMes: number;
  netoMes: number;
  trabajoMes: number;
  calc: FreelanceCalculationResults;
  /** Montos anuales de cada parte del ingreso bruto. Suman el ingreso bruto. */
  partes: { vida: number; ahorro: number; impuestos: number; trabajo: number };
  /** De cada $100 facturados. */
  porCien: { vida: number; ahorro: number; impuestos: number; trabajo: number; isr: number; css: number; se: number };
}

export function resumirTarifa(s: TarifaState): TarifaResumen {
  const vidaMes = sum(s.vida);
  const ahorroMes = vidaMes * (s.ahorroPct / 100);
  const netoMes = vidaMes + ahorroMes;
  const t = s.trabajo;
  const trabajoMes = sum(t);

  // Todo se calcula sobre montos anuales: el ingreso neto deseado y los gastos se pasan a año.
  const calc = calculateFreelanceRate({
    annualIncome: netoMes * 12,
    officeRent: t.oficina,
    equipment: t.equipo,
    insurance: 0,
    marketing: t.marketing,
    training: t.cursos,
    otherExpenses: t.tramites + t.otros,
    incomeTax: 15,
    socialSecurity: TASA_CSS,
    educationInsurance: TASA_SE,
    hoursPerWeek: s.horas,
    weeksPerYear: s.semanas,
    vacationDays: s.vacaciones,
  });

  const partes = {
    vida: vidaMes * 12,
    ahorro: ahorroMes * 12,
    impuestos: calc.annualTaxes,
    trabajo: calc.annualExpenses,
  };
  const g = calc.grossAnnualIncome > 0 ? calc.grossAnnualIncome : 1;
  const pc = (n: number) => (n / g) * 100;

  return {
    vidaMes,
    ahorroMes,
    netoMes,
    trabajoMes,
    calc,
    partes,
    porCien: {
      vida: pc(partes.vida),
      ahorro: pc(partes.ahorro),
      impuestos: pc(partes.impuestos),
      trabajo: pc(partes.trabajo),
      isr: pc(calc.annualIncomeTax),
      css: pc(calc.annualSocialSecurity),
      se: pc(calc.annualEducationInsurance),
    },
  };
}
