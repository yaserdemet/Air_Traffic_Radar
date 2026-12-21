import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import Layout from "../components/layout";
import ErrorPage from "../pages/ErrorPage";
import {
  Page,
  LiveTrafficPage,
  EmergencyPage,
  StatisticsPage,
  FlightMapPage,
  AirportsPage,
  SearchAirportPage,
  FrequenciesPage,
} from "./elements";

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Layout>
        <Outlet />
      </Layout>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Page />,
      },
      {
        path: "dashboard",
        element: <Navigate to="/" replace />,
      },
      {
        path: "live-traffic",
        element: <LiveTrafficPage />,
      },
      {
        path: "emergency",
        element: <EmergencyPage />,
      },
      {
        path: "statistics",
        element: <StatisticsPage />,
      },
      {
        path: "flight-map",
        element: <FlightMapPage />,
      },
      {
        path: "airports",
        element: <AirportsPage />,
      },
      {
        path: "search-airport",
        element: <SearchAirportPage />,
      },
      {
        path: "frequencies",
        element: <FrequenciesPage />,
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
