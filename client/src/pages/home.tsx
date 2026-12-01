import { Link } from "wouter";
import { ClockIcon, Icon } from "@/components/acida/icons";
import trazoAve from "@/assets/trazo-ave.png";
import logo from "@/assets/logo-acida.png";
import yappyLogo from "@/assets/yappy-negro.png";
import bmcLogo from "@/assets/buymeacoffee-negro.png";

export default function HomePage() {
  return (
    <div data-theme="hueso" className="page">
      <div className="page__inner home m-root">
        <div className="ac-header home__header">
          <span>Calculadora freelance</span>
          <span>
            <span className="ac-iconbox ac-iconbox--xs ac-iconbox--circle" />
            <span className="desk-hide">PA</span>
            <span className="desk-only-inline">República de Panamá</span>
          </span>
        </div>
        <hr className="ac-rule desk-only" style={{ marginTop: 18 }} />

        <div className="home__main">
          <div className="home__hero">
            <h1 className="home__title">¿Cuánto debes cobrar?</h1>
            <img
              src={trazoAve}
              alt="Ilustración de línea: un trazo que se transforma en ave"
              className="m-reveal home__art"
            />
            <hr className="ac-rule desk-hide" />
          </div>

          <div className="home__choices">
            <Link href="/tarifa/1" className="choice" data-theme="limon">
              <span className="choice__icon">
                <ClockIcon size={48} />
                <span className="ac-note ac-note--solid desk-only-inline">1</span>
              </span>
              <span className="choice__body">
                <span className="choice__text">
                  <span className="choice__title">Tarifa por hora</span>
                  <span className="ac-label choice__sub">Para independientes · 4 pasos</span>
                </span>
                <Icon name="arrow" size={28} strokeWidth={1.8} />
              </span>
            </Link>

            <Link href="/salario/1" className="choice" data-theme="agua">
              <span className="choice__icon">
                <Icon name="billete" size={48} />
                <span className="ac-note ac-note--solid desk-only-inline">2</span>
              </span>
              <span className="choice__body">
                <span className="choice__text">
                  <span className="choice__title">Salario neto</span>
                  <span className="ac-label choice__sub">CSS, ISR y seguro educativo</span>
                </span>
                <Icon name="arrow" size={28} strokeWidth={1.8} />
              </span>
            </Link>
          </div>
        </div>

        <footer className="home__footer">
          <div className="home__footer-row">
            <img src={logo} alt="ácida" className="m-logo home__logo" />
            <span className="micro" style={{ textTransform: "uppercase" }}>
              Ley 462 · 2025 · Estimación informativa
            </span>
          </div>
          <p className="home__credits">
            Creado por{" "}
            <a href="https://instagram.com/mfgonz" target="_blank" rel="noopener noreferrer">
              @mfgonz
            </a>
            . Consulta siempre con un contador autorizado. ¿Ideas o errores?{" "}
            <a href="mailto:hola@mfgonz.com">Escríbeme</a>.
          </p>
          <p className="home__donate">
            <span className="ac-label">Apoya la herramienta</span>
            <a
              className="donate-link"
              href="https://link.yappy.com.pa/stc/y%2F4nv4rqJ5hLwKoMH1eNqBSk16Vdr9BZvaim7nGhYrA%3D"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={yappyLogo} alt="Donar con Yappy" style={{ height: 22 }} />
            </a>
            <a className="donate-link" href="https://www.buymeacoffee.com/mfgonz" target="_blank" rel="noopener noreferrer">
              <img src={bmcLogo} alt="Buy me a coffee" style={{ height: 28 }} />
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
