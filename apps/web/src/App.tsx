import { useEffect, useState } from 'react'
import { APP_NAME } from '@ankimon/shared'
import './App.css'

type ApiHello = { message: string }
type DbHealth = { status: string; database: boolean }

function App() {
  const [apiMessage, setApiMessage] = useState<string | null>(null)
  const [dbStatus, setDbStatus] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/hello')
      .then((res) => res.json())
      .then((data: ApiHello) => setApiMessage(data.message))
      .catch(() => setApiMessage('Could not reach API'))

    fetch('/api/health/db')
      .then((res) => res.json())
      .then((data: DbHealth) =>
        setDbStatus(data.database ? 'connected' : 'not connected'),
      )
      .catch(() => setDbStatus('not connected'))
  }, [])

  return (
    <main className="hello">
      <h1>Hello from {APP_NAME}</h1>
      <p>Frontend is running.</p>
      <p>API: {apiMessage ?? '…'}</p>
      <p>Database: {dbStatus ?? '…'}</p>
    </main>
  )
}

export default App