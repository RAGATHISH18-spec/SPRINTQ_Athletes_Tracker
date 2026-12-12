import mongoose from 'mongoose'

const upcomingEventSchema = new mongoose.Schema(
  {
    eventName: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [2, 'Event name must be at least 2 characters'],
      maxlength: [100, 'Event name cannot exceed 100 characters'],
    },
    eventCategory: {
      type: String,
      required: [true, 'Event category is required'],
      enum: {
        values: ['Competition', 'Training', 'Team event', 'Trials', 'Other'],
        message: 'Event category must be Competition, Training, Team event, Trials, or Other',
      },
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      default: '09:00',
      trim: true,
      maxlength: [20, 'Time cannot exceed 20 characters'],
    },
    location: {
      type: String,
      required: [true, 'Event location is required'],
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy reference is required'],
    },
  },
  {
    timestamps: true,
  },
)

upcomingEventSchema.index({ date: 1, eventCategory: 1 })
upcomingEventSchema.index({ createdBy: 1 })

const UpcomingEvent = mongoose.model('UpcomingEvent', upcomingEventSchema)

export default UpcomingEvent
