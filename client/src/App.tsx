import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Parqueur from "./pages/Parqueur";
import AdminQR from "./pages/AdminQR";
import Profile from "./pages/Profile";
import ParkingsMap from "./pages/ParkingsMap";
import Parkings from "./pages/Parkings";
import ParkingDetail from "./pages/ParkingDetail";
import MesTickets from "./pages/MesTickets";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/parqueur"} component={Parqueur} />
      <Route path={"/admin/qr"} component={AdminQR} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/parkings"} component={Parkings} />
      <Route path={"/parkings/map"} component={ParkingsMap} />
      <Route path={"/parking/:id"} component={ParkingDetail} />
      <Route path={"/mes-tickets"} component={MesTickets} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
