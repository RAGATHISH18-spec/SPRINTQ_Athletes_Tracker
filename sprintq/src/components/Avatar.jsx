function Avatar({ initials, color = 'mint', size = 'normal' }) {
  return <span className={`avatar avatar-${color} avatar-${size}`}>{initials}</span>
}

export default Avatar
