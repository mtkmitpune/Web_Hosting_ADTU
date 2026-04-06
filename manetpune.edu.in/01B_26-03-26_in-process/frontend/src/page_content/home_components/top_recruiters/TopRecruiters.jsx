import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import "./top_recruiters.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";


const API_BASE = process.env.REACT_APP_API_BASE_URL || "https://api.mitadtu.in";

const TopRecruiters = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecruiters = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/api/admin/top-recruiters/public`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load recruiters");
        setRecruiters(data.recruiters || []);
      } catch (err) {
        setError(err.message || "Failed to load recruiters");
      } finally {
        setLoading(false);
      }
    };
    fetchRecruiters();
  }, []);

  // Slick Slider Settings
  const settings = {
    dots: false,
    infinite: true,
    speed: 3000,
    slidesToShow: 8,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 0,
    cssEase: "linear",
    arrows: false,
    pauseOnHover: false,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 6 } },
      { breakpoint: 768, settings: { slidesToShow: 4 } },
      { breakpoint: 480, settings: { slidesToShow: 3 } },
    ],
  };

  return (
    <section className="main-section" id="recruiter">
      <h1 className="title">Our Top Recruiters</h1>
      <h2 className="subtitle">Trusted companies hiring our graduates</h2>

      {loading && <p>Loading recruiters...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && recruiters.length === 0 && <p>No recruiter logos available right now.</p>}

      {/* Auto-scrolling carousel */}
      <Slider {...settings} className="recruiter-slider">
        {recruiters.map((item) => (
          <div className="logo-card" key={item.id}>
            {/* {item.logo_path ? (
              <img src={`${API_BASE}${item.logo_path}`} alt={item.company_name} />
            ) : (
              <div className="logo-placeholder">{item.company_name}</div>
            )} */}
            {/* <span className="logo-name">{item.company_name}</span> */}
            {item.logo_path && (
              <img src={`${API_BASE}${item.logo_path}`} alt={item.company_name} />
            )}
          </div>
        ))}
      </Slider>
    </section>
  );
};

export default TopRecruiters;
