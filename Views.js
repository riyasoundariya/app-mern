import React, { useEffect, useState } from "react";
import axios from "axios";

const api = "http://localhost:5000/api/users";

function Views() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", age: "", email: "" });
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(api);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const validate = () => {
    let errs = {};
    if (!/^[A-Za-z\s]+$/.test(form.name) || form.name.trim() === "") {
      errs.name = "Name must contain only letters.";
    }
    if (!/^[0-9]+$/.test(form.age) || Number(form.age) <= 0 || Number(form.age) > 120) {
      errs.age = "Age must be between 1 and 120.";
    }
    if (!/^[\w.%+-]+@gmail\.com$/.test(form.email)) {
      errs.email = "Email must be a valid @gmail.com address.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!validate()) return;

    try {
      const payload = { ...form, age: Number(form.age) };

      if (editingId) {
        const res = await axios.put(`${api}/${editingId}`, payload);
        setMessage(res.data.message);
        setEditingId(null);
      } else {
        const res = await axios.post(api, payload);
        setMessage(res.data.message);
      }

      setForm({ name: "", age: "", email: "" });
      fetchUsers();

    } catch (err) {
      console.error(err.response?.data?.error || err.message);
      setMessage(err.response?.data?.error || "Something went wrong");
    }
  };

  const handleEdit = (user) => {
    setForm({ name: user.name, age: user.age, email: user.email });
    setEditingId(user._id);
  };

  const handleDelete = async (id) => {
    try {
      const res = await axios.delete(`${api}/${id}`);
      setMessage(res.data.message);
      fetchUsers();
    } catch (err) {
      console.error(err);
      setMessage("Delete failed");
    }
  };

  return (
    <div>
      <h2>{editingId ? "Edit User" : "Add User"}</h2>
      {message && <p style={{ color: "green" }}>{message}</p>}
      <form onSubmit={handleSubmit}>
        <input type="text" name="name" placeholder="Name" value={form.name} onChange={handleChange} />
        {errors.name && <p style={{ color: "red" }}>{errors.name}</p>}

        <input type="number" name="age" placeholder="Age" value={form.age} onChange={handleChange} />
        {errors.age && <p style={{ color: "red" }}>{errors.age}</p>}

        <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        {errors.email && <p style={{ color: "red" }}>{errors.email}</p>}

        <button type="submit">{editingId ? "Update" : "Add"}</button>
      </form>

      <h2>User List</h2>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Name</th><th>Age</th><th>Email</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.age}</td>
              <td>{u.email}</td>
              <td>
                <button onClick={() => handleEdit(u)}>Edit</button>
                <button onClick={() => handleDelete(u._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Views;
