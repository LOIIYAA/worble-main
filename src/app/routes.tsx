import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { WelcomePage } from '../pages/WelcomePage';
import { HubPage } from '../pages/HubPage';
import { WorldSelectionPage } from '../pages/WorldSelectionPage';
import { ExplorePage } from '../pages/ExplorePage';
import { CreatePage } from '../pages/CreatePage';
import { MyWorldsPage } from '../pages/MyWorldsPage';
import { ParentAccountPage } from '../pages/ParentAccountPage';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/play" element={<HubPage />} />
        <Route path="/worlds/:mode" element={<WorldSelectionPage />} />
        <Route path="/explore/:worldId" element={<ExplorePage />} />
        <Route path="/create/:worldId" element={<CreatePage />} />
        <Route path="/my-worlds" element={<MyWorldsPage />} />
        <Route path="/account" element={<ParentAccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
