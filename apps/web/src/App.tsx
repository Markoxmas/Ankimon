import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './layout/AppShell'
import { SettingsPage } from './features/languages/SettingsPage'
import { VocabularyDetailPage } from './features/vocabulary/VocabularyDetailPage'
import { VocabularyPage } from './features/vocabulary/VocabularyPage'
import { HomePage } from './pages/HomePage'
import { ReviewPage } from './pages/ReviewPage'
import { ScriptReviewPage } from './pages/ScriptReviewPage'
import { ScriptStudyPage } from './pages/ScriptStudyPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="script-study" element={<ScriptStudyPage />} />
        <Route path="script-review" element={<ScriptReviewPage />} />
        <Route path="vocabulary" element={<VocabularyPage />} />
        <Route path="vocabulary/:id" element={<VocabularyDetailPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}