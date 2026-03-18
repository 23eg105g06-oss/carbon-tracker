import { useEffect, useState } from "react"
import { addActivity, getMonthlyTransit } from "../services/api"

function TravelActivities() {
  const [kind, setKind] = useState("car")
  const [distance, setDistance] = useState("")
  const [result, setResult] = useState(null)
  const [monthlyTransit, setMonthlyTransit] = useState([])

  const loadMonthlyTransit = async () => {
    try {
      const response = await getMonthlyTransit()
      setMonthlyTransit(response.data)
    } catch (error) {
      console.error("Failed to load monthly transit records", error)
    }
  }

  useEffect(() => {
    loadMonthlyTransit()
  }, [])

  const handleSubmit = async () => {
    try {
      const response = await addActivity({
        kind,
        value: distance,
        details: { type: kind }
      })

      setResult(response.data)
      await loadMonthlyTransit()
    } catch (error) {
      console.error("Failed to add activity", error)
      setResult("Error")
    }
  }

  return (
    <div>
      <h2>Travel Carbon Calculator</h2>

      <label>
        Transport:
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="car">Car</option>
          <option value="bus">Bus</option>
          <option value="train">Train</option>
          <option value="flight">Flight</option>
        </select>
      </label>

      <input
        type="number"
        placeholder="Distance (km)"
        value={distance}
        onChange={(e) => setDistance(e.target.value)}
      />

      <button onClick={handleSubmit}>Calculate & Log</button>

      {result !== null && <p>Emission: {result} kg CO2</p>}

      <h3>Last 30 days transit log</h3>
      <table>
        <thead>
          <tr>
            <th>Date/Time</th>
            <th>Mode</th>
            <th>Distance</th>
            <th>Emissions (kg CO2)</th>
          </tr>
        </thead>
        <tbody>
          {monthlyTransit.length === 0 && (
            <tr>
              <td colSpan="4">No transit data in the last 30 days.</td>
            </tr>
          )}
          {monthlyTransit.map((record) => (
            <tr key={record.id}>
              <td>{new Date(record.recordedAt).toLocaleString()}</td>
              <td>{record.kind}</td>
              <td>{record.value}</td>
              <td>{record.emissions.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TravelActivities