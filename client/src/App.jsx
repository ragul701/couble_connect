import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CreateAccount from './pages/CreateAccount'
import Connect from './pages/Connect'
import Chat from './pages/Chat'
import VerifyOtp from './pages/VerifyOtp'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateAccount />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App