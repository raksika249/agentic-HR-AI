import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
} from "@mui/material";
import { useEffect, useState, useRef } from "react";

const API_BASE_URL = "http://localhost:5000/api";

export default function HRDashboard() {
  const [tab, setTab] = useState(0);
  const[loading,setLoading]=useState(false);
  const chatEndRef = useRef(null);
  const [openMeeting, setOpenMeeting] = useState(false);
  const [openComplaint, setOpenComplaint] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [openMeetingDetails, setOpenMeetingDetails] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [errors, setErrors] = useState({});
  const [reviewDocs, setReviewDocs] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [rejectComment, setRejectComment] = useState("");
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [openOnboard, setOpenOnboard] = useState(false);
  const [files,setFiles] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({
  presentDays: 0,
  absentDays: 0,
  halfDays: 0,
  todayStatus: "NOT_MARKED"
});
  const [formData, setFormData] = useState({
  name: "",
  email: "",
  contactNumber: "",
  companyName: "Global Enterprises Limited",
  position: "",
  salary: "",
  joiningDate: "",
  address: "",
  city: ""
});
  const [formErrors, setFormErrors] = useState({});
  const handleFileChange = (e)=>{
   setFiles(Array.from(e.target.files));
};

const fetchPendingDocuments = async () => {

  try{

    const response = await fetch(
      `${API_BASE_URL}/hr/pending-documents`,
      {
        headers:{
          Authorization:`Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const result = await response.json();

    if(result.success){

      const mapped = result.data.map(doc=>({
        id: doc.documentId,
        employeeId: doc.employeeId,
        employee: doc.employeeName,
        email: doc.email,
        document: doc.documentType,
        documentType: doc.documentType,
        filePath: doc.filePath,
        uploadedAt: doc.uploadedAt,
        status:"Pending"
      }));

      setReviewDocs(mapped);

    }

  }catch(err){
    console.log(err);
  }

};

  useEffect(() => {

    fetchPendingDocuments();
  }, []);

  useEffect(() => {
  fetchAttendanceSummary();
}, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/notifications", {
  headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`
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
    fetch("http://localhost:5000/api/chat/messages", {
  headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`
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

  useEffect(()=>{
  chatEndRef.current?.scrollIntoView({behavior:"smooth"});
},[messages,loading]);

useEffect(()=>{

  const token = localStorage.getItem("token");

  const interval = setInterval(()=>{

    fetch("http://localhost:5000/api/chat/messages",{
      headers:{
        Authorization:`Bearer ${token}`
      }
    })
    .then(res=>res.json())
    .then(data=>{
      if(data.success){
        setMessages(data.data);
      }
    });

  },60000);

  return ()=>clearInterval(interval);

},[]);

  // ================= LMS DATA =================
  const lmsData = [
    {
      course: "Cyber Security Training",
      employee: "Arjun",
      deadline: "30 March 2026",
      status: "Completed",
    },
    {
      course: "Code of Conduct",
      employee: "Priya",
      deadline: "15 April 2026",
      status: "Pending",
    },
  ];

  // ================= MEETINGS DATA =================
  const [meetings, setMeetings] = useState([
    {
      title: "Orientation Session",
      type: "Onboarding",
      scope: "Team",
      target: "Development Team",
      date: "2026-03-10",
      time: "10:00",
      status: "Scheduled",
    },
    {
      title: "Performance Review",
      type: "Review",
      scope: "Individual",
      target: "Arjun",
      date: "2026-03-15",
      time: "15:00",
      status: "Scheduled",
    },
  ]);
  const sendHRMessage = async () => {

  if(!inputMessage.trim()) return;

  const token = localStorage.getItem("token");
  const msg = inputMessage;

  setInputMessage("");

  const tempMsg = {
    _id: Date.now(),
    senderType:"USER",
    message: msg
  };

  setMessages(prev=>[...prev,tempMsg]);

  setLoading(true);

  try{

    const res = await fetch(
      "http://localhost:5000/api/chat/send-message",
      {
        method:"POST",
        headers:{
          Authorization:`Bearer ${token}`,
          "Content-Type":"application/json"
        },
        body: JSON.stringify({message:msg})
      }
    );

    const data = await res.json();

    if(data.success){
      setMessages(prev=>[...prev,data.aiMessage]);
    }

  }catch(err){
    console.log(err);
  }

  setLoading(false);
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

  const [meetingData, setMeetingData] = useState({
    title: "",
    type: "",
    scope: "",
    target: "",
    date: "",
    time: "",
    meetingLink: "",
  });

  // ================= COMPLAINT DATA =================
  const [complaints, setComplaints] = useState([
    {
      id: "CMP001",
      employee: "Priya",
      category: "Salary Issue",
      priority: "High",
      status: "Open",
      description: "Salary credited was less than expected.",
      date: "03-03-2026",
    },
    {
      id: "CMP002",
      employee: "Anonymous",
      category: "Manager Behavior",
      priority: "Medium",
      status: "In Review",
      description: "Unprofessional communication from manager.",
      date: "01-03-2026",
    },
  ]);

  // ================= VALIDATION =================
  const handleMeetingSubmit = () => {
    let newErrors = {};

    if (!meetingData.title.trim()) {
      newErrors.title = "Meeting Title is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setMeetings([...meetings, { ...meetingData, status: "Scheduled" }]);

    setMeetingData({
      title: "",
      type: "",
      scope: "",
      target: "",
      date: "",
      time: "",
      meetingLink: "",
    });

    setErrors({});
    setOpenMeeting(false);
  };

  const handleResolveComplaint = () => {
    const updated = complaints.map((c) =>
      c.id === selectedComplaint.id ? { ...c, status: "Resolved" } : c
    );

    setComplaints(updated);
    setOpenComplaint(false);
  };

  const handleApprove = async (doc) => {
    try {
      console.log(`${API_BASE_URL}/hr/review-document`);
      console.log("DOC OBJECT:", doc);
      const response = await fetch(`${API_BASE_URL}/hr/review-document`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          employeeId: doc.employeeId,
          documentId: doc.id,
          status: "Approved",
          hrComment: "Document verified successfully",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Failed to approve document");
      }

      
      await fetchPendingDocuments();
    } catch (error) {
      console.error("Error approving document:", error);
    }
  };

  const handleReject = async () => {
    const selectedDoc = reviewDocs.find((doc) => doc.id === selectedDocId);

    if (!selectedDoc) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/hr/review-document`, {
        method: "POST",
        headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`
},
        body: JSON.stringify({
          employeeId: selectedDoc.employeeId,
          documentId: selectedDoc.id,
          status: "Rejected",
          hrComment: rejectComment,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Failed to reject document");
      }

      const updated = reviewDocs.map((doc) =>
        doc.id === selectedDocId
          ? { ...doc, status: "Rejected", comment: rejectComment }
          : doc
      );
      await fetchPendingDocuments();
      setRejectComment("");
      setSelectedDocId(null);
      setOpenRejectDialog(false);
    } catch (error) {
      console.error("Error rejecting document:", error);
    }
  };

  const validateForm = () => {
    let errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    } else if (formData.name.trim().length < 3) {
      errors.name = "Name must contain only letters";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+.\S+/.test(formData.email)) {
      errors.email = "Invalid email format";
    }

    if (!formData.contactNumber.trim()) {
      errors.contactNumber = "Contact number required";
    } else if (!/^\d{10}$/.test(formData.contactNumber)) {
      errors.contactNumber = "Contact must be 10 digits";
    }

    if (!formData.position.trim()) {
      errors.position = "Position required";
    }

    if (!formData.salary.trim()) {
      errors.salary = "Salary required";
    } else if (isNaN(formData.salary)) {
      errors.salary = "Salary must be a number";
    }

    if (!formData.joiningDate.trim()) {
      errors.joiningDate = "Joining date required";
    }

    if (!formData.address.trim()) {
      errors.address = "Address required";
    }

    if (!formData.city.trim()) {
      errors.city = "City required";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };
 const handleOnboardEmployee = async () => {

  if (!validateForm()) return;

  try {

    const response = await fetch(
      `${API_BASE_URL}/hr/onboard-employee`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(formData)
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message);
    }

    alert("Employee onboarded successfully");

    setOpenOnboard(false);

    setFormData({
      name: "",
      email: "",
      contactNumber: "",
      companyName: "Global Enterprises Limited",
      position: "",
      salary: "",
      joiningDate: "",
      address: "",
      city: ""
    });

  } catch (error) {

    console.error("Onboarding Error:", error);
    alert(error.message);

  }
};
  return (
    <Container
      maxWidth={false}
      sx={{
         height: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#f4f8fb",
    p: 3,
    overflow: "hidden"
      }}
    >
      
      <Paper
        sx={{
           flex: 1,
    minHeight: 0,   // ⭐⭐⭐ THIS LINE FIXES CUT + STRETCH
    borderRadius: 5,
    boxShadow: 5,
    p: 3,
    display: "flex",
    gap: 2,
    overflow: "hidden"
        }}
      >
        {/* LEFT TABS */}
        <Box sx={{  
          minHeight:0,
          borderRight: "1px solid #e0e0e0", 
          flex:"0 0 220px",
          overflowY:"auto",
          }}>
          <Tabs
            orientation="vertical"
            value={tab}
            onChange={(e, newValue) => setTab(newValue)}
          >
            <Tab label="Home" />
            <Tab label="LMS Course" />
            <Tab label="Meetings" />
            <Tab label="Complaints" />
            <Tab label="Review" />
          </Tabs>
        </Box>

        {/* MAIN CONTENT */}
        <Box
          sx={{
            borderRadius: 4,
            flex:1,
            minWidth: 0,
            minHeight:0,
            p: 3,
            overflow:"auto",
            background: "linear-gradient(135deg, #e3f2fd, #ffffff)",
          }}
        >
          {/* HOME */}
          {tab === 0 && (
            <>
              <Typography variant="h4" fontWeight="bold" mb={3}>
                Welcome HR 👋
              </Typography>

              <Button
                variant="contained"
                sx={{ mb: 3 }}
                onClick={() => setOpenOnboard(true)}
              >
                + Onboard Employee
              </Button>

              <Box display="flex" gap={3} mb={4}>
                
                <Paper sx={{ p: 3, flex: 1, textAlign: "center" }}>
                  <Typography variant="h6">Open Complaints</Typography>
                  <Typography variant="h4" color="error">
                    {complaints.filter((c) => c.status !== "Resolved").length}
                  </Typography>
                </Paper>

                <Paper sx={{ p: 3, flex: 1, textAlign: "center" }}>
                  <Typography variant="h6">Meetings Today</Typography>
                  <Typography variant="h4" color="success">
                    {meetings.length}
                  </Typography>
                </Paper>
              </Box>

              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" mb={2}>
                  Recent Activity
                </Typography>

                <Typography variant="body2">
                  • Priya submitted a complaint
                </Typography>
                <Typography variant="body2">
                  • Arjun completed Cyber Security Training
                </Typography>
                <Typography variant="body2">
                  • Performance Review meeting scheduled
                </Typography>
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

          {/* LMS */}
          {tab === 1 && (
            <>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                LMS Course Tracking
              </Typography>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Course</TableCell>
                      <TableCell>Employee</TableCell>
                      <TableCell>Deadline</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Join</TableCell>
                      <TableCell>Proof</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lmsData.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>{row.course}</TableCell>
                        <TableCell>{row.employee}</TableCell>
                        <TableCell>{row.deadline}</TableCell>
                        <TableCell
                          sx={{
                            color:
                              row.status === "Completed" ? "green" : "orange",
                          }}
                        >
                          {row.status}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="contained"
                            size="small"
                            component={row.status === "Completed" ? "a" : "button"}
                            href={row.status === "Completed" ? "/proof.pdf" : undefined}
                            download={
                              row.status === "Completed"
                                ? "certificate.pdf"
                                : undefined
                            }
                            disabled={row.status !== "Completed"}
                          >
                            Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {/* MEETINGS */}
          {tab === 2 && (
            <>
              <Box display="flex" justifyContent="space-between" mb={3}>
                <Typography variant="h5" fontWeight="bold">
                  Meetings
                </Typography>
                <Button variant="contained" onClick={() => setOpenMeeting(true)}>
                  + Schedule Meeting
                </Button>
              </Box>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Title</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Scope</TableCell>
                      <TableCell>Target</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {meetings.map((meeting, index) => (
                      <TableRow key={index}>
                        <TableCell>{meeting.title}</TableCell>
                        <TableCell>{meeting.type}</TableCell>
                        <TableCell>{meeting.scope}</TableCell>
                        <TableCell>{meeting.target}</TableCell>
                        <TableCell>{meeting.date}</TableCell>
                        <TableCell>{meeting.time}</TableCell>
                        <TableCell
                          sx={{ color: "blue", cursor: "pointer", fontWeight: 600 }}
                          onClick={() => {
                            setSelectedMeeting(meeting);
                            setOpenMeetingDetails(true);
                          }}
                        >
                          {meeting.status}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

          {/* COMPLAINTS */}
          {tab === 3 && (
            <>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Complaint Management
              </Typography>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Employee</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Priority</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {complaints.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>{c.id}</TableCell>
                        <TableCell>{c.employee}</TableCell>
                        <TableCell>{c.category}</TableCell>
                        <TableCell>{c.priority}</TableCell>
                        <TableCell
                          sx={{
                            color:
                              c.status === "Resolved"
                                ? "green"
                                : c.status === "Open"
                                  ? "red"
                                  : "orange",
                            fontWeight: 600,
                          }}
                        >
                          {c.status}
                        </TableCell>
                        <TableCell>{c.date}</TableCell>
                        <TableCell>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => {
                              setSelectedComplaint(c);
                              setOpenComplaint(true);
                            }}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
          {/* COMPLAINTS */}
          {tab === 3 && <></>}

          {/* REVIEW TAB */}
          {tab === 4 && (
            <>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Document Review
              </Typography>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><b>Employee</b></TableCell>
                      <TableCell><b>Document</b></TableCell>
                      <TableCell><b>View</b></TableCell>
                      <TableCell><b>Action</b></TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {reviewDocs.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell>{doc.employee}</TableCell>
                        <TableCell>{doc.document}</TableCell>

                        {/* VIEW BUTTON */}
                        <TableCell>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                              window.open(`http://localhost:5000/${doc.filePath}`);
                            }}
                          >
                            View
                          </Button>
                        </TableCell>

                        {/* ACTION */}
                        <TableCell>
                          {doc.status === "Pending" ? (
                            <>
                              <Button
                                variant="contained"
                                size="small"
                                sx={{
                                  mr: 1,
                                  backgroundColor: "#1976d2",
                                  "&:hover": { backgroundColor: "#1565c0" }
                                }}
                                onClick={() => handleApprove(doc)}
                              >
                                Approve
                              </Button>

                              <Button
                                variant="outlined"
                                size="small"
                                onClick={() => {
                                  setSelectedDocId(doc.id);
                                  setOpenRejectDialog(true);
                                }}
                              >
                                Reject
                              </Button>
                            </>
                          ) : (
                            <Typography
                              sx={{
                                color: doc.status === "Approved" ? "green" : "red",
                                fontWeight: 600
                              }}
                            >
                            <Typography
                              sx={{
                                px:1.5,
                                py:0.5,
                                borderRadius:2,
                                fontSize:"12px",
                                display:"inline-block",
                                backgroundColor:
                                  doc.status==="Approved"
                                    ? "#e8f5e9"
                                    : "#ffebee",
                                color:
                                  doc.status==="Approved"
                                    ? "#2e7d32"
                                    : "#c62828"
                              }}
                              >
                              {doc.status}
                              </Typography>
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </Box>

        {/* CHATBOT */}
        <Box
  sx={{
    flex: "0 0 320px",
minHeight: 0,
display: "flex",
flexDirection: "column",
borderRadius: 4,
p: 2,
boxShadow: 3,
background: "#fff"
  }}
>
<Typography variant="h6" fontWeight="bold" mb={1}>
HR AI Assistant
</Typography>

<Box
  sx={{
    flex: 1,
    overflowY: "auto",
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

<div ref={chatEndRef}></div>

</Box>
{files.length>0 && (
  <Box sx={{mb:1}}>
    {files.map((f,i)=>(
      <Typography key={i} variant="caption">
        📎 {f.name}
      </Typography>
    ))}
  </Box>
)}

<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>

<Button
 variant="outlined"
 component="label"
 sx={{ minWidth: "40px", height: "40px" }}
>
📎
<input hidden type="file" multiple onChange={handleFileChange}/>
</Button>

<TextField
 fullWidth
 size="small"
 placeholder="Ask HR assistant..."
 value={inputMessage}
 onChange={(e)=>setInputMessage(e.target.value)}
 onKeyDown={(e)=>{
   if(e.key==="Enter"){
     sendHRMessage();
   }
 }}
 sx={{ background:"#fff" }}
/>

<Button
 variant="contained"
 sx={{ minWidth:"50px", height:"40px" }}
 onClick={sendHRMessage}
>
➤
</Button>

</Box>
</Box>

        {/* NOTIFICATION (ONLY HOME) */}
        {tab === 0 && (
          <Box
            sx={{
              flex: "0 0 260px",
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden"
          }}
          >
            <Typography variant="h6" fontWeight="bold">
              Notifications
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 ,overflowY:"auto"}}>
              {notifications.map((n) => (
                <Box
                  key={n._id}
                  sx={{
                    flexDirection:"column",
                    gap:2,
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

      {/* SCHEDULE MEETING DIALOG */}
      <Dialog open={openMeeting} onClose={() => setOpenMeeting(false)} fullWidth>
        <DialogTitle>Schedule Meeting</DialogTitle>

        <DialogContent>
          <TextField
            label="Meeting Title *"
            fullWidth
            margin="normal"
            value={meetingData.title}
            onChange={(e) =>
              setMeetingData({ ...meetingData, title: e.target.value })
            }
            error={!!errors.title}
            helperText={errors.title}
          />

          <TextField
            select
            label="Type"
            fullWidth
            margin="normal"
            value={meetingData.type}
            onChange={(e) =>
              setMeetingData({ ...meetingData, type: e.target.value })
            }
          >
            <MenuItem value="Onboarding">Onboarding</MenuItem>
            <MenuItem value="Review">Review</MenuItem>
            <MenuItem value="Interview">Interview</MenuItem>
            <MenuItem value="HR Discussion">HR Discussion</MenuItem>
          </TextField>

          <TextField
            select
            label="Scope"
            fullWidth
            margin="normal"
            value={meetingData.scope}
            onChange={(e) =>
              setMeetingData({ ...meetingData, scope: e.target.value })
            }
          >
            <MenuItem value="Individual">Individual</MenuItem>
            <MenuItem value="Team">Team</MenuItem>
            <MenuItem value="Department">Department</MenuItem>
            <MenuItem value="All Employees">All Employees</MenuItem>
          </TextField>

          {meetingData.scope !== "All Employees" && (
            <TextField
              label="Target"
              fullWidth
              margin="normal"
              value={meetingData.target}
              onChange={(e) =>
                setMeetingData({ ...meetingData, target: e.target.value })
              }
            />
          )}

          <TextField
            type="date"
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={meetingData.date}
            onChange={(e) =>
              setMeetingData({ ...meetingData, date: e.target.value })
            }
          />

          <TextField
            type="time"
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={meetingData.time}
            onChange={(e) =>
              setMeetingData({ ...meetingData, time: e.target.value })
            }
          />
          <TextField
            label="Meeting Link"
            fullWidth
            margin="normal"
            placeholder="Paste Zoom / Google Meet / Teams link"
            value={meetingData.meetingLink || ""}
            onChange={(e) =>
              setMeetingData({ ...meetingData, meetingLink: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenMeeting(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleMeetingSubmit}
            disabled={!meetingData.title.trim()}
          >
            Schedule
          </Button>
        </DialogActions>
      </Dialog>
      {/* COMPLAINT VIEW DIALOG */}
      <Dialog
        open={openComplaint}
        onClose={() => setOpenComplaint(false)}
        fullWidth
      >
        <DialogTitle>Complaint Details</DialogTitle>

        <DialogContent>
          {selectedComplaint && (
            <>
              <Typography><b>ID:</b> {selectedComplaint.id}</Typography>
              <Typography><b>Employee:</b> {selectedComplaint.employee}</Typography>
              <Typography><b>Category:</b> {selectedComplaint.category}</Typography>
              <Typography><b>Priority:</b> {selectedComplaint.priority}</Typography>
              <Typography><b>Status:</b> {selectedComplaint.status}</Typography>
              <Typography><b>Date:</b> {selectedComplaint.date}</Typography>

              <Typography sx={{ mt: 2 }}>
                <b>Description:</b>
              </Typography>
              <Typography>
                {selectedComplaint.description}
              </Typography>
            </>
          )}
        </DialogContent>

        <DialogActions>
          {selectedComplaint && selectedComplaint.status !== "Resolved" && (
            <Button
              variant="contained"
              color="success"
              onClick={handleResolveComplaint}
            >
              Resolve
            </Button>
          )}

          <Button onClick={() => setOpenComplaint(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openMeetingDetails}
        onClose={() => setOpenMeetingDetails(false)}
        fullWidth
      >
        <DialogTitle>Meeting Details</DialogTitle>

        <DialogContent>
          {selectedMeeting && (
            <>
              <Typography><b>Title:</b> {selectedMeeting.title}</Typography>
              <Typography><b>Type:</b> {selectedMeeting.type}</Typography>
              <Typography><b>Scope:</b> {selectedMeeting.scope}</Typography>
              <Typography><b>Target:</b> {selectedMeeting.target}</Typography>
              <Typography><b>Date:</b> {selectedMeeting.date}</Typography>
              <Typography><b>Time:</b> {selectedMeeting.time}</Typography>

              <Typography sx={{ mt: 2 }}>
                <b>Meeting Link:</b>
              </Typography>

              {selectedMeeting.meetingLink ? (
                <Button
                  variant="contained"
                  href={selectedMeeting.meetingLink}
                  target="_blank"
                  sx={{ mt: 1 }}
                >
                  Join Meeting
                </Button>
              ) : (
                <Typography color="text.secondary">
                  No link added
                </Typography>
              )}
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenMeetingDetails(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
      {/* REJECT COMMENT DIALOG */}
      <Dialog
        open={openRejectDialog}
        onClose={() => setOpenRejectDialog(false)}
        fullWidth
      >
        <DialogTitle>Reject Document</DialogTitle>

        <DialogContent>
          <TextField
            label="Reason for rejection"
            multiline
            rows={4}
            fullWidth
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            placeholder="Enter rejection reason..."
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleReject}
            disabled={!rejectComment.trim()}
          >
            Submit Rejection
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openOnboard}
        onClose={() => setOpenOnboard(false)}
        fullWidth
      >
        <DialogTitle>Onboard Employee</DialogTitle>

        <DialogContent>
          <TextField
            label="Name"
            fullWidth
            margin="normal"
            value={formData.name}
            onChange={(e) => {

              const value = e.target.value;

              if (/^[A-Za-z\s]*$/.test(value)) {
                setFormData({ ...formData, name: value });

                setFormErrors({
                  ...formErrors,
                  name: value.length < 3 ? "Name must contain only letters" : ""
                });
              }

            }}
            error={!!formErrors.name}
            helperText={formErrors.name}
          />
          <TextField
            label="Email"
            fullWidth
            margin="normal"
            value={formData.email}
            onChange={(e) => {

              const value = e.target.value;

              setFormData({ ...formData, email: value });

              if (!/\S+@\S+.\S+/.test(value)) {
                setFormErrors({ ...formErrors, email: "Invalid email format" });
              } else {
                setFormErrors({ ...formErrors, email: "" });
              }

            }}
            error={!!formErrors.email}
            helperText={formErrors.email}
          />
          <TextField
            label="Contact Number"
            fullWidth
            margin="normal"
            value={formData.contactNumber}
            onChange={(e) => {

              const value = e.target.value;

              if (/^\d*$/.test(value) && value.length <= 10) {

                setFormData({ ...formData, contactNumber: value });

                setFormErrors({
                  ...formErrors,
                  contactNumber:
                  value.length !== 10 ? "Contact must be 10 digits" : ""
                });

              }

            }}
            error={!!formErrors.contactNumber}
            helperText={formErrors.contactNumber}
          />
          <TextField
            label="Company Name"
            fullWidth
            margin="normal"
            value={formData.companyName}
            disabled
          />
          <TextField
            select
            label="Position"
            fullWidth
            margin="normal"
            value={formData.position}
            onChange={(e) =>
              setFormData({ ...formData, position: e.target.value })
            }
            error={!!formErrors.position}
            helperText={formErrors.position}
          >
            <MenuItem value="Frontend Developer">Frontend Developer</MenuItem>
            <MenuItem value="Backend Developer">Backend Developer</MenuItem>
            <MenuItem value="Full Stack Developer">Full Stack Developer</MenuItem>
            <MenuItem value="DevOps Engineer">DevOps Engineer</MenuItem>
            <MenuItem value="QA Engineer">QA Engineer</MenuItem>
            <MenuItem value="Software Engineer">Software Engineer</MenuItem>
            <MenuItem value="UI/UX Designer">UI/UX Designer</MenuItem>
          </TextField>
          <TextField
            label="Salary"
            fullWidth
            margin="normal"
            value={formData.salary}
            onChange={(e) =>
              setFormData({ ...formData, salary: e.target.value })
            }
            error={!!formErrors.salary}
            helperText={formErrors.salary}
          />
          <TextField
            type="date"
            label="Joining Date"
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={formData.joiningDate}
            onChange={(e) =>
              setFormData({ ...formData, joiningDate: e.target.value })
            }
            error={!!formErrors.joiningDate}
            helperText={formErrors.joiningDate}
          />
          <TextField
            label="Address"
            fullWidth
            margin="normal"
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
            error={!!formErrors.address}
            helperText={formErrors.address}
          />
          <TextField
            label="City"
            fullWidth
            margin="normal"
            value={formData.city}
            onChange={(e) =>
              setFormData({ ...formData, city: e.target.value })
            }
            error={!!formErrors.city}
            helperText={formErrors.city}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenOnboard(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleOnboardEmployee}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
