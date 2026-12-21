

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Optimizer from "./pages/Optimizer";
import Hospitals from "./pages/Hospitals";
import MyPlan from "./pages/Myplan";
import Schemes from "./pages/Schemes";
import Analytics from "./pages/Analytics";

export default function App() {

  return (
    <BrowserRouter>

      <Routes>

        <Route element={<DashboardLayout />}>

          <Route index element={<Dashboard />} />

          <Route path="chat" element={<Chat />} />

          <Route
            path="optimizer"
            element={<Optimizer />}
          />

          <Route
            path="hospitals"
            element={<Hospitals />}
          />

          <Route
            path="my-plan"
            element={<MyPlan />}
          />

          <Route
            path="schemes"
            element={<Schemes />}
          />

          <Route
            path="analytics"
            element={<Analytics />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}
