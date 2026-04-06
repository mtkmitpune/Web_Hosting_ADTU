import React, { useEffect, useMemo, useRef, useState } from "react";
import { API_BASE, jsonHeaders, authHeaders } from "../../utils/api";
import "../../styles/admin-common.css";
import "./AdmissionFAQs.css";

const AdmissionFAQs = () => {
  const [faqTypes, setFaqTypes] = useState([]);
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [newTypeName, setNewTypeName] = useState("");
  const [faqs, setFaqs] = useState([]);
  const [faqLogs, setFaqLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [form, setForm] = useState({ id: null, question: "", answer: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const editorRef = useRef(null);

  const role = useMemo(() => {
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role || null;
    } catch {
      return null;
    }
  }, []);

  const isSuperadmin = role === "superadmin";

  const fetchFaqTypes = async () => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/admin/faqs/types`, {
        headers: jsonHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load FAQ types");
      const data = await res.json();
      setFaqTypes(data);

      if (!selectedTypeId && data.length > 0) {
        setSelectedTypeId(String(data[0].id));
      }
    } catch (err) {
      setError(err.message || "Error loading FAQ types");
    }
  };

  useEffect(() => {
    fetchFaqTypes();
  }, []);

  useEffect(() => {
    const fetchFaqs = async () => {
      if (!selectedTypeId) {
        setFaqs([]);
        return;
      }
      setLoading(true);
      setError("");
      try {
        let url = `${API_BASE}/api/admin/faqs?typeId=${encodeURIComponent(selectedTypeId)}`;
        if (statusFilter !== "all") {
          url += `&status=${encodeURIComponent(statusFilter)}`;
        }
        const res = await fetch(url, { headers: jsonHeaders() });
        if (!res.ok) throw new Error("Failed to load FAQs");
        const data = await res.json();
        setFaqs(data);
      } catch (err) {
        setError(err.message || "Error loading FAQs");
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, [selectedTypeId, statusFilter]);

  const handleTypeChange = (e) => {
    setSelectedTypeId(e.target.value);
    setForm({ id: null, question: "", answer: "" });
  };

  const createType = async () => {
    if (!newTypeName.trim()) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE}/api/admin/faqs/types`, {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify({ name: newTypeName }),
      });
      if (!res.ok) throw new Error("Failed to create FAQ type");

      setNewTypeName("");
      await fetchFaqTypes();
      setSuccess("FAQ type created");
    } catch (err) {
      setError(err.message || "Error creating FAQ type");
    }
  };



  const handleFaqFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAnswerHtmlChange = (html) => {
    setForm((prev) => ({ ...prev, answer: html }));
  };

  const applyEditorCommand = (cmd) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, null);
    handleAnswerHtmlChange(editorRef.current.innerHTML);
  };

  const resetForm = () => {
    setForm({ id: null, question: "", answer: "" });
    setFaqLogs([]);
  };

  const saveFaq = async () => {
    if (!selectedTypeId) return setError("Please select FAQ type");
    if (!form.question.trim() || !form.answer.trim())
      return setError("Question and answer are required");

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        faqTypeId: selectedTypeId,
        question: form.question,
        answer: form.answer,
      };

      const isEdit = !!form.id;
      const url = isEdit
        ? `${API_BASE}/api/admin/faqs/${form.id}`
        : `${API_BASE}/api/admin/faqs`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save FAQ");

      // Refetch FAQs
      const refetchUrl = `${API_BASE}/api/admin/faqs?typeId=${encodeURIComponent(selectedTypeId)}${
        statusFilter !== "all" ? `&status=${encodeURIComponent(statusFilter)}` : ""
      }`;
      const refetchRes = await fetch(refetchUrl, { headers: jsonHeaders() });
      if (refetchRes.ok) {
        const data = await refetchRes.json();
        setFaqs(data);
      }
      resetForm();
      setSuccess("FAQ saved successfully");
    } catch (err) {
      setError(err.message || "Error saving FAQ");
    } finally {
      setSaving(false);
    }
  };

  const fetchLogs = async (id) => {
    setLogsLoading(true);
    setFaqLogs([]);

    try {
      const res = await fetch(`${API_BASE}/api/admin/faqs/${id}/logs`, {
        headers: jsonHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load logs");

      const data = await res.json();
      setFaqLogs(data);
    } catch {
      setFaqLogs([]);
    } finally {
      setLogsLoading(false);
    }
  };

  const onEditFaq = (faq) => {
    setForm({ id: faq.id, question: faq.question, answer: faq.answer });
    fetchLogs(faq.id);
  };

  const deleteFaq = async (id) => {
    if (!window.confirm("Delete this FAQ?")) return;
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API_BASE}/api/admin/faqs/${id}`, {
        method: "DELETE",
        headers: jsonHeaders(),
      });

      if (!res.ok) throw new Error("Failed to delete FAQ");

      // Refetch FAQs
      const refetchUrl = `${API_BASE}/api/admin/faqs?typeId=${encodeURIComponent(selectedTypeId)}${
        statusFilter !== "all" ? `&status=${encodeURIComponent(statusFilter)}` : ""
      }`;
      const refetchRes = await fetch(refetchUrl, { headers: jsonHeaders() });
      if (refetchRes.ok) {
        const data = await refetchRes.json();
        setFaqs(data);
      }
      setSuccess("FAQ deleted");
    } catch (err) {
      setError(err.message || "Error deleting FAQ");
    }
  };

  const postAction = async (id, action, body) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/faqs/${id}/${action}`, {
        method: "POST",
        headers: jsonHeaders(),
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!res.ok) throw new Error(`Failed to ${action}`);
      
      const result = await res.json();
      
      // Force update the FAQ status to 'live' for approve action
      const newStatus = action === 'approve' ? 'live' : result.status;
      
      // Update the specific FAQ in the list
      setFaqs(prevFaqs => 
        prevFaqs.map(faq => 
          faq.id === id ? { ...faq, status: newStatus } : faq
        )
      );
      
      setSuccess(action === 'approve' ? 'FAQ approved and made live' : `Action ${action} completed`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-heading">
        <h1>Admission FAQs</h1>
        <p>Manage FAQs by type. Coordinator edits, Superadmin approves.</p>
      </div>

      {error && <div className="admin-alert error">{error}</div>}
      {success && <div className="admin-alert success">{success}</div>}

      <div className="admin-grid">
        <div className="card">
          <h2>{form.id ? "Edit FAQ" : "Create FAQ"}</h2>
          
          <form className="admin-form" onSubmit={(e) => { e.preventDefault(); saveFaq(); }}>
            <label>
              FAQ Type
              <select value={selectedTypeId} onChange={handleTypeChange}>
                <option value="">-- Select Type --</option>
                {faqTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              New FAQ Type
              <div style={{display: 'flex', gap: '10px'}}>
                <input
                  type="text"
                  placeholder="New FAQ type"
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                />
                <button type="button" className="btn-secondary" onClick={createType}>Add Type</button>
              </div>
            </label>



            <label>
              Question *
              <input
                type="text"
                name="question"
                value={form.question}
                onChange={handleFaqFormChange}
                required
              />
            </label>

            <label>
              Answer *
              <textarea
                value={form.answer}
                onChange={(e) => setForm(prev => ({ ...prev, answer: e.target.value }))}
                className="editor-box"
                style={{
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  padding: '10px',
                  minHeight: '100px',
                  backgroundColor: 'white',
                  width: '100%',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                placeholder="Enter your answer here..."
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save FAQ"}
              </button>
              {form.id && (
                <button type="button" className="btn-secondary" onClick={resetForm}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
            <h2>FAQs List</h2>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{padding: '5px 10px', borderRadius: '4px', border: '1px solid #ddd'}}>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="live">Live</option>
            </select>
          </div>
          {loading ? (
            <p>Loading...</p>
          ) : faqs.length === 0 ? (
            <p>No FAQs available.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Question</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faqs.map((faq, index) => (
                  <tr key={faq.id}>
                    <td>{index + 1}</td>
                    <td>{faq.question}</td>
                    <td><span className={`status-badge ${faq.status}`}>{faq.status === 'live' ? 'Approved' : faq.status === 'draft' ? 'Pending' : faq.status.charAt(0).toUpperCase() + faq.status.slice(1)}</span></td>
                    <td className="actions">
                      <button className="btn-edit" onClick={() => onEditFaq(faq)}>✏️ Edit</button>
                      <button className="btn-delete" onClick={() => deleteFaq(faq.id)}>🗑️ Delete</button>
                      {isSuperadmin && faq.status !== 'live' && <button className="btn-edit" onClick={() => postAction(faq.id, "approve")}>✅ Approve & Make Live</button>}
                      {isSuperadmin && faq.status !== 'rejected' && faq.status !== 'live' && <button className="btn-delete" onClick={() => postAction(faq.id, "reject", { reason: prompt("Reason for rejection?") || "" })}>❌ Reject</button>}

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedTypeId && (
        <button
          className="export-btn"
          onClick={async () => {
            try {
              const res = await fetch(
                `${API_BASE}/api/admin/faqs/export?typeId=${selectedTypeId}`,
                { headers: authHeaders() }
              );
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);

              const a = document.createElement("a");
              a.href = url;
              a.download = `faqs_type_${selectedTypeId}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            } catch (err) {
              setError("Export failed");
            }
          }}
        >
          Export FAQs
        </button>
      )}
    </div>
  );
};

export default AdmissionFAQs;
