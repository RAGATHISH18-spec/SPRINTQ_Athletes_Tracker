import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['Captain', 'Athlete'],
        message: 'Role must be either Captain or Athlete',
      },
      default: 'Athlete',
      required: true,
    },
    eventCategories: {
      type: [
        {
          type: String,
          trim: true,
          minlength: [1, 'Event category cannot be empty'],
        },
      ],
      default: [],
    },
    yearOfStudy: {
      type: String,
      required: [true, 'Year of study is required'],
      enum: {
        values: ['1st year', '2nd year', '3rd year', '4th year'],
        message: 'Year of study must be 1st year, 2nd year, 3rd year, or 4th year',
      },
    },
    profileImage: {
      type: String,
      default: '',
      trim: true,
    },
    group: {
      type: String,
      enum: {
        values: ['Senior', 'U18', 'Development'],
        message: 'Group must be Senior, U18, or Development',
      },
      default: 'Senior',
    },
    color: {
      type: String,
      default: 'mint',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password
        delete ret.__v
        return ret
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password
        delete ret.__v
        return ret
      },
    },
  },
)

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

userSchema.methods.matchPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

userSchema.virtual('initials').get(function () {
  if (!this.name) return ''
  return this.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
})

userSchema.index({ role: 1, yearOfStudy: 1 })
userSchema.index({ group: 1 })

const User = mongoose.model('User', userSchema)

export default User
