import { useState, useEffect } from 'react'
import { getAll, addItem, updateItem, deleteItem } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { CAREERS, ROADMAPS, buildRoadmap, saveCareer, loadCareer } from '../roadmapData.js'
import { Link } from 'react-router-dom'
import Message from '../components/Message.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import Loading from '../components/Loading.jsx'
import RoadmapStage from '../components/RoadmapStage.jsx'
import ActivityRow from '../components/ActivityRow.jsx'
import ActivityForm from '../components/ActivityForm.jsx'

const emptyForm = { taskName: '', description: '', phase: '', status: 'Pending' }

// name used for the form that belongs to the "Other tasks" card
const OTHER = '__other__'

function Roadmap() {
  const [tasks, setTasks] = useState([]) // saved records from the backend (roadmap_tasks table)
  const { user } = useAuth()
  const [career, setCareer] = useState('') // set after the profile is loaded // remembered career path ('' = none chosen yet)
  const [expanded, setExpanded] = useState({}) // stage title -> true/false chosen by the student
  const [formStage, setFormStage] = useState(null) // which stage currently shows the activity form
  const [editId, setEditId] = useState(null) // null = adding, number = editing a custom activity
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [confirmTask, setConfirmTask] = useState(null) // custom activity waiting for delete confirmation
  const [busy, setBusy] = useState(false) // true while a request is running (stops double clicks)
  const [loading, setLoading] = useState(true)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  function loadTasks() {
    getAll('/roadmap')
      .then((data) => {
        setTasks(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }

  // The remembered career (per user) wins. Otherwise use the preferred career path from the profile.
  useEffect(() => {
    loadTasks()
    const remembered = loadCareer(user.id)
    if (remembered !== '') {
      setCareer(remembered)
    } else {
      getAll('/students/me')
        .then((p) => {
          if (p && ROADMAPS[p.careerPreference]) {
            setCareer(p.careerPreference)
          }
        })
        .catch(() => {
          // the profile is only a hint: ignore errors here
        })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---------- choosing the career path ----------
  function chooseCareer(category) {
    setCareer(category)
    saveCareer(category, user.id) // remember it for the next visit
    setExpanded({})
    closeForm()
    setSuccess('')
    setError('')
  }

  // ---------- expand / collapse ----------
  // By default only the current stage is open. After the student clicks, we use their choice.
  function isOpen(stage) {
    if (expanded[stage.title] !== undefined) {
      return expanded[stage.title]
    }
    return stage.state === 'current'
  }

  function toggleStage(stage) {
    setExpanded({ ...expanded, [stage.title]: !isOpen(stage) })
  }

  function setAllStages(value) {
    const all = {}
    for (const stage of roadmap.stages) {
      all[stage.title] = value
    }
    setExpanded(all)
  }

  // ---------- ticking an activity ----------
  // Default activity not saved yet -> POST one record (only the first time it is ticked).
  // Otherwise -> PUT the existing record with the new status. Never creates a second record.
  function toggleActivity(stage, activity) {
    if (busy) {
      return
    }
    setBusy(true)
    setSuccess('')
    setError('')

    const newStatus = activity.completed ? 'Pending' : 'Completed'
    let request
    if (activity.saved) {
      const t = activity.saved
      request = updateItem('/roadmap', t.id, {
        taskName: t.taskName,
        description: t.description,
        careerCategory: t.careerCategory,
        phase: t.phase,
        status: newStatus,
      })
    } else {
      request = addItem('/roadmap', {
        taskName: activity.name,
        description: activity.description,
        careerCategory: career,
        phase: stage.title,
        status: 'Completed',
      })
    }

    request
      .then(() => {
        setSuccess('"' + activity.name + '" marked as ' + newStatus)
        setBusy(false)
        loadTasks()
      })
      .catch((err) => {
        setError(err.message)
        setBusy(false)
      })
  }

  // ---------- custom activity form ----------
  function closeForm() {
    setFormStage(null)
    setEditId(null)
    setForm(emptyForm)
    setFormError('')
  }

  function openAddForm(stage) {
    setSuccess('')
    setError('')
    setEditId(null)
    setForm({ ...emptyForm, phase: stage.title })
    setFormError('')
    setFormStage(stage.title)
  }

  function openEditForm(task, stageName) {
    setSuccess('')
    setError('')
    setEditId(task.id)
    setForm({
      taskName: task.taskName,
      description: task.description || '',
      phase: task.phase || '',
      status: task.status,
    })
    setFormError('')
    setFormStage(stageName)
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (busy) {
      return
    }
    setSuccess('')
    setError('')

    const name = form.taskName.trim()
    if (name === '') {
      setFormError('Please enter the activity name.')
      return
    }

    // A custom activity cannot have the same name as a default activity of the same stage
    const chosenStage = ROADMAPS[career].stages.find((s) => s.title === form.phase)
    if (chosenStage && chosenStage.activities.some((a) => a.name === name)) {
      setFormError('This is already a default activity of this stage. Tick it in the list instead.')
      return
    }
    setFormError('')

    const data = {
      taskName: name,
      description: form.description,
      careerCategory: career,
      phase: form.phase,
      status: form.status,
    }

    setBusy(true)
    let request
    if (editId === null) {
      request = addItem('/roadmap', data)
    } else {
      request = updateItem('/roadmap', editId, data)
    }

    request
      .then(() => {
        setSuccess(editId === null ? 'Custom activity added' : 'Custom activity updated')
        setBusy(false)
        closeForm()
        loadTasks()
      })
      .catch((err) => {
        setFormError(err.message) // for example "This activity already exists in this stage"
        setBusy(false)
      })
  }

  function handleDelete(task) {
    setConfirmTask(task)
  }

  function confirmDelete() {
    const task = confirmTask
    setBusy(true)
    setSuccess('')
    setError('')
    deleteItem('/roadmap', task.id)
      .then(() => {
        setConfirmTask(null)
        setSuccess('Custom activity deleted')
        setBusy(false)
        closeForm()
        loadTasks()
      })
      .catch((err) => {
        setConfirmTask(null)
        setError(err.message)
        setBusy(false)
      })
  }

  // ---------- build what we show ----------
  let roadmap = null
  if (career !== '') {
    roadmap = buildRoadmap(career, tasks)
  }

  function renderForm() {
    return (
      <ActivityForm
        form={form}
        editing={editId !== null}
        stageTitles={ROADMAPS[career].stages.map((s) => s.title)}
        busy={busy}
        formError={formError}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={closeForm}
      />
    )
  }

  return (
    <div className="container-xl py-4">
      <h1 className="h2 mb-1">Preparation Roadmap</h1>
      <p className="text-secondary">
        Choose your career path and follow its stages step by step. Tick activities as you complete them and add your own
        activities when needed. Your progress is saved in your account.
      </p>

      <Message success={success} error={error} onClose={() => setSuccess('')} />

      <div className="card gf-card mb-3">
        <div className="card-body">
          <h2 className="h5">Which career path are you preparing for?</h2>
          <div className="row g-2">
            {CAREERS.map((c) => (
              <div className="col-md-4" key={c.category}>
                <button
                  type="button"
                  className={'card gf-career-option w-100 text-start p-3' + (career === c.category ? ' selected' : '')}
                  aria-pressed={career === c.category}
                  onClick={() => chooseCareer(c.category)}
                >
                  <strong>{c.label}</strong>
                  <span className="small text-secondary">{c.summary}</span>
                </button>
              </div>
            ))}
          </div>
          <p className="small text-secondary mt-3 mb-0">
            Want a plan written for your profile and your time? Try the <Link to="/ai-suggestions">AI preparation plan</Link>.
            The roadmap below works without AI.
          </p>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : roadmap === null ? (
        <div className="card gf-card text-center">
          <div className="card-body text-secondary">Select a career path above to see its roadmap.</div>
        </div>
      ) : (
        <div>
          <div className="card gf-card mb-3">
            <div className="card-body">
              <h2 className="h5">{roadmap.title}</h2>
              <div className="row g-3 align-items-center">
                <div className="col-md-6">
                  <div className="small text-secondary">Overall progress</div>
                  <div className="gf-stat">{roadmap.percent}%</div>
                  <div className="progress" role="progressbar" aria-label="Overall progress" aria-valuenow={roadmap.percent} aria-valuemin="0" aria-valuemax="100" style={{ height: '14px' }}>
                    <div className="progress-bar" style={{ width: roadmap.percent + '%' }}></div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="small text-secondary">Completed activities</div>
                  <div className="gf-stat">{roadmap.completedActivities}/{roadmap.totalActivities}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="small text-secondary">Completed stages</div>
                  <div className="gf-stat">{roadmap.completedStages}/{roadmap.totalStages}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="alert alert-info py-2 small">{roadmap.note}</div>

          <div className="d-flex gap-2 mb-3">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setAllStages(true)}>Expand all</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setAllStages(false)}>Collapse all</button>
          </div>

          <div className="gf-timeline">
            {roadmap.stages.map((stage) => (
              <RoadmapStage
                key={stage.title}
                stage={stage}
                open={isOpen(stage)}
                busy={busy}
                onToggleOpen={() => toggleStage(stage)}
                onToggleActivity={(activity) => toggleActivity(stage, activity)}
                onEdit={(task) => openEditForm(task, stage.title)}
                onDelete={handleDelete}
                onAdd={() => openAddForm(stage)}
              >
                {formStage === stage.title && renderForm()}
              </RoadmapStage>
            ))}
          </div>

          <p className="small text-secondary">
            Default activities come with GradFork and are saved in the database only when you tick them.
            Custom activities are your own and are saved when you add them.
          </p>

          {roadmap.otherTasks.length > 0 && (
            <div className="card gf-card">
              <div className="card-body">
                <h2 className="h5">Other tasks (not in a stage)</h2>
                <p className="small text-secondary">
                  These saved activities are not part of a stage, so they are not counted in the progress.
                  Use Edit to move one into a stage.
                </p>
                <ul className="list-group list-group-flush">
                  {roadmap.otherTasks.map((t) => (
                    <ActivityRow
                      key={t.id}
                      activity={{ name: t.taskName, description: t.description || '', isDefault: false, saved: t, completed: t.status === 'Completed' }}
                      busy={busy}
                      onToggle={() => toggleActivity({ title: t.phase }, { name: t.taskName, completed: t.status === 'Completed', saved: t })}
                      onEdit={() => openEditForm(t, OTHER)}
                      onDelete={() => handleDelete(t)}
                    />
                  ))}
                </ul>
                {formStage === OTHER && renderForm()}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        show={confirmTask !== null}
        title="Delete this activity?"
        text={confirmTask ? 'Delete the custom activity "' + confirmTask.taskName + '"?' : ''}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTask(null)}
      />
    </div>
  )
}

export default Roadmap
