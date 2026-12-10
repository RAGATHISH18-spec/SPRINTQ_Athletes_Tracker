# SprintQ

SprintQ is a React frontend for managing an athletics team. It includes role-aware captain and athlete experiences, mock authentication, attendance, workouts, time trials, events, team profiles, and personal performance history.

## Run locally

From this `sprintq` directory:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Demo accounts

Both demo accounts use `sprintq123` as the password:

| Role | Email |
| --- | --- |
| Captain | `captain@sprintq.app` |
| Athlete | `athlete@sprintq.app` |

New registrations and the signed-in demo user are stored in browser `localStorage`. Other mock records are in-memory and reset on refresh. This frontend demo does not provide backend authorization.

## Checks

```powershell
npm.cmd run lint
npm.cmd run build
```
