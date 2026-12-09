import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { FiCalendar, FiEdit3, FiImage } from 'react-icons/fi'
import CreateAccount from './pages/CreateAccount'
import Login from './pages/Login'
import Chat from './pages/Chat'
import Invite from './pages/Invite'
import VerifyOtp from './pages/VerifyOtp'
import Profile from './pages/Profile'
import Connect from './pages/Connect'
import Settings from './pages/Settings'
import AppLayout from './components/AppLayout'
import ComingSoon from './components/ComingSoon'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateAccount />} />
        <Route path="/login" element={<Login />} />
        <Route path="/invite/:token" element={<Invite />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/chat" element={<Chat />} />

        {/* Bottom navigation tabs */}
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="profile" replace />} />
          <Route path="profile" element={<Profile />} />
          <Route path="connect" element={<Connect />} />
          <Route path="settings" element={<Settings />} />
          <Route
            path="dates"
            element={
              <ComingSoon
                title="Dates"
                subtitle="Your special days together"
                Icon={FiCalendar}
                text="Anniversary countdown and special days will be here."
              />
            }
          />
          <Route
            path="notes"
            element={
              <ComingSoon
                title="Notes"
                subtitle="Write together"
                Icon={FiEdit3}
                text="Shared notes and your bucket list will be here."
              />
            }
          />
          <Route
            path="memories"
            element={
              <ComingSoon
                title="Memories"
                subtitle="Your photo album"
                Icon={FiImage}
                text="Photos and videos you keep together will be here."
              />
            }
          />
        </Route>

        {/* Pazhaya link-ku */}
        <Route path="/connect" element={<Navigate to="/app/connect" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App