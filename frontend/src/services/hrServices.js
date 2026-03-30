import axios from "axios";

const API_URL = "http://localhost:5000/api/hr";

export const onboardEmployee = async (employeeData) => {
  const token = localStorage.getItem("token");

  return await axios.post(
    `${API_URL}/onboard-employee`,
    employeeData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};