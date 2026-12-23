import {
  factoresTabDefinitions,
  pestanaFactores,
} from "@/config/pestanasFactores";
import { getStepById } from "@/config/steps";
import { PESTANAS_ESTIMACION_FINAL } from "@/config/estimacionFinal";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import AppLayout from "@/layouts/AppLayout/AppLayout";
import NoEncontradoPage from "@/pages/NoEncontrado/NoEncontradoPage";
import Login from "@/pages/Login/Login";
import { PESTANAS_DIAS_GESTION } from "@/config/gestion";
import StageGuard from "@/routes/StageGuard";
import { defaultRoute, routeDefinitions } from "@/routes/routeDefinitions";
import FactoresPage from "@/pages/Factores/Factores/FactoresPage";
import StagePlaceholder from "@/components/StagePlaceholder/StagePlaceholder";
import FasesCostosPage from "@/pages/FasesCostos/FasesCostosPage";
import { sesionActiva } from "@/services/usuario/authService";

const pestanasPorEtapa = {
  "dias-gestion": PESTANAS_DIAS_GESTION,
  "estimacion-final": PESTANAS_ESTIMACION_FINAL,
};

function RequireSession() {
  useLocation();
  return sesionActiva() ? <Outlet /> : <Navigate to="/login" replace />;
}

function RedirectAuthenticatedUser() {
  useLocation();
  return sesionActiva() ? <Navigate to={defaultRoute} replace /> : <Login />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<RedirectAuthenticatedUser />} />
      <Route element={<RequireSession />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to={defaultRoute} replace />} />
          {routeDefinitions
            .filter(
              (route) => route.id !== "factores" && route.id !== "fases-costos",
            )
            .map(({ id, path, Component }) => {
              const tabs =
                id === "dias-gestion" || id === "estimacion-final"
                  ? pestanasPorEtapa[id]
                  : null;
              return (
                <Route
                  key={id}
                  path={path}
                  element={
                    <StageGuard etapa={id}>
                      {tabs ? <Outlet /> : <Component />}
                    </StageGuard>
                  }
                >
                  {tabs && (
                    <>
                      <Route
                        index
                        element={<Navigate to={tabs[0].path} replace />}
                      />
                      {tabs.map((tab) => (
                        <Route
                          key={tab.id}
                          path={tab.id}
                          element={<Component />}
                        />
                      ))}
                    </>
                  )}
                </Route>
              );
            })}
          <Route
            path={getStepById("factores").path}
            element={
              <StageGuard etapa="factores">
                <Outlet />
              </StageGuard>
            }
          >
            <Route
              index
              element={<Navigate to={factoresTabDefinitions[0].path} replace />}
            />
            <Route
              path="estaticos-ito"
              element={
                <Navigate to={pestanaFactores("estaticos").path} replace />
              }
            />
            {factoresTabDefinitions.map((tab) => (
              <Route
                key={tab.id}
                path={tab.path}
                element={<FactoresPage seccion={tab.id} />}
              />
            ))}
          </Route>
          <Route
            path={getStepById("fases-costos").path}
            element={
              <StageGuard etapa="fases-costos">
                <Outlet />
              </StageGuard>
            }
          >
            <Route index element={<Navigate to="distribucion" replace />} />
            <Route
              path="distribucion"
              element={<FasesCostosPage pestaña="distribucion" />}
            />
            <Route path="horas" element={<FasesCostosPage pestaña="horas" />} />
          </Route>
          <Route
            path="/gestion"
            element={<Navigate to={PESTANAS_DIAS_GESTION[1].path} replace />}
          />
          <Route
            path="/factores/gestion"
            element={<Navigate to={getStepById("roles-costos").path} replace />}
          />
          <Route
            path="/historial"
            element={
              <StagePlaceholder title="Historial" stepId="documento-final" />
            }
          />
          <Route path="*" element={<NoEncontradoPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
