export default function CategoryTag({ category }) {
  const getCategoryStyle = (cat) => {
    const styles = {
      'Interested': 'bg-green-100 text-green-800 border-green-200',
      'Meeting Booked': 'bg-blue-100 text-blue-800 border-blue-200',
      'Not Interested': 'bg-gray-100 text-gray-800 border-gray-200',
      'Spam': 'bg-red-100 text-red-800 border-red-200',
      'Out of Office': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Uncategorized': 'bg-purple-100 text-purple-800 border-purple-200',
    }
    return styles[cat] || styles['Uncategorized']
  }

  const getCategoryEmoji = (cat) => {
    const emojis = {
      'Interested': '🎯',
      'Meeting Booked': '📅',
      'Not Interested': '❌',
      'Spam': '🚫',
      'Out of Office': '🏖️',
      'Uncategorized': '📧',
    }
    return emojis[cat] || emojis['Uncategorized']
  }

  if (!category) return null

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryStyle(category)}`}
    >
      <span className="mr-1">{getCategoryEmoji(category)}</span>
      {category}
    </span>
  )
}
