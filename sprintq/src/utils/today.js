const today = new Date()

export const TODAY_ISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
export const TODAY_SHORT = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(today)
export const TODAY_LONG = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(today)
