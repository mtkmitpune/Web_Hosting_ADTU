// FullBlog.jsx (public view)
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import './fullblog.css';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'https://api.mitadtu.in';

const FullBlog = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);

  useEffect(() => {
    const fetchBlog = async () => {
      const res = await fetch(`${API_BASE}/api/admin/manet-blogs/public/${id}`);
      const data = await res.json();
      if (data.success) setBlog(data.data);
    };
    fetchBlog();
  }, [id]);

  if (!blog) return <p>Loading...</p>;

  return (
    <div>
       <h1 className="title">Manet Blogs</h1>
       <hr />
    <div className="full-blog-page">
      <div className="fullblog-header">
        {blog.blog_image && (
          <img
            className="fullblog-img"
            src={`${API_BASE}${blog.blog_image}`}
            alt={blog.title}
          />
        )}

        <div>
          <h1 className="title" id="blog-title">{blog.title}</h1>
          <h2 className="subtitle" style={{ margin: 0 }}>
            {blog.blog_by} | {new Date(blog.blog_date).toLocaleDateString()}
          </h2>
        </div>
      </div>

      <p>{blog.message}</p>
      <Link className="blog-link" to="/lifeatcampus/manet-blogs">← Back to Blogs</Link>
    </div>
    </div>
  );
};

export default FullBlog;
