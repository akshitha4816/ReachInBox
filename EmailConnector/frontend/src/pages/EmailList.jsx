import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Mail, RefreshCw, Inbox } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import CategoryTag from '../components/CategoryTag'
import FilterDropdown from '../components/FilterDropdown'

export default function EmailList() {
  const [emails, setEmails] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const navigate = useNavigate()

  const fetchEmails = async (pageNum = 1) => {
    try {
      setLoading(true)
      const params = {
        from: (pageNum - 1) * 20,
        size: 20,
      }
      
      if (categoryFilter) {
        params.category = categoryFilter
      }

      const response = await axios.get('/api/emails', { params })
      setEmails(response.data.data)
      setHasMore(response.data.hasMore)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmails(page)
  }, [page, categoryFilter])

  const handleRefresh = () => {
    fetchEmails(page)
  }

  const categoryOptions = [
    { value: 'Interested', label: '🎯 Interested' },
    { value: 'Meeting Booked', label: '📅 Meeting Booked' },
    { value: 'Not Interested', label: '❌ Not Interested' },
    { value: 'Spam', label: '🚫 Spam' },
    { value: 'Out of Office', label: '🏖️ Out of Office' },
    { value: 'Uncategorized', label: '📧 Uncategorized' },
  ]

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error}</p>
        <button
          onClick={handleRefresh}
          className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Inbox className="h-8 w-8 text-blue-600" />
          <h2 className="text-3xl font-bold text-gray-900">Inbox</h2>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FilterDropdown
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={categoryOptions}
          />
        </div>
      </div>

      {loading && emails.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
        </div>
      ) : emails.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Mail className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No emails found</h3>
          <p className="text-gray-500">Your inbox is empty or all emails are filtered out.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {emails.map((email) => (
                <li
                  key={email.id}
                  onClick={() => navigate(`/emails/${email.id}`)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="px-6 py-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                            {email.from.name?.[0]?.toUpperCase() || email.from.address[0].toUpperCase()}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {email.from.name || email.from.address}
                          </p>
                          <p className="text-sm text-gray-500 truncate">{email.from.address}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CategoryTag category={email.aiCategory} />
                        <span className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(email.date), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mb-1">
                      {email.subject}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {email.bodyText || email.body || 'No preview available'}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {(hasMore || page > 1) && (
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm text-gray-700">
                Page {page}
              </span>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={!hasMore}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
