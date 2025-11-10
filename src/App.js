import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newIssue, setNewIssue] = useState({
    title: "",
    description: "",
    status: "OPEN",
  });
  const [editingIssue, setEditingIssue] = useState(null); // Track which issue is being edited

  // Fetch all issues
  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = () => {
    fetch("http://localhost:8080/api/issues")
      .then((response) => response.json())
      .then((data) => {
        setIssues(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching issues:", error);
        setLoading(false);
      });
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (editingIssue) {
      setEditingIssue({ ...editingIssue, [name]: value });
    } else {
      setNewIssue({ ...newIssue, [name]: value });
    }
  };

  // Create a new issue (POST)
  const handleSubmit = (e) => {
    e.preventDefault();

    const issueToSend = editingIssue || newIssue;
    const method = editingIssue ? "PUT" : "POST";
    const url = editingIssue
      ? `http://localhost:8080/api/issues/${editingIssue.id}`
      : "http://localhost:8080/api/issues";

    fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(issueToSend),
    })
      .then((response) => response.json())
      .then(() => {
        setNewIssue({ title: "", description: "", status: "OPEN" });
        setEditingIssue(null);
        fetchIssues(); // refresh the table
      })
      .catch((error) => console.error("Error saving issue:", error));
  };

  // Delete an issue
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this issue?")) {
      fetch(`http://localhost:8080/api/issues/${id}`, {
        method: "DELETE",
      })
        .then(() => fetchIssues())
        .catch((error) => console.error("Error deleting issue:", error));
    }
  };

  // Edit an issue
  const handleEdit = (issue) => {
    setEditingIssue(issue);
  };

  // Cancel edit mode
  const handleCancel = () => {
    setEditingIssue(null);
    setNewIssue({ title: "", description: "", status: "OPEN" });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>🛠 Issue Tracker</h1>

      {/* FORM SECTION */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          name="title"
          placeholder="Issue Title"
          value={editingIssue ? editingIssue.title : newIssue.title}
          onChange={handleChange}
          required
          style={{ marginRight: "10px" }}
        />
        <input
          type="text"
          name="description"
          placeholder="Issue Description"
          value={editingIssue ? editingIssue.description : newIssue.description}
          onChange={handleChange}
          required
          style={{ marginRight: "10px" }}
        />
        <select
          name="status"
          value={editingIssue ? editingIssue.status : newIssue.status}
          onChange={handleChange}
          style={{ marginRight: "10px" }}
        >
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="CLOSED">CLOSED</option>
        </select>
        <button type="submit">
          {editingIssue ? "Update Issue" : "Add Issue"}
        </button>
        {editingIssue && (
          <button
            type="button"
            onClick={handleCancel}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      {/* TABLE SECTION */}
      {loading ? (
        <h3>Loading issues...</h3>
      ) : issues.length === 0 ? (
        <p>No issues found.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ backgroundColor: "#eee" }}>
              <th>ID</th>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue) => (
              <tr key={issue.id}>
                <td>{issue.id}</td>
                <td>{issue.title}</td>
                <td>{issue.description}</td>
                <td>{issue.status}</td>
                <td>
                  <button onClick={() => handleEdit(issue)}>Edit</button>
                  <button
                    onClick={() => handleDelete(issue.id)}
                    style={{ marginLeft: "10px", color: "red" }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
