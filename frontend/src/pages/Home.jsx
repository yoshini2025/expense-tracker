import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const API = "http://localhost:5000";

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // ===== Expense Tracker States =====
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Food",
    amount: "",
    date: "",
  });
  const [errors, setErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [filters, setFilters] = useState({
    name: "",
    description: "",
    category: "",
    amount: "",
    date: "",
  });
  const [isEditPremium, setIsEditPremium] = useState(false);
  const [isDeletePremium, setIsDeletePremium] = useState(false);

  // ===== Image Upload States =====
  const [files, setFiles] = useState([]);
  const [images, setImages] = useState([]);

  // ===== FETCH EXPENSES =====
  const fetchExpenses = async () => {
    try {
      const res = await axios.get(`${API}/api/expenses`, { headers });
      setExpenses(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // ===== FETCH IMAGES =====
  const fetchImages = async () => {
    try {
      const res = await axios.get(`${API}/images`);
      setImages(res.data);
    } catch (err) {
      console.error("Image fetch error:", err);
    }
  };

  useEffect(() => {
    if (!token) navigate("/login");
    fetchExpenses();
    fetchImages();
    setIsEditPremium(localStorage.getItem("isEditPremium") === "true");
    setIsDeletePremium(localStorage.getItem("isDeletePremium") === "true");
  }, []);

  // ===== Expense Form Handlers =====
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const validateForm = () => {
    let newErrors = {};
    if (!form.name.trim()) newErrors.name = "Please fill the name";
    if (!form.description.trim()) newErrors.description = "Please fill the description";
    if (!form.category.trim()) newErrors.category = "Please select a category";
    if (!form.amount || form.amount <= 0) newErrors.amount = "Please enter a valid amount";
    if (!form.date) newErrors.date = "Please select a date";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      if (editId) {
        await axios.put(`${API}/api/expenses/${editId}`, form, { headers });
      } else {
        await axios.post(`${API}/api/expenses`, form, { headers });
      }
      setForm({ name: "", description: "", category: "Food", amount: "", date: "" });
      setEditId(null);
      fetchExpenses();
    } catch (err) {
      alert("Error saving expense");
    }
  };

  const handleEdit = (expense) => {
    if (!isEditPremium) {
      alert("Upgrade to Edit Premium to edit expenses!");
      return;
    }
    setForm({
      name: expense.name,
      description: expense.description,
      category: expense.category,
      amount: expense.amount,
      date: expense.date.split("T")[0],
    });
    setEditId(expense._id);
  };

  const handleDelete = async (id) => {
    if (!isDeletePremium) {
      alert("Upgrade to Delete Premium to delete expenses!");
      return;
    }
    if (window.confirm("Delete this expense?")) {
      await axios.delete(`${API}/api/expenses/${id}`, { headers });
      fetchExpenses();
    }
  };

  const handleGoPremium = (type) => {
    navigate(`/premium?type=${type}`);
  };

  // ===== Expense Filtering + Pagination =====
  const filteredExpenses = expenses.filter((exp) => {
    return (
      exp.name.toLowerCase().includes(filters.name.toLowerCase()) &&
      exp.description.toLowerCase().includes(filters.description.toLowerCase()) &&
      exp.category.toLowerCase().includes(filters.category.toLowerCase()) &&
      exp.amount.toString().includes(filters.amount) &&
      new Date(exp.date).toLocaleDateString().includes(filters.date)
    );
  });

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentExpenses = filteredExpenses.slice(indexOfFirst, indexOfLast);

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  // ===== Image Upload Handlers =====
  const handleFileChange = (e) => setFiles(e.target.files);

  const handleUpload = async () => {
    if (!files.length) return alert("Select at least one image!");
    const formData = new FormData();
    for (let file of files) formData.append("files", file);
    try {
      await axios.post(`${API}/upload`, formData);
      alert("Uploaded successfully!");
      setFiles([]);
      fetchImages();
    } catch (err) {
      alert("Upload failed!");
      console.error(err);
    }
  };

  const handleImageEdit = (id) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const formData = new FormData();
      formData.append("file", file);
      try {
        await axios.put(`${API}/images/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Image updated successfully!");
        fetchImages();
      } catch (err) {
        alert("Edit failed!");
        console.error(err);
      }
    };
    input.click();
  };

  const handleImageDelete = async (id) => {
    if (!window.confirm("Delete this image?")) return;
    await axios.delete(`${API}/images/${id}`);
    fetchImages();
  };

  // ===== RENDER =====
  return (
    <div className="container mt-5">

      {/* ===== Expense Tracker Section ===== */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Expense Tracker</h3>
        <div>
          {!isEditPremium && (
            <button
              className="btn btn-outline-success me-2"
              onClick={() => handleGoPremium("edit")}
            >
              Unlock Edit
            </button>
          )}
          {!isDeletePremium && (
            <button
              className="btn btn-outline-danger"
              onClick={() => handleGoPremium("delete")}
            >
              Unlock Delete
            </button>
          )}
          {(isEditPremium || isDeletePremium) && (
            <span className="badge bg-warning text-dark">
              {isEditPremium && "Edit "} {isDeletePremium && "Delete "} Premium Active
            </span>
          )}
        </div>
      </div>

      {/* Expense Form */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="row g-3">
          <div className="col-md-2">
            <input
              type="text"
              name="name"
              placeholder="Name"
              className={`form-control ${errors.name ? "is-invalid" : ""}`}
              value={form.name}
              onChange={handleChange}
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>
          <div className="col-md-3">
            <input
              type="text"
              name="description"
              placeholder="Description"
              className={`form-control ${errors.description ? "is-invalid" : ""}`}
              value={form.description}
              onChange={handleChange}
            />
            {errors.description && <div className="invalid-feedback">{errors.description}</div>}
          </div>
          <div className="col-md-2">
            <select
              name="category"
              className={`form-control ${errors.category ? "is-invalid" : ""}`}
              value={form.category}
              onChange={handleChange}
            >
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Shopping">Shopping</option>
              <option value="Bills">Bills</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="col-md-2">
            <input
              type="number"
              name="amount"
              placeholder="Amount"
              className={`form-control ${errors.amount ? "is-invalid" : ""}`}
              value={form.amount}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-2">
            <input
              type="date"
              name="date"
              className={`form-control ${errors.date ? "is-invalid" : ""}`}
              value={form.date}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-1 d-grid">
            <button type="submit" className="btn btn-primary">
              {editId ? "Update" : "Add"}
            </button>
          </div>
        </div>
      </form>

      {/* Expense Table */}
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Name</th><th>Description</th><th>Category</th><th>Amount</th><th>Date</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentExpenses.map((exp) => (
            <tr key={exp._id}>
              <td>{exp.name}</td>
              <td>{exp.description}</td>
              <td>{exp.category}</td>
              <td>₹{exp.amount}</td>
              <td>{new Date(exp.date).toLocaleDateString()}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(exp)} disabled={!isEditPremium}>
                  Edit
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(exp._id)} disabled={!isDeletePremium}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="d-flex justify-content-between mb-5">
        <button className="btn btn-secondary" onClick={prevPage} disabled={currentPage === 1}>
          Previous
        </button>
        <span className="align-self-center">Page {currentPage} of {totalPages}</span>
        <button className="btn btn-secondary" onClick={nextPage} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>

      {/* ===== Image Upload Section ===== */}
      <h4 className="mt-5">Image Upload</h4>
      <div className="upload-box mb-3">
        <input type="file" multiple onChange={handleFileChange} />
        <button className="btn btn-success ms-2" onClick={handleUpload}>Upload</button>
      </div>

      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Preview</th>
            <th>Filename</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {images.length === 0 && (
            <tr>
              <td colSpan="3" className="text-center text-muted">No images uploaded yet.</td>
            </tr>
          )}
          {images.map((img) => (
            <tr key={img.id}>
              <td><img src={img.url} alt={img.name} width="100" /></td>
              <td>{img.name}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => handleImageEdit(img.id)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleImageDelete(img.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}
