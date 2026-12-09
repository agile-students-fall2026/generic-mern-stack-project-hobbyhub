import { useEffect, useState } from "react"
import { Link, useParams, useLocation } from "react-router-dom"
import axios from "axios"
import authHeaders from "./authHeaders"
import "./EventDetail.css"

const EventDetail = () => {
  const { id } = useParams()
  const location = useLocation()
  const [event, setEvent] = useState(null)
  const [joined, setJoined] = useState(false)
  const [message, setMessage] = useState("")

    useEffect(() => {
       axios(`/api/events/${id}`).then(response => setEvent(response.data))
    // check whether the logged-in user has already joined this event
    axios("/api/my-hobbies", authHeaders())
      .then(response => {
        const joinedIds = response.data.upcomingEvents.map(item => item.id)
        setJoined(joinedIds.includes(Number(id)))
      })
      .catch(error => console.error(error))
  }, [id])

  const handleJoin = () => {
    setMessage("")
    if (joined) {
      axios
        .post(`/api/my-events/${event.id}/leave`, {}, authHeaders())
        .then(() => {
          setJoined(false)
          setEvent({ ...event, going: event.going - 1 })
        })
        .catch(error => console.error(error))
      return
    }
    axios
      .post(`/api/events/${event.id}/join`, {}, authHeaders())
      .then(response => {
        setJoined(true)
        setEvent({ ...event, going: response.data.going })
      })
      .catch(error => {
        if (error.response?.status === 409) {
          setMessage("This event is full")
        } else {
          console.error(error)
        }
      })
  }

  if (!event) {
    return <p>Loading...</p>
  }

  return (
    <main className="event-detail">
      <Link
        className="event-detail-back"
        to={location.state?.from || `/hobbies/${event.hobbyId}`}
      >
        ← Back
      </Link>
      <img
        className="event-detail-photo"
        src={`https://picsum.photos/seed/event${event.id}/800/400`}
        alt={event.title}
      />
      <h1 className="event-detail-title">{event.title}</h1>
      <p className="event-detail-info">
        {event.hobby} · Hosted by {event.host}
      </p>
      <ul>
        <li>{event.time}</li>
        <li>{event.location}</li>
        <li>
          {event.going}/{event.capacity} joined
        </li>
      </ul>
      <p>{event.description}</p>

      <h2 className="event-detail-heading">Who's going</h2>
      <div className="event-detail-people">
        {[1, 2, 3, 4, 5].map(number => (
          <img
            key={number}
            className="event-detail-person"
            src={`https://picsum.photos/seed/person${number}/80/80`}
            alt="Person going"
          />
        ))}
        {event.going > 5 && <span>+ {event.going - 5}</span>}
      </div>

      <button
        className={joined ? "event-detail-joined" : "event-detail-join"}
        onClick={handleJoin}
      >
        {joined ? "Joined" : "Join event"}
      </button>
            {message !== "" && <p className="event-detail-message">{message}</p>}
      
    </main>
  )
}

export default EventDetail