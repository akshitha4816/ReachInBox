import { Routes, Route } from 'react-router-dom'
import EmailList from './pages/EmailList'
import EmailSearch from './pages/EmailSearch'
import EmailDetails from './pages/EmailDetails'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ReachInbox
              </h1>
              <span className="ml-3 text-sm text-gray-500">AI Email Onebox</span>
            </div>
            <nav className="flex space-x-4">
              <a href="/" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                Inbox
              </a>
              <a href="/search" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                Search
              </a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<EmailList />} />
          <Route path="/search" element={<EmailSearch />} />
          <Route path="/emails/:id" element={<EmailDetails />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
