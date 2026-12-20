
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [serverStatus, setServerStatus] = useState("Checking...");
  const [players, setPlayers] = useState([]);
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

  // Update form fields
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

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>⚽ Team Manager</h2>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={activePage === item ? "active" : ""}
              onClick={() => setActivePage(item)}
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
                <p>0</p>
              </div>

              <div className="stat-card">
                <h3>Training Sessions</h3>
                <p>0</p>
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
          <section className="welcome-card">
            <h2>Team Schedule</h2>
            <p>
              Your upcoming training sessions and matches will appear here.
            </p>
          </section>
        )}

        {activePage === "Attendance" && (
          <section className="welcome-card">
            <h2>Attendance Tracking</h2>
            <p>Track player attendance here.</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
