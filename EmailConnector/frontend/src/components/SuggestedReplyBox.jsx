import { useState } from 'react'
import { Sparkles, Copy, Check } from 'lucide-react'

export default function SuggestedReplyBox({ reply, context, onRegenerate, loading }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(reply)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center justify-center space-x-2">
          <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
          <span className="text-blue-600 font-medium">Generating AI reply...</span>
        </div>
      </div>
    )
  }

  if (!reply) return null

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">AI Suggested Reply</h3>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1" />
                Copy
              </>
            )}
          </button>
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Sparkles className="h-4 w-4 mr-1" />
              Regenerate
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-md p-4 mb-4">
        <p className="text-gray-800 whitespace-pre-wrap">{reply}</p>
      </div>

      {context && context.length > 0 && (
        <details className="text-xs text-gray-600">
          <summary className="cursor-pointer font-medium hover:text-gray-900">
            View Context Used ({context.length} sources)
          </summary>
          <div className="mt-2 space-y-2 pl-4">
            {context.map((ctx, idx) => (
              <div key={idx} className="bg-white bg-opacity-50 rounded p-2 border-l-2 border-blue-300">
                {ctx}
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
