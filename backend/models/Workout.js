import mongoose from 'mongoose'

const workoutSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Workout title is required'],
      trim: true,
      minlength: [2, 'Workout title must be at least 2 characters'],
      maxlength: [100, 'Workout title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Workout description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    eventCategory: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Workout date is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy reference is required'],
    },
    targetAthletes: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      default: [],
    },
    instructions: {
      type: String,
      required: [true, 'Workout instructions are required'],
      trim: true,
      maxlength: [1000, 'Instructions cannot exceed 1000 characters'],
    },
    group: {
      type: String,
      default: 'All squads',
      trim: true,
      maxlength: [60, 'Group cannot exceed 60 characters'],
    },
    location: {
      type: String,
      default: 'Track 1',
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    duration: {
      type: String,
      default: '60 min',
      trim: true,
      maxlength: [40, 'Duration cannot exceed 40 characters'],
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

workoutSchema.index({ date: -1, eventCategory: 1 })
workoutSchema.index({ createdBy: 1 })
workoutSchema.index({ targetAthletes: 1 })

const Workout = mongoose.model('Workout', workoutSchema)

export default Workout
