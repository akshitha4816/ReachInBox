import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Search as SearchIcon, RefreshCw } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import SearchBar from '../components/SearchBar'
import FilterDropdown from '../components/FilterDropdown'
import CategoryTag from '../components/CategoryTag'

export default function EmailSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [emails, setEmails] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [folderFilter, setFolderFilter] = useState('')
  const navigate = useNavigate()

  const handleSearch = async () => {
    if (!searchQuery.trim() && !categoryFilter && !folderFilter) {
      return
    }

    try {
      setLoading(true)
      const params = {
        q: searchQuery,
        size: 50,
      }

      if (categoryFilter) params.category = categoryFilter
      if (folderFilter) params.folder = folderFilter

      const response = await axios.get('/api/emails/search', { params })
      setEmails(response.data.data)
      setSearched(true)
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const categoryOptions = [
    { value: 'Interested', label: '🎯 Interested' },
    { value: 'Meeting Booked', label: '📅 Meeting Booked' },
    { value: 'Not Interested', label: '❌ Not Interested' },
    { value: 'Spam', label: '🚫 Spam' },
    { value: 'Out of Office', label: '🏖️ Out of Office' },
    { value: 'Uncategorized', label: '📧 Uncategorized' },
  ]

  const folderOptions = [
    { value: 'INBOX', label: 'Inbox' },
    { value: 'Sent', label: 'Sent' },
    { value: 'Drafts', label: 'Drafts' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <SearchIcon className="h-8 w-8 text-blue-600" />
        <h2 className="text-3xl font-bold text-gray-900">Search Emails</h2>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onSearch={handleSearch}
          placeholder="Search by subject, body, sender..."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FilterDropdown
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={categoryOptions}
          />
          <FilterDropdown
            label="Folder"
            value={folderFilter}
            onChange={setFolderFilter}
            options={folderOptions}
          />
        </div>

        <button
          onClick={handleSearch}
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <SearchIcon className="h-4 w-4 mr-2" />
              Search
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
        </div>
      )}

      {!loading && searched && emails.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <SearchIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-500">Try adjusting your search criteria.</p>
        </div>
      )}

      {!loading && emails.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Found {emails.length} email{emails.length !== 1 ? 's' : ''}
            </h3>
          </div>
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
      )}
    </div>
  )
}
