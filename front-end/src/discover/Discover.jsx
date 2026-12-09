import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import HobbyCard from "./HobbyCard"
import authHeaders from "./authHeaders"
import "./Discover.css"

const categories = ["Outdoors", "Arts", "Music", "Sport"]

const Discover = () => {
  const [hobbies, setHobbies] = useState([])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("")
  const [joinedIds, setJoinedIds] = useState([])

  useEffect(() => {
    axios("/api/hobbies").then(response => setHobbies(response.data))
    // which hobbies the logged-in user has already joined
    axios("/api/my-hobbies", authHeaders())
      .then(response => setJoinedIds(response.data.joinedHobbies.map(hobby => hobby.id)))
      .catch(error => console.error(error))
  }, [])

  // changes one hobby's member count on the page
  const updateMembers = (hobbyId, members) => {
    setHobbies(hobbies.map(hobby => (hobby.id === hobbyId ? { ...hobby, members } : hobby)))
  }

  const handleJoin = hobby => {
    if (joinedIds.includes(hobby.id)) {
      axios
        .post(`/api/my-hobbies/${hobby.id}/leave`, {}, authHeaders())
        .then(() => {
          setJoinedIds(joinedIds.filter(id => id !== hobby.id))
          updateMembers(hobby.id, hobby.members - 1)
        })
        .catch(error => console.error(error))
      return
    }
    axios
      .post(`/api/hobbies/${hobby.id}/join`, {}, authHeaders())
      .then(response => {
        setJoinedIds([...joinedIds, hobby.id])
        updateMembers(hobby.id, response.data.members)
      })
      .catch(error => console.error(error))
  }

  const results = hobbies.filter(hobby =>
    hobby.name.toLowerCase().includes(search.toLowerCase()),
  )

  const cards = hobbies.filter(hobby =>
    category === "" ? hobby.isPopular : hobby.category === category,
  )

  return (
    <main className="discover">
      <div className="discover-search">
        <input
          className="discover-input"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search hobbies..."
        />
        {search !== "" && (
          <button className="discover-clear" onClick={() => setSearch("")}>
            x
          </button>
        )}
      </div>

      {search !== "" ? (
        <section>
          <p className="discover-count">{results.length} results</p>
          {results.map(hobby => (
            <Link
              key={hobby.id}
              className="discover-result"
              to={`/hobbies/${hobby.id}`}
            >
              <img
                className="discover-result-photo"
                src={`https://picsum.photos/seed/hobby${hobby.id}/100/100`}
                alt={hobby.name}
              />
              <div>
                <p className="discover-result-name">{hobby.name}</p>
                <p className="discover-result-info">
                  {hobby.category} · {hobby.members} members
                </p>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <section>
          <div className="discover-categories">
            {categories.map(name => (
              <button
                key={name}
                className={
                  category === name
                    ? "discover-category discover-category-active"
                    : "discover-category"
                }
                onClick={() => setCategory(category === name ? "" : name)}
              >
                {name}
              </button>
            ))}
          </div>

          <h2 className="discover-heading">
            {category === "" ? "Popular near you" : category}
          </h2>

          <div className="discover-grid">
            {cards.map(hobby => (
                            <HobbyCard
                key={hobby.id}
                hobby={hobby}
                joined={joinedIds.includes(hobby.id)}
                onJoin={() => handleJoin(hobby)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export default Discover