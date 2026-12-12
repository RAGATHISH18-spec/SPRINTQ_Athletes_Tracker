import mongoose from 'mongoose'

const getIsoWeek = (date) => {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const dayNum = utc.getUTCDay() || 7
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1))
  return Math.ceil(((utc - yearStart) / 86400000 + 1) / 7)
}

const timeTrialSchema = new mongoose.Schema(
  {
    athleteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Athlete ID is required'],
    },
    eventCategory: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
    },
    timingInSeconds: {
      type: Number,
      required: [true, 'Timing in seconds is required'],
      min: [0.01, 'Timing must be greater than 0'],
      max: [86400, 'Timing cannot exceed 86400 seconds'],
      validate: {
        validator: Number.isFinite,
        message: 'Timing must be a finite number',
      },
    },
    trialDate: {
      type: Date,
      required: [true, 'Trial date is required'],
    },
    week: {
      type: Number,
      min: [1, 'Week must be between 1 and 53'],
      max: [53, 'Week must be between 1 and 53'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'recordedBy reference is required'],
    },
  },
  {
    timestamps: true,
  },
)

timeTrialSchema.pre('validate', function () {
  if (this.trialDate && !this.week) {
    const parsed = new Date(this.trialDate)
    if (!Number.isNaN(parsed.getTime())) {
      this.week = getIsoWeek(parsed)
    }
  }
})

timeTrialSchema.index({ athleteId: 1, eventCategory: 1, trialDate: -1 })
timeTrialSchema.index({ trialDate: -1 })
timeTrialSchema.index({ week: 1 })

const TimeTrial = mongoose.model('TimeTrial', timeTrialSchema)

export default TimeTrial
