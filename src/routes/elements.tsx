import LoadingPage from "@/pages/LoadingPage";
import { Suspense, lazy, type ComponentType } from "react";

// ----------------------------------------------------------------------

const Loadable = (Component: ComponentType) => () => (
  <Suspense fallback={<LoadingPage />}>
    <Component />
  </Suspense>
);

// ----------------------------------------------------------------------

export const Page = Loadable(lazy(() => import("../pages/Home")));
export const LiveTrafficPage = Loadable(
  lazy(() => import("../pages/LiveTraffic")),
);
export const EmergencyPage = Loadable(
  lazy(() => import("../pages/EmergencyPage")),
);
export const StatisticsPage = Loadable(lazy(() => import("../pages/Charts")));
export const FlightMapPage = Loadable(lazy(() => import("../pages/FlightMap")));
export const AirportsPage = Loadable(
  lazy(() => import("../pages/AirportsPage")),
);
export const SearchAirportPage = Loadable(
  lazy(() => import("../pages/SearchAirportPage")),
);
export const FrequenciesPage = Loadable(
  lazy(() => import("../pages/FrequenciesPage")),
);
