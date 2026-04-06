import React, { useEffect, useState } from "react";
import "./Gallery.css";
import { CgEditHighlight } from "react-icons/cg";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "https://api.mitadtu.in";

const Gallery = () => {
  const [expandedId, setExpandedId] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGallery();
    fetchYears();
  }, []);

  /* ---------------- FETCH GALLERY ---------------- */
  const fetchGallery = async (year = "") => {
    setLoading(true);
    setError("");

    try {
      const url = `${API_BASE}/api/admin/gallery/public${
        year ? "?year=" + year : ""
      }`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setGallery(data.data || []);
      } else {
        setError("Failed to load gallery");
      }
    } catch (err) {
      console.error("Gallery fetch error:", err);
      setError("Server Error");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FETCH YEARS ---------------- */
  const fetchYears = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/gallery/public/years`);
      const data = await res.json();
      if (data.success) setYears(data.data || []);
    } catch (err) {
      console.error("Years fetch error:", err);
    }
  };

  /* ---------------- YEAR FILTER ---------------- */
  const handleYearChange = (e) => {
    const year = e.target.value;
    setSelectedYear(year);
    fetchGallery(year);
  };

  return (
    <div>
      {/* HEADER */}
      <div className="gallery-header">
        <h1 className="title">Gallery</h1>

        {/* <div className="selectedYear">
          <label className="year-title ">Select Year: </label>
          <select
            className="selectyear"
            value={selectedYear}
            onChange={handleYearChange}
          >
            <option value="">All</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div> */}
      </div>

      {error && <div className="alert error">{error}</div>}

      {/* CONTENT */}
      {loading ? (
        <p>Loading gallery...</p>
      ) : gallery.length === 0 ? (
        <div className="no-gallery">
          <p>No approved gallery items found.</p>
          <small>Note: Only approved galleries are displayed.</small>
        </div>
      ) : (
        <div className="gallery-grid">
          {gallery.map((item) => {
            const images = item.gallery_image || [];

            return (
              <div key={item.id} className="gallery-card">
                <div className="happening-top">
                  <CgEditHighlight className="happening-icon" />
                  <h3 className="happening-heading">{item.title}</h3>
                </div>
                {/* META */}
                <div className="gallery-meta">
                  {item.from_date && item.to_date && (
                    <p>
                      <strong>Period:</strong>{" "}
                      {new Date(item.from_date).toLocaleDateString()} –{" "}
                      {new Date(item.to_date).toLocaleDateString()}
                    </p>
                  )}

                  {item.meta_tag && (
                    <p>
                      <strong>Description:</strong> {item.meta_tag}
                    </p>
                  )}
                </div>

                {/* IMAGE GRID */}
                {images.length > 0 && (
                  <div className="gallery-images">
                    {(() => {
                      const isExpanded = expandedId === item.id;
                      const visibleImages = isExpanded
                        ? images
                        : images.slice(0, 8);

                      return (
                        <>
                          {visibleImages.map((img, index) => (
                            <img
                              key={index}
                              src={`${API_BASE}${img}`}
                              alt={`gallery-${index}`}
                              className="gallery-img"
                              loading="lazy"
                            />
                          ))}

                          {images.length > 8 && (
                            <div
                              className="more-images-overlay"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : item.id)
                              }
                            >
                              {isExpanded
                                ? "Show Less"
                                : `+${images.length - 8} more`}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Gallery;
