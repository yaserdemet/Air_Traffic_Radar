import { useRouteError } from "react-router-dom";
import { ErrorView } from "./ErrorView";

export default function ErrorPage() {
  return <ErrorView error={useRouteError()} />;
}
