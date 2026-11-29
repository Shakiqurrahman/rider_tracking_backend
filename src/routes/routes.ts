import { Router } from "express";
import { authRoutes } from "../modules/Auth/auth.route";
import { reportRoutes } from "../modules/Report/report.route";
import userRoutes from "../modules/User/user.route";

const routes: Router = Router();

const moduleRoutes = [
    {
        path: "/auth",
        route: authRoutes,
    },
    {
        path: "/users",
        route: userRoutes,
    },
    {
        path: "/reports",
        route: reportRoutes,
    },
];

moduleRoutes.forEach((route) => routes.use(route.path, route.route));

export default routes;
