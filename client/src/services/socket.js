import { io } from 'socket.io-client'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const SOCKET_URL = API_URL.replace(/\/api\/?$/, '')

export function connectSocket() {
  return io(SOCKET_URL, {
    auth: { token: localStorage.getItem('cc_token') },
    // Mudhalla direct websocket, work aagala na mattum polling
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 500,
    reconnectionDelayMax: 3000,
  })
}