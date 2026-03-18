import axios from "axios"

const API = axios.create({
  baseURL: "http://localhost:8080/api"
})

export const addActivity = (data) => API.post("/activity", data)

export const getActivities = () => API.get("/activity")

export const getMonthlyTransit = () => API.get("/activity/transit/monthly")



































