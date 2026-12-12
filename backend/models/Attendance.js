import mongoose from 'mongoose'

const normalizeUtcDate = (value) => {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()))
}

const attendanceRecordSchema = new mongoose.Schema(
  {
    athleteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Athlete ID is required'],
    },
    status: {
      type: String,
      required: [true, 'Attendance status is required'],
      enum: {
        values: ['Present', 'Absent', 'Late'],
        message: 'Status must be Present, Absent, or Late',
      },
    },
    checkInTime: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: false },
)

const attendanceSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, 'Attendance session date is required'],
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'markedBy Captain reference is required'],
    },
    records: {
      type: [attendanceRecordSchema],
      validate: {
        validator(items) {
          if (!Array.isArray(items) || items.length === 0) return false
          const seen = new Set()
          for (const item of items) {
            const id = item.athleteId?.toString()
            if (!id || seen.has(id)) return false
            seen.add(id)
          }
          return true
        },
        message:
          'Attendance session must contain at least one record and cannot have duplicate athletes in the same session',
      },
    },
  },
  {
    timestamps: true,
  },
)

attendanceSchema.pre('validate', function () {
  if (this.date) {
    this.date = normalizeUtcDate(this.date)
  }
})

// One attendance session per normalized date, plus fast per-athlete lookup
attendanceSchema.index({ date: 1 }, { unique: true })
attendanceSchema.index({ 'records.athleteId': 1, date: -1 })

const Attendance = mongoose.model('Attendance', attendanceSchema)

export default Attendance
