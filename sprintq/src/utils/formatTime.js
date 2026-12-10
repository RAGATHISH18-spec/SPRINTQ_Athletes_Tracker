function formatTime(seconds, event = '') {
  if (event === 'Long Jump' || event === 'High Jump') return `${Number(seconds).toFixed(2)}m`
  if (event === '800m' || event === '1500m') {
    const minutes = Math.floor(seconds / 60)
    return `${minutes}:${(seconds % 60).toFixed(2).padStart(5, '0')}`
  }
  return `${Number(seconds).toFixed(2)}s`
}

export default formatTime
