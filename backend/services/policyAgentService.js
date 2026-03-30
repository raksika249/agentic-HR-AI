import axios from "axios";

export const askPolicyAgent = async (question) => {
  try {

    const response = await axios.post(
      "http://127.0.0.1:8000/ask-policy",
      { question },
      { timeout: 600000 }
    );

    console.log("API RESPONSE:", response.data);

    return response.data.answer;

  } catch (error) {

    console.error("Policy Agent Error:", error.response || error.message);
    return null;

  }
};