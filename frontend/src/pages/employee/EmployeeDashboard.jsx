  import {
    Container,
    Paper,
    Typography,
    Box,
    Tabs,
    Tab,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
  } from "@mui/material";
  import { useEffect, useState,useRef } from "react";

  export default function EmployeeDashboard() {
    const [tab, setTab] = useState(0);
    const isMeetings = tab === 2;
    const isDocuments = tab === 3;
    const [selectedTime, setSelectedTime] = useState(null);
    const [lmsCompleted, setLmsCompleted] = useState(false);
    const [uploadedFile, setUploadedFile] = useState("");
    const [inputMessage, setInputMessage] = useState("");
    const [notifications, setNotifications] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [files, setFiles] = useState([]);
    const chatEndRef = useRef(null);
    const [attendanceSummary, setAttendanceSummary] = useState({
      presentDays: 0,
      absentDays: 0,
      halfDays: 0,
      todayStatus: "NOT_MARKED"
    });
    const API_BASE_URL = "http://localhost:5000/api";
    useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:5000/api/notifications", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setNotifications(data.data);
        }
      })
      .catch((err) => console.error("Notification fetch error:", err));
  }, []);

  useEffect(() => {
    fetchAttendanceSummary();
  }, []);

    useEffect(() => {
    const token = localStorage.getItem("token");
    

    fetch("http://localhost:5000/api/chat/messages", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMessages(data.data);
        }
      })
      .catch((err) => console.error("Chat fetch error:", err));
  }, []);

  useEffect(() => {

    const token = localStorage.getItem("token");

    const interval = setInterval(() => {

      fetch("http://localhost:5000/api/chat/messages", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setMessages(data.data);
          }
        });

    }, 60000);   // every 2 seconds

    return () => clearInterval(interval);

  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);


    const handleFileChange = (e) => {
      setFiles(Array.from(e.target.files));
    };


    const chatContainerRef = useRef();

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const detectDocumentType = (text, files) => {

    const msg = text.toLowerCase();

    // ⭐ 1️⃣ detect from message text
    if (msg.includes("aadhaar") || msg.includes("aadhar"))
      return "AADHAAR";

    if (msg.includes("pan"))
      return "PAN";

    if (msg.includes("degree") || msg.includes("certificate"))
      return "DEGREE";

    if (msg.includes("photo") || msg.includes("passport"))
      return "PHOTO";


    // ⭐ 2️⃣ detect from file name (backup logic)
    if (files.length > 0) {

      const fileName = files[0].name.toLowerCase();

      if (fileName.includes("aadhaar") || fileName.includes("aadhar"))
        return "AADHAAR";

      if (fileName.includes("pan"))
        return "PAN";

      if (fileName.includes("degree"))
        return "DEGREE";

      if (fileName.includes("photo") || fileName.includes("passport"))
        return "PHOTO";
    }


    return "UNKNOWN";
  };

   const fetchAttendanceSummary = async () => {

  try {

    const res = await fetch(
      `${API_BASE_URL}/attendance/summary`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data = await res.json();

    if (data.success) {
      setAttendanceSummary(data.data);
    }

  } catch (error) {
    console.error("Attendance summary error:", error);
  }

};

const handleClockIn = async () => {

  try {

    const res = await fetch(
      `${API_BASE_URL}/attendance/clock-in`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data = await res.json();

    alert(data.message);

    fetchAttendanceSummary();

  } catch (error) {
    console.error("Clock-in error:", error);
  }

};

const handleClockOut = async () => {

  try {

    const res = await fetch(
      `${API_BASE_URL}/attendance/clock-out`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data = await res.json();

    alert(data.message);

    fetchAttendanceSummary();

  } catch (error) {
    console.error("Clock-out error:", error);
  }

};

  const sendChatMessage = async () => {
    const messageToSend = inputMessage.trim();
    setInputMessage("");

    if (!inputMessage.trim() && files.length === 0) return;

    const token = localStorage.getItem("token");

    try {

      // ✅ CASE 1 → ONLY DOCUMENTS
      if (files.length > 0 && !inputMessage.trim()) {

        const formData = new FormData();

        files.forEach((file) => {
          formData.append("documents", file);
        });

        const docType = detectDocumentType(inputMessage, files);
        if (docType === "UNKNOWN") {
    alert("⚠ Please mention document name like Aadhaar / PAN / Degree");
    return;
  }

        formData.append("documentType", docType);

        await fetch(
          "http://localhost:5000/api/employee/upload-document",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        );
        setMessages(prev => [...prev, {
          _id: Date.now(),
          senderType: "USER",
          message: `Uploaded ${docType} document`
        }]);
      
        setFiles([]);
        return;
      }

      // ✅ CASE 2 → TEXT (or TEXT + FILE after upload)
      if (files.length > 0) {

        const formData = new FormData();

        files.forEach((file) => {
          formData.append("documents", file);
        });

        const docType = detectDocumentType(inputMessage, files);
        if (docType === "UNKNOWN") {
    alert("⚠ Please mention document name like Aadhaar / PAN / Degree");
    return;
  }

        formData.append("documentType", docType);


        await fetch(
          "http://localhost:5000/api/employee/upload-document",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        );
        setMessages(prev => [...prev, {
          _id: Date.now(),
          senderType: "USER",
          message: `${inputMessage} (with ${docType} document)`
        }]);
        
        setFiles([]);
      }
      const tempMsg = {
    _id: Date.now(),
    senderType: "USER",
    message: inputMessage
  };

  setMessages(prev => [...prev, tempMsg]);

      setLoading(true);

      // 🔵 NOW SEND CHAT MESSAGE
      const res = await fetch(
        "http://localhost:5000/api/chat/send-message",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ message: inputMessage })
        }
      );

      const data = await res.json();
      

    if (data.success) {
    setMessages(prev => [...prev, data.userMessage, data.aiMessage]);
  }
      setLoading(false);
      

    } catch (err) {
      console.error(err);
    }

  };

    const orientationTimes = ["10:00 AM", "2:00 PM", "4:00 PM"];
    const employeeMeetings = [
    {
      id: 1,
      title: "Team Standup",
      type: "Team Meeting",
      organizer: "Manager",
      date: "14 Mar",
      time: "10:00 AM",
      status: "Scheduled",
      link: "https://meet.google.com/team-standup"
    },
    {
      id: 2,
      title: "Client Sync",
      type: "Client Discussion",
      organizer: "Manager",
      date: "14 Mar",
      time: "2:00 PM",
      status: "Scheduled",
      link: "https://meet.google.com/client-sync"
    },
    {
      id: 3,
      title: "HR Orientation",
      type: "Training",
      organizer: "HR",
      date: "15 Mar",
      time: "11:00 AM",
      status: "Completed",
      link: ""
    }
  ];
  const hrDocuments = [
    {
      id: 1,
      name: "Offer Letter",
      type: "PDF",
      date: "10 Mar",
      file: "/dummy-offer-letter.pdf"
    },
    {
      id: 2,
      name: "Company Policy",
      type: "PDF",
      date: "12 Mar",
      file: "/dummy-company-policy.pdf"
    }
  ];
  const personalDocuments = [
    {
      id: 1,
      name: "ID Proof",
      type: "PDF",
      date: "11 Mar",
      status: "Verified",
      file: "/dummy-id-proof.pdf"
    },
    {
      id: 2,
      name: "Address Proof",
      type: "PDF",
      date: "11 Mar",
      status: "Pending",
      file: "/dummy-address-proof.pdf"
    }
  ];

  const downloadOfferLetter = async () => {

    const token = localStorage.getItem("token");

    const res = await fetch(
      "http://localhost:5000/api/employee/offer-letter",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "OfferLetter.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
    return (
      <Container
        maxWidth={false}
        sx={{
          height: "100vh",
          overflow: "hidden",
          backgroundColor: "#f4f8fb",
          p: 3,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Typography variant="h4" fontWeight="bold" mb={3}>
          EMPLOYEE DASHBOARD
        </Typography>

        <Paper
          sx={{
            flex: 1,
            borderRadius: 5,
            boxShadow: 5,
            p: 3,
            display: "flex",
            gap: 3,
            overflow: "hidden",
          }}
        >
          {/* LEFT TABS */}
          <Box sx={{ width: "15%", borderRight: "1px solid #e0e0e0" }}>
            <Tabs
              orientation="vertical"
              value={tab}
              onChange={(e, newValue) => setTab(newValue)}
            >
              <Tab label="Home" />
              <Tab label="Onboarding Process" />
              <Tab label="Meetings" />
              <Tab label="My Documents" />
            </Tabs>
          </Box>

          {/* CENTER SECTION */}
          <Box
    sx={{
      width: isMeetings || isDocuments ? "65%" : "45%",
  
              borderRadius: 4,
              p: 4,
              background: "linear-gradient(135deg, #e3f2fd, #ffffff)",
              overflowY: "auto",
            }}
          >
            {/* HOME TAB */}
            {tab === 0 && (
              <>
                <Typography variant="h4" fontWeight="bold" mb={3}>
                  Welcome Employee
                </Typography>

                <Paper sx={{ p: 3, borderRadius: 3 }}>
                  <Typography variant="h6" fontWeight="bold" mb={2}>
                    Today's Tasks
                  </Typography>
                  <Typography>• Complete onboarding training</Typography>
                  <Typography>• Submit timesheet</Typography>
                  <Typography>• Attend team meeting at 3 PM</Typography>
                </Paper>

                <Paper sx={{ p: 3, mt: 3 }}>
                                <Typography variant="h6" mb={2}>
                                  Attendance
                                </Typography>
                
                                <Box display="flex" gap={2} mb={2}>
                                  <Button
                                    variant="contained"
                                    color="success"
                                    onClick={handleClockIn}
                                  >
                                    Clock In
                                  </Button>
                
                                  <Button
                                    variant="contained"
                                    color="error"
                                    onClick={handleClockOut}
                                  >
                                    Clock Out
                                  </Button>
                                </Box>
                
                                <Box display="flex" flexDirection="column" gap={1}>
                                  <Typography>
                                    <b>Present:</b> {attendanceSummary.presentDays}
                                  </Typography>
                
                                  <Typography>
                                    <b>Half Days:</b> {attendanceSummary.halfDays}
                                  </Typography>
                
                                  <Typography>
                                    <b>Absent:</b> {attendanceSummary.absentDays}
                                  </Typography>
                
                                  <Typography>
                                    <b>Today:</b> {attendanceSummary.todayStatus}
                                  </Typography>
                                </Box>
                              </Paper>
              </>
            )}

            {/* ONBOARDING TAB */}
            {tab === 1 && (
              <>
                <Typography variant="h5" fontWeight="bold" mb={3}>
                  Onboarding Process
                </Typography>

                {/* OFFER LETTER */}
                <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
                  <Typography fontWeight="bold" mb={1}>
                    Offer Letter
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      cursor: "pointer",
                    }}
                    onClick={downloadOfferLetter}
                  >
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg"
                      alt="pdf"
                      width="30"
                    />
                    <Typography color="primary">
                      OfferLetter.pdf
                    </Typography>
                  </Box>
                </Paper>

                {/* ORIENTATION SESSION */}
                <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
                  <Typography fontWeight="bold" mb={2}>
                    Orientation Session
                  </Typography>

                  {orientationTimes.map((time) => (
                    <Box
                      key={time}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                      }}
                    >
                      <Typography>{time}</Typography>

                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          variant="contained"
                          size="small"
                          disabled={
                            selectedTime && selectedTime !== time
                          }
                          onClick={() => setSelectedTime(time)}
                        >
                          Available
                        </Button>

                        <Button
                          variant="outlined"
                          size="small"
                          disabled={
                            selectedTime && selectedTime !== time
                          }
                        >
                          Not Available
                        </Button>
                      </Box>
                    </Box>
                  ))}

                  {selectedTime && (
                    <Typography mt={2} color="green">
                      Selected Orientation Time: {selectedTime}
                    </Typography>
                  )}
                </Paper>

                {/* LMS COURSE STATUS */}
                <Paper sx={{ p: 2, borderRadius: 3 }}>
                  <Typography fontWeight="bold" mb={2}>
                    LMS Course Status
                  </Typography>

                  <Typography mb={1}>
                    Have you completed LMS course?
                  </Typography>

                  <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                    <Button
                      variant="contained"
                      onClick={() => setLmsCompleted(true)}
                    >
                      Yes
                    </Button>

                    <Button
                      variant="outlined"
                      onClick={() => {
                        setLmsCompleted(false);
                        setUploadedFile("");
                      }}
                    >
                      No
                    </Button>
                  </Box>

                  {/* UPLOAD ALWAYS VISIBLE BUT CONDITIONALLY ENABLED */}
                  <Button
                    variant="contained"
                    component="label"
                    disabled={!lmsCompleted}
                  >
                    Upload Certificate
                    <input
                      type="file"
                      hidden
                      onChange={(e) =>
                        setUploadedFile(e.target.files[0]?.name)
                      }
                    />
                  </Button>

                  {uploadedFile && (
                    <Typography mt={1}>
                      Uploaded: {uploadedFile}
                    </Typography>
                  )}
                </Paper>
              </>
            )}
            {/* MEETINGS TAB */}
  {tab === 2 && (
    <>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        Meetings
      </Typography>

      {/* SUMMARY CARDS */}
      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <Paper sx={{ p: 2, flex: 1, borderRadius: 3 }}>
          <Typography variant="subtitle2">Today's Meetings</Typography>
          <Typography variant="h6" fontWeight="bold">
            {employeeMeetings.length}
          </Typography>
        </Paper>

        <Paper sx={{ p: 2, flex: 1, borderRadius: 3 }}>
          <Typography variant="subtitle2">Upcoming</Typography>
          <Typography variant="h6" fontWeight="bold">
            {employeeMeetings.filter(m => m.status === "Scheduled").length}
          </Typography>
        </Paper>
      </Box>

      {/* MEETINGS TABLE */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>Title</b></TableCell>
              <TableCell><b>Type</b></TableCell>
              <TableCell><b>Organizer</b></TableCell>
              <TableCell><b>Date</b></TableCell>
              <TableCell><b>Time</b></TableCell>
              <TableCell><b>Status</b></TableCell>
              <TableCell><b>Action</b></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {employeeMeetings.map((meeting) => (
              <TableRow key={meeting.id}>
                <TableCell>{meeting.title}</TableCell>
                <TableCell>{meeting.type}</TableCell>
                <TableCell>{meeting.organizer}</TableCell>
                <TableCell>{meeting.date}</TableCell>
                <TableCell>{meeting.time}</TableCell>
                <TableCell>{meeting.status}</TableCell>

                <TableCell>
                  {meeting.status === "Scheduled" ? (
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => window.open(meeting.link)}
                    >
                      Join
                    </Button>
                  ) : (
                    <Button variant="outlined" size="small" disabled>
                      Completed
                    </Button>
                  )}
                </TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )}

  {/* DOCUMENTS TAB */}
  {tab === 3 && (
    <>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        My Documents
      </Typography>

      {/* HR DOCUMENTS */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
        <Typography fontWeight="bold" mb={2}>
          HR Documents
        </Typography>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Document</b></TableCell>
                <TableCell><b>Type</b></TableCell>
                <TableCell><b>Date</b></TableCell>
                <TableCell><b>Action</b></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {hrDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>{doc.name}</TableCell>
                  <TableCell>{doc.type}</TableCell>
                  <TableCell>{doc.date}</TableCell>

                  <TableCell>
                    {doc.name === "Offer Letter" ? (
                      <Button
                        variant="contained"
                        size="small"
                        onClick={downloadOfferLetter}
                      >
                        DOWNLOAD
                      </Button>
                    ) : (
                      <Button
    variant="contained"
    size="small"
    onClick={() => {
      const link = document.createElement("a");
      link.href = doc.file;
      link.download = doc.name + ".pdf";
      link.click();
    }}
  >
    Download
  </Button>
                    )}
                  </TableCell>

                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* PERSONAL DOCUMENTS */}
      <Paper sx={{ p: 2, borderRadius: 3 }}>
        <Typography fontWeight="bold" mb={2}>
          Personal Documents
        </Typography>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Document</b></TableCell>
                <TableCell><b>Type</b></TableCell>
                <TableCell><b>Date</b></TableCell>
                <TableCell><b>Status</b></TableCell>
                <TableCell><b>Action</b></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {personalDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>{doc.name}</TableCell>
                  <TableCell>{doc.type}</TableCell>
                  <TableCell>{doc.date}</TableCell>

                  <TableCell
                    sx={{
                      color: doc.status === "Verified" ? "green" : "orange",
                      fontWeight: 600
                    }}
                  >
                    {doc.status}
                  </TableCell>

                  <TableCell>
                    {doc.name === "Offer Letter" ? (
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => window.open("http://localhost:5000/api/employee/offer-letter")}
                      >
                        DOWNLOAD
                      </Button>
                    ) : (
                      <Button
    variant="contained"
    size="small"
    onClick={() => {
      const link = document.createElement("a");
      link.href = doc.file;
      link.download = doc.name + ".pdf";
      link.click();
    }}
  >
    Download
  </Button>
                    )}
                  </TableCell>

                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </>
  )}
          </Box>

          {/* CHATBOT */}
      <Box
        sx={{
          width: "25%",
          minWidth: "320px",
          borderRadius: 4,
          p: 2,
          boxShadow: 3,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          background: "#ffffff"
        }}
        >
        <Typography variant="h6" fontWeight="bold" mb={1}>
          AI Assistant
        </Typography>

        {/* CHAT MESSAGES */}
        <Box
        ref={chatContainerRef}
    sx={{
      flex: 1,
      overflowY: "auto",
      height:"400px",
      display: "flex",
      flexDirection: "column",
      gap: 1.5,
      mb: 2,
      p: 1
    }}
  >

    {messages.map((msg) => {

      const isAI = msg.senderType === "AI";

      return (
        <Box
          key={msg._id}
          sx={{
            display: "flex",
            justifyContent: isAI ? "flex-start" : "flex-end"
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.3,
              borderRadius: 3,
              maxWidth: "75%",
              fontSize: "14px",
              boxShadow: 1,
              backgroundColor: isAI ? "#1976d2" : "#f1f1f1",
              color: isAI ? "#fff" : "#000"
            }}
          >
            {msg.message}
          </Box>
        </Box>
      );
    })}

    {/* AI Loading */}
    {loading && (
      <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
        <Box
          sx={{
            px: 2,
            py: 1.3,
            borderRadius: 3,
            backgroundColor: "#1976d2",
            color: "#fff",
            fontSize: "13px"
          }}
        >
          AI is typing...
        </Box>
      </Box>
    )}

    {/* Auto Scroll Anchor */}
    <div ref={chatEndRef}></div>

  </Box>

        {/* FILE PREVIEW */}
        {files.length > 0 && (
          <Box sx={{ mb: 1 }}>
          {files.map((file, i) => (
            <Typography key={i} variant="caption">
            📎 {file.name}
            </Typography>
          ))}
          </Box>
        )}

        {/* CHAT INPUT */}
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" component="label">
          📎
          <input
            hidden
            type="file"
            multiple
            onChange={handleFileChange}
          />
          </Button>

          <input
          type="text"
          value={inputMessage}
          placeholder="Ask something..."
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e)=>{
            if(e.key==="Enter"){
              sendChatMessage();
            }
          }}
          style={{
            flex: 1,
            padding: "8px",
            borderRadius: "6px",
            border: "1px solid #ccc"
          }}
          />

          <Button variant="contained" onClick={sendChatMessage}>
          ➤
          </Button>
        </Box>
        </Box>

          {/* NOTIFICATIONS */}
  {!isMeetings && !isDocuments && (<Box
    sx={{
      width: "20%",
              borderRadius: 4,
              p: 3,
              boxShadow: 3,
            }}
          >
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Notifications
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {notifications.map((n) => (
                <Box
                  key={n._id}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    backgroundColor: "#f5f9ff",
                    boxShadow: 1
                  }}
                >
                  <Typography variant="subtitle2">{n.title}</Typography>
                  <Typography variant="body2">{n.message}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
  )}
        </Paper>
      </Container>
    );
  }