import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import "./routes.css";
import ChampionPage from "./pages/ChampionPage";
import ComboDetailPage from "./pages/ComboDetailPage";
import ComboFormPage from "./pages/ComboFormPage";
import ComboListPage from "./pages/ComboListPage";
import MainPage from "./pages/MainPage";
import NotFoundPage from "./pages/NotFoundPage";
import TimingTrainerPage from "./pages/TimingTrainerPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainPage />} />
      <Route path="/champions/:championSlug" element={<ChampionPage />} />
      <Route path="/champions/:championSlug/combos" element={<ComboListPage />} />
      <Route path="/champions/:championSlug/combos/new" element={<ComboFormPage />} />
      <Route path="/champions/:championSlug/combos/:comboId" element={<ComboDetailPage />} />
      <Route
        path="/champions/:championSlug/combos/:comboId/edit"
        element={<ComboFormPage />}
      />
      <Route path="/champions/:championSlug/trainer" element={<TimingTrainerPage />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
