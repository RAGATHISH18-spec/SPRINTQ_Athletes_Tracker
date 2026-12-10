export const demoUsers = [
  {
    id: 'SQ-001',
    name: 'Jordan Davis',
    email: 'captain@sprintq.app',
    password: 'sprintq123',
    event: '400m',
    year: '4th year',
    role: 'Captain',
    group: 'Senior',
    initials: 'JD',
    color: 'peach',
  },
  {
    id: 'SQ-002',
    name: 'Amara Johnson',
    email: 'athlete@sprintq.app',
    password: 'sprintq123',
    event: '100m',
    year: '2nd year',
    role: 'Athlete',
    group: 'Senior',
    initials: 'AJ',
    color: 'orange',
  },
]

export const athletes = [
  demoUsers[0],
  demoUsers[1],
  { id: 'SQ-003', name: 'Ethan Williams', email: 'ethan@sprintq.app', event: '200m', year: '3rd year', role: 'Athlete', group: 'Senior', initials: 'EW', color: 'blue' },
  { id: 'SQ-004', name: 'Sofia Martinez', email: 'sofia@sprintq.app', event: '400m', year: '2nd year', role: 'Athlete', group: 'U18', initials: 'SM', color: 'lavender' },
  { id: 'SQ-005', name: 'Noah Thompson', email: 'noah@sprintq.app', event: '800m', year: '1st year', role: 'Athlete', group: 'U18', initials: 'NT', color: 'mint' },
  { id: 'SQ-006', name: 'Zara Patel', email: 'zara@sprintq.app', event: '100m hurdles', year: '4th year', role: 'Captain', group: 'Senior', initials: 'ZP', color: 'yellow' },
  { id: 'SQ-007', name: 'Leo Campbell', email: 'leo@sprintq.app', event: 'Long Jump', year: '1st year', role: 'Athlete', group: 'Development', initials: 'LC', color: 'rose' },
  { id: 'SQ-008', name: 'Priya Nair', email: 'priya@sprintq.app', event: 'High Jump', year: '3rd year', role: 'Athlete', group: 'Development', initials: 'PN', color: 'purple' },
]

export const attendanceRecords = [
  { id: 'att-1', athleteId: 'SQ-001', name: 'Jordan Davis', initials: 'JD', group: 'Senior', date: '2026-12-10', time: '08:42 AM', status: 'Present', color: 'peach' },
  { id: 'att-2', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', group: 'Senior', date: '2026-12-10', time: '08:46 AM', status: 'Present', color: 'orange' },
  { id: 'att-3', athleteId: 'SQ-003', name: 'Ethan Williams', initials: 'EW', group: 'Senior', date: '2026-12-10', time: '08:51 AM', status: 'Present', color: 'blue' },
  { id: 'att-4', athleteId: 'SQ-004', name: 'Sofia Martinez', initials: 'SM', group: 'U18', date: '2026-12-10', time: '—', status: 'Absent', color: 'lavender' },
  { id: 'att-5', athleteId: 'SQ-005', name: 'Noah Thompson', initials: 'NT', group: 'U18', date: '2026-12-10', time: '09:03 AM', status: 'Late', color: 'mint' },
  { id: 'att-6', athleteId: 'SQ-006', name: 'Zara Patel', initials: 'ZP', group: 'Senior', date: '2026-12-10', time: '09:05 AM', status: 'Present', color: 'yellow' },
  { id: 'att-7', athleteId: 'SQ-007', name: 'Leo Campbell', initials: 'LC', group: 'Development', date: '2026-12-10', time: '—', status: 'Absent', color: 'rose' },
  { id: 'att-8', athleteId: 'SQ-008', name: 'Priya Nair', initials: 'PN', group: 'Development', date: '2026-12-10', time: '08:58 AM', status: 'Present', color: 'purple' },
  { id: 'att-9', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', group: 'Senior', date: '2026-12-09', time: '08:39 AM', status: 'Present', color: 'orange' },
  { id: 'att-10', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', group: 'Senior', date: '2026-12-08', time: '—', status: 'Absent', color: 'orange' },
  { id: 'att-11', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', group: 'Senior', date: '2026-12-07', time: '08:51 AM', status: 'Present', color: 'orange' },
]

export const workouts = [
  { id: 'work-1', title: 'Acceleration & starts', description: 'Block starts, 10m flys, reaction drills, and full recovery between reps.', instructions: '3 × block start, 4 × 30m acceleration, 4 min recovery.', category: '100m', date: '2026-12-10', group: 'Senior squad', location: 'Track 1', duration: '90 min', color: 'orange', published: true },
  { id: 'work-2', title: 'Tempo endurance', description: 'Develop smooth speed endurance with controlled effort and relaxed form.', instructions: '6 × 200m at 75% effort, 2 min walk recovery.', category: '200m', date: '2026-12-10', group: 'U18 squad', location: 'Track 2', duration: '75 min', color: 'purple', published: true },
  { id: 'work-3', title: 'Strength & conditioning', description: 'Build full-body strength to support healthy, powerful movement.', instructions: 'Lower body circuit, core stability, and 15 minutes mobility.', category: 'All events', date: '2026-12-11', group: 'All squads', location: 'Performance gym', duration: '60 min', color: 'green', published: true },
  { id: 'work-4', title: 'Jump technique & takeoff', description: 'Approach consistency, takeoff position, and controlled landing mechanics.', instructions: '6 approach runs, 8 takeoff drills, 4 full jumps.', category: 'Long Jump', date: '2026-12-12', group: 'Development', location: 'Field 1', duration: '60 min', color: 'blue', published: true },
]

export const trialRecords = [
  { id: 'trial-1', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', event: '100m', date: '2026-12-09', time: 11.42, change: -0.18, color: 'orange' },
  { id: 'trial-2', athleteId: 'SQ-003', name: 'Ethan Williams', initials: 'EW', event: '200m', date: '2026-12-09', time: 22.81, change: -0.12, color: 'blue' },
  { id: 'trial-3', athleteId: 'SQ-005', name: 'Noah Thompson', initials: 'NT', event: '800m', date: '2026-12-08', time: 121.76, change: -0.09, color: 'mint' },
  { id: 'trial-4', athleteId: 'SQ-004', name: 'Sofia Martinez', initials: 'SM', event: '400m', date: '2026-12-08', time: 56.34, change: 0.21, color: 'lavender' },
  { id: 'trial-5', athleteId: 'SQ-006', name: 'Zara Patel', initials: 'ZP', event: '100m hurdles', date: '2026-12-07', time: 14.08, change: -0.05, color: 'yellow' },
  { id: 'trial-6', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', event: '100m', date: '2026-12-02', time: 11.60, change: -0.04, color: 'orange' },
  { id: 'trial-7', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', event: '100m', date: '2026-11-25', time: 11.64, change: 0.11, color: 'orange' },
  { id: 'trial-8', athleteId: 'SQ-002', name: 'Amara Johnson', initials: 'AJ', event: '100m', date: '2026-11-18', time: 11.53, change: -0.07, color: 'orange' },
]

export const events = [
  { id: 'event-1', date: '2026-12-14', title: 'Winter Open Meet', type: 'Competition', category: 'Track & Field', place: 'Riverside Athletics Track', time: '09:00 AM', description: 'Season opener and final tune-up before the winter break. All registered athletes should arrive 45 minutes before their event.', color: 'orange', attendees: '18 athletes' },
  { id: 'event-2', date: '2026-12-18', title: 'Speed & power testing', type: 'Team session', category: 'Training', place: 'SprintQ Performance Centre', time: '04:30 PM', description: 'Team testing session covering sprint speed, jump power, and mobility benchmarks.', color: 'green', attendees: 'All squads' },
  { id: 'event-3', date: '2026-12-21', title: 'Regional relay trials', type: 'Trials', category: 'Competition', place: 'Northside Stadium', time: '10:00 AM', description: 'Relay selection trials for the regional indoor championships. Athletes bring spikes and team kit.', color: 'purple', attendees: '12 athletes' },
]

export const weeklyActivity = [
  { day: 'Mon', value: 64 },
  { day: 'Tue', value: 84 },
  { day: 'Wed', value: 56 },
  { day: 'Thu', value: 95 },
  { day: 'Fri', value: 72 },
  { day: 'Sat', value: 47 },
  { day: 'Sun', value: 30 },
]
