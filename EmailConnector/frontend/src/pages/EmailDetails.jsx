import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, Sparkles, Mail, Calendar, User, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import CategoryTag from '../components/CategoryTag'
import SuggestedReplyBox from '../components/SuggestedReplyBox'

export default function EmailDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [email, setEmail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [suggestedReply, setSuggestedReply] = useState(null)
  const [replyLoading, setReplyLoading] = useState(false)

  useEffect(() => {
    fetchEmail()
  }, [id])

  const fetchEmail = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`/api/emails/${id}`)
      setEmail(response.data)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateReply = async () => {
    try {
      setReplyLoading(true)
      const response = await axios.post(`/api/emails/${id}/suggest-reply`)
      setSuggestedReply(response.data)
    } catch (err) {
      console.error('Failed to generate reply:', err)
      alert('Failed to generate reply. Please try again.')
    } finally {
      setReplyLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (error || !email) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error: {error || 'Email not found'}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
        >
          Back to inbox
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back to Inbox
      </button>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900 flex-1">{email.subject}</h1>
            <CategoryTag category={email.aiCategory} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                  {email.from.name?.[0]?.toUpperCase() || email.from.address[0].toUpperCase()}
                </div>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <p className="text-sm font-medium text-gray-900">
                    {email.from.name || email.from.address}
                  </p>
                </div>
                <p className="text-sm text-gray-500">{email.from.address}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(email.date), 'PPpp')}</span>
            </div>

            {email.to && email.to.length > 0 && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">To:</span>{' '}
                {email.to.map(recipient => recipient.name || recipient.address).join(', ')}
              </div>
            )}

            {email.cc && email.cc.length > 0 && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">CC:</span>{' '}
                {email.cc.map(recipient => recipient.name || recipient.address).join(', ')}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-6">
          {email.bodyHtml ? (
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
            />
          ) : (
            <div className="whitespace-pre-wrap text-gray-800">
              {email.bodyText || email.body || 'No content'}
            </div>
          )}
        </div>

        {email.attachments && email.attachments.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-2">
              Attachments ({email.attachments.length})
            </h3>
            <ul className="space-y-2">
              {email.attachments.map((attachment, idx) => (
                <li key={idx} className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span>{attachment.filename}</span>
                  <span className="text-gray-400">
                    ({(attachment.size / 1024).toFixed(1)} KB)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleGenerateReply}
          disabled={replyLoading}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <Sparkles className={`h-5 w-5 mr-2 ${replyLoading ? 'animate-pulse' : ''}`} />
          {replyLoading ? 'Generating...' : 'Generate AI Reply'}
        </button>
      </div>

      {suggestedReply && (
        <SuggestedReplyBox
          reply={suggestedReply.reply}
          context={suggestedReply.context}
          onRegenerate={handleGenerateReply}
          loading={replyLoading}
        />
      )}

      {replyLoading && !suggestedReply && (
        <SuggestedReplyBox loading={true} />
      )}
    </div>
  )
}
