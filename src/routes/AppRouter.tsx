import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../modules/auth/pages/Login";
import ProtectedRoute from "./ProtectedRoute";
import ProjectsPage from "../modules/projects/pages/ProjectsPage";
import AppLayout from "../layouts/AppLayout";
import { DevelopersPage } from "../modules/developers/pages/DevelopersPage";
import { ProjectDetailPage } from "../modules/projects/pages/ProjectsDetailPage";
import AppLayoutDev from "../layouts/AppLayoutDev";
import Unauthorized from "../components/Unauthorized";
import ProjectsDeveloperPage from "../modules/dev/ProjectsDeveloperPage";
import ProjectsDeveloperPageDetail from "../modules/dev/ProjectsDeveloperPageDetail";
import { ReportDetailPage } from "../modules/reports/ReportDetailPage";
import { AdminControlPage } from "../pages/developer/AdminControlPage";
import GithubCallback from "../pages/developer/GithubCallback";
import { ReportPage } from "../modules/reports/ReportPage";

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/unauthorized" element={<Unauthorized />} />
                {/*ADMIN */}
                <Route element={<AppLayout />}>
                    <Route
                        path="/projects"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <ProjectsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:id"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <ProjectDetailPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/developers"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <DevelopersPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:id/report/:id"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <ReportDetailPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <AdminControlPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/reports"
                        element={
                            <ProtectedRoute roles={["admin"]}>
                                <ReportPage />
                            </ProtectedRoute>
                        }
                    />


                </Route>

                {/*DEVELOPER */}

                <Route element={<AppLayoutDev />}>
                    <Route
                        path="/projectsDeveloper"
                        element={
                            <ProtectedRoute roles={["developer"]}>
                                <ProjectsDeveloperPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projectsDeveloper/:id"
                        element={
                            <ProtectedRoute roles={["developer"]}>
                                <ProjectsDeveloperPageDetail />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/github/callback"
                        element={<GithubCallback />}
                    />

                </Route>

            </Routes>
        </BrowserRouter>
    );
}