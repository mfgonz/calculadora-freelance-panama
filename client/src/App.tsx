import { useEffect } from "react";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import HomePage from "@/pages/home";
import TarifaPage from "@/pages/tarifa";
import SalarioPage from "@/pages/salario";
import NotFound from "@/pages/not-found";

/** Cada pantalla empieza arriba, como en una app. */
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function App() {
  return (
    <>
      <Toaster />
      <ScrollToTop />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/tarifa">
          <Redirect to="/tarifa/1" />
        </Route>
        <Route path="/tarifa/:paso" component={TarifaPage} />
        <Route path="/salario">
          <Redirect to="/salario/1" />
        </Route>
        <Route path="/salario/:paso" component={SalarioPage} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

export default App;
