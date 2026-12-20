
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [serverStatus, setServerStatus] = useState("Checking...");
  const [players, setPlayers] = useState([]);
  const [events, setEvents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    position: "Forward",
    jerseyNumber: "",
    email: "",
    phone: ""
  });

  const [scheduleForm, setScheduleForm] = useState({
    title: "",
    type: "Training",
    date: "",
    time: "",
    location: "",
    description: ""
  });

  const menuItems = [
    "Dashboard",
    "Players",
    "Schedule",
    "Attendance"
  ];

  // Check backend connection
  useEffect(() => {
    fetch("http://localhost:5000/api/status")
      .then((response) => {
        if (!response.ok) throw new Error("Server error");
        return response.json();
      })
      .then((data) => setServerStatus(data.status))
      .catch(() => setServerStatus("Disconnected"));
  }, []);

  // Load players from MongoDB
  useEffect(() => {
    if (activePage === "Players") {
      loadPlayers();
    }
  }, [activePage]);

  // Load schedule from MongoDB
  useEffect(() => {
    if (activePage === "Schedule") {
      loadSchedule();
    }
  }, [activePage]);

  // Load players and events for attendance
  useEffect(() => {
    if (activePage === "Attendance") {
      loadAttendanceData();
    }
  }, [activePage]);

  // Load attendance records for selected event
  useEffect(() => {
    if (activePage === "Attendance" && selectedScheduleId) {
      loadAttendance();
    }
  }, [activePage, selectedScheduleId]);

  async function loadPlayers() {
    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/players");

      if (!response.ok) throw new Error("Could not load players");

      const data = await response.json();
      setPlayers(data);
    } catch (error) {
      setMessage("Unable to load players. Check your backend.");
    } finally {
      setLoading(false);
    }
  }

  async function loadSchedule() {
    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/schedule");

      if (!response.ok) throw new Error("Could not load schedule");

      const data = await response.json();
      setEvents(data);
      setMessage("");
    } catch (error) {
      setMessage("Unable to load schedule. Check your backend.");
    } finally {
      setLoading(false);
    }
  }

  // Load players and scheduled events for attendance
  async function loadAttendanceData() {
    try {
      setLoading(true);
      setMessage("");

      const [playersResponse, eventsResponse] = await Promise.all([
        fetch("http://localhost:5000/api/players"),
        fetch("http://localhost:5000/api/schedule")
      ]);

      if (!playersResponse.ok || !eventsResponse.ok) {
        throw new Error("Could not load attendance data");
      }

      const playersData = await playersResponse.json();
      const eventsData = await eventsResponse.json();

      setPlayers(playersData);
      setEvents(eventsData);

      if (eventsData.length > 0) {
        setSelectedScheduleId((currentId) => {
          if (eventsData.some((event) => event._id === currentId)) {
            return currentId;
          }

          return eventsData[0]._id;
        });
      } else {
        setSelectedScheduleId("");
        setAttendanceRecords([]);
      }
    } catch (error) {
      setMessage("Unable to load attendance data.");
    } finally {
      setLoading(false);
    }
  }

  // Load attendance records for one event
  async function loadAttendance() {
    try {
      const response = await fetch(
        `http://localhost:5000/api/attendance?scheduleId=${selectedScheduleId}`
      );

      if (!response.ok) {
        throw new Error("Could not load attendance");
      }

      const data = await response.json();
      setAttendanceRecords(data);
    } catch (error) {
      setMessage("Unable to load attendance records.");
    }
  }

  // Update player form fields
  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  // Add player to MongoDB
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/players", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formData,
          jerseyNumber: Number(formData.jerseyNumber) || 0
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add player");
      }

      setPlayers([...players, data]);

      setFormData({
        firstName: "",
        lastName: "",
        position: "Forward",
        jerseyNumber: "",
        email: "",
        phone: ""
      });

      setMessage("Player added successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Update schedule form fields
  function handleScheduleChange(event) {
    setScheduleForm({
      ...scheduleForm,
      [event.target.name]: event.target.value
    });
  }

  // Add training session or match to MongoDB
  async function handleScheduleSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/schedule", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(scheduleForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add event");
      }

      setEvents([...events, data].sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      ));

      setScheduleForm({
        title: "",
        type: "Training",
        date: "",
        time: "",
        location: "",
        description: ""
      });

      setMessage("Event added successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Save a player's attendance
  async function handleAttendanceChange(playerId, status) {
    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          player: playerId,
          schedule: selectedScheduleId,
          status: status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save attendance");
      }

      setAttendanceRecords((currentRecords) => {
        const updatedRecords = currentRecords.filter((record) => {
          const existingPlayerId =
            record.player?._id || record.player;

          return existingPlayerId !== playerId;
        });

        return [
          ...updatedRecords,
          {
            ...data,
            player: playerId,
            schedule: selectedScheduleId,
            status: status
          }
        ];
      });

      setMessage("Attendance saved successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Find a player's attendance status
  function getAttendanceStatus(playerId) {
    const record = attendanceRecords.find((item) => {
      const recordPlayerId = item.player?._id || item.player;
      return recordPlayerId === playerId;
    });

    return record ? record.status : "";
  }

  // Calculate attendance totals
  const presentCount = attendanceRecords.filter(
    (record) => record.status === "Present"
  ).length;

  const absentCount = attendanceRecords.filter(
    (record) => record.status === "Absent"
  ).length;

  const lateCount = attendanceRecords.filter(
    (record) => record.status === "Late"
  ).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>⚽ Team Manager</h2>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activePage === item ? "active" : ""}
              onClick={() => {
                setActivePage(item);
                setMessage("");
              }}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header>
          <div>
            <h1>{activePage}</h1>
            <p>Welcome to your Soccer Team Management System</p>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <section>
            <div className="stats">
              <div className="stat-card">
                <h3>Total Players</h3>
                <p>{players.length}</p>
              </div>

              <div className="stat-card">
                <h3>Upcoming Matches</h3>
                <p>
                  {events.filter((event) => event.type === "Match").length}
                </p>
              </div>

              <div className="stat-card">
                <h3>Training Sessions</h3>
                <p>
                  {events.filter((event) => event.type === "Training").length}
                </p>
              </div>
            </div>

            <div className="welcome-card">
              <h2>Welcome, Coach!</h2>
              <p>
                Manage your players, organize training sessions,
                and track team attendance in one place.
              </p>
            </div>

            <div className="welcome-card">
              <h2>Backend Connection</h2>
              <p>
                Server Status: <strong>{serverStatus}</strong>
              </p>
            </div>
          </section>
        )}

        {activePage === "Players" && (
          <section>
            <div className="welcome-card">
              <h2>+ Add New Player</h2>

              <form onSubmit={handleSubmit}>
                <div className="player-form">
                  <input
                    name="firstName"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />

                  <input
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />

                  <select
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                  >
                    <option>Forward</option>
                    <option>Midfielder</option>
                    <option>Defender</option>
                    <option>Goalkeeper</option>
                  </select>

                  <input
                    name="jerseyNumber"
                    type="number"
                    min="0"
                    placeholder="Jersey Number"
                    value={formData.jerseyNumber}
                    onChange={handleChange}
                  />

                  <input
                    name="email"
                    type="email"
                    placeholder="Email (optional)"
                    value={formData.email}
                    onChange={handleChange}
                  />

                  <input
                    name="phone"
                    placeholder="Phone (optional)"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <button type="submit" disabled={loading}>
                  Add Player
                </button>
              </form>

              {message && <p>{message}</p>}
            </div>

            <div className="player-section">
              <h2>Team Roster ({players.length})</h2>

              {loading && <p>Loading players...</p>}

              {!loading && players.length === 0 && (
                <div className="welcome-card">
                  <p>No players added yet. Add your first player above!</p>
                </div>
              )}

              <div className="player-grid">
                {players.map((player) => (
                  <div className="welcome-card player-card" key={player._id}>
                    <h2>
                      #{player.jerseyNumber} {player.firstName} {player.lastName}
                    </h2>
                    <p>Position: {player.position}</p>
                    <p>Email: {player.email || "Not provided"}</p>
                    <p>Phone: {player.phone || "Not provided"}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activePage === "Schedule" && (
          <section>
            <div className="welcome-card">
              <h2>+ Add Training or Match</h2>

              <form onSubmit={handleScheduleSubmit}>
                <div className="player-form">
                  <input
                    name="title"
                    placeholder="Event Name (e.g. Team Practice)"
                    value={scheduleForm.title}
                    onChange={handleScheduleChange}
                    required
                  />

                  <select
                    name="type"
                    value={scheduleForm.type}
                    onChange={handleScheduleChange}
                  >
                    <option>Training</option>
                    <option>Match</option>
                  </select>

                  <input
                    name="date"
                    type="date"
                    value={scheduleForm.date}
                    onChange={handleScheduleChange}
                    required
                  />

                  <input
                    name="time"
                    type="time"
                    value={scheduleForm.time}
                    onChange={handleScheduleChange}
                    required
                  />

                  <input
                    name="location"
                    placeholder="Location"
                    value={scheduleForm.location}
                    onChange={handleScheduleChange}
                    required
                  />

                  <input
                    name="description"
                    placeholder="Description (optional)"
                    value={scheduleForm.description}
                    onChange={handleScheduleChange}
                  />
                </div>

                <button type="submit" disabled={loading}>
                  Add to Schedule
                </button>
              </form>

              {message && <p>{message}</p>}
            </div>

            <div className="player-section">
              <h2>Team Schedule ({events.length})</h2>

              {loading && <p>Loading schedule...</p>}

              {!loading && events.length === 0 && (
                <div className="welcome-card">
                  <p>No events scheduled yet. Add your first event above!</p>
                </div>
              )}

              <div className="player-grid">
                {events.map((event) => (
                  <div className="welcome-card player-card" key={event._id}>
                    <h2>{event.title}</h2>
                    <p><strong>Type:</strong> {event.type}</p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {new Date(event.date).toLocaleDateString()}
                    </p>
                    <p><strong>Time:</strong> {event.time}</p>
                    <p><strong>Location:</strong> {event.location}</p>
                    {event.description && (
                      <p><strong>Details:</strong> {event.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activePage === "Attendance" && (
          <section>
            <div className="welcome-card">
              <h2>Team Attendance</h2>
              <p>Select a training session or match to record attendance.</p>

              {events.length > 0 ? (
                <select
                  value={selectedScheduleId}
                  onChange={(event) => {
                    setSelectedScheduleId(event.target.value);
                    setMessage("");
                  }}
                >
                  {events.map((event) => (
                    <option key={event._id} value={event._id}>
                      {event.title} - {new Date(event.date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              ) : (
                <p>Create a schedule event before recording attendance.</p>
              )}
            </div>

            {events.length > 0 && (
              <>
                <div className="stats">
                  <div className="stat-card">
                    <h3>Present</h3>
                    <p>{presentCount}</p>
                  </div>

                  <div className="stat-card">
                    <h3>Absent</h3>
                    <p>{absentCount}</p>
                  </div>

                  <div className="stat-card">
                    <h3>Late</h3>
                    <p>{lateCount}</p>
                  </div>
                </div>

                <div className="player-section">
                  <h2>Player Attendance ({players.length})</h2>

                  {loading && <p>Loading attendance...</p>}

                  {!loading && players.length === 0 && (
                    <div className="welcome-card">
                      <p>No players found. Add players first.</p>
                    </div>
                  )}

                  <div className="player-grid">
                    {players.map((player) => (
                      <div className="welcome-card player-card" key={player._id}>
                        <h2>
                          #{player.jerseyNumber} {player.firstName} {player.lastName}
                        </h2>

                        <p>Position: {player.position}</p>

                        <label>
                          Attendance Status
                        </label>

                        <select
                          value={getAttendanceStatus(player._id)}
                          onChange={(event) =>
                            handleAttendanceChange(
                              player._id,
                              event.target.value
                            )
                          }
                        >
                          <option value="">Select Status</option>
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {message && (
              <div className="welcome-card">
                <p>{message}</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
