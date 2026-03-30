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
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem
} from "@mui/material";
import { useEffect, useState } from "react";

export default function ManagerDashboard() {
  const [tab, setTab] = useState(0);
  const isEmployeeDetails = tab === 1;
  const isMeetings = tab === 2;
  const isReview = tab === 4; 
  const [messages, setMessages] = useState([]);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/chat/messages")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMessages(data.data);
        }
      })
      .catch((err) => console.error("Chat fetch error:", err));
  }, []);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const uploadDocuments = async () => {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("document", file);
    });

    formData.append("documentType", "CHATBOT_UPLOAD");

    try {
      const response = await fetch("/api/employee/upload-document", {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        alert("Documents uploaded successfully");
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

const employees = [
  { id: 101, name: "Ravi Kumar", role: "Developer", status: "Active" },
  { id: 102, name: "Priya Sharma", role: "QA Engineer", status: "On Leave" },
  { id: 103, name: "Arjun", role: "DevOps", status: "Active" },
];




const meetings = [
  {
    id: "M101",
    title: "Team Sync",
    type: "Team Meeting",
    organizer: "HR",
    date: "14 Mar",
    time: "10:00 AM",
    status: "Scheduled",
    link: "https://meet.google.com/team-sync",
  },
  {
    id: "M102",
    title: "Client Review",
    type: "Review",
    organizer: "HR",
    date: "14 Mar",
    time: "2:00 PM",
    status: "Scheduled",
    link: "https://meet.google.com/client-review",
  },
];
const [reviews, setReviews] = useState([
  {
    id: 1,
    employee: "Ravi Kumar",
    role: "Developer",
    period: "Q1 2026",
    status: "Pending",
    rating: "-"
  },
  {
    id: 2,
    employee: "Priya Sharma",
    role: "QA Engineer",
    period: "Q1 2026",
    status: "Completed",
    rating: "4.5",
    technical: 4,
    communication: 5,
    teamwork: 4,
    comments: "Excellent QA performance and strong collaboration with the development team."
  },
  {
    id: 3,
    employee: "Arjun",
    role: "DevOps",
    period: "Q1 2026",
    status: "Pending",
    rating: "-"
  }
]);
const [openReview, setOpenReview] = useState(false);
const [selectedReview, setSelectedReview] = useState(null);

const [formData, setFormData] = useState({
  technical: "",
  communication: "",
  teamwork: "",
  comments: ""
});
const handleStartReview = (review) => {
  setSelectedReview(review);

  // Reset form when starting a new review
  setFormData({
    technical: "",
    communication: "",
    teamwork: "",
    comments: ""
  });

  setOpenReview(true);
};
const handleViewReview = (review) => {
  setSelectedReview(review);

  setFormData({
    technical: review.technical || "",
    communication: review.communication || "",
    teamwork: review.teamwork || "",
    comments: review.comments || ""
  });

  setOpenReview(true);
};
const handleSubmitReview = () => {
  const avg =
    (
      Number(formData.technical) +
      Number(formData.communication) +
      Number(formData.teamwork)
    ) / 3;

 const updated = reviews.map((r) =>
  r.id === selectedReview.id
    ? {
        ...r,
        status: "Completed",
        rating: avg.toFixed(1),
        technical: formData.technical,
        communication: formData.communication,
        teamwork: formData.teamwork,
        comments: formData.comments
      }
    : r
);

  setReviews(updated);
  setOpenReview(false);

  setFormData({
    technical: "",
    communication: "",
    teamwork: "",
    comments: ""
  });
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
        MANAGER DASHBOARD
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
        <Box
          sx={{
            width: "18%",
            minWidth: "180px",
            borderRight: "1px solid #e0e0e0",
          }}
        >
          <Tabs
            orientation="vertical"
            value={tab}
            onChange={(e, newValue) => setTab(newValue)}
            sx={{
              "& .MuiTab-root": {
                alignItems: "flex-start",
                textTransform: "none",
                fontWeight: 500,
                whiteSpace: "nowrap",
              },
              "& .MuiTabs-indicator": {
                backgroundColor: "#1976d2",
                width: 4,
                left: 0,
              },
            }}
          >
            <Tab label="Home" />
            <Tab label="Employee Details" />
            <Tab label="Meetings" />
            <Tab label="Approvals" />
            <Tab label="Reviews" />
          </Tabs>
        </Box>

        {/* CENTER SECTION */}
        <Box
          sx={{
flex: isEmployeeDetails ? 5 : isMeetings || isReview ? 4 : 3,            p: 4,
            background: "linear-gradient(135deg, #e3f2fd, #ffffff)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
          }}
        >
          {/* HOME */}
          {tab === 0 && (
            <>
              <Typography variant="h4" fontWeight="bold" mb={3}>
                Welcome Manager
              </Typography>

              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography>• 3 Pending Approvals</Typography>
                <Typography>• 1 Meeting Scheduled</Typography>
                <Typography>• 2 Employees On Leave</Typography>
              </Paper>
            </>
          )}

          {/* EMPLOYEE DETAILS */}
          {tab === 1 && (
            <>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Employee Details
              </Typography>

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><b>Employee ID</b></TableCell>
                      <TableCell><b>Name</b></TableCell>
                      <TableCell><b>Role</b></TableCell>
                      <TableCell><b>Status</b></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employees.map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell>{emp.id}</TableCell>
                        <TableCell>{emp.name}</TableCell>
                        <TableCell>{emp.role}</TableCell>
                        <TableCell
                          sx={{
                            color:
                              emp.status === "Active"
                                ? "green"
                                : "orange",
                            fontWeight: 600,
                          }}
                        >
                          {emp.status}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}

{/* MEETING */}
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
          {meetings.length}
        </Typography>
      </Paper>

      <Paper sx={{ p: 2, flex: 1, borderRadius: 3 }}>
        <Typography variant="subtitle2">Upcoming Meetings</Typography>
        <Typography variant="h6" fontWeight="bold">
          {meetings.length}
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
          {meetings.map((meeting) => (
            <TableRow key={meeting.id}>
              <TableCell>{meeting.title}</TableCell>
              <TableCell>{meeting.type}</TableCell>
              <TableCell>{meeting.organizer}</TableCell>
              <TableCell>{meeting.date}</TableCell>
              <TableCell>{meeting.time}</TableCell>
              <TableCell>{meeting.status}</TableCell>

              <TableCell>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => window.open(meeting.link)}
                >
                  Join
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </>
)}

          {/* APPROVAL */}
          {tab === 3 && (
            <>
              <Typography variant="h5" fontWeight="bold" mb={3}>
                Approvals
              </Typography>

              <Paper sx={{ p: 2, mb: 2 }}>
                Leave Request – Ravi Kumar
                <Box sx={{ mt: 1, display: "flex", gap: 2 }}>
<Button variant="contained" size="small">
  Approve
</Button>
                  <Button variant="outlined" size="small">
                    Reject
                  </Button>
                </Box>
              </Paper>
            </>
          )}

         {/* REVIEW */}
{tab === 4 && (
  <>
    <Typography variant="h5" fontWeight="bold" mb={3}>
      Performance Reviews
    </Typography>

    {/* SUMMARY CARDS */}
    <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
      <Paper sx={{ p: 2, flex: 1, borderRadius: 3 }}>
        <Typography variant="subtitle2">Pending Reviews</Typography>
        <Typography variant="h6" fontWeight="bold">
          {reviews.filter(r => r.status === "Pending").length}
        </Typography>
      </Paper>

      <Paper sx={{ p: 2, flex: 1, borderRadius: 3 }}>
        <Typography variant="subtitle2">Completed Reviews</Typography>
        <Typography variant="h6" fontWeight="bold">
          {reviews.filter(r => r.status === "Completed").length}
        </Typography>
      </Paper>
    </Box>

    {/* REVIEW TABLE */}
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell><b>Employee</b></TableCell>
            <TableCell><b>Role</b></TableCell>
            <TableCell><b>Review Period</b></TableCell>
            <TableCell><b>Status</b></TableCell>
            <TableCell><b>Rating</b></TableCell>
            <TableCell><b>Action</b></TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {reviews.map((review) => (
            <TableRow key={review.id}>
              <TableCell>{review.employee}</TableCell>
              <TableCell>{review.role}</TableCell>
              <TableCell>{review.period}</TableCell>

              <TableCell
                sx={{
                  color: review.status === "Completed" ? "green" : "orange",
                  fontWeight: 600
                }}
              >
                {review.status}
              </TableCell>

              <TableCell>{review.rating}</TableCell>

              <TableCell>
                {review.status === "Pending" ? (
                <Button
  variant="contained"
  size="small"
  onClick={() => handleStartReview(review)}
>
  Start Review
</Button>  
                ) : (
                 <Button
  variant="outlined"
  size="small"
  onClick={() => handleViewReview(review)}
>
  View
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
        </Box>

        {/* CHATBOT */}
        <Box
          sx={{

flex: isMeetings || isReview ? 3 : 2,
            borderRadius: 4,
            p: 3,
            boxShadow: 3,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Manager Chatbot
          </Typography>

          <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
            {messages.map((msg) => (
              <Box
                key={msg._id}
                sx={{
                  backgroundColor: msg.sender === "AI" ? "#1976d2" : "#e0e0e0",
                  color: msg.sender === "AI" ? "#fff" : "#000",
                  px: 2,
                  py: 1,
                  borderRadius: 3,
                  maxWidth: "80%",
                  alignSelf: msg.sender === "AI" ? "flex-start" : "flex-end"
                }}
              >
                {msg.message}
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: "flex",
              gap: 1,
              mt: 2,
              width: "100%",
              alignItems: "center"
            }}
          >
            <input
              placeholder="Type message..."
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "6px",
                border: "1px solid #ccc",
              }}
            />
            <Button variant="contained">Send</Button>
          </Box>
        </Box>

        {/* NOTIFICATIONS (Hidden only in Employee Details and Meetings) */}
      {/* NOTIFICATIONS */}
{!isEmployeeDetails && !isMeetings && !isReview && (
          <Box
            sx={{
              flex: isMeetings || isReview ? 3 : 2,
              borderRadius: 4,
              p: 3,
              boxShadow: 3,
            }}
          >
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Notifications
            </Typography>

            <Box
              sx={{
                backgroundColor: "#e8f5e9",
                p: 2,
                borderRadius: 3,
                mb: 2,
              }}
            >
              Employee submitted leave request
            </Box>

            <Box
              sx={{
                backgroundColor: "#e3f2fd",
                p: 2,
                borderRadius: 3,
              }}
            >
              Review deadline approaching
            </Box>
          </Box>
        )}
      </Paper>
      <Dialog open={openReview} onClose={() => setOpenReview(false)} maxWidth="sm" fullWidth>

  <DialogTitle>Employee Performance Review</DialogTitle>

  <DialogContent>

    <Typography mb={2}>
      Employee: {selectedReview?.employee}
    </Typography>

    <TextField
      select
      label="Technical Skills"
      disabled={selectedReview?.status === "Completed"}
      fullWidth
      margin="dense"
      value={formData.technical}
      onChange={(e) =>
        setFormData({ ...formData, technical: e.target.value })
      }
    >
      {[1,2,3,4,5].map(v => (
        <MenuItem key={v} value={v}>{v}</MenuItem>
      ))}
    </TextField>

    <TextField
      select
      label="Communication"
      fullWidth
      margin="dense"
      value={formData.communication}
      onChange={(e) =>
        setFormData({ ...formData, communication: e.target.value })
      }
    >
      {[1,2,3,4,5].map(v => (
        <MenuItem key={v} value={v}>{v}</MenuItem>
      ))}
    </TextField>

    <TextField
      select
      label="Teamwork"
      fullWidth
      margin="dense"
      value={formData.teamwork}
      onChange={(e) =>
        setFormData({ ...formData, teamwork: e.target.value })
      }
    >
      {[1,2,3,4,5].map(v => (
        <MenuItem key={v} value={v}>{v}</MenuItem>
      ))}
    </TextField>

    <TextField
      label="Comments"
      multiline
      rows={3}
      fullWidth
      margin="dense"
      value={formData.comments}
      onChange={(e) =>
        setFormData({ ...formData, comments: e.target.value })
      }
    />

  </DialogContent>

  <DialogActions>

    <Button onClick={() => setOpenReview(false)}>
      Cancel
    </Button>

 {selectedReview?.status !== "Completed" && (
  <Button
    variant="contained"
    onClick={handleSubmitReview}
  >
    Submit Review
  </Button>
)}

  </DialogActions>

</Dialog>
    </Container>
  );
}