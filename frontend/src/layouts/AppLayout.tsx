import { Outlet } from 'react-router-dom'
import { DeviceShell } from '../components/device/DeviceShell'

export function AppLayout() {
  return (
    <DeviceShell>
      <Outlet />
    </DeviceShell>
  )
}
