import axios from "axios";

export const generateOnboardingMessage = async ({
   type,
  employeeName,
  documentName,
  hrComment,
  recentChats,
  workflowState,
  activityTimeline
}) => {

  let prompt = "";

  if (type === "REJECTION") {
    prompt = `
Employee Name: ${employeeName}
Rejected Document: ${documentName}
HR Comment: ${hrComment}

Politely inform the employee that the document was rejected.
Explain the HR comment clearly.
Ask the employee to re-upload the correct document.
`;
  }

  if (type === "APPROVAL") {
    prompt = `
Employee Name: ${employeeName}
Approved Document: ${documentName}

Congratulate the employee and inform them that the document is approved.
`;
  }

  if (type === "NEXT_DOCUMENT") {
    prompt = `
Employee Name: ${employeeName}
Next Required Document: ${documentName}

Ask the employee politely to upload this document.
`;
  }

  if (type === "DOCUMENT_LIST") {
    prompt = `
Employee Name: ${employeeName}

Welcome the employee and ask them to upload the following documents:

- Aadhaar Card
- PAN Card
- Degree Certificate
- Passport Photo
`;
  }

  if (type === "MISSING_DOCUMENTS") {
   prompt = `
Write a professional HR onboarding message.

Employee name: ${employeeName}
Missing documents: ${documentName}

Important instructions:
- Address the employee directly using their name "${employeeName}"
- Do NOT use placeholders like [Employee Name]
- Clearly list the missing documents.

Return only the message.
`;
  }
 if (type === "GENERAL") {

  prompt = `
You are an intelligent HR onboarding assistant.

Employee Name: ${employeeName}

Employee Workflow Status:
${workflowState || "No workflow data available"}

Recent Activity Timeline:
${activityTimeline || "No recent activity"}

Recent Conversation:
${recentChats || "No recent chat history"}

Current Employee Question:
${documentName}

Instructions:
- Give a clear, polite, HR-style response
- Use workflow status to give accurate onboarding guidance
- If documents are pending, guide employee properly
- Keep answer short and professional
`;
}
  if (!prompt) {
    prompt = `Write a professional HR onboarding message for employee ${employeeName}.`;
  }

  try {

    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "llama3",
        prompt: prompt,
        stream: false
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 1800000
      }
    );

    return response.data.response.trim();

  } catch (error) {

    console.error("Ollama AI Error:", error.message);
    return "AI message could not be generated.";

  }
};