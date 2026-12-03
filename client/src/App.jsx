import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CreateAccount from './pages/CreateAccount'
import Login from './pages/Login'
import Connect from './pages/Connect'
import Chat from './pages/Chat'
import Invite from './pages/Invite'
import VerifyOtp from './pages/VerifyOtp'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateAccount />} />
        <Route path="/login" element={<Login />} />
        <Route path="/invite/:token" element={<Invite />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App