import { useEffect } from 'react'
import Icon from './Icon.jsx'

function Modal({ title, eyebrow, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section aria-labelledby="modal-title" aria-modal="true" className="invite-modal" role="dialog">
        <button aria-label="Close dialog" className="modal-close" onClick={onClose} type="button"><Icon name="close" size={18} /></button>
        <span className="eyebrow">{eyebrow}</span><h2 id="modal-title">{title}</h2>
        {children}
      </section>
    </div>
  )
}

export default Modal
