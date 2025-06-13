import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("mortgage-calculator", "routes/mortgage-calculator.tsx"),
] satisfies RouteConfig;
