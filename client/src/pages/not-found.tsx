import { Link } from "wouter";
import { NextLink } from "@/components/acida/ui";

export default function NotFound() {
  return (
    <div data-theme="hueso" className="page">
      <div className="page__inner page__inner--narrow m-root">
        <div className="ac-header screen-header">
          <Link href="/" style={{ textDecoration: "none" }}>
            Calculadora freelance
          </Link>
          <span>[ 404 ]</span>
        </div>
        <h1 className="screen__title">Esta página no existe.</h1>
        <p className="ac-label screen__hint">Vuelve al inicio para calcular</p>
        <div className="screen__cta">
          <NextLink href="/">Ir al inicio</NextLink>
        </div>
      </div>
    </div>
  );
}
